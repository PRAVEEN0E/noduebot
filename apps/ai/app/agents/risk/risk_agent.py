from typing import Any, Dict, List

from ..base.base_agent import BaseAgent
from ..base.agent_result import AgentResult, EvidenceItem
from ..base.agent_types import AgentStatus


class RiskAgent(BaseAgent):
    """
    Calculates an academic risk score from marks, attendance,
    and performance trends. Returns a risk level and key risk factors.
    """

    name = "risk"
    supported_intents = ["academic_risk", "attendance", "academic_performance"]
    required_context = []
    priority = 2

    # Weights for risk score components
    ATTENDANCE_WEIGHT = 0.35
    MARKS_WEIGHT = 0.45
    TREND_WEIGHT = 0.20

    async def execute(self, context: Dict[str, Any]) -> AgentResult:
        """Compute academic risk score from available context."""
        attendance: List[Dict] = context.get("attendance", [])
        marks: List[Dict] = context.get("marks", [])
        perf_result: Dict = context.get("_performance_result", {})

        if not attendance and not marks and not perf_result:
            return AgentResult(
                agent=self.name,
                status=AgentStatus.INSUFFICIENT_DATA,
                reason="Neither attendance nor marks data available to compute risk.",
                confidence=0.0,
            )

        evidence: List[EvidenceItem] = []
        risk_factors: List[str] = []
        risk_score = 0.0
        components_used = 0

        # Attendance risk (below 75% is at risk)
        if attendance:
            avg_attendance = sum(a.get("percentage", 100) for a in attendance) / len(attendance)
            at_risk_subjects = [a for a in attendance if a.get("percentage", 100) < 75]
            attendance_risk = max(0.0, (75 - avg_attendance) / 75)
            risk_score += attendance_risk * self.ATTENDANCE_WEIGHT
            components_used += 1
            evidence.append(EvidenceItem(
                source="Attendance",
                field="average_attendance",
                value=f"{avg_attendance:.1f}%",
            ))
            if at_risk_subjects:
                risk_factors.append(f"Low attendance in {len(at_risk_subjects)} subject(s)")

        # Marks risk
        marks_pct_list: List[float] = []
        if perf_result:
            marks_pct_list = list(perf_result.get("subject_percentages", {}).values())
            trends = perf_result.get("trends", {})
        elif marks:
            subject_totals: Dict[str, float] = {}
            subject_max: Dict[str, float] = {}
            for m in marks:
                s = m.get("subject", "?")
                subject_totals[s] = subject_totals.get(s, 0) + float(m.get("mark", 0))
                subject_max[s] = subject_max.get(s, 0) + float(m.get("maxMark", 100))
            marks_pct_list = [
                (subject_totals[s] / subject_max[s]) * 100
                for s in subject_totals if subject_max[s] > 0
            ]
            trends = {}

        if marks_pct_list:
            avg_pct = sum(marks_pct_list) / len(marks_pct_list)
            marks_risk = max(0.0, (60 - avg_pct) / 60)
            risk_score += marks_risk * self.MARKS_WEIGHT
            components_used += 1
            evidence.append(EvidenceItem(
                source="InternalMark",
                field="average_percentage",
                value=f"{avg_pct:.1f}%",
            ))
            if avg_pct < 40:
                risk_factors.append("Critically low average marks")
            elif avg_pct < 60:
                risk_factors.append("Below-passing average marks")

        # Trend risk
        if perf_result:
            declining = sum(1 for t in perf_result.get("trends", {}).values() if t == "declining")
            if declining > 0:
                trend_risk = min(1.0, declining / max(len(perf_result.get("trends", {})), 1))
                risk_score += trend_risk * self.TREND_WEIGHT
                components_used += 1
                risk_factors.append(f"Declining performance in {declining} subject(s)")
                evidence.append(EvidenceItem(
                    source="PerformanceAgent",
                    field="declining_subjects",
                    value=declining,
                ))

        # Normalize if fewer than all components used
        if components_used > 0:
            risk_score = min(risk_score / (components_used / 3), 1.0)

        # Risk level
        if risk_score >= 0.70:
            risk_level = "critical"
        elif risk_score >= 0.45:
            risk_level = "high"
        elif risk_score >= 0.25:
            risk_level = "moderate"
        else:
            risk_level = "low"

        confidence = 0.80 if components_used >= 2 else 0.55

        return AgentResult(
            agent=self.name,
            status=AgentStatus.SUCCESS,
            result={
                "risk_score": round(risk_score, 3),
                "risk_level": risk_level,
                "risk_factors": risk_factors,
                "risk_pct": round(risk_score * 100, 1),
            },
            confidence=confidence,
            evidence=evidence,
            reason=(
                f"Academic risk level: {risk_level} ({risk_score*100:.1f}%). "
                f"Factors: {risk_factors}."
            ),
        )
