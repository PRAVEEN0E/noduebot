from typing import Any, Dict, List

from ..base.agent_result import AgentResult
from ..base.agent_types import AgentStatus, ConfidenceLevel, confidence_level


class ConfidenceScorer:
    """
    Computes a final confidence score for the fused response.

    Formula (configurable):
        final_confidence =
            weighted_agent_confidence * 0.50
            + evidence_quality         * 0.25
            + agreement_factor         * 0.15
            + intent_confidence        * 0.10
    """

    def score(
        self,
        agent_results: Dict[str, AgentResult],
        intent_confidence: float,
    ) -> Dict[str, Any]:
        """
        Calculate final confidence from agent outputs.

        Returns:
            dict with confidence float, level, and human-readable factors.
        """
        successful = [r for r in agent_results.values() if r.status == AgentStatus.SUCCESS]
        failed_count = sum(1 for r in agent_results.values() if r.status != AgentStatus.SUCCESS)

        if not successful:
            return {
                "confidence": 0.0,
                "confidence_level": ConfidenceLevel.VERY_LOW,
                "factors": ["No agents returned successful results"],
            }

        # Weighted agent confidence
        agent_confidences = [r.confidence for r in successful]
        weighted_agent_conf = sum(agent_confidences) / len(agent_confidences)

        # Evidence quality: ratio of agents with non-empty evidence
        with_evidence = sum(1 for r in successful if r.evidence)
        evidence_quality = with_evidence / len(successful) if successful else 0.0

        # Agreement factor: all agents agree if they all have similar confidence
        if len(agent_confidences) >= 2:
            spread = max(agent_confidences) - min(agent_confidences)
            agreement_factor = max(0.0, 1.0 - spread)
        else:
            agreement_factor = 0.75

        # Penalize for failed agents
        failure_penalty = failed_count * 0.05

        final = (
            weighted_agent_conf * 0.50
            + evidence_quality * 0.25
            + agreement_factor * 0.15
            + intent_confidence * 0.10
            - failure_penalty
        )
        final = round(min(max(final, 0.0), 1.0), 3)

        factors: List[str] = []
        if weighted_agent_conf >= 0.75:
            factors.append("High agent confidence")
        if evidence_quality >= 0.75:
            factors.append("Strong evidence from multiple sources")
        if agreement_factor >= 0.75:
            factors.append("Agents are in agreement")
        if intent_confidence >= 0.75:
            factors.append("High intent detection confidence")
        if failed_count > 0:
            factors.append(f"{failed_count} agent(s) had insufficient data")
        if not factors:
            factors.append("Moderate confidence from available data")

        return {
            "confidence": final,
            "confidence_level": confidence_level(final).value,
            "factors": factors,
            "agent_count": len(successful),
            "failed_agent_count": failed_count,
        }
