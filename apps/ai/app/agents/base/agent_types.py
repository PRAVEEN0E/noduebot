from enum import Enum


class AgentStatus(str, Enum):
    """Possible outcomes of an agent execution."""
    SUCCESS = "success"
    INSUFFICIENT_DATA = "insufficient_data"
    FAILED = "failed"
    SKIPPED = "skipped"


class ConfidenceLevel(str, Enum):
    """Human-readable confidence tiers."""
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    VERY_LOW = "very_low"


INTENT_TAXONOMY = [
    "academic_performance",
    "attendance",
    "internal_marks",
    "subject_weakness",
    "learning_resources",
    "study_plan",
    "roadmap",
    "exam_preparation",
    "academic_risk",
    "recommendation",
    "general_academic_query",
]


def confidence_level(score: float) -> ConfidenceLevel:
    """Maps a float score to a ConfidenceLevel enum."""
    if score >= 0.80:
        return ConfidenceLevel.HIGH
    elif score >= 0.60:
        return ConfidenceLevel.MEDIUM
    elif score >= 0.40:
        return ConfidenceLevel.LOW
    return ConfidenceLevel.VERY_LOW
