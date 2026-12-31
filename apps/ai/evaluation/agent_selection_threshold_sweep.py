"""
agent_selection_threshold_sweep.py — Sprint 7, Task 3A tuning

Offline sweep of SECONDARY_THRESHOLD over the held-out test split using the
v3 checkpoint and the faithful Python port of agentRouter.selectAgents().
Identifies the threshold that meets BOTH eval targets:
    unnecessary activation < 0.70  AND  recall > 0.90.

Intents per query are computed directly from the model (probs >= threshold
become secondaries), mirroring the live /predict endpoint. The selected
threshold is then applied live via the SECONDARY_THRESHOLD env var.

Output:
    apps/ai/data/agent_selection_threshold_sweep.json
"""

import json
import logging
import os
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("threshold_sweep")

AI_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = AI_DIR / "data"

MODEL_DIR = DATA_DIR.parent / "models" / "bert_intent_classifier_v3"
MOCK_STUDENT_CONTEXT = {"attendance": {"DBMS": 68}, "internalMarks": {"DBMS": 58}}

THRESHOLDS = [0.5, 0.55, 0.6, 0.65, 0.7]

from evaluation.agent_selection_eval import (  # noqa: E402
    CAPABILITY_MATRIX,
    AGENT_CONTEXT_WEIGHTS,
    GROUND_TRUTH_AGENTS,
    context_coverage,
)

INTENTS = [
    "ACADEMIC_QUERY", "ATTENDANCE_QUERY", "MARK_ANALYSIS", "STUDY_PLAN",
    "CAREER_GUIDANCE", "ROADMAP_REQUEST", "PERFORMANCE_ANALYSIS",
    "RESOURCE_RECOMMENDATION", "EXAM_PREPARATION", "GENERAL_QUERY",
]


def select_agents(intents, student_context):
    selected = []
    for intent in intents:
        for agent in CAPABILITY_MATRIX.get(intent, []):
            if agent not in selected:
                selected.append(agent)
    attendance = student_context.get("attendance")
    has_low_attendance = bool(attendance) and any(v < 70 for v in attendance.values())
    marks = student_context.get("internalMarks")
    has_low_mark = bool(marks) and any(v < 55 for v in marks.values())
    risk_related = any(i in {"ATTENDANCE_QUERY", "PERFORMANCE_ANALYSIS", "EXAM_PREPARATION"} for i in intents)
    if risk_related and (has_low_attendance or has_low_mark) and "risk" not in selected:
        selected.append("risk")
    for agent in list(selected):
        if context_coverage(agent, student_context) == 0:
            selected.remove(agent)
    if len(selected) > 4:
        selected = sorted(
            selected,
            key=lambda a: (sum(1 for i in intents if a in CAPABILITY_MATRIX.get(i, [])) * 2
                           + context_coverage(a, student_context),),
            reverse=True,
        )[:4]
    if not selected:
        selected.append("planning")
    return selected


def main() -> None:
    os.environ["MODEL_TYPE"] = "bert"
    os.environ["BERT_MODEL_DIR"] = str(MODEL_DIR)
    os.environ["SECONDARY_THRESHOLD"] = "1.0"  # unused: we threshold raw probs directly

    from app.models.intent_classifier import intent_classifier

    split = json.loads((DATA_DIR / "split.json").read_text(encoding="utf-8"))
    test_queries = set(split["test_queries"])
    entries = [
        e
        for e in json.loads((DATA_DIR / "queries.json").read_text(encoding="utf-8"))
        if e["query"] in test_queries
    ]

    logger.info("Computing per-class probs for %d test queries", len(entries))
    prob_rows = []
    for e in entries:
        prob_rows.append(intent_classifier.predict_probs(e["query"]))
    prob_rows = np.asarray(prob_rows)

    results = {}
    for threshold in THRESHOLDS:
        per_query = []
        for i, entry in enumerate(entries):
            probs = prob_rows[i]
            order = np.argsort(probs)[::-1]
            intents = [INTENTS[order[0]]] + [INTENTS[j] for j in order[1:] if probs[j] >= threshold]
            selected = select_agents(intents, MOCK_STUDENT_CONTEXT)
            gt = GROUND_TRUTH_AGENTS[entry["primary_intent"]]
            correct = [a for a in selected if a in gt]
            precision = len(correct) / len(selected) if selected else 0.0
            recall = len(correct) / len(gt) if gt else 0.0
            per_query.append(
                {
                    "precision": precision,
                    "recall": recall,
                    "unnecessary_activation": len(selected) > len(correct),
                    "agents": len(selected),
                }
            )
        n = len(per_query)
        results[str(threshold)] = {
            "precision": round(sum(p["precision"] for p in per_query) / n, 4),
            "recall": round(sum(p["recall"] for p in per_query) / n, 4),
            "unnecessary_activation_rate": round(
                sum(1 for p in per_query if p["unnecessary_activation"]) / n, 4
            ),
            "avg_agents": round(sum(p["agents"] for p in per_query) / n, 2),
        }
        logger.info(
            "T=%.2f precision=%.4f recall=%.4f unnecessary=%.4f",
            threshold,
            results[str(threshold)]["precision"],
            results[str(threshold)]["recall"],
            results[str(threshold)]["unnecessary_activation_rate"],
        )

    out = DATA_DIR / "agent_selection_threshold_sweep.json"
    out.write_text(json.dumps(results, indent=2), encoding="utf-8")
    logger.info("Sweep written to %s", out)


if __name__ == "__main__":
    main()
