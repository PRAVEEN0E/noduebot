"""
bert_trainer.py — Sprint 5, Task 2

Fine-tunes bert-base-uncased as a multi-label intent classifier on the
Sprint 5 labeled dataset (apps/ai/data/queries.json).

Pipeline:
    1. Load dataset, apply the same 80/20 stratified split used across
       all evaluation scripts (persisted to apps/ai/data/split.json).
    2. Tokenize with AutoTokenizer(bert-base-uncased).
    3. Multi-label classification head (10 classes, BCEWithLogitsLoss).
    4. Train 5 epochs with the HuggingFace Trainer API (lr 2e-5,
       batch 16, warmup 10, weight decay 0.01, eval per epoch,
       keep best checkpoint).
    5. Save the fine-tuned model to apps/ai/models/bert_intent_classifier/.
    6. Evaluate on the held-out test split and write primary-intent
       classification metrics to apps/ai/data/bert_eval_results.json.

Outputs:
    apps/ai/models/bert_intent_classifier/  (tokenizer + model)
    apps/ai/data/split.json                 (shared train/test split)
    apps/ai/data/bert_eval_results.json     (accuracy, precision, recall, f1)
"""

import json
import logging
import time
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    Trainer,
    TrainingArguments,
    TrainerCallback,
    EarlyStoppingCallback,
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("bert_trainer")

AI_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = AI_DIR / "data"
MODELS_DIR = AI_DIR / "models"
MODEL_OUTPUT_DIR = MODELS_DIR / "bert_intent_classifier"
SPLIT_PATH = DATA_DIR / "split.json"
RESULTS_PATH = DATA_DIR / "bert_eval_results.json"

MODEL_NAME = "bert-base-uncased"
MAX_LEN = 64
TEST_SIZE = 0.2
RANDOM_SEED = 42

# Weight of the auxiliary multi-label BCE loss relative to the primary CE
BCE_AUX_WEIGHT = 0.5

INTENTS = [
    "ACADEMIC_QUERY",
    "ATTENDANCE_QUERY",
    "MARK_ANALYSIS",
    "STUDY_PLAN",
    "CAREER_GUIDANCE",
    "ROADMAP_REQUEST",
    "PERFORMANCE_ANALYSIS",
    "RESOURCE_RECOMMENDATION",
    "EXAM_PREPARATION",
    "GENERAL_QUERY",
]
INTENT_TO_INDEX = {name: i for i, name in enumerate(INTENTS)}


class IntentTrainer(Trainer):
    """Trainer with a multi-task objective: CE on the primary intent plus
    weighted BCE on the full multi-hot vector.

    Pure multi-label BCE (as originally scoped) treats primary and secondary
    intents as equals, so the argmax often lands on a secondary intent and
    primary-intent accuracy collapses (observed in Sprint 5 experiments).
    Adding cross-entropy on the primary class makes the primary decisive
    while BCE keeps the secondary-intent signal, which the /predict endpoint
    uses for its thresholded secondary list.

    Sprint 6: the dataset was expanded to 37 examples each for MARK_ANALYSIS
    and STUDY_PLAN vs 22 for the other classes. Class-imbalanced CE made the
    head over-predict the majority classes (ATTENDANCE_QUERY F1 dropped to
    0.00). The CE term now uses inverse-frequency class weights so every
    intent contributes equally to the primary objective.
    """

    def __init__(self, class_weights=None, label_smoothing=0.0, *args, **kwargs):
        """Optionally receive per-class CE weights.

        Args:
            class_weights: Optional tensor of per-class CE weights.
            label_smoothing: Label smoothing epsilon for the CE term
                (Sprint 7 Task 2A; 0.0 disables it, reproducing v2).
            *args: Trainer positional args.
            **kwargs: Trainer keyword args.
        """
        self.class_weights = class_weights
        self.label_smoothing = label_smoothing
        super().__init__(*args, **kwargs)

    def compute_loss(
        self, model, inputs, return_outputs: bool = False, num_items_in_batch: int = None
    ) -> torch.Tensor:
        """Compute CE(primary) + BCE_AUX_WEIGHT * BCE(multi-hot) loss.

        Args:
            model: Model being trained.
            inputs: Batch dict with input_ids, attention_mask, labels,
                primary_labels.
            return_outputs: If True, return loss and outputs tuple.
            num_items_in_batch: Batch size hint (accepted for
                transformers >= 4.42 Trainer API compatibility).

        Returns:
            Loss tensor, or (loss, outputs) when return_outputs is True.
        """
        labels_multi = inputs.pop("labels")
        primary = inputs.pop("primary_labels")
        outputs = model(**inputs)
        logits = outputs.logits

        ce_loss = F.cross_entropy(
            logits, primary, weight=self.class_weights, label_smoothing=self.label_smoothing
        )
        bce_loss = F.binary_cross_entropy_with_logits(logits, labels_multi)
        loss = ce_loss + BCE_AUX_WEIGHT * bce_loss

        return (loss, outputs) if return_outputs else loss


class EpochLossLogger(TrainerCallback):
    """Records train/eval loss and eval accuracy at the end of each epoch."""

    def __init__(self) -> None:
        self.epoch_history: List[Dict[str, float]] = []

    def on_log(self, args, state, control, logs=None, **kwargs) -> None:
        """Append the latest log entry whenever 'epoch' appears in it."""
        if logs and "epoch" in logs:
            self.epoch_history.append(
                {
                    "epoch": float(logs["epoch"]),
                    "train_loss": float(logs.get("loss", float("nan"))),
                    "eval_loss": float(logs.get("eval_loss", float("nan"))),
                    "eval_accuracy": float(logs.get("eval_accuracy", float("nan"))),
                }
            )
            logger.info(
                "Epoch %.0f — train_loss=%.4f eval_loss=%.4f eval_accuracy=%.4f",
                float(logs["epoch"]),
                float(logs.get("loss", float("nan"))),
                float(logs.get("eval_loss", float("nan"))),
                float(logs.get("eval_accuracy", float("nan"))),
            )


def load_dataset() -> List[Dict[str, object]]:
    """Load the labeled dataset from queries.json.

    Returns:
        List of {query, primary_intent, secondary_intents} entries.
    """
    with open(DATA_DIR / "queries.json", "r", encoding="utf-8") as f:
        return json.load(f)


def make_label_vector(entry: Dict[str, object]) -> np.ndarray:
    """Build a multi-hot label vector from primary + secondary intents.

    Args:
        entry: Dataset entry.

    Returns:
        Numpy array of shape (num_intents,).
    """
    labels = [entry["primary_intent"]] + list(entry.get("secondary_intents", []))
    vector = np.zeros(len(INTENTS), dtype=np.float32)
    for intent in labels:
        vector[INTENT_TO_INDEX[intent]] = 1.0
    return vector


def make_primary_index(entry: Dict[str, object]) -> int:
    """Resolve the true primary intent index for a dataset entry.

    The multi-hot label vector alone is ambiguous when a secondary intent
    has a lower index than the primary, so the primary index is derived
    directly from the source entry.

    Args:
        entry: Dataset entry.

    Returns:
        Integer index of the primary intent in INTENTS.
    """
    return INTENT_TO_INDEX[entry["primary_intent"]]


def split_dataset(entries: List[Dict[str, object]]) -> Tuple[List[Dict[str, object]], List[Dict[str, object]]]:
    """Stratified 80/20 split by primary intent, persisted to split.json.

    Persisting the split guarantees every evaluation script measures
    the exact same held-out test set.

    Args:
        entries: Full dataset.

    Returns:
        Train and test entry lists.
    """
    primaries = [e["primary_intent"] for e in entries]
    train_idx, test_idx = train_test_split(
        np.arange(len(entries)),
        test_size=TEST_SIZE,
        random_state=RANDOM_SEED,
        stratify=primaries,
    )
    train_entries = [entries[i] for i in train_idx]
    test_entries = [entries[i] for i in test_idx]

    SPLIT_PATH.write_text(
        json.dumps(
            {
                "random_seed": RANDOM_SEED,
                "test_size": TEST_SIZE,
                "test_queries": [e["query"] for e in test_entries],
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    logger.info(
        "Split: %d train / %d test (stratified, persisted to %s)",
        len(train_entries),
        len(test_entries),
        SPLIT_PATH,
    )
    return train_entries, test_entries


def tokenize_entries(tokenizer, entries: List[Dict[str, object]]) -> Dict[str, object]:
    """Tokenize queries and stack multi-hot label vectors.

    Args:
        tokenizer: BERT tokenizer instance.
        entries: Dataset entries.

    Returns:
        HuggingFace DatasetDict-compatible dict of tensors.
    """
    encodings = tokenizer(
        [e["query"] for e in entries],
        padding="max_length",
        truncation=True,
        max_length=MAX_LEN,
        return_tensors="pt",
    )
    labels = torch.tensor(np.stack([make_label_vector(e) for e in entries]))
    primary = torch.tensor([make_primary_index(e) for e in entries], dtype=torch.long)
    return {
        "input_ids": encodings["input_ids"],
        "attention_mask": encodings["attention_mask"],
        "labels": labels,
        "primary_labels": primary,
    }


class IntentDataset(torch.utils.data.Dataset):
    """PyTorch dataset pre-tokenized for the Trainer."""

    def __init__(self, encodings: Dict[str, torch.Tensor]) -> None:
        self.encodings = encodings

    def __getitem__(self, idx: int) -> Dict[str, torch.Tensor]:
        return {key: val[idx] for key, val in self.encodings.items()}

    def __len__(self) -> int:
        return self.encodings["input_ids"].shape[0]


def compute_metrics(eval_pred) -> Dict[str, float]:
    """Compute primary-intent accuracy for checkpoint selection.

    The Trainer flattens all label columns into the eval prediction tuple,
    so the payload may be either (logits, labels) resolved via label_names
    or a flat (logits, labels, primary_labels) tuple — both are handled.

    Args:
        eval_pred: Evaluation prediction tuple from the Trainer.

    Returns:
        Dict of metric name -> value.
    """
    if hasattr(eval_pred, "predictions"):
        predictions = eval_pred.predictions
        label_ids = eval_pred.label_ids
    else:
        predictions = eval_pred[0]
        label_ids = eval_pred[1]

    if hasattr(predictions, "logits"):
        logits = predictions.logits
    elif isinstance(predictions, (tuple, list)):
        logits = predictions[-1]
    else:
        logits = predictions

    if isinstance(label_ids, dict):
        primary_labels = np.asarray(label_ids["primary_labels"])
    elif isinstance(label_ids, (tuple, list)):
        primary_labels = np.asarray(label_ids[-1]).reshape(-1)
    else:
        primary_labels = np.asarray(label_ids).reshape(-1)

    probs = 1.0 / (1.0 + np.exp(-np.asarray(logits)))
    preds = probs.argmax(axis=1)
    return {
        "eval_accuracy": accuracy_score(primary_labels, preds),
        "eval_f1": f1_score(primary_labels, preds, average="macro", zero_division=0),
    }


def compute_macro_metrics(true: np.ndarray, preds: np.ndarray) -> Dict[str, float]:
    """Compute macro accuracy/precision/recall/F1 on primary intents.

    Args:
        true: True class indices.
        preds: Predicted class indices.

    Returns:
        Dict of metric name -> value.
    """
    return {
        "accuracy": float(accuracy_score(true, preds)),
        "precision": float(precision_score(true, preds, average="macro", zero_division=0)),
        "recall": float(recall_score(true, preds, average="macro", zero_division=0)),
        "f1": float(f1_score(true, preds, average="macro", zero_division=0)),
    }


def per_class_f1(true: np.ndarray, preds: np.ndarray) -> Dict[str, float]:
    """Per-class F1 for primary intent classification.

    Args:
        true: True class indices.
        preds: Predicted class indices.

    Returns:
        Dict mapping intent name -> f1 score.
    """
    scores = f1_score(true, preds, average=None, zero_division=0, labels=list(range(len(INTENTS))))
    return {name: float(score) for name, score in zip(INTENTS, scores)}


def evaluate_model(model, tokenizer, test_entries: List[Dict[str, object]]) -> Dict[str, float]:
    """Evaluate the fine-tuned model on the held-out test set.

    Args:
        model: Fine-tuned BERT model.
        tokenizer: BERT tokenizer.
        test_entries: Test dataset entries.

    Returns:
        Metrics dict incl. per_class_f1.
    """
    model.eval()
    true_primary: List[int] = []
    pred_primary: List[int] = []

    with torch.no_grad():
        for entry in test_entries:
            enc = tokenizer(
                entry["query"],
                padding=True,
                truncation=True,
                max_length=MAX_LEN,
                return_tensors="pt",
            )
            logits = model(**enc).logits[0]
            probs = torch.sigmoid(logits)
            true_primary.append(INTENT_TO_INDEX[entry["primary_intent"]])
            pred_primary.append(int(probs.argmax().item()))

    true_arr = np.array(true_primary)
    pred_arr = np.array(pred_primary)

    metrics = compute_macro_metrics(true_arr, pred_arr)
    metrics["per_class_f1"] = per_class_f1(true_arr, pred_arr)
    metrics["test_samples"] = len(test_entries)
    metrics["prediction_distribution"] = dict(Counter(pred_arr.tolist()))
    return metrics


def main() -> None:
    """Run the full fine-tuning pipeline and write results.

    Optional CLI args (Sprint 6):
        --output-dir   model output dir (default models/bert_intent_classifier)
        --results-path eval results path (default data/bert_eval_results.json)

    Optional CLI args (Sprint 7 Task 2A, v3 run):
        --epochs           epochs (default 5, matching v2)
        --label-smoothing  CE label smoothing epsilon (default 0.0)
        --early-stop       stop training when eval macro-F1 stalls (patience 2)
    """
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", default=str(MODEL_OUTPUT_DIR))
    parser.add_argument("--results-path", default=str(RESULTS_PATH))
    parser.add_argument("--epochs", type=int, default=5)
    parser.add_argument("--label-smoothing", type=float, default=0.0)
    parser.add_argument("--early-stop", action="store_true")
    args = parser.parse_args()
    model_output_dir = Path(args.output_dir)
    results_path = Path(args.results_path)

    start = time.time()
    MODELS_DIR.mkdir(exist_ok=True)
    DATA_DIR.mkdir(exist_ok=True)
    model_output_dir.mkdir(parents=True, exist_ok=True)

    entries = load_dataset()
    train_entries, test_entries = split_dataset(entries)

    logger.info("Loading %s tokenizer and model (multi-label, %d classes)", MODEL_NAME, len(INTENTS))
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_NAME,
        num_labels=len(INTENTS),
        problem_type="multi_label_classification",
    )

    train_tokenized = tokenize_entries(tokenizer, train_entries)
    test_tokenized = tokenize_entries(tokenizer, test_entries)
    train_dataset = IntentDataset(train_tokenized)
    test_dataset = IntentDataset(test_tokenized)

    loss_logger = EpochLossLogger()

    training_args = TrainingArguments(
        output_dir=str(model_output_dir),
        num_train_epochs=args.epochs,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        learning_rate=2e-5,
        # NOTE (Sprint 5): the raw spec suggested warmup_steps=50, but this
        # dataset yields only ~60 total optimizer steps (12 steps x 5 epochs),
        # so a 50-step warmup would leave the learning rate at a fraction of
        # 2e-5 for nearly the whole run and the model would never converge.
        # Reduced to 10 steps — a short, standard warmup for small datasets.
        # The default linear decay-to-zero over 60 steps was also collapsing
        # the LR before the classifier head diverged (observed degenerate
        # all-one-class predictions), so the LR is held constant at 2e-5
        # after warmup instead.
        warmup_steps=10,
        lr_scheduler_type="constant",
        weight_decay=0.01,
        eval_strategy="epoch",
        save_strategy="best",
        load_best_model_at_end=True,
        metric_for_best_model="eval_f1" if args.early_stop else "eval_accuracy",
        greater_is_better=True,
        label_names=["labels", "primary_labels"],
        remove_unused_columns=False,
        save_total_limit=1,
        logging_steps=10,
        disable_tqdm=True,
    )

    callbacks = [loss_logger]
    if args.early_stop:
        # Metric monitored is metric_for_best_model (eval_f1) set above.
        callbacks.append(EarlyStoppingCallback(early_stopping_patience=2))

    logger.info(
        "Starting fine-tuning: %d train samples, %d epochs (smoothing=%.2f, early_stop=%s)",
        len(train_entries),
        args.epochs,
        args.label_smoothing,
        args.early_stop,
    )
    class_counts = Counter(e["primary_intent"] for e in train_entries)
    class_weights = torch.tensor(
        [
            (len(train_entries) / len(INTENTS)) / class_counts[intent]
            for intent in INTENTS
        ],
        dtype=torch.float32,
    )
    logger.info("CE class weights: %s", ", ".join(f"{n}={w:.3f}" for n, w in zip(INTENTS, class_weights.tolist())))
    trainer = IntentTrainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=test_dataset,
        compute_metrics=compute_metrics,
        callbacks=callbacks,
        class_weights=class_weights,
        label_smoothing=args.label_smoothing,
    )
    trainer.train()

    logger.info("Saving fine-tuned model to %s", model_output_dir)
    trainer.save_model(str(model_output_dir))
    tokenizer.save_pretrained(str(model_output_dir))

    metrics = evaluate_model(model, tokenizer, test_entries)
    metrics["epoch_history"] = loss_logger.epoch_history
    metrics["training_time_s"] = round(time.time() - start, 1)
    metrics["hyperparameters"] = {
        "epochs": args.epochs,
        "label_smoothing": args.label_smoothing,
        "early_stop": args.early_stop,
        "learning_rate": 2e-5,
        "batch_size": 16,
        "train_samples": len(train_entries),
        "test_samples": len(test_entries),
    }

    train_metrics = evaluate_model(model, tokenizer, train_entries)
    train_acc = train_metrics["accuracy"]
    metrics["train_accuracy"] = round(train_acc, 4)
    if train_acc < 0.85:
        logger.warning(
            "Sanity check failed: train accuracy %.2f < 0.85 — model may be underfit.",
            train_acc,
        )
    else:
        logger.info("Sanity check passed: train accuracy = %.4f", train_acc)

    results_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    logger.info(
        "Test set — accuracy=%.4f precision=%.4f recall=%.4f f1=%.4f (%d samples)",
        metrics["accuracy"],
        metrics["precision"],
        metrics["recall"],
        metrics["f1"],
        metrics["test_samples"],
    )
    logger.info("Results written to %s", results_path)
    logger.info("Total run time: %.1f s", metrics["training_time_s"])


if __name__ == "__main__":
    main()