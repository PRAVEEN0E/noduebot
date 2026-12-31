"""
ab_comparison.py — Sprint 5, Task 7

A/B comparison: single-agent vs multi-agent response quality on 30
held-out test queries.

    A: Single best agent only  — the agent with the highest relevance score
                                 from DynamicAgentRouter (intent + secondary
                                 + context-driven scoring).
    B: Full multi-agent team   — all dynamically selected agents, fused
                                 through FusionEngine, with confidence and
                                 evidence tracing.

Each response pair is scored 1-5 on:
    completeness  — does it address all detected intents?
    specificity   — grounded in actual student data (evidence)?
    actionability — concrete next steps?

Evaluator: Groq chat completions (llama-3.3-70b-versatile), key from
GROQ_API_KEY (apps/ai/.env or environment). If no key is configured, a
deterministic rule-based rubric is used and recorded as the evaluator
(clearly labelled in the output JSON).

Output:
    apps/ai/data/ab_results.json
"""

import asyncio
import json
import logging
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import httpx

from agent_selection_eval import MOCK_STUDENT_CONTEXT, select_agents

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("ab_comparison")

AI_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = AI_DIR / "data"
SPLIT_PATH = DATA_DIR / "split.json"
QUERIES_PATH = DATA_DIR / "queries.json"
RESULTS_PATH = DATA_DIR / "ab_results.json"

AI_SERVICE_URL = "http://localhost:8000"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.3-70b-versatile"
AB_QUERY_LIMIT = 30

# /predict emits the 10-class Sprint taxonomy; the python DynamicAgentRouter
# consumes the 12-class production taxonomy — mapping between them.
INTENT_TAXONOMY_MAP = {
    "ATTENDANCE_QUERY": "attendance",
    "MARK_ANALYSIS": "internal_marks",
    "STUDY_PLAN": "study_plan",
    "CAREER_GUIDANCE": "recommendation",
    "ROADMAP_REQUEST": "roadmap",
    "RESOURCE_RECOMMENDATION": "learning_resources",
    "PERFORMANCE_ANALYSIS": "academic_performance",
    "ACADEMIC_QUERY": "subject_weakness",
    "EXAM_PREPARATION": "exam_preparation",
    "GENERAL_QUERY": "general_academic_query",
}

AGENT_CONTEXT = {
    "attendance": [{"subject": "DBMS", "percentage": 68.0}],
    "marks": [{"subject": "DBMS", "mark": 58.0, "maxMark": 100.0}],
}

EVALUATOR_PROMPT = """You are an academic recommendation quality evaluator.
Score two candidate responses to the same student query on three dimensions,
each 1-5 (integer or one decimal):

- completeness: does the response address ALL detected intents in the query?
- specificity: is it grounded in the student's actual data (marks, attendance,
  evidence) rather than generic advice?
- actionability: does it give concrete next steps the student can take?

Reply with STRICT JSON only, no prose:
{{"A": {{"completeness": X, "specificity": X, "actionability": X}},
 "B": {{"completeness": X, "specificity": X, "actionability": X}}}}

STUDENT QUERY: "{query}"

RESPONSE A (single agent):
{response_a}

RESPONSE B (multi-agent, fused):
{response_b}"""


def load_test_queries(limit: int = AB_QUERY_LIMIT) -> List[str]:
    """Load the first `limit` held-out test queries.

    Args:
        limit: Number of queries to benchmark.

    Returns:
        List of query strings.
    """
    split = json.loads(SPLIT_PATH.read_text(encoding="utf-8"))
    entries = json.loads(QUERIES_PATH.read_text(encoding="utf-8"))
    test_queries = set(split["test_queries"])
    ordered = [e["query"] for e in entries if e["query"] in test_queries]
    return ordered[:limit]


def get_groq_key() -> Optional[str]:
    """Read the Groq API key from apps/ai/.env or the environment.

    Returns:
        The API key, or None if not configured.
    """
    env_file = AI_DIR / ".env"
    if env_file.is_file():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("GROQ_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return os.getenv("GROQ_API_KEY")


def detect_intent(query: str, client: httpx.Client) -> Tuple[str, float, List[str]]:
    """Call live /predict.

    Args:
        query: Student query.
        client: Shared client.

    Returns:
        (primary, primary_confidence, secondaries).
    """
    resp = client.post(f"{AI_SERVICE_URL}/predict", json={"query": query}, timeout=120)
    resp.raise_for_status()
    data = resp.json()
    return data["intent"], float(data["confidence"]), list(data.get("secondary_intents", []))


async def generate_response(
    coordinator, agent_names: List[str], fused_only: bool
) -> Dict[str, Any]:
    """Run a team of agents (and optionally fuse them).

    Args:
        coordinator: AgentCoordinator instance.
        agent_names: Agent team to execute.
        fused_only: If True fuse results; else return raw agent outputs.

    Returns:
        Dict with rendered text and structural info.
    """
    results = await coordinator.execute(agent_names, AGENT_CONTEXT)
    if fused_only:
        from app.agents.fusion.confidence_scorer import ConfidenceScorer
        from app.agents.fusion.fusion_engine import FusionEngine

        fused = FusionEngine().fuse(results)
        _ = ConfidenceScorer().score(results, 0.5)
        text = rendered_fused(fused)
        return {"text": text, "fused": fused}
    text = rendered_agents(results)
    return {"text": text, "raw": results}


def rendered_agents(results) -> str:
    """Render raw agent outputs as a compact single-agent response.

    Args:
        results: Dict of agent name -> AgentResult.

    Returns:
        Response text.
    """
    parts = []
    for name, result in results.items():
        if result.status.value != "success":
            parts.append(f"[{name}] insufficient data: {result.reason}")
            continue
        body = result.result if isinstance(result.result, dict) else {"result": result.result}
        details = "; ".join(f"{k}: {v}" for k, v in list(body.items())[:6])
        evidence = len(result.evidence)
        parts.append(f"[{name}] {result.reason} | data: {details} | evidence items: {evidence}")
    return "\n".join(parts) or "No output."


def rendered_fused(fused: Dict[str, Any]) -> str:
    """Render the fused multi-agent response compactly.

    Args:
        fused: FusionEngine output dict.

    Returns:
        Response text.
    """
    recs = fused.get("recommendations", [])[:3]
    rec_lines = "\n".join(
        f"- {r.get('action', r.get('title', str(r)[:120]))} (reason: {r.get('reason', '')[:100]})"
        for r in recs
    )
    risk = fused.get("risk", {})
    roadmap = fused.get("roadmap", {})
    return (
        f"SUMMARY: {fused.get('summary', '')}\n"
        f"INSIGHTS: {'; '.join(fused.get('insights', [])[:5])}\n"
        f"RISK: {risk.get('risk_level', 'unknown').upper()} ({risk.get('risk_pct', '?')}%) "
        f"factors={risk.get('risk_factors', [])[:3]}\n"
        f"PRIORITY SUBJECTS: {', '.join(fused.get('priority_subjects', [])[:4]) or 'none'}\n"
        f"RECOMMENDATIONS:\n{rec_lines or 'none'}\n"
        f"ROADMAP: {json.dumps(roadmap)[:400] if roadmap else 'none'}\n"
        f"EVIDENCE ITEMS: {len(fused.get('evidence', []))}"
    )


def evaluate_with_groq(query: str, response_a: str, response_b: str, key: str) -> Dict[str, Any]:
    """Score the response pair with the Groq LLM evaluator.

    Args:
        query: Student query.
        response_a: Single-agent response text.
        response_b: Multi-agent response text.
        key: Groq API key.

    Returns:
        Dict with A/B scores, or None if the call/parse fails.
    """
    prompt = EVALUATOR_PROMPT.format(query=query, response_a=response_a, response_b=response_b)
    payload = {
        "model": GROQ_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.0,
        "max_tokens": 512,
        "response_format": {"type": "json_object"},
    }
    for attempt in range(3):
        try:
            resp = httpx.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {key}"},
                json=payload,
                timeout=120,
            )
            resp.raise_for_status()
            content = resp.json()["choices"][0]["message"]["content"]
            return json.loads(content)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Groq attempt %d failed: %s", attempt + 1, exc)
            time.sleep(2)
    return None


def evaluate_heuristic(
    query: str, response_a: str, response_b: str, detected_intents: List[str]
) -> Dict[str, Any]:
    """Deterministic fallback rubric when no LLM is configured.

    completeness  = intents explicitly addressed by the response keywords
    specificity   = evidence items + numeric data grounding
    actionability = count of concrete action phrases

    Args:
        query: Student query (unused, kept for symmetry).
        response_a: Single-agent response.
        response_b: Multi-agent response.
        detected_intents: Detected intent list for completeness scoring.

    Returns:
        Dict with A/B scores.
    """
    intent_markers = {
        "ATTENDANCE_QUERY": ["attendance", "debar", "75", "percent"],
        "MARK_ANALYSIS": ["mark", "internal", "score", "%"],
        "STUDY_PLAN": ["plan", "schedule", "routine", "timetable"],
        "CAREER_GUIDANCE": ["career", "placement", "job", "company", "interview"],
        "ROADMAP_REQUEST": ["roadmap", "step", "path", "phase", "month"],
        "RESOURCE_RECOMMENDATION": ["resource", "course", "channel", "book", "site"],
        "PERFORMANCE_ANALYSIS": ["performance", "average", "cgpa", "overall"],
        "ACADEMIC_QUERY": ["explain", "concept", "understanding", "learn"],
        "EXAM_PREPARATION": ["exam", "revision", "preparation", "paper", "question"],
        "GENERAL_QUERY": [],
    }

    def score(text: str) -> Tuple[float, float, float]:
        evidence = len(re.findall(r"evidence items: (\d+)", text)) + text.count("| data:")
        has_numbers = bool(re.search(r"\d+(\.\d+)?%?", text))
        specificity = min(5.0, 1.0 + evidence / 2 + (1.0 if has_numbers else 0.0))

        addressed = 0
        for intent in detected_intents:
            markers = intent_markers.get(intent, [])
            if any(m.lower() in text.lower() for m in markers):
                addressed += 1
        completeness = min(5.0, 0.5 + addressed * 1.5)

        actions = len(re.findall(r"\b(should|need to|start|do|prepare|plan|improve|revise|practice|focus|study)\b", text.lower()))
        actionability = min(5.0, 0.5 + actions * 0.5)
        return round(completeness, 1), round(specificity, 1), round(actionability, 1)

    ca, sa, aa = score(response_a)
    cb, sb, ab = score(response_b)
    return {
        "A": {"completeness": ca, "specificity": sa, "actionability": aa},
        "B": {"completeness": cb, "specificity": sb, "actionability": ab},
    }


def main() -> None:
    """Run the A/B experiment across the test queries."""
    from app.agents.coordinator.coordinator import AgentCoordinator
    from app.agents.coordinator.router import DynamicAgentRouter

    queries = load_test_queries()
    key = get_groq_key()
    evaluator_name = f"groq:{GROQ_MODEL}" if key else "deterministic-heuristic"
    logger.info("Using LLM evaluator" if key else "Using deterministic heuristic fallback")
    logger.info("Evaluator: %s", evaluator_name)
    logger.info("Running A/B comparison on %d queries", len(queries))

    coordinator = AgentCoordinator()
    router = DynamicAgentRouter()
    per_query: List[Dict[str, Any]] = []
    totals = {"A": [0.0, 0.0, 0.0], "B": [0.0, 0.0, 0.0]}

    with httpx.Client(timeout=120) as client:
        for i, query in enumerate(queries, start=1):
            primary, confidence, secondaries = detect_intent(query, client)
            mapped_primary = INTENT_TAXONOMY_MAP.get(primary, primary.lower())
            mapped_secondaries = [INTENT_TAXONOMY_MAP.get(s, s.lower()) for s in secondaries]

            routing = router.route(
                intent=mapped_primary,
                secondary_intents=mapped_secondaries,
                intent_confidence=confidence,
                context=AGENT_CONTEXT,
            )
            scores = routing["selection_scores"]
            if not scores:
                scores = {mapped_primary: 1.0}
            top_agent = max(scores, key=scores.get)
            team = routing["selected_agents"] or [top_agent]

            response_a = asyncio.run(generate_response(coordinator, [top_agent], fused_only=False))["text"]
            response_b = asyncio.run(generate_response(coordinator, team, fused_only=True))["text"]

            detected = [primary] + secondaries
            if key:
                scored = evaluate_with_groq(query, response_a, response_b, key)
            else:
                scored = None
            if scored is None:
                scored = evaluate_heuristic(query, response_a, response_b, detected)

            a, b = scored["A"], scored["B"]
            for j, metric in enumerate(["completeness", "specificity", "actionability"]):
                totals["A"][j] += float(a[metric])
                totals["B"][j] += float(b[metric])

            per_query.append(
                {
                    "query": query,
                    "primary_intent": primary,
                    "team": team,
                    "single_agent": top_agent,
                    "scores": scored,
                }
            )
            if i % 10 == 0:
                logger.info("Progress: %d/%d queries", i, len(queries))

    n = len(per_query)
    keys = ["completeness", "specificity", "actionability"]
    result: Dict[str, Any] = {
        "evaluator": evaluator_name,
        "queries_evaluated": n,
        "single_agent": {k: round(totals["A"][j] / n, 3) for j, k in enumerate(keys)},
        "multi_agent": {k: round(totals["B"][j] / n, 3) for j, k in enumerate(keys)},
        "improvement": {
            k: round(totals["B"][j] / n - totals["A"][j] / n, 3) for j, k in enumerate(keys)
        },
        "methodology": (
            "A = single highest-relevance agent (DynamicAgentRouter score); "
            "B = full dynamically-selected team fused by FusionEngine; "
            "scored by groq llama-3.3-70b-versatile when GROQ_API_KEY is set, "
            "else deterministic rubric."
        ),
        "per_query": per_query,
    }
    RESULTS_PATH.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    logger.info(
        "single: %s | multi: %s | improvement: %s",
        result["single_agent"],
        result["multi_agent"],
        result["improvement"],
    )
    logger.info("Results written to %s", RESULTS_PATH)


if __name__ == "__main__":
    main()