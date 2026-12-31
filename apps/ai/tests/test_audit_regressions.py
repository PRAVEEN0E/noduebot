"""Deterministic regression tests; no model downloads or provider calls."""
import asyncio
import pytest
from app.routers.rag import chunk_text
from app.routers.quiz import generate_quiz
from app.schemas.quiz import QuizGenerateRequest
from app.agents.coordinator.coordinator import AgentCoordinator


def test_long_paragraph_is_bounded_and_tail_is_preserved():
    """A single paragraph must not bypass the chunk size."""
    chunks = chunk_text(' '.join(f'w{i}' for i in range(1000)), 100, 20)
    assert all(len(chunk.split()) <= 100 for chunk in chunks)
    assert chunks[-1].endswith('w999')
    assert chunks[0].split()[-20:] == chunks[1].split()[:20]


def test_invalid_chunk_overlap_is_rejected():
    """Avoid zero or negative stride loops."""
    with pytest.raises(ValueError):
        chunk_text('words', 10, 10)


def test_coordinator_supplies_missing_dependencies():
    """Selecting only a downstream agent still executes its dependencies."""
    results = asyncio.run(AgentCoordinator().execute(['roadmap'], {}))
    assert 'learning' in results
    assert 'roadmap' in results


def test_quiz_requires_matching_difficulty_counts(monkeypatch):
    """Malformed mixes fail before any provider calls."""
    from fastapi import HTTPException
    monkeypatch.setattr('app.routers.quiz.GROQ_API_KEY', 'test-only')
    request = QuizGenerateRequest(subject_name='Math', subject_code='M', weak_topics=['Algebra'], num_questions=5)
    with pytest.raises(HTTPException) as caught:
        asyncio.run(generate_quiz(request))
    assert caught.value.status_code == 422


def test_extract_pptx_preserves_slide_text():
    """A real in-memory PPTX exercises the parser used by uploads."""
    import base64
    import io
    from pptx import Presentation
    from app.routers.rag import extract_document
    from app.schemas.rag import DocumentExtractRequest
    deck = Presentation()
    slide = deck.slides.add_slide(deck.slide_layouts[0])
    slide.shapes.title.text = 'Database normalization'
    buffer = io.BytesIO()
    deck.save(buffer)
    result = extract_document(DocumentExtractRequest(filename='notes.pptx', content=base64.b64encode(buffer.getvalue()).decode()))
    assert 'Database normalization' in result['text']


def test_extract_pdf_preserves_text():
    """A real PDF text stream is extracted without a provider call."""
    import base64
    import io
    from pypdf import PdfWriter
    from pypdf.generic import DictionaryObject, NameObject, DecodedStreamObject
    from app.routers.rag import extract_document
    from app.schemas.rag import DocumentExtractRequest
    writer = PdfWriter()
    page = writer.add_blank_page(width=400, height=400)
    font = DictionaryObject({NameObject('/Type'): NameObject('/Font'), NameObject('/Subtype'): NameObject('/Type1'), NameObject('/BaseFont'): NameObject('/Helvetica')})
    page[NameObject('/Resources')] = DictionaryObject({NameObject('/Font'): DictionaryObject({NameObject('/F1'): font})})
    content = DecodedStreamObject()
    content.set_data(b'BT /F1 12 Tf 30 300 Td (Database transactions) Tj ET')
    page[NameObject('/Contents')] = content
    buffer = io.BytesIO()
    writer.write(buffer)
    result = extract_document(DocumentExtractRequest(filename='notes.pdf', content=base64.b64encode(buffer.getvalue()).decode()))
    assert 'Database transactions' in result['text']


def test_internal_orchestration_endpoint_is_registered(monkeypatch):
    """The research client has an actual endpoint with current intent mapping."""
    from fastapi.testclient import TestClient
    from app.main import app
    monkeypatch.setattr('app.routers.orchestrate.classify_query', lambda query: ('STUDY_PLAN', 0.9, []))
    response = TestClient(app).post('/orchestrate', json={'query': 'Study plan', 'context': {'marks': [{'subject': 'Math', 'mark': 25, 'maxMark': 50}]}})
    assert response.status_code == 200
    assert 'roadmap' in response.json()['selected_agents']
    assert 'learning' in response.json()['selected_agents']
