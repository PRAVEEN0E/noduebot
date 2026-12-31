from typing import Any, Dict, List

from ..base.base_agent import BaseAgent
from ..base.agent_result import AgentResult, EvidenceItem
from ..base.agent_types import AgentStatus


class LearningAgent(BaseAgent):
    """
    Identifies knowledge gaps and weak subjects, then generates
    targeted learning resource recommendations.
    """

    name = "learning"
    supported_intents = [
        "subject_weakness", "learning_resources", "study_plan",
        "roadmap", "exam_preparation", "academic_performance",
    ]
    required_context = []
    priority = 2

    async def execute(self, context: Dict[str, Any]) -> AgentResult:
        """Identify weak areas and learning gaps from marks data."""
        marks: List[Dict] = context.get("marks", [])
        perf_result: Dict = context.get("_performance_result", {})

        # Use performance agent output if available, else compute from raw marks
        if perf_result:
            weak_subjects = perf_result.get("weak_subjects", [])
            subject_percentages = perf_result.get("subject_percentages", {})
        else:
            if not marks:
                return AgentResult(
                    agent=self.name,
                    status=AgentStatus.INSUFFICIENT_DATA,
                    reason="No marks data to identify learning gaps.",
                    confidence=0.0,
                )
            subject_totals: Dict[str, float] = {}
            subject_max: Dict[str, float] = {}
            for m in marks:
                subj = m.get("subject", "Unknown")
                subject_totals[subj] = subject_totals.get(subj, 0) + float(m.get("mark", 0))
                subject_max[subj] = subject_max.get(subj, 0) + float(m.get("maxMark", 100))
            subject_percentages = {
                s: round((subject_totals[s] / subject_max[s]) * 100, 2)
                for s in subject_totals if subject_max[s] > 0
            }
            weak_subjects = [s for s, p in subject_percentages.items() if p < 60.0]

        if not weak_subjects and not subject_percentages:
            return AgentResult(
                agent=self.name,
                status=AgentStatus.INSUFFICIENT_DATA,
                reason="Unable to determine weak subjects without marks data.",
                confidence=0.0,
            )

        # Priority sorted by ascending percentage
        prioritized = sorted(
            [(s, subject_percentages.get(s, 0)) for s in weak_subjects],
            key=lambda x: x[1],
        )

        evidence = [
            EvidenceItem(source="InternalMark", field=f"{s}.percentage", value=p)
            for s, p in prioritized
        ]

        learning_gaps = [
            {"subject": s, "percentage": p, "gap": round(60 - p, 2)}
            for s, p in prioritized
        ]

        confidence = 0.80 if prioritized else 0.40

        return AgentResult(
            agent=self.name,
            status=AgentStatus.SUCCESS,
            result={
                "weak_subjects": weak_subjects,
                "learning_gaps": learning_gaps,
                "priority_order": [s for s, _ in prioritized],
                "all_subject_percentages": subject_percentages,
            },
            confidence=confidence,
            evidence=evidence,
            reason=(
                f"Identified {len(weak_subjects)} weak subjects: {weak_subjects}. "
                f"Learning gaps sorted by severity."
            ),
        )
