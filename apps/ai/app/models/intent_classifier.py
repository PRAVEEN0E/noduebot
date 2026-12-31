"""
intent_classifier.py — Sprint 5, Task 4

Intent classification with model selection:
  - If a fine-tuned BERT model exists at apps/ai/models/bert_intent_classifier/,
    it is loaded as the primary classifier (multi-label head, primary intent =
    argmax of sigmoid probabilities).
  - Otherwise the service falls back to the BART zero-shot baseline
    (facebook/bart-large-mnli), matching Sprint 2 behavior exactly.

The active model is logged at startup; models are loaded lazily on the first
classify() call and cached at module scope.
"""

import json
import logging
import os
from pathlib import Path
from typing import List, Tuple

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer, pipeline

logger = logging.getLogger(__name__)

INTENTS = [
    "ACADEMIC_QUERY", "ATTENDANCE_QUERY", "MARK_ANALYSIS", "STUDY_PLAN",
    "CAREER_GUIDANCE", "ROADMAP_REQUEST", "PERFORMANCE_ANALYSIS",
    "RESOURCE_RECOMMENDATION", "EXAM_PREPARATION", "GENERAL_QUERY"
]

# Sprint 7 (Task 3A): raised from 0.5 -> 0.65 to reduce false secondary
# intents, which previously inflated the agent team (98% unnecessary agents).
# Overridable via env for threshold tuning (see agent_selection_threshold_sweep.py).
SECONDARY_THRESHOLD = float(os.getenv("SECONDARY_THRESHOLD", "0.65"))

# Sprint 7 (Task 2D): active model type, selected via the MODEL_TYPE env var.
# Code default is 'ensemble' per the Sprint 7 spec; the deployed .env pins
# MODEL_TYPE=bert to keep per-query latency at the fine-tuned-only level
# (the ensemble additionally runs the BART zero-shot pipeline).
MODEL_TYPE = os.getenv("MODEL_TYPE", "ensemble").lower()

BERT_MODEL_DIR = Path(
    os.getenv(
        "BERT_MODEL_DIR",
        str(Path(__file__).resolve().parent.parent.parent / "models" / "bert_intent_classifier"),
    )
)

# Sprint 7 (Task 2C): per-model temperature directory for the sigmoid
# head (temperature.json written by evaluation/calibrate_temperature.py).
TEMPERATURE_PATH = Path(
    os.getenv(
        "TEMPERATURE_PATH",
        str(Path(__file__).resolve().parent.parent.parent / "models" / "temperature.json"),
    )
)


def load_temperature(model_dir: Path) -> float:
    """Load the calibration temperature for a checkpoint dir (1.0 default)."""
    path = model_dir / "temperature.json"
    if path.is_file():
        return float(json.loads(path.read_text(encoding="utf-8"))["temperature"])
    return 1.0


class IntentClassifier:
    """Selects and runs the best available intent classifier.

    Attributes:
        _bert_model: Fine-tuned BERT model (loaded lazily).
        _bert_tokenizer: BERT tokenizer (loaded lazily).
        _bart_classifier: BART zero-shot pipeline fallback (loaded lazily).
        _bert_available: Whether a fine-tuned BERT checkpoint exists.
    """

    def __init__(self) -> None:
        self._bert_model = None
        self._bert_tokenizer = None
        self._bart_classifier = None
        self._ensemble = None
        self._bert_available = (BERT_MODEL_DIR / "config.json").is_file()
        self._temperature = load_temperature(BERT_MODEL_DIR)
        if self._bert_available:
            logger.info(
                "Intent classifier: fine-tuned BERT detected at %s (primary), T=%.2f",
                BERT_MODEL_DIR,
                self._temperature,
            )
        else:
            logger.warning(
                "Intent classifier: no fine-tuned BERT at %s — using BART zero-shot baseline",
                BERT_MODEL_DIR,
            )
        logger.info("Intent classifier: MODEL_TYPE=%s", MODEL_TYPE)

    def _load_bert(self) -> None:
        """Load the fine-tuned BERT model and tokenizer (once)."""
        if self._bert_model is None:
            device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            logger.info("Loading fine-tuned BERT intent classifier from %s", BERT_MODEL_DIR)
            self._bert_tokenizer = AutoTokenizer.from_pretrained(str(BERT_MODEL_DIR))
            self._bert_model = AutoModelForSequenceClassification.from_pretrained(
                str(BERT_MODEL_DIR)
            ).to(device)
            self._bert_model.eval()

    def _load_bart(self) -> None:
        """Load the BART zero-shot pipeline fallback (once)."""
        if self._bart_classifier is None:
            device = 0 if torch.cuda.is_available() else -1
            logger.info("Loading BART zero-shot intent classifier (fallback)")
            self._bart_classifier = pipeline(
                "zero-shot-classification",
                model="facebook/bart-large-mnli",
                device=device,
            )

    def _classify_bert(self, query: str) -> Tuple[str, float, List[str]]:
        """Classify with the fine-tuned BERT multi-label head.

        Args:
            query: Student query text.

        Returns:
            (primary_intent, primary_confidence, secondary_intents).
        """
        self._load_bert()
        with torch.no_grad():
            encodings = self._bert_tokenizer(
                query, padding=True, truncation=True, max_length=64, return_tensors="pt"
            )
            encodings = encodings.to(self._bert_model.device)
            logits = self._bert_model(**encodings).logits[0]
            # Sprint 7 (Task 2C): temperature-scaled sigmoid head
            probs = torch.sigmoid(logits / self._temperature)

        sorted_indices = torch.argsort(probs, descending=True)
        primary_idx = int(sorted_indices[0].item())
        primary_intent = INTENTS[primary_idx]
        primary_confidence = float(probs[primary_idx].item())

        secondary_intents = [
            INTENTS[int(i.item())]
            for i in sorted_indices[1:]
            if probs[i].item() >= SECONDARY_THRESHOLD
        ]
        return primary_intent, primary_confidence, secondary_intents

    def predict_probs(self, query: str) -> List[float]:
        """Per-class probabilities of the active model (INTENTS order).

        Used by the ensemble (Task 2D) and by the calibration/eval scripts.
        """
        if MODEL_TYPE == "bart":
            self._load_bart()
            result = self._bart_classifier(query, candidate_labels=INTENTS, multi_label=True)
            scores = [0.0] * len(INTENTS)
            for label, score in zip(result["labels"], result["scores"]):
                scores[INTENTS.index(label)] = float(score)
            return scores
        self._load_bert()
        with torch.no_grad():
            encodings = self._bert_tokenizer(
                query, padding=True, truncation=True, max_length=64, return_tensors="pt"
            )
            encodings = encodings.to(self._bert_model.device)
            logits = self._bert_model(**encodings).logits[0]
            return torch.sigmoid(logits / self._temperature).tolist()

    def _classify_bart(self, query: str) -> Tuple[str, float, List[str]]:
        """Classify with the BART zero-shot pipeline (Sprint 2 behavior).

        Args:
            query: Student query text.

        Returns:
            (primary_intent, primary_confidence, secondary_intents).
        """
        self._load_bart()
        result = self._bart_classifier(query, candidate_labels=INTENTS, multi_label=True)
        labels = result["labels"]
        scores = result["scores"]

        primary_intent = labels[0]
        primary_confidence = float(scores[0])
        secondary_intents = [
            labels[i] for i in range(1, len(labels)) if scores[i] >= SECONDARY_THRESHOLD
        ]
        return primary_intent, primary_confidence, secondary_intents

    def classify(self, query: str) -> Tuple[str, float, List[str]]:
        """Classify a query with the active model.

        MODEL_TYPE=ensemble (code default) uses the weighted BERT+BART
        ensemble (Sprint 7 Task 2D); MODEL_TYPE=bert/distilbert/bart use the
        single model. Falls back to BART when the fine-tuned checkpoint is
        missing.
        """
        key = query.strip().lower()
        if hasattr(self, "_cache") and key in self._cache:
            return self._cache[key]
        if not hasattr(self, "_cache"):
            self._cache = {}

        if MODEL_TYPE == "ensemble" and self._bert_available:
            from .ensemble_classifier import EnsembleClassifier

            logger.debug("Ensemble path active for: %s", query[:60])
            if self._ensemble is None:
                self._ensemble = EnsembleClassifier(self)
            res = self._ensemble.classify(query)
        elif self._bert_available and MODEL_TYPE in ("bert", "distilbert"):
            res = self._classify_bert(query)
        else:
            res = self._classify_bart(query)

        if len(self._cache) > 2000:
            self._cache.clear()
        self._cache[key] = res
        return res


intent_classifier = IntentClassifier()
