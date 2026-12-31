from pydantic import BaseModel, Field
from typing import List, Optional

class DocumentChunk(BaseModel):
    id: str
    text: str
    score: float

class RAGQueryRequest(BaseModel):
    document_text: str = Field(min_length=1, max_length=200000)
    query: str = Field(min_length=1, max_length=2000)
    top_k: int = Field(default=3, ge=1, le=10)

class DocumentExtractRequest(BaseModel):
    filename: str = Field(max_length=200)
    content: str = Field(max_length=5600000)

class RAGQueryResponse(BaseModel):
    answer: str
    relevant_chunks: List[DocumentChunk]
    model_used: str
