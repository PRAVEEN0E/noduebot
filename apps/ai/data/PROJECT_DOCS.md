# Student AI Decision & Recommendation System
## Complete Project Documentation

---

## 1. PROJECT OVERVIEW

### What this system does

The Student AI Decision & Recommendation System ("EduFusion") is a multi-agent academic advisory platform for engineering students. A student types a natural-language question — in English or code-mixed Indian English ("python internal la 64 vachu final la enna score venum?") — and receives a structured, evidence-grounded recommendation: which subject to prioritize, how to plan study time, whether attendance or marks put them at academic risk, which resources to use, and what career/roadmap steps to take. Every answer traces back to the student's actual records (attendance percentages, internal marks, semester, department) via an evidence array, so nothing is fabricated.

The product is a three-service system: a React frontend (`apps/web`, port 5173) where students chat and view dashboards; a Node.js Fastify backend (`apps/api`, port 3001) that owns the database (Prisma + PostgreSQL/Neon), orchestrates a team of seven specialist agents, fuses their outputs, scores confidence, and writes a recommendation log; and a Python FastAPI microservice (`apps/ai`, port 8000) that performs intent detection (fine-tuned BERT with a BART zero-shot fallback) and query embedding. The output a user sees is a recommendation card with an action headline, reasoning list, confidence score, and per-item evidence — e.g. *"Focus on improving internal marks"* at 79% confidence, backed by `internalMarks: 69.2 → readiness Medium`.

### Research context

This project is being developed as an IEEE-paper submission (Sprint 5–6 evaluation sprint). The paper's core claim: a **dynamic multi-agent architecture** — intent-driven agent routing, parallel execution, fusion, and explainability — produces measurably more complete, specific, and actionable academic recommendations than any single best agent. The evidence is a reproducible experimental set: fine-tuned BERT vs BART zero-shot intent classification on a code-mixed student corpus (Table 1), a latency breakdown with a controlled parallel-speedup experiment (Table 2), and an A/B comparison of single-agent vs fused multi-agent responses scored by an LLM evaluator (Table 3). The dataset (254 labeled queries across 10 intent classes, 26% multi-intent), the shared train/test split, and all training recipes — including documented failure modes (degenerate training from warmup/scheduler misconfiguration) — are designed to be honest and reproducible.

### System status

- **Sprints 1–4**: Core architecture — FastAPI Python service, Fastify backend, React frontend, Prisma schema, seven rule-based agents, dynamic router, fusion engine, confidence scorer, explainability layer, seed data.
- **Sprint 5**: Evaluation sprint — 224-query labeled corpus, BERT fine-tuning (v1) + BART baseline eval, agent-selection eval, latency benchmark, A/B comparison, IEEE tables, `sprint5_summary.md` with confidence-weight re-calibration recommendation.
- **Sprint 6**: Final evaluation pass — corpus expanded to 254 queries (37 examples each for MARK_ANALYSIS/STUDY_PLAN, 22 for most others), BERT v2 retrained with inverse-frequency class weighting (accuracy 0.533 → 0.745), career/roadmap agents added to the deployed router, all evals re-run on the final 51-query test split, `_final` artifacts produced, orphaned-uvicorn bug diagnosed and fixed, 5-query integration test passing.
- **Sprint 7**: Production UI rebuild — full teardown of `apps/web` and premium rebuild (Obsidian dark theme, tokens-based design system), plus three new Fastify read endpoints (`/api/dashboard/:studentId`, `/api/recommendations`, `/api/subjects/:subjectId`) with Redis caching and a `resolveStudent` identity-resolution service.

**Live state**: all three services run locally (ai :8000, api :3001, web :5173), Redis at :6379, seeded student `CSE2021001` ("Test Student", CSE Sem 6) with 5 subjects; API typecheck + web build clean; 27 pytest tests pass; integration test 5/5.

---

## 2. ARCHITECTURE OVERVIEW

### High-level pipeline

```
Student query (chat box or quick ask)
   │
   ▼
┌─────────────────────────────┐
│ apps/web  (React + TanStack)│  POST /api/recommend {studentId, query}
└──────────────┬──────────────┘
               │
               ▼
┌────────────────────────────────────────────────────────────────────┐
│ apps/api (Fastify :3001)                                           │
│  1. resolveStudent(studentId)  → real DB student or fallback       │
│  2. getStudentContext()        → attendance/marks/exam/history     │
│  3. callPythonPredict()        → POST http://localhost:8000/predict │
│  4. selectAgents(intents, ctx) → dynamic agent team (3 stages)     │
│  5. runOrchestrator(team)      → 7 agents in PARALLEL (Promise.all)│
│  6. fuse(outputs)              → dedup + conflict check            │
│  7. score(fused, ctx, intents) → confidence in [0,1]               │
│  8. explain(fused, ...)        → {subject, action, why, target}    │
│  9. prisma.recommendationLog   → persist + invalidate Redis caches │
└──────────────┬────────────────────────────────────────────────────┘
               │  response: {subject, action, confidence, why,
               ▼  target, intent, agents, evidence}
┌─────────────────────────────┐
│ apps/ai (FastAPI :8000)     │
│  /predict → BERT primary,   │
│  BART zero-shot fallback,   │
│  384-dim embeddings         │
└─────────────────────────────┘
   │
   ▼
Recommendation card rendered in the chat: action headline,
REASONING › list, EVIDENCE source→value (context), confidence badge,
agent pills; also persisted to History page and dashboard "recent"
panel via /api/dashboard & /api/recommendations.
```

### Three-service architecture

- **apps/ai (Python FastAPI, port 8000)** — "EduFusion AI — Multi-Agent Academic Intelligence" (v2.0.0). Owns all ML: fine-tuned BERT intent classifier (primary), BART zero-shot classifier (fallback), `all-MiniLM-L6-v2` embedder. Single endpoint `POST /predict` plus `GET /health`. Models load lazily at first request (module-scope singletons). Also contains the Python agent framework (`app/agents/...`) used by the evaluation scripts (router, coordinator, fusion, confidence scorer, evidence tracer).
- **apps/api (Node.js Fastify, port 3001)** — the orchestrator/owner of truth. Prisma → PostgreSQL (Neon), ioredis → Redis. Implements the production agent system: 7 rule-based agents, 3-stage dynamic router, parallel orchestrator, fusion engine, confidence scorer, explainability layer, recommendation logging. Serves the chat endpoint and the three Sprint 7 read endpoints.
- **apps/web (React + Vite, port 5173)** — the presentation layer. React 18, react-router-dom v7, TanStack Query v5, lucide-react icons. Pages: Dashboard, Chat, Subject detail, History. Dark Obsidian theme driven by CSS design tokens.

### How services communicate

| Call | Direction | Payload |
|------|-----------|---------|
| `/api/recommend` | web → api (axios/fetch, JSON) | `{studentId, query}` |
| `/predict` | api → ai (axios, 90 s timeout) | `{query, student_context}` → `{intent, confidence, secondary_intents, embeddings}` |
| `/api/dashboard`, `/api/recommendations`, `/api/subjects` | web → api | studentId params; JSON responses |
| Groq API | api (explainability) / ai (A/B eval) | structured prompt → explanation text / A/B scores |

**Redis caching strategy**: read endpoints cache by studentId — dashboard `60 s` TTL, recommendations `30 s` TTL (key prefixes `dashboard:` and `recs:`). `POST /api/recommend` *invalidates* both caches for the student after writing a log (`cacheDel(dashboard:${id}, recs:${id})`), so the UI never shows stale data after a chat turn. All Redis operations are wrapped in non-fatal try/catch so a Redis outage degrades to live DB queries instead of 500s. Measured effect: dashboard cold 7474 ms → cached 44 ms.

### Data flow diagram

```
React (web :5173)                Fastify (api :3001)            Python (ai :8000)
       │  POST /api/recommend ──────────►│
       │                                 │  POST /predict ──────────────►│
       │                                 │  ◄──── intent+embeddings ─────│
       │                                 │  selectAgents (3 stages)
       │                                 │  Promise.all → 7 agents
       │                                 │  fuse → score → explain
       │                                 │  Prisma log + Redis invalidation
       │  ◄─────────────── JSON response ─│
       │  render card (intent/agents/evidence)
       │  GET /api/dashboard|recommendations|subjects ──►│  (Redis-cached)
```

---

## 3. TECH STACK

### Complete technology list

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| API framework | Fastify | ^4.27.0 | HTTP server for `apps/api` |
| ORM | Prisma / @prisma/client | ^5.14.0 | All DB access (PostgreSQL) |
| Cache | ioredis | ^5.4.1 | Dashboard/recs caching |
| HTTP client | axios | ^1.7.2 | api → ai calls, web → api |
| LLM SDK | groq-sdk | ^1.5.0 | Explanations (api), A/B evaluator (ai) |
| Validation | zod | ^3.23.8 | Request validation |
| CORS | @fastify/cors | ^9.0.1 | Browser access from :5173 |
| Typescript | typescript (api) | ^5.4.5 | Type-checking / build |
| AI framework | FastAPI | (unpinned) | Python service router |
| ASGI server | uvicorn | (unpinned) | Serve FastAPI on :8000 |
| Validation | pydantic / pydantic-settings | (unpinned) | Request schemas, settings |
| ML | transformers | (unpinned) | BERT/BART models + Trainer |
| ML | torch | (unpinned) | Tensor backend |
| Embeddings | sentence-transformers | (unpinned) | `all-MiniLM-L6-v2` |
| Metrics | scikit-learn | (unpinned) | accuracy/precision/recall/F1 |
| HTTP | httpx | (unpinned) | A/B script → live /predict + Groq |
| Tests | pytest | (unpinned) | 27 unit/API tests |
| Frontend | React | ^18.2.0 | UI |
| Routing | react-router-dom | ^7.18.2 | SPA routes |
| Data fetching | @tanstack/react-query | ^5.101.4 | Server state, caching, retry |
| Icons | lucide-react | ^1.31.0 | Icon set |
| Markdown | react-markdown | ^10.1.0 | Render responses |
| Build | Vite | ^5.2.0 | Dev server + bundling |
| Database | PostgreSQL (Neon cloud) | — | Persistent store |
| Cache server | Redis | — | Read-path cache |
| Models | bert-base-uncased | — | Fine-tuned intent classifier |
| Models | facebook/bart-large-mnli | — | Zero-shot fallback + baseline |
| Models | all-MiniLM-L6-v2 | — | 384-dim query embeddings |
| LLM | groq llama-3.3-70b-versatile | — | A/B response evaluator |
| LLM | groq llama-3.1-8b-instant | — | Natural-language explanations |

### Key design decisions

1. **Separate Python microservice for ML** — PyTorch/transformers inference is CPU-heavy and slow to load; isolating it behind one HTTP endpoint keeps the Node backend fast, lets models lazy-load independently, and matches the Python ecosystem for training/eval scripts. Lazy model loading is enforced by project rule.
2. **Fine-tuned BERT primary with BART zero-shot fallback** — BERT is 5–10× cheaper on CPU and beats BART (+0.256 accuracy in final tables), but a zero-shot fallback keeps /predict working with no model checkpoint (robustness); the two models' complementary per-class strengths motivate a future ensemble.
3. **`Promise.all` parallel agent execution** — agents are independent by design; wall time becomes `max(tᵢ)` instead of `Σ tᵢ`. The controlled experiment proves 4.41× speedup at realistic 150 ms/agent loads; per-agent try/catch → null keeps one failing agent from killing the team.
4. **Rule-based agents over LLM agents (for now)** — deterministic, ~0 ms, fully evidence-traceable, and testable (pytest covers every agent). Real inference per agent is deferred to future work; the A/B result proves the *architecture* wins even with rule-based bodies.
5. **Multi-task CE + 0.5×BCE objective** — pure multi-label BCE collapses primary-intent accuracy (argmax lands on secondaries); adding CE on the primary makes it decisive while BCE keeps the secondary signal used by routing. Inverse-frequency CE weights (Sprint 6) counter class imbalance.
6. **Persisted shared 80/20 split (`split.json`)** — every evaluation script measures the *same* held-out test set (fixed seed 42), making BERT-vs-BART and all downstream tables directly comparable and reproducible.
7. **Redis read-caching + write-through invalidation** — dashboard/recs reads are hot (every page load) and expensive (multiple Prisma queries over Neon); caching them with short TTUs and invalidating on recommend keeps data fresh with ~170× faster reads.
8. **Strict typing + single shared context object** — `StudentContext` flows through router → agents → fusion → scoring unchanged, so evidence chains stay traceable from database row to UI string.

---

## 4. DATABASE SCHEMA

All Prisma models (`apps/api/prisma/schema.prisma`), PostgreSQL via `env("DATABASE_URL")`:

| Model | Fields (type) | Relations | Indexes |
|-------|---------------|-----------|---------|
| **Student** | `id String @id @default(uuid())`, `name String`, `rollNumber String @unique`, `department String`, `semester Int`, `createdAt DateTime @default(now())` | → Attendance[], InternalMark[], RecommendationLog[] | unique rollNumber |
| **Subject** | `id String @id @default(uuid())`, `name String`, `code String`, `department String`, `semester Int` | → Attendance[], InternalMark[] | — |
| **Attendance** | `id String @id @default(uuid())`, `studentId String`, `subjectId String`, `percentage Float`, `updatedAt DateTime @updatedAt` | Student, Subject | @@index([studentId]) |
| **InternalMark** | `id String @id @default(uuid())`, `studentId String`, `subjectId String`, `mark Float`, `maxMark Float`, `assessmentType String`, `updatedAt DateTime @updatedAt` | Student, Subject | @@index([studentId]) |
| **RecommendationLog** | `id String @id @default(uuid())`, `studentId String`, `query String`, `detectedIntent String`, `agentsUsed String[]`, `fusedResponse Json`, `confidenceScore Float`, `createdAt DateTime @default(now())` | Student | @@index([studentId]) |

**What each stores**: `Student` is the identity anchor (uuid, unique rollNumber). `Subject` is the catalog (name/code/dept/semester). `Attendance` and `InternalMark` are the per-subject academic records (percentage; mark/maxMark + assessmentType e.g. `INTERNAL`); both are 1-per-student-per-subject rows. `RecommendationLog` is the audit trail — every chat turn's query, detected intent, agent team, full fused JSON, and confidence — which powers the History page and dashboard "recent" panel.

### How data is structured per student (seed data, `prisma/seed.ts`)

```
Student:  Test Student | CSE2021001 | CSE | Semester 6
├── Attendance
│   ├── Artificial Intelligence (AI)    68%   ← below 75% → risk driver
│   ├── Database Management Systems     82%
│   ├── Web Technology                  91%
│   ├── Computer Networks (CN)          74%   ← below 75% → risk driver
│   └── Software Engineering            79%
├── InternalMark (max 100, INTERNAL)
│   ├── AI     58   ← weak (<65)
│   ├── DBMS   72
│   ├── WT     81
│   ├── CN     65
│   └── SE     70
│   ── internal average ≈ 69.2% → placement readiness "Medium"
└── RecommendationLog  (5 rows from integration test)
```

The dashboard risk computation over this data: attendance <75 or internal mark <65 → HIGH; <85 / <75 → MEDIUM; else LOW → this student shows **MEDIUM** risk (AI 68%/58%, CN 74%/65% cross the thresholds).

---

## 5. PYTHON AI MICROSERVICE

### Intent detection pipeline

**Primary model**: fine-tuned `bert-base-uncased` (checkpoint at `apps/ai/models/bert_intent_classifier/`). **Fallback**: BART zero-shot (`facebook/bart-large-mnli`) if the checkpoint is missing or fails to load.

Step by step (`app/models/intent_classifier.py`):
1. Tokenize query (max 64 tokens for BERT; no limit for BART).
2. BERT path: single forward pass → 10 logits → sigmoid → primary = argmax; secondaries = all labels ≥ 0.5 (excluding primary), capped at 3.
3. BART path: `pipeline("zero-shot-classification", multi_label=True)` with the 10 candidate labels → primary = top label; secondaries = labels ≥ 0.5 (excluding primary), capped at 3.
4. Confidence = sigmoid score of the primary label.

**The 10 intent classes** (shared by `bert_trainer.py`, `bart_evaluator.py`, `config/intents.json`):

| Intent | Examples (from queries.json) |
|--------|------------------------------|
| ACADEMIC_QUERY | "I don't understand joins in SQL, can you teach me bro?", "what is the full form of ACID in DBMS?" |
| ATTENDANCE_QUERY | "how many days can I skip if my attendance is 74 right now?", "medical leave counts for attendance or not?" |
| MARK_ANALYSIS | "I got 23 in maths IA, can I still pass with external marks?", "python internal la 64 vachu final la enna score venum?" |
| STUDY_PLAN | "plan my studies for next one month, I have 3 internals coming", "give me a time table focusing on my weakest subject computer networks" |
| CAREER_GUIDANCE | "does CGPA matter for interviews or skills matter more?", "what is the scope of cybersecurity career in India?" |
| ROADMAP_REQUEST | "give me a 12 month roadmap to master node.js", "roadmap for becoming a cloud engineer in 1 year" |
| PERFORMANCE_ANALYSIS | "check my semester performance and tell weak areas", "I topped IA1 but failed IA2, is there a pattern in my performance?" |
| RESOURCE_RECOMMENDATION | "recommend websites to practice OS problems", "suggest best YouTube channels for learning Python" |
| EXAM_PREPARATION | "how to study operating systems for exam in 5 days", "previous year question papers - how to use them for exam prep?" |
| GENERAL_QUERY | "what can you do?", "hii how are you" |

**Multi-label classification**: labels are a 10-way multi-hot vector (`primary + secondary_intents`). The training objective (CE on primary + 0.5×BCE on multi-hot) makes the *primary* decisive while retaining secondary signal; at inference, threshold 0.5 with a max of 3 secondaries, matching the BART evaluator exactly.

**PredictRequest**:
```python
class PredictRequest(BaseModel):
    query: str = Field(..., min_length=1)
    student_context: Optional[Dict[str, Any]] = None
```

**PredictResponse**:
```python
class PredictResponse(BaseModel):
    intent: str
    confidence: float
    secondary_intents: List[str]
    embeddings: List[float]
```

### Embedding model

`sentence-transformers/all-MiniLM-L6-v2` (384-dim, L2-normalized), loaded lazily on CPU/GPU (`device = 'cuda' if torch.cuda.is_available() else 'cpu'`), encoding under `torch.no_grad()`. Currently returned by `/predict` for downstream similarity use (future corpus-retrieval / duplicate-query work); not yet consumed by the Node router.

### Training details (bert_trainer.py)

- **Dataset**: 254 labeled queries (Sprint 6 corpus); **split**: stratified 80/20 by primary intent, seed 42, persisted to `data/split.json` → **203 train / 51 test** (v1 run used the 224-query corpus: 179/45).
- **Hyperparameters**: 5 epochs, batch 16, lr `2e-5`, weight decay 0.01, `max_length=64`, eval per epoch, save best by `eval_accuracy`, `save_total_limit=1`, `label_names=["labels","primary_labels"]`.
- **Objective**: `loss = CE(logits, primary, weight=class_weights) + 0.5 * BCEWithLogits(logits, multi_hot)`, where class weights are inverse-frequency `(N/10) / count(intent)` (Sprint 6, to counter the 37-vs-22 class imbalance that collapsed ATTENDANCE_QUERY F1 to 0.00 in v1).

**Three documented deviations from the raw spec** (all annotated in the file):
1. **`warmup_steps` 50 → 10** — the dataset yields only ~60 total optimizer steps (12 steps × 5 epochs), so a 50-step warmup pins LR near zero for almost the whole run and the model never converges (observed: degenerate all-one-class predictions).
2. **`lr_scheduler_type="constant"`** — the default linear decay-to-zero wiped the LR out by epoch 3 (60 steps), also producing degenerate predictions; constant LR after the 10-step warmup keeps the classifier head learning.
3. **CE + 0.5×BCE instead of pure BCE** — pure multi-label BCE treats primary and secondary intents as equals, so argmax routinely landed on a secondary and primary accuracy collapsed (0.49 train / 0.47 test in early experiments). The CE term makes the primary the deciding class, exactly what the paper's intent metric needs.

**Where the model is saved**: `apps/ai/models/bert_intent_classifier/` (model + tokenizer, best checkpoint). Results → `data/bert_eval_results_v2.json` (final) / `data/bert_eval_results.json` (v1). V2 run: 793.2 s training, train accuracy 0.9655, test 0.745/0.808/0.730/0.739.

### /predict endpoint

`POST http://localhost:8000/predict` — validates via Pydantic (422 on empty/missing `query`), classifies, embeds, returns the response above; `500` with the exception message on failure. **BERT-vs-BART decision**: `intent_classifier.classify()` attempts the fine-tuned BERT checkpoint first; only if it is absent/fails to load does it construct the BART pipeline.

Example request:
```json
{ "query": "My CN attendance is 74%. Will I be detained?", "student_context": {} }
```
Example response:
```json
{
  "intent": "ATTENDANCE_QUERY",
  "confidence": 0.73,
  "secondary_intents": ["CAREER_GUIDANCE", "MARK_ANALYSIS"],
  "embeddings": [-0.0312, 0.0589, "…384 floats…"]
}
```

---

## 6. NODE.JS AGENT SYSTEM

### Agent roster

| Agent | File | Handles | Evidence used | Output shape |
|-------|------|---------|---------------|--------------|
| learning | `agents/learningAgent.ts` | conceptual gaps, weak subjects, textbook help | internalMarks, attendance | recommendation text + evidence |
| performance | `agents/performanceAgent.ts` | semester performance, trends, weak areas | internalMarks, attendance | averages/trends + recommendation |
| planning | `agents/planningAgent.ts` | study plans, schedules, routines | examSchedule, internalMarks | plan + recommendation |
| risk | `agents/riskAgent.ts` | debarment/attendance risk | attendance, internalMarks | risk assessment + recommendation |
| resource | `agents/resourceAgent.ts` | books, channels, courses | subjects, internalMarks | resource list + recommendation |
| career | `agents/careerAgent.ts` | placements, domains, readiness | semester, internalMarks, history | readiness + recommendation |
| roadmap | `agents/roadmapAgent.ts` | phase-wise roadmaps, tech stacks | semester, subjects, internalMarks, history | roadmap + recommendation |

Each agent follows `async function runXAgent(context: StudentContext): Promise<AgentOutput>` (project rule). Deployed agents are rule-based (sub-ms); a dead Groq-powered alternative orchestrator exists at `src/services/orchestrateClient.ts` (unused — pending deletion).

### StudentContext type

```typescript
interface StudentContext {
  studentId: string;
  department: string;
  semester: number;
  attendance: Record<string, number>;        // subject → percentage
  internalMarks: Record<string, any>;        // subject → mark/percent
  subjects: Record<string, any>;
  examSchedule: Record<string, any>;
  recommendationHistory: any[];
}
```

### AgentOutput type

```typescript
interface Evidence { source: string; value: any; context?: string; }
interface AgentOutput {
  agentId: string;
  recommendation: string;
  evidence: Evidence[];
  reasoning: string;
  confidence: number;
  metadata: Record<string, any>;
}
```

### Dynamic router (agentRouter.ts) — 3 stages

**Stage 1 — Rule-based filtering** via `CAPABILITY_MATRIX` (hard mapping, 10 intents):

| Intent | Agents |
|--------|--------|
| ACADEMIC_QUERY | learning, performance |
| MARK_ANALYSIS | learning, performance |
| STUDY_PLAN | planning, learning |
| EXAM_PREPARATION | planning, learning |
| ATTENDANCE_QUERY | performance, risk |
| PERFORMANCE_ANALYSIS | performance, risk |
| RESOURCE_RECOMMENDATION | resource, learning |
| CAREER_GUIDANCE | career, roadmap |
| ROADMAP_REQUEST | roadmap, resource |
| GENERAL_QUERY | learning |

**Stage 2 — Context-driven relevance**: (a) conditional risk: if any attendance `< 75` **and** the intents include ATTENDANCE_QUERY/PERFORMANCE_ANALYSIS/EXAM_PREPARATION → add `risk`; (b) coverage pruning via `AGENT_CONTEXT_WEIGHTS` — each agent declares context dependencies with weights (e.g. `risk: {attendance: 1.0, internalMarks: 0.4}`); `contextCoverage(agent, ctx) = Σ coveredWeight / Σ totalWeight`, and any agent with coverage `0` is dropped (e.g. career/roadmap without semester data).

**Stage 3 — LLM arbitration**: triggered only when the team is empty (`selected.size === 0`) — currently a mocked fallback that defaults to `planning`.

The evaluation scripts also use a scoring formula (Python `DynamicAgentRouter`, `router.py`), faithful to the routing spirit:
*score = intent_relevance × 0.5 + secondary_relevance × 0.2 + context_availability × 0.2 + intent_confidence × 0.1*, threshold 0.55.

### Parallel execution (orchestrator.ts)

`runOrchestrator(selectedAgents, context)` maps each agent id to its function and fires all with `Promise.all`. Each promise is wrapped in try/catch → `null`, and `null`s are filtered, so one failing agent degrades the team without failing the request. **Latency benefit**: sequential = `Σ tᵢ`, parallel = `max(tᵢ)`; speedup = `Σ tᵢ / max(tᵢ)`. Controlled experiment (150 ms simulated per-agent load, 51 queries): sequential 695.81 ms vs parallel 157.72 ms → **4.41×**. Measured real-system factor is 1.0× because deployed rule-based agents run in <1 ms each (their sums and maxes are indistinguishable).

### Response fusion (fusionEngine.ts)

1. **Deduplication** — iterate outputs; if another recommendation has the *identical string*, merge it: push `agentId` into `sourceAgents` and append its `evidence[]` to the existing entry (evidence accumulates per merged agent).
2. **Conflict detection** — structural only: if the deduped list exceeds 3 recommendations, a conflict string is recorded ("Multiple diverse recommendations generated. Displaying top priorities."). No semantic conflict analysis in the deployed engine (honest limitation).
3. **Conflict resolution** — priority is implicit in ordering (first-come) plus the cap note; the explainability layer surfaces only the top recommendation as `action`.
4. **Evidence chain construction** — each fused entry carries `evidence: Evidence[]` = `{source, value, context}` triples (e.g. `internalMarks → 69.2 → "Current internal average 69.2% → readiness Medium"`), the unit rendered by the UI's EVIDENCE block and echoed into `FinalRecommendation.evidence`.

Output shape:
```typescript
interface FusedResponse {
  recommendations: { recommendation: string; evidence: Evidence[]; sourceAgents: string[] }[];
  conflicts: string[];
}
```

### Confidence scorer (confidenceScorer.ts)

Final formula (Sprint 5-calibrated weights, sum = 1.0):
*C_final = 0.25·agent_confidence + 0.30·evidence_strength + 0.30·intent_match + 0.15·inter_agent_agreement*, clamped to [0, 1].

- `agent_confidence` (w1 = 0.25) — currently a near-constant 0.85 mock (rule-based agents); weight *trimmed* from 0.40 because it carries no signal today.
- `evidence_strength` (w2 = 0.30) — fraction of recommendations with non-empty evidence (0.9 per evidenced rec, 0.6 otherwise, averaged); the strongest driver of recommendation specificity (Table 3), kept high.
- `intent_match` (w3 = 0.30) — 0.9 when intents were detected, 0.5 otherwise; *raised* from 0.20 because intent detection is the weakest, highest-leverage component (v1 53% accuracy → wrong intents propagate into wrong agent teams).
- `inter_agent_agreement` (w4 = 0.15) — 0.95 with no conflicts, 0.6 with conflicts; teams are oversized, so disagreement is a real signal; raised from 0.10.

Sprint 5 evidence argued for this exact re-weighting (from w1=0.40/w2=0.30/w3=0.20/w4=0.10); a fitted optimum requires a calibration study (future work). Example output: 0.79 confidence = "HIGH" on the attendance query.

### Explainability layer (explainability.ts)

**Input**: the fused response, the agent evidence chains, and the confidence score. **Output**:
```typescript
interface FinalRecommendation {
  subject: string;      // "Academic Performance"
  action: string;       // top fused recommendation (e.g. "Focus on improving internal marks.")
  confidence: number;   // rounded to 2dp
  why: string[];        // one entry per fused recommendation (the recommendation strings)
  target: string;       // "Improve overall standing"
}
```
`why[]` therefore contains the distilled recommendation list from every agent's output — the human-readable justification. The `/api/recommend` route extends this payload *additively* with `intent` (primary predicted intent), `agents` (selected team), and `evidence` (concatenated evidence chains) so the UI can render the full trace. Optionally, `generateExplanation` (groqClient.ts, `llama-3.1-8b-instant`, temperature 0.4, max 300 tokens) can rewrite this into 2–4 sentences of empathetic natural language, strictly prompted not to invent data; it degrades gracefully to the insight list without a key.

---

## 7. API ENDPOINTS

| Method | Path | Auth | Body/Params | Response | Cache |
|--------|------|------|-------------|----------|-------|
| POST | `/api/recommend` | — | `{studentId, query}` | `{subject, action, confidence, why[], target, intent, agents[], evidence[]}` | invalidates `dashboard:`/`recs:` for student |
| GET | `/api/dashboard/:studentId` | — | path param | `{student, riskLevel, subjects[], stats…, recentRecommendations[5], daysToExam:32}` | Redis 60 s |
| GET | `/api/recommendations` | — | query: `studentId` (required), `limit` (default 20, max 50) | `[{query, detectedIntent, agentsUsed, fusedResponse, confidenceScore, createdAt}]` | Redis 30 s |
| GET | `/api/subjects/:subjectId` | — | path param, query: `studentId` | `{subject, student, attendance, internalMarks, risk}` | — |
| GET | `/api/admin/seed` | `x-admin-secret` (default `edufusion-dev-seed`) | — | seeded student id + message | — |
| GET | `/health` (api) | — | — | `{status:"ok", service:"api"}` | — |
| GET | `/health` (ai) | — | — | `{status:"ok", service:"ai"}` | — |
| POST | `/predict` (ai) | — | `{query, student_context?}` | `{intent, confidence, secondary_intents, embeddings}` | — |

Examples:

**POST /api/recommend**
```json
{ "studentId": "test-student-001", "query": "I want to get placed in a product company. What should I do?" }
```
```json
{
  "subject": "Academic Performance",
  "action": "Placement readiness: MEDIUM. …Prepare over 24 weeks targeting a product company tier.",
  "confidence": 0.78,
  "why": ["Placement readiness: MEDIUM. …", "Phase-wise roadmap: Immediate (next 2 weeks) → Fix weak foundations: Artificial Intelligence…", "…"],
  "target": "Improve overall standing",
  "intent": "CAREER_GUIDANCE",
  "agents": ["career", "roadmap", "learning", "performance", "risk", "planning"],
  "evidence": [{ "source": "internalMarks", "value": 69.2, "context": "Current internal average 69.2% → readiness Medium" }, "…"]
}
```

**GET /api/dashboard/test-student-001** → risk `MEDIUM`, subjects array keyed by subject code (AI 58%/68%, DBMS 72%/82%, …), 5 recent recommendations, `daysToExam: 32`.

**GET /api/recommendations?studentId=test-student-001&limit=3** → newest-first log entries (5 after integration test + chat turns; verified live: 6).

**GET /api/subjects/AI?studentId=test-student-001** → resolves by code (fallbacks: uuid, name, case-insensitive `contains`), returns the subject with the student's attendance/internal marks/risk.

Note on `resolveStudent`: lookup order is id → rollNumber → first student → if the resolved student has zero attendance+marks records, fall back to the student with the most records. This is why `test-student-001` (a UI demo id, no DB row) transparently resolves to the seeded `CSE2021001` and gets its real data.

---

## 8. FRONTEND

### Pages and routes

| Route | Page component | Data source | Key UI elements |
|-------|----------------|-------------|-----------------|
| `/` | redirect → `/dashboard` | — | — |
| `/dashboard` | DashboardPage | `useDashboard` (`/api/dashboard/:studentId`, mock fallback) | 4 metric cards, subject table, recent recommendations, quick-ask |
| `/chat` | ChatPage | `POST /api/recommend` | message bubbles, AI cards, loading skeleton, quick chips |
| `/subjects` | redirect → `/dashboard` | — | — |
| `/subjects/:subjectId` | SubjectPage | `useSubject` (`/api/subjects/:id`, mock fallback) | header, 3 stat cards, IA1–IA3 bars, weak topics, ask-advisor |
| `/history` | HistoryPage | `useHistory` (`/api/recommendations`) | log table, expandable fusedResponse JSON, empty/error states |

All pages render inside `Shell` (sidebar + topbar) via `App.tsx` routes; `main.tsx` wraps the app in `QueryClientProvider` (staleTime 30 s, retry 1). The demo studentId is constant `test-student-001`.

### Design system

- **Tokens** (`styles/tokens.css`) — Obsidian dark palette + single gold accent:

| Token | Value | Purpose |
|-------|-------|---------|
| `--s0..--s4` | `#080809`, `#0e0e10`, `#131316`, `#19191d`, `#202024` | surface stack (bg → raised panels) |
| `--b0..--b3` | `rgba(255,255,255,…)` 0.06→0.16 | borders (hairline → strong) |
| `--t0..--t3` | `#6b6b72`, `#9b9ba3`, `#d3d3d8`, `#f5f5f6` | text tiers (muted → primary) |
| `--accent` / `--accent-dim` / `--accent-bg` / `--accent-bg2` | `#c9a84c` + derivatives | the single gold accent, dim/hover, soft backgrounds |
| `--green` `--red` `--amber` `--blue` (+ `-bg`) | semantic colors | risk/confidence/attendance coloring |
| `--font-ui` / `--font-data` | Inter / JetBrains Mono | typography split |
| radii, `--tr` (150 ms), spacing scale | — | consistent geometry/motion |

- **Typography** — Inter for all prose/UI; JetBrains Mono (`--font-data`) for *data values*: percentages, marks, subject codes, timestamps, agent ids, confidence numbers. Labels are uppercase, letter-spaced, 11–12px, `--t1`-tinted (`--data-label` utility).
- **Color logic** — confidence ≥75 green, 50–75 amber, <50 red (matching the `riskColor`/`confidenceColor` helpers in `lib/format.ts`); risk: HIGH red / MEDIUM amber / LOW green; days-to-exam ≤30 amber, ≤14 red; attendance bar fill colored by the same thresholds. Only 3 hardcoded rgba badge borders exist (risk + intent badges) — everything else comes from tokens.
- **Spacing/border** — 1px `--b` borders, radius 10–12px cards, 120–150 ms transitions on all interactive states, hover = `--s4` surface + accent tint. Zero gradients, glows, or light backgrounds.

### Key components

**Shell** (props: children) — 240px fixed sidebar (gold-dot ADVISOR wordmark, NavLink nav with lucide icons + active gold-left-border state, student card with "TS" avatar + MEDIUM risk badge), 52px topbar (per-route title, bell, avatar), scrollable `<main>`.

**DashboardPage** — `useDashboard(studentId)` → 4 metric cards (risk with accent border + attention count, avg attendance + ChevronUp trend, internal avg, days-to-exam tiered color); subject table (code, name, attendance bar, marks, risk dots; row click → `/subjects/:code`); recent recommendations (intent badge, confidence bar, relative time); quick-ask buttons navigate to `/chat` with `state.query`. Loading → skeleton cards; error → `mockDashboard` fallback (dev behavior).

**ChatPage** — local `messages` state; submit posts `/api/recommend`, normalizes `data.recommendation ?? data`; user bubbles (right, 65%, dark surface, angled tail); AI cards (mono "AI ADVISOR · intent" header + agent pills + confidence badge; content: action headline, EVIDENCE `source → value (context)` lines, REASONING `›` list, action pill; footer "N% confidence" + "Next review: 7 days"); loading card with pulsing bars + animated "Consulting agents···"; auto-resizing textarea (Enter sends, Shift+Enter newline), gold send button with disabled/active states; 5 quick chips; auto-scroll to bottom; no optimistic insert (loading card IS the placeholder), errors render inline in the card.

**SubjectPage** — `useSubject(subjectId, studentId)` → header (code/name/dept·sem), 3 stat cards (attendance, internal mark, rank-in-risk via table), IA1/IA2/IA3 bars derived from the mark (`[mark+2, mark-3, mark]` clamped), weak-topic list (AI only: Convolutional Neural Networks, Backpropagation, Recurrent Neural Networks), "Ask advisor about this subject" → chat.

**HistoryPage** — `useHistory(studentId)` → table (query, intent badge, ≤3 agent pills + "+N", confidence colored, "Aug 15, 14:23" timestamp); click row to expand a monospace-formatted `fusedResponse` JSON panel; empty state ("No recommendations yet"), error state with Retry.

**Hooks** — `useDashboard`/`useHistory`/`useSubject`: `useQuery` with `queryKey ['dashboard', id]` etc., staleTime 30 s, retry 1, `select` for shape mapping.

### Chat page data flow

1. User types + Enter (or clicks a quick chip which prefills and sends).
2. Textarea disabled, user bubble appended, loading card (pulsing bars + "Consulting agents···") appended.
3. `POST /api/recommend` `{studentId:'test-student-001', query}` (axios, ~2.5 s typical).
4. On success: loading card replaced by the AI card (action/why/evidence/intent/agents/confidence); input re-enabled; scroll to bottom. The API also invalidated Redis caches, so the next History/Dashboard load reflects the new log.
5. On error: inline error card + retry hint; input re-enabled. No data is lost — the user message stays.

---

## 9. EVALUATION RESULTS

### Intent classification (Table 1) — `ieee_results_tables_final.txt`

```
| Model           | Accuracy | Precision | Recall | F1    |
| BART Zero-Shot  | 0.489    | 0.464     | 0.500  | 0.458 |
| BERT Fine-Tuned | 0.745    | 0.808     | 0.730  | 0.739 |
| Improvement     | +0.256   | +0.345    | +0.230 | +0.281 |
```

(Test set: 51 held-out queries of 254 labeled.) Macro-averaged across the 10 classes. BERT improves every metric; the BART baseline is genuinely strong for a zero-shot model on code-mixed text, which is why the delta, while large, is not overwhelming. Per-class v2 F1: ATTENDANCE_QUERY 1.00 (prototypical "attendance % … safe/retained" phrasing), ROADMAP_REQUEST 0.889, PERFORMANCE_ANALYSIS 0.857, MARK_ANALYSIS 0.824, STUDY_PLAN 0.824 (both rescued from 0.00 in v1 by +15 examples each + inverse-frequency weights), ACADEMIC_QUERY 0.667, RESOURCE_RECOMMENDATION 0.667, GENERAL_QUERY 0.571, CAREER_GUIDANCE 0.545, EXAM_PREPARATION 0.545 (worst — shares vocabulary with STUDY_PLAN/MARK_ANALYSIS: "plan", "exam", "internal").

### System latency (Table 2)

```
| Component         | Mean Latency (ms) |
| Intent Detection  | 235.79 |
| Context Retrieval | 810.66 |
| Agent Execution   |   0.16 |
| Fusion + Scoring  |   0.97 |
| Total (Parallel)  | 2781.57 |
| Speedup Factor    | 4.41x  |
```

(51 queries.) Time is spent almost entirely outside the agent layer: context retrieval over Neon (811 ms — first hotspot, Prisma queries per subject) and intent detection (236 ms CPU BERT; dominated end-to-end by an unlucky 2.2 s tail on 2 queries). The 4.41× speedup is from the controlled orchestration experiment with simulated 150 ms/agent loads (sequential 695.81 ms vs parallel 157.72 ms); the *real* system shows 1.0× because the deployed rule-based agents run in <1 ms, so `Σ tᵢ ≈ max(tᵢ)`. The real-vs-simulated gap is deliberate and documented: parallelism pays off exactly when agents carry real I/O or compute.

### A/B comparison (Table 3)

```
| Metric        | Single Agent | Multi-Agent | Improvement |
| completeness  | 2.02 | 3.90 | +1.88 |
| specificity   | 3.55 | 4.43 | +0.88 |
| actionability | 1.90 | 4.08 | +2.18 |
```

(30 held-out queries; A = single highest-scoring agent, B = full fused team; evaluator `groq:llama-3.3-70b-versatile`, temperature 0, JSON-only scoring, 3 retries.) *Completeness* = all detected intents addressed — the fused team naturally covers primary + secondary intents. *Specificity* = grounded in actual student data — the smallest gain because even a single good agent cites evidence, but the fused response compounds sources. *Actionability* = concrete next steps — the biggest gain: rule-based single agents emit one generic line, while fusion assembles plans, risk warnings, and resource lists. **Honest caveat**: with no GROQ_API_KEY configured the script falls back to a deterministic keyword rubric (labeled `deterministic-heuristic` in the output); the final artifact was produced with the LLM evaluator, but the heuristic path exists and is a documented weakness.

### Agent selection metrics (`agent_selection_results_final.json`)

On 51 test queries with live BERT intent detection against the Sprint 6 router port: **precision 0.469, recall 0.974, unnecessary activation 98.0%, mean 4.41 agents/query**. Recall 0.97 means the router almost always includes the true target team; precision 0.47 means roughly half of the agents activated were not strictly needed. The 98% unnecessary-activation rate is a *strict metric artifact* (any extra agent marks the query "unnecessary"), driven by the always-on risk agent (mock attendance 68% < 75%) and noisy secondary intents from the classifier. In practice this means the system answers robustly but spends compute on redundant agents — the target of future pruning.

### What is strongest for the IEEE paper

1. **Table 1 (BERT +0.256 acc over zero-shot BART)** — a clean, reproducible fine-tuning comparison with an honest code-mixed corpus and documented training pitfalls (warmup/scheduler/objective) that produced degenerate models — valuable methodology.
2. **Table 3 (multi-agent +1.88 completeness / +2.18 actionability)** — direct evidence for the paper's central claim under an LLM evaluator: a fused agent team beats its best single member.
3. **Table 2's controlled 4.41× speedup** — demonstrates the parallel-architecture benefit with a controlled experiment at realistic per-agent loads, honestly separated from the real-system 1.0×.
4. **Evidence tracing end-to-end** — every recommendation is traceable to a database value through `{source, value, context}` chains, an uncommon, publishable property.

---

## 10. DATASET

### queries.json

- **Total: 254 labeled queries** (Sprint 6; v1 was 224).
- **Distribution**: STUDY_PLAN 37, MARK_ANALYSIS 37, GENERAL_QUERY 26, and 22 each for ACADEMIC_QUERY, ATTENDANCE_QUERY, CAREER_GUIDANCE, EXAM_PREPARATION, PERFORMANCE_ANALYSIS, RESOURCE_RECOMMENDATION, ROADMAP_REQUEST.
- **Multi-intent: 65/254 (25.6%)** carry at least one secondary intent.
- **Style**: student-register English and code-mixed Tamil-English ("python internal la 64 vachu", "koluthirukanga", "irukku"), short and conversational, mixing direct asks ("give me…", "recommend…") with personal-data questions ("my attendance is 74").
- **Split**: stratified 80/20 by primary intent, seed 42 → **203 train / 51 test**, persisted in `split.json` and shared by every evaluation script.

### Sample queries per intent class

| Intent | Example 1 | Example 2 |
|--------|-----------|-----------|
| ACADEMIC_QUERY | "I don't understand joins in SQL, can you teach me bro?" | "what is the full form of ACID in DBMS?" |
| ATTENDANCE_QUERY | "how many days can I skip if my attendance is 74 right now?" | "TOC attendance la 85 irukku, safe ah?" |
| MARK_ANALYSIS | "I got 23 in maths IA, can I still pass with external marks?" | "72 out of 100 in microprocessors IA, will I pass the semester?" |
| STUDY_PLAN | "plan my studies for next one month, I have 3 internals coming" | "Build a two-week study cycle that rotates all my subjects" |
| CAREER_GUIDANCE | "does CGPA matter for interviews or skills matter more?" | "I want a government job, how to plan after engineering?" |
| ROADMAP_REQUEST | "give me a 12 month roadmap to master node.js" | "roadmap for becoming a cloud engineer in 1 year" |
| PERFORMANCE_ANALYSIS | "check my semester performance and tell weak areas" | "analyze which subject is pulling down my performance" |
| RESOURCE_RECOMMENDATION | "recommend websites to practice OS problems" | "suggest best YouTube channels for learning Python" |
| EXAM_PREPARATION | "how to study operating systems for exam in 5 days" | "previous year question papers - how to use them for exam prep?" |
| GENERAL_QUERY | "what can you do?" | "hii how are you" |

### Known gaps

- MARK_ANALYSIS and STUDY_PLAN dominated the confusion matrix (v1 F1 0.00 both) because they share vocabulary with EXAM_PREPARATION/PERFORMANCE_ANALYSIS ("internal marks", "exam", "plan"); v2 added 15 examples per class and fixed it (0.82 both) — they remain the classes most sensitive to vocabulary overlap.
- EXAM_PREPARATION and CAREER_GUIDANCE (0.545) still underperform; both need more distinctive phrasings (urgency/time-pressure variants; placement/domain-specific vocabulary).
- GENERAL_QUERY (0.571) is small and underspecified ("what is happening?"); more idiomatic chatter examples would help.
- Code-mixed Tamil-English queries are concentrated in ATTENDANCE_QUERY/MARK_ANALYSIS; other classes lack code-mixed coverage.

---

## 11. HOW TO RUN

### Prerequisites

- Node.js 20+ (repo runs on v22)
- Python 3.10+ (venv at `apps/ai/venv`)
- PostgreSQL — local or Neon (DATABASE_URL)
- Redis on localhost:6379 (or a DATABASE-URL-style REDIS_URL override)

### Environment setup

- `apps/api/.env`: `DATABASE_URL=postgresql://…`, `PYTHON_AI_URL=http://localhost:8000`, optional `REDIS_URL`, `GROQ_API_KEY`, `ADMIN_SECRET`.
- `apps/ai/.env`: `PORT=8000`, `GROQ_API_KEY` (used by A/B eval + explanations). ⚠️ `apps/ai/.env.example` currently contains a real Groq key — rotate/replace before any sharing.
- `apps/web`: no .env — the API base is a Vite dev proxy to :3001.

### Starting all services

```bash
# 1. Database
cd apps/api
npm install && npx prisma migrate dev   # apply migrations
npm run seed                             # seeds Test Student CSE2021001 + 5 subjects

# 2. Python service (use the venv)
cd ../ai
source venv/bin/activate        # Windows: .\venv\Scripts\activate
uvicorn app.main:app --host 0.0.0.0 --port 8000   # or python -m uvicorn …

# 3. Node API
cd ../api
npm run dev                      # nodemon ts-node on :3001

# 4. React frontend
cd ../web
npm install && npm run dev       # Vite on :5173
```

Note: on Windows, run uvicorn from the venv directly and *without* `--reload`; see Known Issues for the orphaned-worker problem.

### Running evaluations

```bash
cd apps/ai
python evaluation/agent_selection_eval.py   # router precision/recall/unnecessary rate
python evaluation/latency_benchmark.py      # t1..t5 latency breakdown (needs live :8000 + DB)
python evaluation/ab_comparison.py          # A/B 30 queries (needs :8000 + Groq key optional)
python evaluation/generate_tables.py        # regenerates ieee tables from *_final JSONs
```

### Running tests

```bash
cd apps/ai && python -m pytest   # 27 tests
```
Coverage: `/health` contract (1), `/predict` validation — empty/missing query → 422 (2), and the agent framework (24): dynamic router selection/scores/reasoning, performance agent weak-subject/trend detection, risk agent low-attendance flagging + risk levels, fusion dedup/failed-agent handling, confidence scorer range/levels/factors, evidence tracer chain building.

---

## 12. FILE STRUCTURE

```
student-ai/
├── .agents/rules/project-rules.md     # coding conventions (TS-only, Prisma-only, agent fn signature, lazy model loading)
├── README.md                          # one-line monorepo overview
├── apps/
│   ├── ai/                            # Python FastAPI ML microservice (:8000)
│   │   ├── __init__.py
│   │   ├── requirements.txt           # fastapi, uvicorn, transformers, torch, scikit-learn, pytest, …
│   │   ├── .env / .env.example        # PORT, GROQ_API_KEY (example contains a real key — rotate)
│   │   ├── app/
│   │   │   ├── main.py                # FastAPI entry ("EduFusion AI", v2.0.0), /health, includes predict router
│   │   │   ├── config.py              # Pydantic settings + INTENT_TAXONOMY loaded from config/intents.json
│   │   │   ├── routers/predict.py     # POST /predict — intent classification + embeddings
│   │   │   ├── schemas/intent.py      # PredictRequest/PredictResponse pydantic models
│   │   │   ├── schemas/health.py      # health response schema
│   │   │   ├── models/
│   │   │   │   ├── intent_classifier.py  # BERT-primary / BART-zero-shot-fallback classifier (lazy)
│   │   │   │   ├── bert_trainer.py       # fine-tuning pipeline: CE+0.5·BCE, class weights, split.json, v2 results
│   │   │   │   ├── bart_evaluator.py     # BART baseline eval on the same 51-query test split
│   │   │   │   └── embedder.py           # all-MiniLM-L6-v2, 384-dim L2-normalized embeddings
│   │   │   └── agents/                # Python agent framework used by the evaluation scripts
│   │   │       ├── base/              # AgentResult, AgentStatus, base_agent
│   │   │       ├── coordinator/       # DynamicAgentRouter (score formula, threshold 0.55) + execution_plan (INTENT_AGENT_MAP, deps) + coordinator
│   │   │       ├── fusion/            # FusionEngine + ConfidenceScorer (0.50/0.25/0.15/0.10 formula)
│   │   │       ├── explainability/    # EvidenceTracer
│   │   │       └── {learning,performance,recommendation,risk,roadmap}/   # eval agents
│   │   ├── config/intents.json        # the 10-class taxonomy
│   │   ├── data/
│   │   │   ├── queries.json           # 254 labeled queries (10 intents, 25.6% multi-intent)
│   │   │   ├── split.json             # shared stratified 80/20 split (203 train / 51 test)
│   │   │   ├── bert_eval_results.json / _v2.json   # BERT v1 (45-test) / v2 (51-test) metrics
│   │   │   ├── bart_eval_results.json # BART baseline metrics
│   │   │   ├── agent_selection_results(_final).json  # router precision/recall/unnecessary rate
│   │   │   ├── latency_results(_final).json          # t1..t5 latency + speedup experiment
│   │   │   ├── ab_results(_final).json               # A/B single vs multi-agent (30 queries)
│   │   │   ├── ieee_results_tables(_final).txt       # the 3 paper tables
│   │   │   ├── integration_test_results.json         # 5/5 integration test report
│   │   │   ├── sprint5_summary.md     # sprint 5 findings, weight rationale, gaps
│   │   │   └── intent_dataset.py      # dataset loader helper
│   │   ├── evaluation/                # agent_selection_eval, latency_benchmark, ab_comparison, generate_tables
│   │   ├── tests/                     # test_health (1), test_predict (2), test_agents (24) = 27
│   │   └── models/bert_intent_classifier/   # fine-tuned checkpoint (ignored by git)
│   └── api/                           # Node.js Fastify backend (:3001)
│       ├── package.json               # fastify, prisma, ioredis, axios, groq-sdk, zod, ts-node, nodemon
│       ├── prisma/
│       │   ├── schema.prisma          # Student, Subject, Attendance, InternalMark, RecommendationLog
│       │   └── seed.ts                # wipes + seeds CSE2021001 Test Student (AI/DBMS/WT/CN/SE)
│       ├── scripts/integration_test.ts# 5-query end-to-end test against live services
│       └── src/
│           ├── index.ts               # Fastify app, CORS, route registration, /health
│           ├── types/{agent,student}.ts  # AgentOutput/Evidence, StudentContext
│           ├── db/{prisma,redis}.ts   # Prisma client; ioredis + cacheGet/cacheSet/cacheDel wrappers
│           ├── services/
│           │   ├── pythonClient.ts    # axios → POST :8000/predict (90 s timeout)
│           │   ├── contextService.ts  # builds StudentContext from Prisma (attendance/marks/history)
│           │   ├── resolveStudent.ts  # id → rollNumber → first → data-rich fallback
│           │   ├── agentRouter.ts     # 3-stage dynamic router (CAPABILITY_MATRIX, weights, coverage, risk rule)
│           │   ├── orchestrator.ts    # Promise.all parallel agent execution with per-agent failure isolation
│           │   ├── fusionEngine.ts    # dedup/merge evidence/sourceAgents, basic conflict note
│           │   ├── confidenceScorer.ts# C_final = 0.25/0.30/0.30/0.15 weighted blend, clamped [0,1]
│           │   ├── explainability.ts  # FinalRecommendation {subject, action, confidence, why[], target}
│           │   ├── groqClient.ts      # optional llama-3.1-8b natural-language explanation
│           │   └── orchestrateClient.ts  # ⚠️ dead Groq orchestrator (unused, pending deletion)
│           ├── agents/                # learning, performance, planning, risk, resource, career, roadmap agents
│           └── routes/
│               ├── recommend.ts       # POST /api/recommend — full pipeline + log + cache invalidation
│               ├── dashboard.ts       # GET /api/dashboard/:studentId (Redis 60 s)
│               ├── recommendations.ts # GET /api/recommendations (Redis 30 s)
│               ├── subjects.ts        # GET /api/subjects/:subjectId (uuid/code/name lookup)
│               └── admin.ts           # POST /api/admin/seed (dev-only, x-admin-secret)
│   └── web/                           # React Vite frontend (:5173)
│       ├── package.json               # react 18, react-router-dom 7, @tanstack/react-query 5, lucide-react
│       ├── index.html                 # Inter + JetBrains Mono fonts
│       └── src/
│           ├── main.tsx               # QueryClientProvider + App
│           ├── App.tsx                # BrowserRouter + Shell + route table
│           ├── types.ts               # RecommendationData, DashboardData, SubjectData, HistoryEntry, Message
│           ├── styles/{tokens,global}.css  # design tokens + global styles/animations
│           ├── components/layout/Shell.tsx # sidebar + topbar layout
│           ├── pages/{DashboardPage,ChatPage,SubjectPage,HistoryPage}.tsx
│           ├── hooks/{useDashboard,useHistory,useSubject}.ts  # TanStack Query hooks
│           └── lib/{format,mock}.ts   # color/time helpers; mock dashboard/subject data
└── (apps/web-next — legacy Next.js app, out of scope, untouched)
```

---

## 13. KNOWN ISSUES AND LIMITATIONS

- **Dataset size**: 254 labeled queries is small; the 51-query test set gives ~5 samples/class → high variance. v1's 45-query set was even noisier. Every conclusion needs a corpus expansion before submission.
- **MARK_ANALYSIS / STUDY_PLAN F1**: 0.00 in v1 (confused with EXAM_PREPARATION/PERFORMANCE_ANALYSIS) → 0.82 in v2 after +15 examples/class and inverse-frequency CE weights. The residual weakness is vocabulary overlap, not fixed by more of the same phrasing.
- **Real vs simulated speedup**: deployed rule-based agents run <1 ms → real speedup 1.0×; the paper's 4.41× is a controlled experiment with simulated 150 ms loads. This gap is documented in the tables themselves, but reviewers may probe it.
- **A/B heuristic fallback**: without a `GROQ_API_KEY` the A/B script silently uses a deterministic keyword rubric; the final artifact used the LLM evaluator, but the code path exists and any rerun without a key produces non-comparable numbers.
- **Orphaned uvicorn workers (Windows)**: stale `WindowsApps\python3.11.exe` multiprocessing workers inherited :8000 listening sockets from dead parents and served a pre-retraining model. **Fix**: kill orphaned PIDs, always launch uvicorn from the venv (`apps/ai/venv`), without `--reload`, with `-u` (unbuffered); verify with `Get-NetTCPConnection -LocalPort 8000`.
- **Unnecessary activation rate 98%**: the strict any-extra-agent metric + always-on risk agent (mock attendance 68% < 75%) + noisy classifier secondaries make nearly every query "over-activated". Intentional and honest, but it looks alarming without the explanation.
- **GPU vs CPU**: all inference is CPU-bound; BERT /predict ≈ 236 ms mean with multi-second tails, and BART zero-shot is far slower (~278 s for 51 queries in eval). GPU would cut intent latency ~10–20×.
- **Secrets hygiene**: `apps/ai/.env.example` contains a real Groq API key; `admin.ts` ships a default dev secret (`edufusion-dev-seed`); `groqClient.ts` fails open to canned text without a key.
- **Dead code**: `apps/api/src/services/orchestrateClient.ts` (Groq-based orchestrator) is unused; deletion is pending a decision.
- **Confidence scorer**: `agent_confidence` is a constant mock (0.85) because rule-based agents carry no uncertainty — the w1 weight is currently inert.

---

## 14. FUTURE WORK

- **BERT+BART ensemble classifier** — BART is strong where BERT is weak (STUDY_PLAN 0.80 vs 0.00 in v1) and vice versa; an ensembled argmax is the cheapest accuracy win identified.
- **Corpus expansion** — target +50–100 queries: code-mixed variants across all classes, distinctive phrasings for EXAM_PREPARATION/CAREER_GUIDANCE/GENERAL_QUERY, and genuine multi-intent compositions.
- **LLM-backed agents** — replace rule-based bodies with per-agent LLM inference (Groq/llama) to convert the simulated 150 ms speedup experiment into a real one; also activate the dead `orchestrateClient.ts` or delete it.
- **Longitudinal student outcome tracking** — persist recommendations + later outcomes to learn which advice actually improves marks/attendance (feeds the confidence-weight calibration study).
- **Career & roadmap agent improvements** — currently heuristic readiness tiers and canned roadmaps; needs placement-batch data, company-tier pipelines, and per-student personalization from recommendationHistory.
- **GPU inference setup** — torch CUDA for /predict and BART eval; expected ~10–20× intent-latency reduction (also removes the CPU tail outliers in the latency benchmark).
- **Confidence-weight calibration study** — fit w1..w4 to measured correlation coefficients (intent_match vs routing error, evidence vs A/B specificity, etc.) instead of the reasoned Sprint 5 recommendation; then drop the constant `agent_confidence` mock.
- **Agent-selection pruning** — raise the selection threshold / drop the always-on risk agent so the 98% unnecessary-activation rate falls without hurting recall 0.974.

---

*This document is a living reference — regenerate it whenever sprints change the architecture, and keep section 9 tables in sync with `ieee_results_tables_final.txt`.*
