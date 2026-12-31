"""
dataset_analysis.py — Sprint 7, Task 1C

Validates the labeled intent dataset before training:

    - Class distribution
    - % multi-intent
    - Exact duplicates (string match)
    - Near-duplicates (cosine > 0.9 using the all-MiniLM-L6-v2 embedder)
    - Queries shorter than 5 words (ambiguous)
    - Queries longer than 50 words (overly specific)

Prints "Dataset ready for training: YES/NO".

Output:
    stdout report only (data/queries.json is read-only here)
"""

import json
import logging
import sys
from collections import Counter
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("dataset_analysis")

AI_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = AI_DIR / "data"
QUERIES_PATH = DATA_DIR / "queries.json"

SHORT_WORDS = 5
LONG_WORDS = 50
NEAR_DUP_THRESHOLD = 0.9


def load_entries():
    return json.loads(QUERIES_PATH.read_text(encoding="utf-8"))


def analyze() -> dict:
    entries = load_entries()
    n = len(entries)

    counts = Counter(e["primary_intent"] for e in entries)
    multi = sum(1 for e in entries if e.get("secondary_intents"))

    queries = [e["query"] for e in entries]
    exact_dups = [q for q, c in Counter(q.lower().strip() for q in queries).items() if c > 1]

    short_flags = [q for q in queries if len(q.split()) < SHORT_WORDS]
    long_flags = [q for q in queries if len(q.split()) > LONG_WORDS]

    near_dups = _near_duplicates(queries)

    same_class = [p for p in near_dups if _class_of(p[0]) == _class_of(p[1])]
    cross_class = [p for p in near_dups if _class_of(p[0]) != _class_of(p[1])]

    ready = not exact_dups and not cross_class
    return {
        "total": n,
        "distribution": dict(sorted(counts.items(), key=lambda kv: -kv[1])),
        "multi_intent_count": multi,
        "multi_intent_pct": round(multi / n * 100, 1),
        "exact_duplicates": exact_dups,
        "near_duplicates": near_dups,
        "near_dup_same_class": same_class,
        "near_dup_cross_class": cross_class,
        "short_flags": short_flags,
        "long_flags": long_flags,
        "ready": ready,
    }


def _class_of(query: str) -> str:
    for e in load_entries():
        if e["query"] == query:
            return e["primary_intent"]
    return ""


def _near_duplicates(queries: list) -> list:
    """Return [(a, b, cosine)] pairs with cosine > threshold (O(n^2), n=324)."""
    from app.models.embedder import embedder

    logger.info("Encoding %d queries with all-MiniLM-L6-v2...", len(queries))
    vecs = np.asarray([embedder.encode(q) for q in queries])
    pairs = []
    for i in range(len(queries)):
        for j in range(i + 1, len(queries)):
            cos = float(vecs[i] @ vecs[j])
            if cos > NEAR_DUP_THRESHOLD:
                pairs.append((queries[i], queries[j], round(cos, 3)))
    return pairs


def main() -> None:
    result = analyze()
    print("=" * 60)
    print("DATASET ANALYSIS")
    print("=" * 60)
    print(f"Total queries: {result['total']}")
    print("\nClass distribution (primary intent):")
    for intent, c in result["distribution"].items():
        print(f"  {intent:<28} {c}")
    print(f"\nMulti-intent: {result['multi_intent_count']} ({result['multi_intent_pct']}%)")
    print(f"\nExact duplicates: {len(result['exact_duplicates'])}")
    for q in result["exact_duplicates"]:
        print(f"  DUP: {q}")
    print(f"\nNear-duplicates (> {NEAR_DUP_THRESHOLD} cosine): {len(result['near_duplicates'])}")
    for a, b, cos in result["near_duplicates"]:
        tag = "SAME-CLASS" if (a, b) in [(x, y) for x, y, _ in result["near_dup_same_class"]] else "CROSS-CLASS"
        print(f"  NEAR {tag}: ({cos}) {a!r} ~ {b!r}")
    print(
        f"  of which cross-class (training-risk): {len(result['near_dup_cross_class'])}, "
        f"same-class (benign): {len(result['near_dup_same_class'])}"
    )
    print(f"\nShort queries (< {SHORT_WORDS} words): {len(result['short_flags'])} [warning - mostly chit-chat]")
    for q in result["short_flags"]:
        print(f"  SHORT: {q}")
    print(f"\nLong queries (> {LONG_WORDS} words): {len(result['long_flags'])}")
    for q in result["long_flags"]:
        print(f"  LONG: {q}")
    verdict = "YES" if result["ready"] else "NO"
    print(f"\nDataset ready for training: {verdict}")


if __name__ == "__main__":
    main()
