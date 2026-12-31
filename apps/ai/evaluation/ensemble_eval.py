"""
ensemble_eval.py — Sprint 7, Task 2D

Evaluates BERT-only, BART-only, and the weighted BERT+BART ensemble on the
same held-out test split, so the ensemble gain is directly attributable.

Output:
    apps/ai/data/ensemble_eval_results.json  {bert, bart, ensemble} metrics
"""

import argparse
import json
import logging
import os
import sys
from pathlib import Path
from typing import Dict, List

import numpy as np
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("ensemble_eval")

AI_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = AI_DIR / "data"


def load_test_entries():
    split = json.loads((DATA_DIR / "split.json").read_text(encoding="utf-8"))
    test_queries = set(split["test_queries"])
    return [
        e
        for e in json.loads((DATA_DIR / "queries.json").read_text(encoding="utf-8"))
        if e["query"] in test_queries
    ]


def metrics_for(probs: np.ndarray, true_arr: np.ndarray, names: List[str]) -> Dict[str, object]:
    preds = probs.argmax(axis=1)
    return {
        "accuracy": float(accuracy_score(true_arr, preds)),
        "precision": float(precision_score(true_arr, preds, average="macro", zero_division=0)),
        "recall": float(recall_score(true_arr, preds, average="macro", zero_division=0)),
        "f1": float(f1_score(true_arr, preds, average="macro", zero_division=0)),
        "per_class_f1": {
            name: float(v)
            for name, v in zip(
                names,
                f1_score(true_arr, preds, average=None, zero_division=0, labels=list(range(len(names)))),
            )
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", default=str(AI_DIR / "models" / "bert_intent_classifier_v3"))
    parser.add_argument("--results-path", default=str(DATA_DIR / "ensemble_eval_results.json"))
    parser.add_argument(
        "--bart-only",
        action="store_true",
        help="Stage 1: compute BART probs for the test split and exit "
             "(keeps peak RAM low so BART-large fits alongside BERT).",
    )
    args = parser.parse_args()

    bart_probs_path = DATA_DIR / "bart_test_probs.json"
    os.environ["BERT_MODEL_DIR"] = args.model_dir

    from app.models.ensemble_classifier import CLASS_WEIGHTS, EnsembleClassifier
    from app.models.intent_classifier import INTENTS, intent_classifier

    entries = load_test_entries()

    if args.bart_only:
        logger.info("Stage 1: computing BART probs for %d test queries", len(entries))
        ens = EnsembleClassifier(intent_classifier)
        bart_probs: List[List[float]] = []
        for i, entry in enumerate(entries):
            bart_probs.append(ens._bart_probs(entry["query"]))
            if (i + 1) % 20 == 0:
                logger.info("  %d/%d done", i + 1, len(entries))
        bart_probs_path.write_text(json.dumps(bart_probs), encoding="utf-8")
        logger.info("BART probs written to %s", bart_probs_path)
        return

    logger.info("Evaluating ensemble on %d test queries (BERT+BART)", len(entries))

    if bart_probs_path.is_file():
        bart_probs = json.loads(bart_probs_path.read_text(encoding="utf-8"))
        logger.info("Using cached BART probs from %s", bart_probs_path)
    else:
        logger.info("Computing BART probs (no cache found)")
        ens = EnsembleClassifier(intent_classifier)
        bart_probs = [ens._bart_probs(entry["query"]) for entry in entries]

    bert_probs = [intent_classifier.predict_probs(entry["query"]) for entry in entries]

    bert_arr = np.asarray(bert_probs)
    bart_arr = np.asarray(bart_probs)

    weights = [CLASS_WEIGHTS.get(n, (0.6, 0.4)) for n in INTENTS]
    ens_arr = np.asarray(
        [
            [w[0] * b + w[1] * z for b, z, w in zip(brow, zrow, weights)]
            for brow, zrow in zip(bert_arr, bart_arr)
        ]
    )

    label_index = {name: i for i, name in enumerate(INTENTS)}
    true_arr = np.array([label_index[e["primary_intent"]] for e in entries])
    results = {
        "model_dir": args.model_dir,
        "test_queries": len(entries),
        "bert_only": metrics_for(bert_arr, true_arr, INTENTS),
        "bart_only": metrics_for(bart_arr, true_arr, INTENTS),
        "ensemble": metrics_for(ens_arr, true_arr, INTENTS),
    }

    Path(args.results_path).write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")

    for name in ("bert_only", "bart_only", "ensemble"):
        m = results[name]
        logger.info(
            "%s — accuracy=%.4f precision=%.4f recall=%.4f f1=%.4f",
            name,
            m["accuracy"],
            m["precision"],
            m["recall"],
            m["f1"],
        )
    logger.info("Results written to %s", args.results_path)


if __name__ == "__main__":
    main()
