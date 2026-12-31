from typing import Any, Dict, List

from ..base.base_agent import BaseAgent
from ..base.agent_result import AgentResult, EvidenceItem
from ..base.agent_types import AgentStatus


class RecommendationAgent(BaseAgent):
    """
    Aggregates evidence from other agents to produce a ranked
    list of actionable recommendations for the student.
    """

    name = "recommendation"
    supported_intents = [
        "recommendation", "learning_resources", "study_plan",
        "roadmap", "subject_weakness", "academic_performance",
    ]
    required_context = []
    priority = 4

    async def execute(self, context: Dict[str, Any]) -> AgentResult:
        """Generate ranked recommendations from available agent outputs."""
        perf_result: Dict = context.get("_performance_result", {})
        learning_result: Dict = context.get("_learning_result", {})
        marks: List[Dict] = context.get("marks", [])
        attendance: List[Dict] = context.get("attendance", [])

        if not perf_result and not learning_result and not marks:
            return AgentResult(
                agent=self.name,
                status=AgentStatus.INSUFFICIENT_DATA,
                reason="Insufficient data to generate recommendations.",
                confidence=0.0,
            )

        recommendations: List[Dict] = []
        evidence: List[EvidenceItem] = []

        # From learning gaps
        if learning_result:
            for gap in learning_result.get("learning_gaps", [])[:3]:
                subj = gap["subject"]
                pct = gap["percentage"]
                recommendations.append({
                    "priority": 1,
                    "action": f"Intensify revision for {subj}",
                    "reason": f"Current score is only {pct}% — below passing threshold",
                    "type": "study",
                    "subject": subj,
                })
                evidence.append(EvidenceItem(
                    source="LearningAgent", field=f"{subj}.percentage", value=pct
                ))

        # From performance trends
        if perf_result:
            for subj, trend in perf_result.get("trends", {}).items():
                if trend == "declining":
                    recommendations.append({
                        "priority": 2,
                        "action": f"Review recent topics in {subj}",
                        "reason": f"Your {subj} performance is declining",
                        "type": "review",
                        "subject": subj,
                    })
                    evidence.append(EvidenceItem(
                        source="PerformanceAgent", field=f"{subj}.trend", value="declining"
                    ))

        # Attendance warning
        if attendance:
            for a in attendance:
                if a.get("percentage", 100) < 75:
                    recommendations.append({
                        "priority": 1,
                        "action": f"Improve attendance in {a.get('subject', 'this subject')}",
                        "reason": f"Attendance is {a.get('percentage')}% — below minimum",
                        "type": "attendance",
                        "subject": a.get("subject", ""),
                    })
                    evidence.append(EvidenceItem(
                        source="Attendance",
                        field=f"{a.get('subject', '')}.percentage",
                        value=a.get("percentage"),
                    ))

        # Sort by priority
        recommendations.sort(key=lambda r: r["priority"])

        # Deduplicate by subject + action
        seen = set()
        unique_recs = []
        for r in recommendations:
            key = (r.get("subject"), r.get("type"))
            if key not in seen:
                seen.add(key)
                unique_recs.append(r)

        confidence = 0.78 if unique_recs else 0.30

        return AgentResult(
            agent=self.name,
            status=AgentStatus.SUCCESS,
            result={
                "recommendations": unique_recs[:6],
                "total_recommendations": len(unique_recs),
            },
            confidence=confidence,
            evidence=evidence,
            reason=f"Generated {len(unique_recs)} ranked recommendations.",
        )
