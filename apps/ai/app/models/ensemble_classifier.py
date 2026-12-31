"""
ensemble_classifier.py — Sprint 7, Task 2D

Weighted ensemble of the fine-tuned BERT/DistilBERT multi-label head and the
BART zero-shot baseline. Each class gets its own mixing weight (spec Table 7):

    score_i = w_bert_i * p_bert_i + w_bart_i * p_bart_i

Predictions for classes where BART is strong (STUDY_PLAN, EXAM_PREPARATION)
lean on BART; classes the fine-tuned model dominates (GENERAL_QUERY,
ATTENDANCE_QUERY, CAREER_GUIDANCE, ACADEMIC_QUERY) lean on the fine-tuned
head. The two most probable classes (MARK_ANALYSIS, PERFORMANCE_ANALYSIS)
stay balanced; ROADMAP_REQUEST and RESOURCE_RECOMMENDATION split evenly.

Used when MODEL_TYPE=ensemble (the code default per the Sprint 7 spec).
"""

import logging
import os
from pathlib import Path
from typing import List, Tuple

import torch
from transformers import pipeline

from .intent_classifier import IntentClassifier, INTENTS, SECONDARY_THRESHOLD

logger = logging.getLogger(__name__)

# Per-class weights: {intent: (bert_weight, bart_weight)} — spec Table 7.
CLASS_WEIGHTS: dict = {
    "STUDY_PLAN": (0.3, 0.7),
    "EXAM_PREPARATION": (0.4, 0.6),
    "GENERAL_QUERY": (0.9, 0.1),
    "ATTENDANCE_QUERY": (0.8, 0.2),
    "CAREER_GUIDANCE": (0.8, 0.2),
    "MARK_ANALYSIS": (0.6, 0.4),
    "PERFORMANCE_ANALYSIS": (0.6, 0.4),
    "ROADMAP_REQUEST": (0.5, 0.5),
    "RESOURCE_RECOMMENDATION": (0.5, 0.5),
    "ACADEMIC_QUERY": (0.6, 0.4),
}
DEFAULT_BERT_WEIGHT = 0.6
DEFAULT_BART_WEIGHT = 0.4


class EnsembleClassifier:
    """Combines the fine-tuned multi-label head with BART zero-shot."""

    def __init__(self, bert: IntentClassifier) -> None:
        self._bert = bert
        self._bart = None

    def _load_bart(self) -> None:
        if self._bart is None:
            device = 0 if torch.cuda.is_available() else -1
            logger.info("Loading BART zero-shot pipeline for the ensemble")
            self._bart = pipeline(
                "zero-shot-classification",
                model="facebook/bart-large-mnli",
                device=device,
            )

    def _bert_probs(self, query: str) -> List[float]:
        self._bert._load_bert()
        with torch.no_grad():
            encodings = self._bert._bert_tokenizer(
                query, padding=True, truncation=True, max_length=64, return_tensors="pt"
            )
            encodings = encodings.to(self._bert._bert_model.device)
            logits = self._bert._bert_model(**encodings).logits[0]
            return torch.sigmoid(logits / self._bert._temperature).tolist()

    def _bart_probs(self, query: str) -> List[float]:
        self._load_bart()
        result = self._bart(query, candidate_labels=INTENTS, multi_label=True)
        scores = [0.0] * len(INTENTS)
        for label, score in zip(result["labels"], result["scores"]):
            scores[INTENTS.index(label)] = float(score)
        return scores

    def predict_probs(self, query: str) -> List[float]:
        """Per-class ensemble probabilities aligned with INTENTS order."""
        bert = self._bert_probs(query)
        bart = self._bart_probs(query)
        return [
            CLASS_WEIGHTS.get(name, (DEFAULT_BERT_WEIGHT, DEFAULT_BART_WEIGHT))[0] * b
            + CLASS_WEIGHTS.get(name, (DEFAULT_BERT_WEIGHT, DEFAULT_BART_WEIGHT))[1] * z
            for name, b, z in zip(INTENTS, bert, bart)
        ]

    def classify(self, query: str) -> Tuple[str, float, List[str]]:
        probs = self.predict_probs(query)
        order = sorted(range(len(INTENTS)), key=lambda i: probs[i], reverse=True)
        primary = INTENTS[order[0]]
        confidence = probs[order[0]]
        secondary = [
            INTENTS[i] for i in order[1:] if probs[i] >= SECONDARY_THRESHOLD
        ]
        return primary, confidence, secondary


def build_ensemble() -> EnsembleClassifier:
    """Build the ensemble from the configured BERT checkpoint dir."""
    return EnsembleClassifier(IntentClassifier())


def is_ensemble_enabled() -> bool:
    """True when the MODEL_TYPE env resolves to the ensemble."""
    return os.getenv("MODEL_TYPE", "ensemble").lower() == "ensemble"
