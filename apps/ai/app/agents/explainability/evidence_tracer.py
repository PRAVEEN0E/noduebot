from typing import Any, Dict, List


class EvidenceTracer:
    """
    Traces each recommendation back to its source student data,
    building a chain of evidence for explainability.
    """

    def trace(
        self,
        recommendations: List[Dict[str, Any]],
        agent_results: Dict[str, Any],
        fused_evidence: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        """
        For each recommendation, build an evidence chain.

        Returns:
            List of dicts with recommendation text + evidence_chain.
        """
        traced: List[Dict] = []

        for rec in recommendations[:6]:
            subject = rec.get("subject", "")
            rec_type = rec.get("type", "")
            chain: List[Dict] = []

            # Find relevant evidence for this recommendation
            for ev in fused_evidence:
                ev_field: str = ev.get("field", "")
                if subject and subject.lower() in ev_field.lower():
                    chain.append({
                        "source": ev.get("source"),
                        "field": ev.get("field"),
                        "value": ev.get("value"),
                    })

            # Add agent findings as evidence
            for agent_name, agent_result in agent_results.items():
                if hasattr(agent_result, "result"):
                    r = agent_result.result
                    if agent_name == "performance" and subject in r.get("weak_subjects", []):
                        chain.append({
                            "source": "PerformanceAgent",
                            "finding": f"{subject} is a weak subject",
                            "value": r.get("subject_percentages", {}).get(subject),
                        })
                    elif agent_name == "risk" and rec_type == "attendance":
                        chain.append({
                            "source": "RiskAgent",
                            "finding": f"Risk level: {r.get('risk_level')}",
                            "value": r.get("risk_factors"),
                        })

            traced.append({
                "recommendation": rec.get("action", ""),
                "reason": rec.get("reason", ""),
                "evidence_chain": chain[:5],  # Cap at 5 items
            })

        return traced
