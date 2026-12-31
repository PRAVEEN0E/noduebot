# Sprint 3 + 4 Architecture

## System Overview

EduFusion AI is a multi-agent academic intelligence system. This document describes the complete architecture after Sprint 3 and 4 implementation.

```
React (apps/web)
  ↕ SSE + HTTP
Fastify API (apps/api :3001)
  ↕ HTTP
FastAPI AI Service (apps/ai :8000)
  ↕
Agents (Python)
  ↕
PostgreSQL (Neon) ← Prisma ORM
```

## Sprint 3 — Agent System Architecture

### Python AI Service: `apps/ai/app/agents/`

| Module | Purpose |
|--------|---------|
| `base/base_agent.py` | Abstract `BaseAgent` interface |
| `base/agent_types.py` | Enums: `AgentStatus`, `ConfidenceLevel` |
| `base/agent_result.py` | Structured `AgentResult` Pydantic model |
| `coordinator/router.py` | `DynamicAgentRouter` — intent-to-agent scoring |
| `coordinator/coordinator.py` | `AgentCoordinator` — parallel `asyncio.gather()` execution |
| `coordinator/execution_plan.py` | Intent→agent map and dependency DAG |
| `learning/learning_agent.py` | Identifies weak subjects and learning gaps |
| `performance/performance_agent.py` | Analyzes marks trends and indicators |
| `risk/risk_agent.py` | Calculates academic risk score |
| `roadmap/roadmap_agent.py` | Generates subject-prioritized study plan |
| `recommendation/recommendation_agent.py` | Ranks actionable recommendations |
| `assignment/assignment_agent.py` | Analyzes assignment status |
| `fusion/fusion_engine.py` | Merges agent outputs, deduplicates insights |
| `fusion/confidence_scorer.py` | Computes final confidence from evidence |
| `explainability/evidence_tracer.py` | Traces recommendations to source data |

### API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /orchestrate` | Full pipeline: query → agents → fusion → response |
| `POST /predict` | Sprint 2 intent detection (preserved) |
| `GET /health` | Service health with model status |

### Selection Score Formula
```
score = intent_relevance * 0.5
      + secondary_intent_relevance * 0.2
      + context_availability * 0.2
      + intent_confidence * 0.1
```
Threshold: configurable via `AGENT_SELECTION_THRESHOLD` env var (default: 0.55).

### Dependency Graph
```
performance → risk
performance → recommendation (via learning)
learning    → roadmap
learning    → recommendation
```

## Sprint 4 — Full Stack Architecture

### Fastify API: `apps/api/src/`

| File | Purpose |
|------|---------|
| `routes/ai.ts` | `POST /api/ai/orchestrate` (SSE), `GET /api/student/ai/summary` |
| `services/orchestrateClient.ts` | HTTP client to Python `/orchestrate` |
| `services/contextService.ts` | Retrieves student context from Prisma |
| `services/groqClient.ts` | Sends structured evidence to Groq for NL generation |

### SSE Streaming Flow
```
React EventSource
  ← event: status  (5 progressive stages)
  ← event: result  (full orchestration payload)
  ← event: error   (on failure)
```

### React Frontend: `apps/web/src/`

| File | Purpose |
|------|---------|
| `pages/ChatPage.tsx` | Full SSE chat UI with explainability panel |
| `pages/DashboardPage.tsx` | Academic overview: marks, attendance, risk |
| `main.tsx` | React Router v6 routing |

### Database Changes
- Added `OrchestrationLog` model for research telemetry logging.
- `prisma/seed.ts` seeds test student with realistic declining marks data.
