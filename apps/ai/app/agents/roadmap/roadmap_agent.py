from typing import Any, Dict, List

from ..base.base_agent import BaseAgent
from ..base.agent_result import AgentResult, EvidenceItem
from ..base.agent_types import AgentStatus


class RoadmapAgent(BaseAgent):
    """
    Generates a structured study roadmap, prioritizing subjects
    and topics based on weakness severity and exam proximity.
    """

    name = "roadmap"
    supported_intents = ["roadmap", "study_plan", "exam_preparation", "subject_weakness"]
    required_context = []
    priority = 3

    async def execute(self, context: Dict[str, Any]) -> AgentResult:
        """Build a prioritized study roadmap from marks and learning data."""
        learning_result: Dict = context.get("_learning_result", {})
        marks: List[Dict] = context.get("marks", [])

        if not learning_result and not marks:
            return AgentResult(
                agent=self.name,
                status=AgentStatus.INSUFFICIENT_DATA,
                reason="No marks or learning data available to generate roadmap.",
                confidence=0.0,
            )

        # Get prioritized subjects from learning agent if available
        if learning_result:
            priority_subjects = learning_result.get("priority_order", [])
            subject_percentages = learning_result.get("all_subject_percentages", {})
        else:
            subject_totals: Dict[str, float] = {}
            subject_max: Dict[str, float] = {}
            for m in marks:
                s = m.get("subject", "Unknown")
                subject_totals[s] = subject_totals.get(s, 0) + float(m.get("mark", 0))
                subject_max[s] = subject_max.get(s, 0) + float(m.get("maxMark", 100))
            subject_percentages = {
                s: round((subject_totals[s] / subject_max[s]) * 100, 2)
                for s in subject_totals if subject_max[s] > 0
            }
            priority_subjects = sorted(subject_percentages, key=lambda s: subject_percentages[s])

        if not priority_subjects:
            priority_subjects = list(subject_percentages.keys())

        # Assign weekly study allocation (more time for weaker subjects)
        total_subjects = len(priority_subjects)
        roadmap_weeks: List[Dict] = []
        for i, subj in enumerate(priority_subjects):
            week_num = i + 1
            pct = subject_percentages.get(subj, 50)
            hours_per_day = 3 if pct < 40 else (2 if pct < 60 else 1)
            roadmap_weeks.append({
                "week": week_num,
                "subject": subj,
                "current_score_pct": pct,
                "focus": "intensive" if pct < 40 else ("moderate" if pct < 60 else "light"),
                "recommended_hours_per_day": hours_per_day,
                "goals": [
                    f"Complete all pending topics in {subj}",
                    f"Practice past assessments for {subj}",
                    f"Target ≥60% in next {subj} assessment",
                ],
            })

        evidence = [
            EvidenceItem(source="LearningAgent", field=f"{s}.priority_rank", value=i + 1)
            for i, s in enumerate(priority_subjects[:5])
        ]

        confidence = 0.75 if len(priority_subjects) >= 2 else 0.50

        return AgentResult(
            agent=self.name,
            status=AgentStatus.SUCCESS,
            result={
                "total_weeks": len(roadmap_weeks),
                "priority_subjects": priority_subjects,
                "roadmap": roadmap_weeks,
            },
            confidence=confidence,
            evidence=evidence,
            reason=(
                f"Generated {len(roadmap_weeks)}-week roadmap prioritizing "
                f"{priority_subjects[:3]} based on performance gaps."
            ),
        )
