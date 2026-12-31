from typing import Dict, List, Tuple


# Maps each intent to a list of (agent_name, base_score) tuples
INTENT_AGENT_MAP: Dict[str, List[Tuple[str, float]]] = {
    "academic_performance":  [("performance", 1.0), ("risk", 0.7), ("learning", 0.6), ("recommendation", 0.5)],
    "attendance":            [("risk", 1.0), ("performance", 0.5), ("recommendation", 0.4)],
    "internal_marks":        [("performance", 1.0), ("learning", 0.7), ("risk", 0.6)],
    "subject_weakness":      [("learning", 1.0), ("performance", 0.8), ("roadmap", 0.7), ("recommendation", 0.6)],
    "learning_resources":    [("learning", 1.0), ("recommendation", 0.8), ("roadmap", 0.5)],
    "study_plan":            [("roadmap", 1.0), ("learning", 0.8), ("performance", 0.6), ("recommendation", 0.5)],
    "roadmap":               [("roadmap", 1.0), ("learning", 0.8), ("performance", 0.5), ("recommendation", 0.7)],
    "exam_preparation":      [("roadmap", 1.0), ("performance", 0.8), ("learning", 0.7), ("recommendation", 0.6)],
    "academic_risk":         [("risk", 1.0), ("performance", 0.9), ("learning", 0.6), ("recommendation", 0.5)],
    "recommendation":        [("recommendation", 1.0), ("learning", 0.7), ("performance", 0.6), ("roadmap", 0.5)],
    "general_academic_query":[("recommendation", 0.7), ("performance", 0.5)],
}

# Dependency graph: agent X must wait for agent Y to complete first
AGENT_DEPENDENCIES: Dict[str, List[str]] = {
    "risk":           ["performance"],
    "recommendation": ["learning", "performance"],
    "roadmap":        ["learning"],
}
