# Sprint 2 Implementation

## Overview
This sprint focuses on replacing the mock AI endpoint in the Python AI Service with actual zero-shot inference using a BART-based NLI model (`facebook/bart-large-mnli`), and adding semantic embeddings using `sentence-transformers/all-MiniLM-L6-v2`.

## Existing Architecture Discovered
The original `apps/ai` service was a lightweight FastAPI skeleton with a stubbed endpoint. 
It included basic requirements, a placeholder `main.py`, and a mock `predict.py` router.

## Sprint 2 Architecture
The service has been refactored into a scalable, production-ready design:
- **`app/models/`**: Encapsulates model-loading logic. Includes `BaseIntentDetector` abstraction for future fine-tuning, and implementations for zero-shot and sentence embeddings.
- **`app/services/`**: Encapsulates business logic, separating route handling from model execution.
- **`app/schemas/`**: Pydantic models for request/response validation.
- **`app/api/`**: API route controllers.
- **`config/`**: Externalized configuration (e.g., intent taxonomy).
- **`datasets/` & `evaluation/`**: Created for baseline metrics and robust testing.
- **`experiments/`**: Added benchmarking tools for profiling latency.

## Model Used
- **Intent Detection:** `facebook/bart-large-mnli` (Zero-Shot Classification via NLI).
- **Embeddings:** `sentence-transformers/all-MiniLM-L6-v2`.

## Intent Taxonomy
Defined in `config/intents.json`. Candidates include: `academic_performance`, `attendance`, `internal_marks`, `assignment`, `subject_weakness`, `learning_resources`, `study_plan`, `roadmap`, `exam_preparation`, `academic_risk`, `recommendation`, `general_academic_query`.

## API Contract
- `POST /predict`: Accepts a `query` (string) and an optional `context` (dict). Returns `intent`, `confidence`, `secondary_intents`, and `embeddings`.
- `GET /health`: Returns actual model initialization states.

## Testing Strategy
- Unit and integration testing using `pytest`.
- Comprehensive validation of input schemas and error handling.
- E2E testing of the prediction pipeline (both intent classification and embeddings).

## Future Fine-Tuning Plan
The system uses a `BaseIntentDetector` interface. In future sprints, the `ZeroShotBARTIntentDetector` can be seamlessly swapped with a `FineTunedIntentDetector` (e.g., fine-tuned BERT or RoBERTa) without modifying the API contract or dependent services.
