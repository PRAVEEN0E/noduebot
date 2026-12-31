from pydantic import BaseModel, Field
from typing import Dict, List, Optional


class QuizGenerateRequest(BaseModel):
    subject_name: str = Field(..., min_length=1)
    subject_code: str = Field(..., min_length=1)
    weak_topics: List[str] = Field(..., min_length=1)
    num_questions: int = Field(default=10, ge=1, le=30)
    difficulty_mix: Dict[str, int] = Field(
        default={"EASY": 3, "MEDIUM": 5, "HARD": 2}
    )


class QuizQuestion(BaseModel):
    question: str
    options: List[str] = Field(..., min_length=4, max_length=4)
    correct_answer: int = Field(..., ge=0, le=3)
    explanation: str
    topic: str
    difficulty: str


class QuizGenerateResponse(BaseModel):
    questions: List[QuizQuestion]
    subject: str
    topics_covered: List[str]
