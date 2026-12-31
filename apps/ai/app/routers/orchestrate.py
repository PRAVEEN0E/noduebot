"""Internal research orchestration API; browser traffic uses the authenticated Node API."""
import time
from typing import Any
from fastapi import APIRouter
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool
from ..agents.coordinator.router import DynamicAgentRouter
from ..agents.coordinator.coordinator import AgentCoordinator
from ..agents.fusion.fusion_engine import FusionEngine
from ..agents.fusion.confidence_scorer import ConfidenceScorer
from ..agents.explainability.evidence_tracer import EvidenceTracer

router = APIRouter()


def classify_query(query: str):
    """Import ML dependencies only when inference is requested."""
    from ..models.intent_classifier import intent_classifier
    return intent_classifier.classify(query)


INTENT_ALIASES = {
    'ACADEMIC_QUERY': 'academic_performance', 'MARK_ANALYSIS': 'internal_marks',
    'ATTENDANCE_QUERY': 'attendance', 'STUDY_PLAN': 'study_plan',
    'EXAM_PREPARATION': 'exam_preparation', 'PERFORMANCE_ANALYSIS': 'academic_performance',
    'RESOURCE_RECOMMENDATION': 'learning_resources', 'ROADMAP_REQUEST': 'roadmap',
    'CAREER_GUIDANCE': 'roadmap', 'GENERAL_QUERY': 'general_academic_query',
}


class OrchestrateRequest(BaseModel):
    """Bounded request for server-to-server experiments."""
    query: str = Field(min_length=1, max_length=2000)
    context: dict[str, Any] = Field(default_factory=dict)


@router.post('/orchestrate')
async def orchestrate(request: OrchestrateRequest):
    """Classify, route, execute, and return traced research-agent results."""
    start = time.perf_counter()
    intent, confidence, secondary = await run_in_threadpool(classify_query, request.query)
    routing = DynamicAgentRouter().route(INTENT_ALIASES.get(intent, intent),
        [INTENT_ALIASES.get(item, item) for item in secondary], confidence, request.context)
    results = await AgentCoordinator().execute(routing['selected_agents'], request.context)
    fused = FusionEngine().fuse(results)
    scored = ConfidenceScorer().score(results, confidence)
    return {
        **fused, 'query': request.query, 'intent': intent,
        'selected_agents': list(results), 'skipped_agents': routing['skipped_agents'],
        'selection_scores': routing['selection_scores'], 'confidence': scored['confidence'],
        'confidence_level': scored['confidence_level'], 'confidence_factors': scored['factors'],
        'evidence_trace': EvidenceTracer().trace(fused['recommendations'], results, fused['evidence']),
        'processing': {'agent_count': len(results), 'successful_agents': len(fused['supporting_agents']),
            'total_latency_ms': round((time.perf_counter() - start) * 1000, 2),
            'intent': intent, 'intent_confidence': confidence},
    }
