from pydantic import BaseModel

class HealthResponse(BaseModel):
    status: str
    intent_model: str
    embedding_model: str
