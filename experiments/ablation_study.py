import asyncio
import json
import os
import sys
import time

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "apps", "ai")))

from apps.ai.app.agents.coordinator.router import DynamicAgentRouter
from apps.ai.app.agents.coordinator.coordinator import AgentCoordinator
from apps.ai.app.agents.fusion.fusion_engine import FusionEngine

SAMPLE_CONTEXT = {
    "marks": [
        {"subject": "Math", "mark": 18, "maxMark": 50, "assessmentType": "CAT1"},
        {"subject": "Math", "mark": 14, "maxMark": 50, "assessmentType": "CAT2"},
        {"subject": "DBMS", "mark": 22, "maxMark": 50, "assessmentType": "CAT1"},
        {"subject": "OS",   "mark": 42, "maxMark": 50, "assessmentType": "CAT1"},
    ],
    "attendance": [
        {"subject": "DBMS", "percentage": 68},
        {"subject": "Math", "percentage": 85},
    ]
}

QUERIES = [
    ("academic_performance", [], 0.9),
    ("study_plan", [], 0.8),
    ("academic_risk", [], 0.85),
]


async def run_ablation():
    """
    Ablation study comparing:
    A. Static all-agent execution
    B. Dynamic agent selection (our approach)
    C. Dynamic selection + parallel execution
    """
    router = DynamicAgentRouter()
    coordinator = AgentCoordinator()
    fusion = FusionEngine()

    results = []

    for intent, secondary, confidence in QUERIES:
        print(f"\n=== Intent: {intent} ===")

        # A. Static: all agents
        all_agents = ["performance", "learning", "risk", "roadmap", "recommendation"]
        t0 = time.time()
        static_results = await coordinator.execute(all_agents, SAMPLE_CONTEXT)
        static_latency = (time.time() - t0) * 1000
        print(f"[A] Static all-agents: {len(all_agents)} agents, {static_latency:.0f}ms")

        # B. Dynamic: selected agents (no parallel, sequential emulation)
        routing = router.route(intent, secondary, confidence, SAMPLE_CONTEXT)
        selected = routing["selected_agents"]
        t0 = time.time()
        dynamic_results = {}
        for agent_name in selected:
            agent_results_one = await coordinator.execute([agent_name], SAMPLE_CONTEXT)
            dynamic_results.update(agent_results_one)
        dynamic_sequential_latency = (time.time() - t0) * 1000
        print(f"[B] Dynamic sequential: {len(selected)} agents, {dynamic_sequential_latency:.0f}ms")

        # C. Dynamic + parallel
        t0 = time.time()
        dynamic_parallel_results = await coordinator.execute(selected, SAMPLE_CONTEXT)
        dynamic_parallel_latency = (time.time() - t0) * 1000
        print(f"[C] Dynamic parallel:   {len(selected)} agents, {dynamic_parallel_latency:.0f}ms")

        speedup = dynamic_sequential_latency / dynamic_parallel_latency if dynamic_parallel_latency > 0 else None
        speedup_str = f"{speedup:.2f}x" if isinstance(speedup, float) else "N/A (sub-ms)"
        print(f"    Speedup (B->C): {speedup_str}")

        results.append({
            "intent": intent,
            "static_agents": len(all_agents),
            "dynamic_agents": len(selected),
            "agent_reduction_pct": round((1 - len(selected) / len(all_agents)) * 100, 1),
            "static_latency_ms": round(static_latency, 2),
            "dynamic_sequential_ms": round(dynamic_sequential_latency, 2),
            "dynamic_parallel_ms": round(dynamic_parallel_latency, 2),
            "speedup_parallel_vs_sequential": round(speedup, 2) if isinstance(speedup, float) else speedup,
        })

    os.makedirs(os.path.join(os.path.dirname(__file__), "..", "evaluation", "results"), exist_ok=True)
    out = os.path.join(os.path.dirname(__file__), "..", "evaluation", "results", "ablation_results.json")
    with open(out, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\n[DONE] Ablation results saved to evaluation/results/ablation_results.json")

if __name__ == "__main__":
    asyncio.run(run_ablation())
