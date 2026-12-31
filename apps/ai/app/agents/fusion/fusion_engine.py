from typing import Any, Dict, List

from ..base.agent_result import AgentResult, EvidenceItem
from ..base.agent_types import AgentStatus


class FusionEngine:
    """
    Merges multiple AgentResult objects into a unified intelligence state.
    Removes duplicate insights, resolves conflicts, and preserves evidence.
    """

    def fuse(self, agent_results: Dict[str, AgentResult]) -> Dict[str, Any]:
        """
        Fuse all successful agent results into a single coherent response.

        Returns:
            Unified dict with summary, insights, recommendations, risk, roadmap, evidence.
        """
        successful = {
            name: r for name, r in agent_results.items()
            if r.status == AgentStatus.SUCCESS
        }
        failed = {
            name: r for name, r in agent_results.items()
            if r.status != AgentStatus.SUCCESS
        }

        insights: List[str] = []
        all_evidence: List[EvidenceItem] = []
        recommendations: List[Dict] = []
        risk_info: Dict = {}
        roadmap_info: Dict = {}
        priority_subjects: List[str] = []
        supporting_agents: List[str] = list(successful.keys())

        for name, result in successful.items():
            # Collect evidence
            all_evidence.extend(result.evidence)

            if name == "performance":
                r = result.result
                if r.get("weak_subjects"):
                    insights.append(
                        f"Weak subjects: {', '.join(r['weak_subjects'])} "
                        f"(avg {r.get('overall_average_pct', 0):.1f}%)"
                    )
                declining = [s for s, t in r.get("trends", {}).items() if t == "declining"]
                if declining:
                    insights.append(f"Declining performance in: {', '.join(declining)}")

            elif name == "learning":
                r = result.result
                priority_subjects = r.get("priority_order", [])
                gaps = r.get("learning_gaps", [])
                if gaps:
                    top = gaps[0]
                    insights.append(
                        f"Highest priority: {top['subject']} ({top['percentage']}%)"
                    )

            elif name == "risk":
                risk_info = result.result
                level = risk_info.get("risk_level", "unknown")
                insights.append(f"Academic risk: {level.upper()} ({risk_info.get('risk_pct', 0):.1f}%)")

            elif name == "roadmap":
                roadmap_info = result.result

            elif name == "recommendation":
                recommendations = result.result.get("recommendations", [])

        # Deduplicate insights
        seen_insights = set()
        unique_insights = []
        for ins in insights:
            if ins not in seen_insights:
                seen_insights.add(ins)
                unique_insights.append(ins)

        # Deduplicate evidence by (source, field)
        seen_evidence = set()
        unique_evidence = []
        for ev in all_evidence:
            key = (ev.source, ev.field)
            if key not in seen_evidence:
                seen_evidence.add(key)
                unique_evidence.append(ev)

        # Summary
        if unique_insights:
            summary = " ".join(unique_insights[:3])
        elif failed:
            summary = f"Partial analysis completed. {len(failed)} agent(s) had insufficient data."
        else:
            summary = "Analysis complete. No significant issues detected."

        return {
            "summary": summary,
            "insights": unique_insights,
            "recommendations": recommendations,
            "risk": risk_info,
            "priority_subjects": priority_subjects[:5],
            "roadmap": roadmap_info,
            "evidence": [e.model_dump() for e in unique_evidence],
            "supporting_agents": supporting_agents,
            "failed_agents": {
                name: r.reason for name, r in failed.items()
            },
        }
