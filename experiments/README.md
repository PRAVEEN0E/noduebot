# Research Experiments

This directory tracks research experiments, benchmarking, and evaluation scripts for EduFusion AI models.

## Baselines

### Sprint 2 Baseline
- **Task:** Zero-Shot Intent Detection
- **Model:** `facebook/bart-large-mnli`
- **Embedding Model:** `sentence-transformers/all-MiniLM-L6-v2`
- **Methodology:** NLI-based zero-shot text classification mapping a premise (query) to hypotheses (intents). Softmax probabilities are used to calculate confidence scores.

## Future Models for Comparison
In upcoming sprints, we plan to replace the zero-shot baseline with fine-tuned models to reduce inference latency and improve domain-specific accuracy.

Candidates include:
- Fine-tuned BERT
- DistilBERT
- RoBERTa
- DeBERTa

## Comparison Metrics
Experiments will be evaluated based on:
1. **Accuracy:** Overall correctness across the evaluation dataset.
2. **Precision & Recall (Macro):** Ability to distinguish similar intents.
3. **Macro-F1:** Harmonic mean of precision and recall.
4. **Latency:** Cold start and warm inference execution time.
5. **Model Size:** VRAM / Memory footprint.
6. **Confidence Calibration:** How well the model's confidence scores reflect its actual accuracy.
