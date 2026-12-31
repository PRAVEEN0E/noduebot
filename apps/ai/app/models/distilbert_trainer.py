"""
distilbert_trainer.py — Sprint 7, Task 2B

Reuses the full bert_trainer pipeline (same multi-task CE+BCE objective,
same split, same eval) but with DistilBERT as the backbone. DistilBERT is
~2x faster per step and ~40% smaller than bert-base-uncased.

CLI args are inherited from bert_trainer.main(); defaults are overridden
so the checkpoint lands at models/distilbert_intent_classifier/ and
results at data/distilbert_eval_results.json without touching the BERT
artifacts.

Outputs:
    apps/ai/models/distilbert_intent_classifier/
    apps/ai/data/distilbert_eval_results.json
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from app.models import bert_trainer as bt  # noqa: E402

bt.MODEL_NAME = "distilbert-base-uncased"
bt.MODEL_OUTPUT_DIR = bt.MODELS_DIR / "distilbert_intent_classifier"
bt.RESULTS_PATH = bt.DATA_DIR / "distilbert_eval_results.json"

if __name__ == "__main__":
    bt.main()
