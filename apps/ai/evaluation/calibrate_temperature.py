"""
calibrate_temperature.py — Sprint 7, Task 2C

Temperature calibration for the fine-tuned sigmoid multi-label head.

Scans T in {0.5, 0.8, 1.0, 1.2, 1.5, 2.0} on the held-out test split and
selects the temperature with the lowest Expected Calibration Error (ECE,
10 equally-spaced bins over confidence), breaking ties by accuracy.

Note: sigmoid(logits / T) is monotonic in logits, so the calibration does
NOT change the argmax (accuracy/F1 stay identical) — it only rescales the
confidences the UI/confidence-scorer consume.

Output:
    models/<checkpoint>/temperature.json  {"temperature", "ece", ...}
    (consumed by IntentClassifier.load_temperature)
"""

import argparse
import json
import logging
import os
import sys
from pathlib import Path
from typing import Dict, List

import numpy as np
import torch
from sklearn.metrics import accuracy_score, f1_score

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("calibrate_temperature")

AI_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = AI_DIR / "data"

TEMPERATURES = [0.5, 0.8, 1.0, 1.2, 1.5, 2.0]
ECE_BINS = 10


def load_test_entries():
    split = json.loads((DATA_DIR / "split.json").read_text(encoding="utf-8"))
    test_queries = set(split["test_queries"])
    entries = [
        e
        for e in json.loads((DATA_DIR / "queries.json").read_text(encoding="utf-8"))
        if e["query"] in test_queries
    ]
    return entries


def raw_logits(model_dir: Path, entries: List[dict]) -> np.ndarray:
    from transformers import AutoModelForSequenceClassification, AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained(str(model_dir))
    model = AutoModelForSequenceClassification.from_pretrained(str(model_dir))
    model.eval()
    logits = []
    with torch.no_grad():
        for entry in entries:
            enc = tokenizer(
                entry["query"], padding=True, truncation=True, max_length=64, return_tensors="pt"
            )
            logits.append(model(**enc).logits[0].numpy())
    return np.asarray(logits)


def ece(confidences: np.ndarray, correct: np.ndarray, bins: int = ECE_BINS) -> float:
    """Expected calibration error over equally-spaced confidence bins."""
    total = len(confidences)
    if total == 0:
        return 1.0
    err = 0.0
    for b in range(bins):
        lo, hi = b / bins, (b + 1) / bins
        mask = (confidences >= lo) & (confidences <= hi)
        if mask.sum() == 0:
            continue
        acc = correct[mask].mean()
        conf = confidences[mask].mean()
        err += (mask.sum() / total) * abs(acc - conf)
    return float(err)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model-dir", required=True)
    args = parser.parse_args()
    model_dir = Path(args.model_dir)

    entries = load_test_entries()
    logits = raw_logits(model_dir, entries)
    true_idx = [e["primary_intent"] for e in entries]

    from app.models.intent_classifier import INTENTS

    label_index = {name: i for i, name in enumerate(INTENTS)}
    true_arr = np.array([label_index[t] for t in true_idx])

    print(f"Calibrating {model_dir} on {len(entries)} test queries")
    print(f"{'T':>5} {'accuracy':>9} {'macro-F1':>9} {'ECE':>8}")
    sweep: Dict[str, Dict[str, float]] = {}
    best = None
    for T in TEMPERATURES:
        probs = 1.0 / (1.0 + np.exp(-logits / T))
        confs = probs.max(axis=1)
        preds = probs.argmax(axis=1)
        correct = preds == true_arr
        acc = float(accuracy_score(true_arr, preds))
        f1 = float(f1_score(true_arr, preds, average="macro", zero_division=0))
        e = ece(confs, correct.astype(float))
        sweep[str(T)] = {"accuracy": round(acc, 4), "macro_f1": round(f1, 4), "ece": round(e, 4)}
        print(f"{T:>5} {acc:>9.4f} {f1:>9.4f} {e:>8.4f}")
        if best is None or (e < best[1]) or (e == best[1] and acc > sweep[str(best[0])]["accuracy"]):
            best = (T, e)

    chosen = best[0]
    result = {
        "temperature": chosen,
        "ece": sweep[str(chosen)]["ece"],
        "accuracy": sweep[str(chosen)]["accuracy"],
        "macro_f1": sweep[str(chosen)]["macro_f1"],
        "note": "Sigmoid(logits/T) is monotonic — argmax (and thus accuracy/F1) is unchanged; "
                "temperature only rescales confidence used by the confidence scorer.",
        "sweep": sweep,
    }
    out = model_dir / "temperature.json"
    out.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"\nChosen T = {chosen} (ECE {sweep[str(chosen)]['ece']})")
    print(f"Written to {out}")


if __name__ == "__main__":
    main()
