import time
import os
import sys

# Add apps/ai to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "apps", "ai")))
from apps.ai.app.models.zero_shot_intent import ZeroShotBARTIntentDetector
from apps.ai.app.models.embedding_model import EmbeddingModel

def benchmark():
    print("--- Benchmark: Sprint 2 Intent Detection ---")
    
    # 1. Cold start loading time
    print("Loading Intent Model...")
    t0 = time.time()
    intent_model = ZeroShotBARTIntentDetector()
    t1 = time.time()
    intent_load_time = t1 - t0
    print(f"Intent Model Load Time: {intent_load_time:.2f}s")
    
    print("Loading Embedding Model...")
    t0 = time.time()
    embedding_model = EmbeddingModel()
    t1 = time.time()
    embed_load_time = t1 - t0
    print(f"Embedding Model Load Time: {embed_load_time:.2f}s")
    
    test_queries = [
        "Why did I fail my midterms?",
        "Can you give me a roadmap for machine learning?",
        "Where is the admin block?"
    ]
    
    # 2. Warm inference latency (Intent)
    print("\nBenchmarking Intent Inference (Warm)...")
    intent_latencies = []
    for q in test_queries:
        t0 = time.time()
        intent_model.predict(q)
        t1 = time.time()
        intent_latencies.append((t1 - t0) * 1000)
    avg_intent_latency = sum(intent_latencies) / len(intent_latencies)
    print(f"Average Intent Latency: {avg_intent_latency:.2f} ms")
    
    # 3. Warm inference latency (Embedding)
    print("\nBenchmarking Embedding Inference (Warm)...")
    embed_latencies = []
    for q in test_queries:
        t0 = time.time()
        embedding_model.generate(q)
        t1 = time.time()
        embed_latencies.append((t1 - t0) * 1000)
    avg_embed_latency = sum(embed_latencies) / len(embed_latencies)
    print(f"Average Embedding Latency: {avg_embed_latency:.2f} ms")
    
    print(f"\nTotal Average Prediction Latency per query: {avg_intent_latency + avg_embed_latency:.2f} ms")

if __name__ == "__main__":
    benchmark()
