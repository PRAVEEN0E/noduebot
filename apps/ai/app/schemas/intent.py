from pydantic import BaseModel, Field
from typing import Any, Dict, List, Optional

class PredictRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=2000)
    student_context: Optional[Dict[str, Any]] = None

class PredictResponse(BaseModel):
    intent: str
    confidence: float
    secondary_intents: List[str]
    embeddings: List[float]
