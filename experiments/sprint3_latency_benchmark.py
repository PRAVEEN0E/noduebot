import time
import json
import httpx
import asyncio
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "apps", "ai")))

AI_URL = "http://localhost:8000"

TEST_QUERIES = [
    {"query": "Why did I fail my midterms?", "context": {"marks": [{"subject": "Math", "mark": 18, "maxMark": 50, "assessmentType": "CAT2"}]}},
    {"query": "I am short on attendance for DBMS, what can I do?", "context": {"attendance": [{"subject": "DBMS", "percentage": 68}]}},
    {"query": "Give me a study roadmap for my weak subjects.", "context": {"marks": [{"subject": "DBMS", "mark": 22, "maxMark": 50, "assessmentType": "CAT2"}, {"subject": "Math", "mark": 18, "maxMark": 50, "assessmentType": "CAT2"}]}},
]


async def run_orchestrate(client: httpx.AsyncClient, payload: dict) -> tuple[float, dict]:
    t0 = time.time()
    resp = await client.post(f"{AI_URL}/orchestrate", json=payload, timeout=120)
    latency = (time.time() - t0) * 1000
    return latency, resp.json()


async def benchmark():
    print("=" * 60)
    print("Sprint 3 Latency Benchmark")
    print("=" * 60)

    async with httpx.AsyncClient() as client:
        # Warm-up
        print("\n[Warming up intent model...]")
        await client.post(f"{AI_URL}/predict", json={"query": "test", "student_context": {}}, timeout=120)
        print("Warm-up complete.\n")

        latencies = []
        for i, payload in enumerate(TEST_QUERIES):
            print(f"[{i+1}/{len(TEST_QUERIES)}] Query: {payload['query']}")
            latency, result = await run_orchestrate(client, payload)
            latencies.append(latency)
            agents = result.get("selected_agents", [])
            intent = result.get("intent", "?")
            print(f"  → Intent: {intent}")
            print(f"  → Agents: {agents}")
            print(f"  → Latency: {latency:.0f} ms\n")

        avg_latency = sum(latencies) / len(latencies)
        results = {
            "sprint": 3,
            "model": "facebook/bart-large-mnli",
            "queries_tested": len(TEST_QUERIES),
            "average_latency_ms": round(avg_latency, 2),
            "min_latency_ms": round(min(latencies), 2),
            "max_latency_ms": round(max(latencies), 2),
            "per_query_latency_ms": [round(l, 2) for l in latencies],
        }

        os.makedirs(os.path.join(os.path.dirname(__file__), "..", "evaluation", "results"), exist_ok=True)
        out_path = os.path.join(os.path.dirname(__file__), "..", "evaluation", "results", "sprint3_results.json")
        with open(out_path, "w") as f:
            json.dump(results, f, indent=2)

        print("=" * 60)
        print(f"Average Latency: {avg_latency:.0f} ms")
        print(f"Results saved to evaluation/results/sprint3_results.json")
        print("=" * 60)

if __name__ == "__main__":
    asyncio.run(benchmark())
