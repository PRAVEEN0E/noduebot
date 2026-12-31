"""
Sprint 3 Agent Unit Tests
Tests router, agents, fusion, and confidence scorer without loading heavy ML models.
"""
import asyncio
import pytest
from app.agents.coordinator.router import DynamicAgentRouter
from app.agents.fusion.fusion_engine import FusionEngine
from app.agents.fusion.confidence_scorer import ConfidenceScorer
from app.agents.base.agent_result import AgentResult, EvidenceItem
from app.agents.base.agent_types import AgentStatus
from app.agents.performance.performance_agent import PerformanceAgent
from app.agents.risk.risk_agent import RiskAgent
from app.agents.learning.learning_agent import LearningAgent
from app.agents.explainability.evidence_tracer import EvidenceTracer

# ─── Test Data ────────────────────────────────────────────
SAMPLE_MARKS = [
    {"subject": "Math", "mark": 18, "maxMark": 50, "assessmentType": "CAT1"},
    {"subject": "Math", "mark": 14, "maxMark": 50, "assessmentType": "CAT2"},
    {"subject": "DBMS", "mark": 35, "maxMark": 50, "assessmentType": "CAT1"},
    {"subject": "OS",   "mark": 42, "maxMark": 50, "assessmentType": "CAT1"},
]
SAMPLE_ATTENDANCE = [
    {"subject": "DBMS", "percentage": 68},
    {"subject": "Math", "percentage": 85},
]


# ─── Router Tests ─────────────────────────────────────────
class TestDynamicAgentRouter:
    def setup_method(self):
        self.router = DynamicAgentRouter()

    def test_selects_performance_for_academic_performance(self):
        result = self.router.route("academic_performance", [], 0.9, {"marks": SAMPLE_MARKS})
        assert "performance" in result["selected_agents"]

    def test_selects_risk_for_academic_risk(self):
        result = self.router.route("academic_risk", [], 0.85, {"marks": SAMPLE_MARKS, "attendance": SAMPLE_ATTENDANCE})
        assert "risk" in result["selected_agents"]

    def test_selects_roadmap_for_study_plan(self):
        result = self.router.route("study_plan", [], 0.8, {"marks": SAMPLE_MARKS})
        assert "roadmap" in result["selected_agents"]

    def test_skips_assignment_when_no_assignment_context(self):
        result = self.router.route("academic_performance", [], 0.9, {"marks": SAMPLE_MARKS})
        # assignment agent should score low for academic_performance without assignment context
        assert result["selection_scores"].get("assignment", 0) < 0.55 or "assignment" not in result["selected_agents"]

    def test_returns_selection_scores(self):
        result = self.router.route("subject_weakness", [], 0.75, {"marks": SAMPLE_MARKS})
        assert "selection_scores" in result
        assert all(0.0 <= v <= 1.0 for v in result["selection_scores"].values())

    def test_returns_reasoning_string(self):
        result = self.router.route("attendance", [], 0.8, {"attendance": SAMPLE_ATTENDANCE})
        assert isinstance(result["reasoning"], str)
        assert len(result["reasoning"]) > 0


# ─── Performance Agent Tests ──────────────────────────────
class TestPerformanceAgent:
    def test_returns_insufficient_data_with_no_marks(self):
        agent = PerformanceAgent()
        result = asyncio.run(agent.execute({}))
        assert result.status == AgentStatus.INSUFFICIENT_DATA

    def test_detects_weak_subjects(self):
        agent = PerformanceAgent()
        result = asyncio.run(agent.execute({"marks": SAMPLE_MARKS}))
        assert result.status == AgentStatus.SUCCESS
        assert "Math" in result.result["weak_subjects"]

    def test_detects_declining_trend(self):
        agent = PerformanceAgent()
        result = asyncio.run(agent.execute({"marks": SAMPLE_MARKS}))
        # Math goes from 18 to 14 = declining
        assert result.result["trends"].get("Math") == "declining"

    def test_confidence_in_range(self):
        agent = PerformanceAgent()
        result = asyncio.run(agent.execute({"marks": SAMPLE_MARKS}))
        assert 0.0 <= result.confidence <= 1.0

    def test_evidence_not_empty(self):
        agent = PerformanceAgent()
        result = asyncio.run(agent.execute({"marks": SAMPLE_MARKS}))
        assert len(result.evidence) > 0


# ─── Risk Agent Tests ─────────────────────────────────────
class TestRiskAgent:
    def test_returns_insufficient_data_with_empty_context(self):
        agent = RiskAgent()
        result = asyncio.run(agent.execute({}))
        assert result.status == AgentStatus.INSUFFICIENT_DATA

    def test_flags_low_attendance(self):
        agent = RiskAgent()
        result = asyncio.run(agent.execute({"attendance": SAMPLE_ATTENDANCE}))
        assert result.status == AgentStatus.SUCCESS
        assert any("attendance" in f.lower() for f in result.result.get("risk_factors", []))

    def test_risk_score_between_0_and_1(self):
        agent = RiskAgent()
        result = asyncio.run(agent.execute({"marks": SAMPLE_MARKS, "attendance": SAMPLE_ATTENDANCE}))
        assert 0.0 <= result.result["risk_score"] <= 1.0

    def test_risk_level_is_valid(self):
        agent = RiskAgent()
        result = asyncio.run(agent.execute({"marks": SAMPLE_MARKS}))
        assert result.result["risk_level"] in ("critical", "high", "moderate", "low")


# ─── Fusion Engine Tests ──────────────────────────────────
class TestFusionEngine:
    def setup_method(self):
        self.engine = FusionEngine()

    def _make_result(self, agent: str, result: dict, confidence: float = 0.8) -> AgentResult:
        return AgentResult(
            agent=agent,
            status=AgentStatus.SUCCESS,
            result=result,
            confidence=confidence,
            evidence=[EvidenceItem(source="Test", field="f", value=1)],
            reason="test",
        )

    def test_fuse_returns_summary(self):
        results = {
            "performance": self._make_result("performance", {
                "weak_subjects": ["Math"], "overall_average_pct": 55.0,
                "trends": {"Math": "declining"}, "total_assessments": 2,
                "subject_percentages": {"Math": 55},
            }),
        }
        fused = self.engine.fuse(results)
        assert "summary" in fused
        assert isinstance(fused["summary"], str)

    def test_fuse_deduplicates_insights(self):
        results = {
            "performance": self._make_result("performance", {
                "weak_subjects": ["Math"], "overall_average_pct": 55,
                "trends": {"Math": "declining"}, "total_assessments": 2,
                "subject_percentages": {"Math": 55},
            }),
        }
        fused = self.engine.fuse(results)
        # No duplicates in insights
        assert len(fused["insights"]) == len(set(fused["insights"]))

    def test_failed_agents_in_output(self):
        results = {
            "assignment": AgentResult(
                agent="assignment", status=AgentStatus.INSUFFICIENT_DATA, reason="No data"
            )
        }
        fused = self.engine.fuse(results)
        assert "assignment" in fused["failed_agents"]


# ─── Confidence Scorer Tests ──────────────────────────────
class TestConfidenceScorer:
    def setup_method(self):
        self.scorer = ConfidenceScorer()

    def test_returns_confidence_between_0_and_1(self):
        results = {
            "performance": AgentResult(
                agent="performance", status=AgentStatus.SUCCESS,
                confidence=0.85, reason="ok",
                evidence=[EvidenceItem(source="InternalMark", field="Math.CAT1", value=18)],
            )
        }
        out = self.scorer.score(results, 0.9)
        assert 0.0 <= out["confidence"] <= 1.0

    def test_no_successful_agents_returns_very_low(self):
        results = {
            "performance": AgentResult(
                agent="performance", status=AgentStatus.INSUFFICIENT_DATA, reason="no data"
            )
        }
        out = self.scorer.score(results, 0.5)
        assert out["confidence"] <= 0.15

    def test_confidence_level_present(self):
        results = {
            "performance": AgentResult(
                agent="performance", status=AgentStatus.SUCCESS, confidence=0.9, reason="ok"
            )
        }
        out = self.scorer.score(results, 0.9)
        assert out["confidence_level"] in ("high", "medium", "low", "very_low")

    def test_factors_list_not_empty(self):
        results = {
            "performance": AgentResult(
                agent="performance", status=AgentStatus.SUCCESS, confidence=0.8, reason="ok",
                evidence=[EvidenceItem(source="S", field="f", value=1)],
            )
        }
        out = self.scorer.score(results, 0.85)
        assert len(out["factors"]) > 0


# ─── Evidence Tracer Tests ────────────────────────────────
class TestEvidenceTracer:
    def setup_method(self):
        self.tracer = EvidenceTracer()

    def test_traces_recommendation_to_evidence(self):
        recs = [{"action": "Study Math", "reason": "Low score", "subject": "Math", "type": "study", "priority": 1}]
        agent_results = {
            "performance": AgentResult(
                agent="performance", status=AgentStatus.SUCCESS,
                result={"weak_subjects": ["Math"], "subject_percentages": {"Math": 36}, "trends": {}},
                confidence=0.8, reason="ok",
            )
        }
        fused_ev = [{"source": "InternalMark", "field": "Math.CAT2", "value": "18/50"}]
        traced = self.tracer.trace(recs, agent_results, fused_ev)
        assert len(traced) == 1
        assert traced[0]["recommendation"] == "Study Math"
        assert len(traced[0]["evidence_chain"]) > 0

    def test_empty_recommendations_returns_empty(self):
        traced = self.tracer.trace([], {}, [])
        assert traced == []
