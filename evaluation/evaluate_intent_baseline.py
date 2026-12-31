import json
import time
import os
import sys
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

# Add apps/ai to path to import models
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "apps", "ai")))
from app.services.prediction_service import prediction_service

DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "datasets", "intent_baseline.jsonl")
RESULTS_DIR = os.path.join(os.path.dirname(__file__), "results")
RESULTS_PATH = os.path.join(RESULTS_DIR, "sprint2_baseline.json")

def load_dataset():
    dataset = []
    with open(DATASET_PATH, 'r') as f:
        for line in f:
            dataset.append(json.loads(line))
    return dataset

def evaluate():
    print("Loading models (this may take a while)...")
    prediction_service.initialize()
    
    dataset = load_dataset()
    y_true = []
    y_pred = []
    secondary_hit = 0
    total_time = 0
    
    print(f"Evaluating {len(dataset)} queries...")
    for idx, item in enumerate(dataset):
        query = item['query']
        expected = item['expected_intent']
        
        start_time = time.time()
        response = prediction_service.predict(query)
        latency = time.time() - start_time
        total_time += latency
        
        y_true.append(expected)
        y_pred.append(response.intent)
        
        # Check if expected is in top K (primary + secondary)
        top_k = [response.intent] + [sec.intent for sec in response.secondary_intents]
        if expected in top_k:
            secondary_hit += 1
            
        print(f"[{idx+1}/{len(dataset)}] Query: {query} -> {response.intent} (Expected: {expected})")
        
    acc = accuracy_score(y_true, y_pred)
    prec = precision_score(y_true, y_pred, average='macro', zero_division=0)
    rec = recall_score(y_true, y_pred, average='macro', zero_division=0)
    f1 = f1_score(y_true, y_pred, average='macro', zero_division=0)
    recall_at_k = secondary_hit / len(dataset)
    avg_latency_ms = (total_time / len(dataset)) * 1000
    
    results = {
        "model": "facebook/bart-large-mnli",
        "dataset_size": len(dataset),
        "accuracy": float(acc),
        "macro_precision": float(prec),
        "macro_recall": float(rec),
        "macro_f1": float(f1),
        "secondary_intent_recall_at_3": float(recall_at_k),
        "latency_ms": float(avg_latency_ms)
    }
    
    os.makedirs(RESULTS_DIR, exist_ok=True)
    with open(RESULTS_PATH, 'w') as f:
        json.dump(results, f, indent=2)
        
    print("\nEvaluation Complete.")
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    evaluate()
