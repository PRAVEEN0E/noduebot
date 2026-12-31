from pydantic import BaseModel, Field
from typing import Any, Dict, List, Optional
from .agent_types import AgentStatus


class EvidenceItem(BaseModel):
    """A single traceable evidence item linked to source data."""
    source: str
    field: str
    value: Any
    note: Optional[str] = None


class AgentResult(BaseModel):
    """Structured result returned by every agent."""
    agent: str
    status: AgentStatus
    result: Dict[str, Any] = Field(default_factory=dict)
    confidence: float = Field(ge=0.0, le=1.0, default=0.0)
    evidence: List[EvidenceItem] = Field(default_factory=list)
    reason: str = ""
    latency_ms: float = 0.0
    error: Optional[str] = None
