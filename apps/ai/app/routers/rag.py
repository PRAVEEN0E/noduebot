import os
import re
import base64
import io
import zipfile
from typing import List, Tuple
from fastapi import APIRouter, HTTPException
import httpx
from app.schemas.rag import RAGQueryRequest, RAGQueryResponse, DocumentChunk, DocumentExtractRequest
from starlette.concurrency import run_in_threadpool

router = APIRouter(prefix="/rag", tags=["RAG Document QA"])

# Lazy loading of sentence transformer to keep initial boot quick
_model = None

def get_embedding_model():
    """Load the retrieval model lazily."""
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer('all-MiniLM-L6-v2')
        except Exception as e:
            print(f"[RAG] Warning loading SentenceTransformer: {e}")
            _model = None
    return _model

def chunk_text(text: str, chunk_size: int = 350, overlap: int = 50) -> List[str]:
    """Bound every chunk, including documents consisting of one paragraph."""
    if not 0 <= overlap < chunk_size:
        raise ValueError("Overlap must be smaller than chunk size")
    words = text.split()
    chunks = []
    for start in range(0, len(words), chunk_size - overlap):
        chunks.append(" ".join(words[start:start + chunk_size]))
        if start + chunk_size >= len(words):
            break
    return chunks

def semantic_search(query: str, chunks: List[str], top_k: int = 3) -> List[Tuple[str, float]]:
    """Rank document passages by semantic similarity or lexical overlap."""
    model = get_embedding_model()
    if model is not None and len(chunks) > 1:
        try:
            from sklearn.metrics.pairwise import cosine_similarity
            doc_embeddings = model.encode(chunks)
            query_embedding = model.encode([query])
            similarities = cosine_similarity(query_embedding, doc_embeddings)[0]
            
            scored_chunks = [(chunks[i], float(similarities[i])) for i in range(len(chunks))]
            scored_chunks.sort(key=lambda x: x[1], reverse=True)
            return scored_chunks[:top_k]
        except Exception as e:
            print(f"[RAG] Semantic search error, using token matching: {e}")
            
    # Fallback keyword overlap (TF-style scoring)
    query_tokens = set(re.findall(r'\w+', query.lower()))
    scored_chunks = []
    for c in chunks:
        c_tokens = set(re.findall(r'\w+', c.lower()))
        overlap = len(query_tokens.intersection(c_tokens))
        score = overlap / (len(query_tokens) + 1e-5)
        scored_chunks.append((c, float(score)))
        
    scored_chunks.sort(key=lambda x: x[1], reverse=True)
    return scored_chunks[:top_k]

@router.post("/query", response_model=RAGQueryResponse)
async def query_document(req: RAGQueryRequest):
    """Answer from retrieved excerpts, labeling extractive fallback explicitly."""
    if not req.document_text.strip():
        raise HTTPException(status_code=400, detail="Document text cannot be empty")
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
        
    chunks = chunk_text(req.document_text)
    top_matches = await run_in_threadpool(semantic_search, req.query, chunks, req.top_k)
    
    context_str = "\n\n---\n\n".join([f"Excerpt {i+1}:\n{text}" for i, (text, _) in enumerate(top_matches)])
    
    groq_api_key = os.getenv("GROQ_API_KEY")
    answer = None
    model_used = "groq/llama-3.1-8b-instant"
    
    if groq_api_key:
        try:
            prompt = (
                f"You are an academic advisor and subject matter expert for university students.\n"
                f"Answer the user's question accurately using ONLY the provided document excerpts below.\n"
                f"If the answer cannot be determined from the excerpts, say so directly and provide the closest relevant concept.\n\n"
                f"DOCUMENT EXCERPTS:\n{context_str}\n\n"
                f"QUESTION: {req.query}\n\n"
                f"ANSWER:"
            )
            
            async with httpx.AsyncClient(timeout=15.0) as client:
                res = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {groq_api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": "llama-3.1-8b-instant",
                        "messages": [{"role": "user", "content": prompt}],
                        "temperature": 0.2,
                        "max_tokens": 512,
                    }
                )
                if res.status_code == 200:
                    data = res.json()
                    answer = data["choices"][0]["message"]["content"].strip()
        except Exception as e:
            print(f"[RAG] Groq API call error: {e}")
            
    if not answer:
        model_used = "extractive/retrieved-excerpts"
        best_chunk = top_matches[0][0] if top_matches else "No matching sections found."
        answer = f"Relevant excerpt from syllabus:\n\n\"{best_chunk}\""
        
    doc_chunks = [
        DocumentChunk(id=f"chunk-{i+1}", text=text, score=round(score, 4))
        for i, (text, score) in enumerate(top_matches)
    ]
    
    return RAGQueryResponse(
        answer=answer,
        relevant_chunks=doc_chunks,
        model_used=model_used
    )


@router.post("/extract")
def extract_document(req: DocumentExtractRequest):
    """Extract bounded text from PDF or PPTX without executing document content."""
    try:
        raw = base64.b64decode(req.content, validate=True)
        if len(raw) > 4 * 1024 * 1024:
            raise ValueError("Document exceeds 4 MB")
        if req.filename.lower().endswith('.pdf'):
            from pypdf import PdfReader
            pdf = PdfReader(io.BytesIO(raw))
            if len(pdf.pages) > 100:
                raise ValueError("PDF exceeds 100 pages")
            text = '\n'.join(page.extract_text() or '' for page in pdf.pages)
        elif req.filename.lower().endswith('.pptx'):
            from pptx import Presentation
            with zipfile.ZipFile(io.BytesIO(raw)) as archive:
                if sum(item.file_size for item in archive.infolist()) > 20 * 1024 * 1024:
                    raise ValueError("Expanded presentation exceeds limit")
            slides = Presentation(io.BytesIO(raw))
            text = '\n'.join(shape.text for slide in slides.slides for shape in slide.shapes if shape.has_text_frame)
        else:
            raise ValueError("Unsupported document format")
        if not text.strip() or len(text) > 200000:
            raise ValueError("Document must contain 1–200000 characters of extractable text")
        return {"text": text}
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Unable to extract a supported text document") from exc
