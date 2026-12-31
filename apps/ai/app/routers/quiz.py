import asyncio
import json
import os
import re
import logging
from typing import List

from fastapi import APIRouter, HTTPException
from ..schemas.quiz import (
    QuizGenerateRequest,
    QuizGenerateResponse,
    QuizQuestion,
)

logger = logging.getLogger("uvicorn.error")
router = APIRouter(prefix="/quiz", tags=["quiz"])

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_BASE_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "openai/gpt-oss-120b"

SYSTEM_PROMPT = (
    "You are an expert engineering college professor creating "
    "multiple choice questions for Indian engineering students. "
    "Generate questions that test deep conceptual understanding, "
    "not just memorization. Return ONLY valid JSON, no markdown, "
    "no code fences, no thinking tags."
)


def _build_user_prompt(topic: str, subject_name: str, difficulty: str) -> str:
    return (
        f"Generate 1 multiple choice question about {topic} in {subject_name}.\n"
        f"Difficulty: {difficulty}\n"
        f'Format: {{"question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], '
        f'"correct_answer": 0, "explanation": "Detailed explanation of why the answer is '
        f'correct and why others are wrong. 2-3 sentences.", "topic": "{topic}", '
        f'"difficulty": "{difficulty}"}}'
    )


async def _generate_one(
    topic: str, subject_name: str, difficulty: str
) -> QuizQuestion:
    """Call Groq API to generate a single MCQ."""
    import httpx

    user_prompt = _build_user_prompt(topic, subject_name, difficulty)

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            GROQ_BASE_URL,
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": MODEL,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": 0.7,
                "max_tokens": 512,
            },
        )

    if resp.status_code != 200:
        logger.error("Groq API %d: %s", resp.status_code, resp.text[:200])
        raise HTTPException(
            status_code=502,
            detail=f"Groq API error: {resp.status_code} {resp.text[:200]}",
        )

    data = resp.json()
    raw = data["choices"][0]["message"]["content"].strip()

    # Strip <think>...</think> tags (some models wrap reasoning in these)
    raw = re.sub(r"<think>.*?</think>", "", raw, flags=re.DOTALL).strip()

    # Strip markdown code fences if present
    if raw.startswith("```"):
        lines = raw.split("\n")
        raw = "\n".join(lines[1:])
    if raw.endswith("```"):
        raw = raw[:-3]
    raw = raw.strip()

    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        logger.error("Failed to parse Groq response as JSON: %s", raw[:300])
        raise HTTPException(status_code=502, detail="AI returned invalid JSON")

    return QuizQuestion(
        question=parsed["question"],
        options=parsed["options"],
        correct_answer=int(parsed["correct_answer"]),
        explanation=parsed["explanation"],
        topic=parsed.get("topic", topic),
        difficulty=parsed.get("difficulty", difficulty),
    )


@router.post("/generate", response_model=QuizGenerateResponse)
async def generate_quiz(request: QuizGenerateRequest):
    """Generate MCQ questions targeting the student's weak topics."""
    if not GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured")

    # Build (topic, difficulty) pairs from the difficulty mix
    tasks: list[tuple[str, str]] = []
    topics = request.weak_topics
    mix = request.difficulty_mix
    if set(mix) - {"EASY", "MEDIUM", "HARD"} or any(n < 0 for n in mix.values()) or sum(mix.values()) != request.num_questions:
        raise HTTPException(status_code=422, detail="Difficulty counts must match num_questions")
    idx = 0
    for diff, count in mix.items():
        for _ in range(count):
            topic = topics[idx % len(topics)]
            tasks.append((topic, diff))
            idx += 1

    # Trim to num_questions if mix produces more
    tasks = tasks[: request.num_questions]

    # Generate all questions in parallel
    results = await asyncio.gather(
        *[_generate_one(topic, request.subject_name, diff) for topic, diff in tasks],
        return_exceptions=True,
    )

    questions: List[QuizQuestion] = []
    errors: list[str] = []
    for i, r in enumerate(results):
        if isinstance(r, Exception):
            errors.append(f"Q{i+1}: {str(r)}")
        else:
            questions.append(r)

    if errors:
        logger.warning("Quiz generation partial failures: %s", errors)

    if len(questions) != request.num_questions:
        raise HTTPException(
            status_code=502,
            detail=f"All question generations failed: {'; '.join(errors)}",
        )

    topics_covered = list({q.topic for q in questions})

    return QuizGenerateResponse(
        questions=questions,
        subject=request.subject_name,
        topics_covered=topics_covered,
    )
