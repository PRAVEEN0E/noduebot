import os
from typing import Any, Dict, List, Tuple
from ..coordinator.execution_plan import INTENT_AGENT_MAP

AGENT_SELECTION_THRESHOLD = float(os.getenv("AGENT_SELECTION_THRESHOLD", "0.55"))


class DynamicAgentRouter:
    """
    Selects agents dynamically based on intent, secondary intents,
    and available student context. Computes a selection score for each
    candidate agent and filters by threshold.
    """

    def route(
        self,
        intent: str,
        secondary_intents: List[str],
        intent_confidence: float,
        context: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Determines which agents to run for this query.

        Selection score formula:
          score = intent_relevance * 0.5
                + secondary_relevance * 0.2
                + context_availability * 0.2
                + intent_confidence * 0.1

        Returns:
            dict with selected_agents, skipped_agents, selection_scores, reasoning
        """
        candidate_scores: Dict[str, float] = {}

        # Intent-based relevance
        primary_map = INTENT_AGENT_MAP.get(intent, [])
        for agent_name, base_score in primary_map:
            candidate_scores[agent_name] = candidate_scores.get(agent_name, 0.0) + base_score * 0.5

        # Secondary intent relevance
        for si in secondary_intents:
            si_name = si if isinstance(si, str) else si.get("intent", "")
            for agent_name, base_score in INTENT_AGENT_MAP.get(si_name, []):
                candidate_scores[agent_name] = candidate_scores.get(agent_name, 0.0) + base_score * 0.2

        # Context availability bonus
        context_keys = set(context.keys())
        context_bonus_map = {
            "performance":    {"marks", "internal_marks"},
            "risk":           {"marks", "attendance", "internal_marks"},
            "learning":       {"marks", "internal_marks"},
            "roadmap":        {"marks"},
            "recommendation": {"marks", "attendance"},
        }
        for agent_name, required_keys in context_bonus_map.items():
            overlap = required_keys & context_keys
            bonus = (len(overlap) / max(len(required_keys), 1)) * 0.2
            candidate_scores[agent_name] = candidate_scores.get(agent_name, 0.0) + bonus

        # Intent confidence bonus
        for agent_name in candidate_scores:
            candidate_scores[agent_name] += intent_confidence * 0.1

        # Cap scores at 1.0
        candidate_scores = {k: min(v, 1.0) for k, v in candidate_scores.items()}

        selected = [name for name, score in candidate_scores.items() if score >= AGENT_SELECTION_THRESHOLD]
        skipped = [name for name, score in candidate_scores.items() if score < AGENT_SELECTION_THRESHOLD]

        return {
            "selected_agents": selected,
            "skipped_agents": skipped,
            "selection_scores": {k: round(v, 3) for k, v in candidate_scores.items()},
            "reasoning": (
                f"Intent '{intent}' (confidence {intent_confidence:.2f}) mapped to candidates. "
                f"Threshold: {AGENT_SELECTION_THRESHOLD}. "
                f"Selected: {selected}."
            ),
        }
