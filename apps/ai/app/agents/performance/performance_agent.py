import time
from typing import Any, Dict, List

from ..base.base_agent import BaseAgent
from ..base.agent_result import AgentResult, EvidenceItem
from ..base.agent_types import AgentStatus


class PerformanceAgent(BaseAgent):
    """
    Analyzes student marks data to detect performance trends,
    calculate academic performance indicators, and compare
    recent vs previous assessment performance.
    """

    name = "performance"
    supported_intents = [
        "academic_performance", "internal_marks", "subject_weakness",
        "academic_risk", "study_plan",
    ]
    required_context = []  # gracefully handles missing data
    priority = 1

    async def execute(self, context: Dict[str, Any]) -> AgentResult:
        """Analyze marks data from context and detect performance trends."""
        marks: List[Dict] = context.get("marks", [])

        if not marks:
            return AgentResult(
                agent=self.name,
                status=AgentStatus.INSUFFICIENT_DATA,
                reason="No marks data available to analyze performance.",
                confidence=0.0,
            )

        # Group marks by subject
        subject_marks: Dict[str, List[float]] = {}
        subject_max: Dict[str, float] = {}
        evidence: List[EvidenceItem] = []

        for m in marks:
            subj = m.get("subject", "Unknown")
            mark = float(m.get("mark", 0))
            max_mark = float(m.get("maxMark", 100))
            subject_marks.setdefault(subj, []).append(mark)
            subject_max[subj] = max_mark
            evidence.append(EvidenceItem(
                source="InternalMark",
                field=f"{subj}.{m.get('assessmentType', 'mark')}",
                value=f"{mark}/{max_mark}",
            ))

        # Calculate percentages per subject
        subject_percentages: Dict[str, float] = {}
        for subj, marks_list in subject_marks.items():
            total = sum(marks_list)
            max_t = subject_max.get(subj, 100) * len(marks_list)
            subject_percentages[subj] = round((total / max_t) * 100, 2) if max_t > 0 else 0.0

        # Detect trends (declining if last mark < first mark)
        trends: Dict[str, str] = {}
        for subj, marks_list in subject_marks.items():
            if len(marks_list) >= 2:
                if marks_list[-1] < marks_list[0]:
                    trends[subj] = "declining"
                elif marks_list[-1] > marks_list[0]:
                    trends[subj] = "improving"
                else:
                    trends[subj] = "stable"
            else:
                trends[subj] = "insufficient_data"

        # Overall average
        if subject_percentages:
            overall_avg = round(sum(subject_percentages.values()) / len(subject_percentages), 2)
        else:
            overall_avg = 0.0

        # Weak subjects: below 60%
        weak_subjects = [s for s, p in subject_percentages.items() if p < 60.0]

        confidence = 0.85 if len(marks) >= 3 else 0.55

        return AgentResult(
            agent=self.name,
            status=AgentStatus.SUCCESS,
            result={
                "overall_average_pct": overall_avg,
                "subject_percentages": subject_percentages,
                "trends": trends,
                "weak_subjects": weak_subjects,
                "total_assessments": len(marks),
            },
            confidence=confidence,
            evidence=evidence,
            reason=(
                f"Analyzed {len(marks)} assessments across {len(subject_marks)} subjects. "
                f"Overall average: {overall_avg}%. Weak subjects: {weak_subjects}."
            ),
        )
