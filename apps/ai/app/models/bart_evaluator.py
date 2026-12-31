"""
bart_evaluator.py — Sprint 5, Task 3

Evaluates the BART zero-shot baseline (facebook/bart-large-mnli) on the
exact same held-out test split used by the fine-tuned BERT model
(apps/ai/data/split.json).

The classifier mirrors the production /predict path in
app/models/intent_classifier.py: 10 candidate labels, multi_label=True,
primary intent = top label, secondaries = labels scoring >= 0.5.

Primary-intent metrics (accuracy, macro precision/recall/F1, per-class F1)
are written to apps/ai/data/bart_eval_results.json in the same schema as
the BERT results so the IEEE comparison table can be generated directly.

Output:
    apps/ai/data/bart_eval_results.json
"""

import json
import logging
import time
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
import torch
from sklearn.metrics import f1_score, precision_score, recall_score, accuracy_score
from transformers import pipeline

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("bart_evaluator")

AI_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = AI_DIR / "data"
SPLIT_PATH = DATA_DIR / "split.json"
RESULTS_PATH = DATA_DIR / "bart_eval_results.json"
QUERIES_PATH = DATA_DIR / "queries.json"

BART_MODEL = "facebook/bart-large-mnli"
SECONDARY_THRESHOLD = 0.5

INTENTS = [
    "ACADEMIC_QUERY",
    "ATTENDANCE_QUERY",
    "MARK_ANALYSIS",
    "STUDY_PLAN",
    "CAREER_GUIDANCE",
    "ROADMAP_REQUEST",
    "PERFORMANCE_ANALYSIS",
    "RESOURCE_RECOMMENDATION",
    "EXAM_PREPARATION",
    "GENERAL_QUERY",
]


def load_test_entries() -> List[Dict[str, object]]:
    """Load the held-out test entries shared across all eval scripts.

    Returns:
        List of dataset entries whose query appears in split.json.
    """
    split = json.loads(SPLIT_PATH.read_text(encoding="utf-8"))
    test_queries = set(split["test_queries"])
    entries = json.loads(QUERIES_PATH.read_text(encoding="utf-8"))
    test_entries = [e for e in entries if e["query"] in test_queries]
    logger.info("Loaded %d test queries from split.json", len(test_entries))
    return test_entries


def build_zero_shot_classifier():
    """Instantiate the BART zero-shot pipeline on CPU.

    Returns:
        transformers zero-shot-classification pipeline.
    """
    device = 0 if torch.cuda.is_available() else -1
    return pipeline("zero-shot-classification", model=BART_MODEL, device=device)


def classify(query: str, classifier) -> Tuple[str, List[str]]:
    """Classify a query exactly like the /predict production path.

    Args:
        query: Student query text.
        classifier: Zero-shot pipeline.

    Returns:
        (primary_intent, secondary_intents).
    """
    result = classifier(query, candidate_labels=INTENTS, multi_label=True)
    labels = result["labels"]
    scores = result["scores"]
    primary = labels[0]
    secondaries = [labels[i] for i in range(1, len(labels)) if scores[i] >= SECONDARY_THRESHOLD]
    return primary, secondaries


def evaluate(classifier, test_entries: List[Dict[str, object]]) -> Dict[str, object]:
    """Run the full test set through BART and compute primary metrics.

    Args:
        classifier: Zero-shot pipeline.
        test_entries: Held-out test entries.

    Returns:
        Metrics dict matching the BERT results schema.
    """
    true_primary: List[int] = []
    pred_primary: List[int] = []
    secondary_stats: Counter = Counter()
    predicted_secondary_count = 0
    start = time.time()

    for entry in test_entries:
        primary, secondaries = classify(entry["query"], classifier)
        true_primary.append(INTENTS.index(entry["primary_intent"]))
        pred_primary.append(INTENTS.index(primary))
        predicted_secondary_count += len(secondaries)
        for si in secondaries:
            secondary_stats[si] += 1

    true_arr = np.array(true_primary)
    pred_arr = np.array(pred_primary)

    metrics: Dict[str, object] = {
        "accuracy": float(accuracy_score(true_arr, pred_arr)),
        "precision": float(precision_score(true_arr, pred_arr, average="macro", zero_division=0)),
        "recall": float(recall_score(true_arr, pred_arr, average="macro", zero_division=0)),
        "f1": float(f1_score(true_arr, pred_arr, average="macro", zero_division=0)),
        "per_class_f1": {
            name: float(score)
            for name, score in zip(
                INTENTS,
                f1_score(true_arr, pred_arr, average=None, zero_division=0, labels=list(range(len(INTENTS)))),
            )
        },
        "test_samples": len(test_entries),
        "prediction_distribution": dict(Counter(pred_arr.tolist())),
        "secondary_gt_total": int(sum(len(e.get("secondary_intents", [])) for e in test_entries)),
        "secondary_predicted_total": predicted_secondary_count,
        "secondary_prediction_distribution": {k: v for k, v in secondary_stats.items()},
        "runtime_s": round(time.time() - start, 1),
    }
    return metrics


def main() -> None:
    """Run the BART baseline evaluation and write results."""
    test_entries = load_test_entries()
    logger.info("Loading BART zero-shot baseline (%s)", BART_MODEL)
    classifier = build_zero_shot_classifier()
    metrics = evaluate(classifier, test_entries)
    RESULTS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    logger.info(
        "BART baseline — accuracy=%.4f precision=%.4f recall=%.4f f1=%.4f (%d samples, %.1fs)",
        metrics["accuracy"],
        metrics["precision"],
        metrics["recall"],
        metrics["f1"],
        metrics["test_samples"],
        metrics["runtime_s"],
    )
    logger.info("Results written to %s", RESULTS_PATH)


if __name__ == "__main__":
    main()