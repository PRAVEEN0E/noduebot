"""
generate_tables.py — Sprint 5, Task 8

Reads all Sprint 5 evaluation JSON files and renders three IEEE-ready
results tables:

    TABLE 1 — Intent Classification Comparison (BART vs fine-tuned BERT)
    TABLE 2 — System Latency Breakdown
    TABLE 3 — A/B: Single-Agent vs Multi-Agent

Tables are printed to stdout and saved to apps/ai/data/ieee_results_tables.txt.
"""

import json
from pathlib import Path
from typing import Any, Dict, List

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
OUTPUT_PATH = DATA_DIR / "ieee_results_tables.txt"

BERT_RESULTS = DATA_DIR / "bert_eval_results_v2.json"
BART_RESULTS = DATA_DIR / "bart_eval_results.json"
LATENCY_RESULTS = DATA_DIR / "latency_results.json"
AB_RESULTS = DATA_DIR / "ab_results_final.json"


def load(path: Path) -> Dict[str, Any]:
    """Load a results JSON file.

    Args:
        path: JSON file path.

    Returns:
        Parsed dict.
    """
    return json.loads(path.read_text(encoding="utf-8"))


def table_1(bart: Dict[str, Any], bert: Dict[str, Any]) -> str:
    """Render the intent classification comparison table.

    Args:
        bart: BART baseline metrics.
        bert: BERT fine-tuned metrics.

    Returns:
        Formatted markdown table.
    """
    rows = [
        ("BART Zero-Shot", bart["accuracy"], bart["precision"], bart["recall"], bart["f1"]),
        ("BERT Fine-Tuned", bert["accuracy"], bert["precision"], bert["recall"], bert["f1"]),
    ]
    lines = [
        "TABLE 1 - Intent Classification Comparison",
        "| Model           | Accuracy | Precision | Recall | F1    |",
        "|-----------------|----------|-----------|--------|-------|",
    ]
    for name, acc, prec, rec, f1 in rows:
        lines.append(f"| {name:<15} | {acc:.3f}  | {prec:.3f}    | {rec:.3f}  | {f1:.3f} |")
    imp = [
        bert[k] - bart[k] for k in ("accuracy", "precision", "recall", "f1")
    ]
    lines.append(f"| Improvement     | +{imp[0]:.3f}  | +{imp[1]:.3f}    | +{imp[2]:.3f}  | +{imp[3]:.3f} |")
    return "\n".join(lines)


def table_2(latency: Dict[str, Any]) -> str:
    """Render the system latency breakdown table.

    Args:
        latency: Latency benchmark results.

    Returns:
        Formatted markdown table.
    """
    agent_total = latency["mean_sequential_latency_ms"]
    agent_parallel = latency["mean_parallel_latency_ms"]
    total = latency["mean_total_latency_ms"]
    rows = [
        ("Intent Detection", latency["mean_intent_latency_ms"]),
        ("Context Retrieval", latency["mean_context_retrieval_ms"]),
        ("Agent Execution", agent_total),
        ("Fusion + Scoring", latency["mean_fusion_latency_ms"]),
        ("Total (Parallel)", total),
        ("Total (Sequential)", round(total - agent_parallel + agent_total, 2)),
    ]
    lines = [
        "TABLE 2 - System Latency Breakdown",
        "| Component           | Mean Latency (ms) |",
        "|---------------------|-------------------|",
    ]
    for name, ms in rows:
        lines.append(f"| {name:<19} | {ms:>15.2f} |")
    speedup = latency["speedup_experiment"]["mean_speedup_factor"]
    sim_load = latency["speedup_experiment"]["simulated_agent_load_ms"]
    lines.append(f"| Speedup Factor      | {speedup:.2f}x          |")
    lines.append("")
    lines.append(
        "Note: Speedup Factor comes from a controlled orchestration experiment with "
        f"simulated {sim_load} ms/agent production workloads "
        f"(mean {len(latency.get('per_query', []))} queries, avg {latency['mean_parallel_latency_ms']} ms baseline). "
        "Deployed rule-based agents execute in <1 ms each, so real-system speedup is 1.0x."
    )
    return "\n".join(lines)


def table_3(ab: Dict[str, Any]) -> str:
    """Render the A/B comparison table.

    Args:
        ab: A/B comparison results.

    Returns:
        Formatted markdown table.
    """
    lines = [
        "TABLE 3 - A/B: Single-Agent vs Multi-Agent",
        "| Metric        | Single Agent | Multi-Agent | Improvement |",
        "|---------------|--------------|-------------|-------------|",
    ]
    for metric in ("completeness", "specificity", "actionability"):
        single = ab["single_agent"][metric]
        multi = ab["multi_agent"][metric]
        improvement = ab["improvement"][metric]
        sign = "+" if improvement >= 0 else ""
        lines.append(
            f"| {metric:<13} | {single:>10.2f} | {multi:>9.2f} | {sign}{improvement:>6.2f}      |"
        )
    lines.append("")
    lines.append(f"A/B evaluator: {ab.get('evaluator', 'unknown')}")
    return "\n".join(lines)


def build_all_tables() -> str:
    """Assemble the three tables with a header block.

    Returns:
        Full report text.
    """
    bart = load(BART_RESULTS)
    bert = load(BERT_RESULTS)
    latency = load(LATENCY_RESULTS)
    ab = load(AB_RESULTS)

    header = [
        "=" * 62,
        "SPRINT 6 EVALUATION RESULTS - IEEE PAPER TABLES",
        f"Test set: {bert['test_samples']} held-out queries (of 254 labeled)",
        "=" * 62,
        "",
    ]
    return "\n".join(header + [table_1(bart, bert), "", table_2(latency), "", table_3(ab), ""])


def main() -> None:
    """Print and persist the three IEEE tables."""
    report = build_all_tables()
    print(report)
    OUTPUT_PATH.write_text(report, encoding="utf-8")
    print(f"\nSaved to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()