# Audit fixes and deployment notes

The active browser pipeline is React → authenticated Fastify API → Python intent classification → TypeScript agents. Python `/orchestrate` is an internal research API with its own agent implementation; its experiment scores are not validation of the browser pipeline.

## Implemented

- Production requires a private JWT secret; development generates an ephemeral secret. Account checks fail closed, run on every protected request, and revoke sessions after password changes.
- React Query data and persisted roadmaps/documents are scoped to a student. Signing out clears the query cache. Session rehydration waits for server validation.
- Quizzes withhold answer keys until submitted. A conditional database update and a transaction finalize each attempt once. Unknown and duplicate answer IDs are rejected. Only completed attempts appear in scored history.
- Question count and difficulty flow from the UI to generation. Partial generation fails instead of silently changing the requested count. Topics come from subject-specific plans or syllabus text, with labeled course-level fallback.
- Unfinished quizzes can be resumed from the server; answers remain in session storage for the same account/browser tab. Retakes create a new attempt.
- Password recovery has request/reset pages and a configurable authenticated email-delivery adapter. Reset tokens use Redis GETDEL, never the ordinary cache fallback. No secrets are returned or logged. The feature reports unavailable when delivery is not configured.
- Internal totals are preferred over CAT marks, CAT-only marks are normalized, and recorded zeros are retained. Semester and exam dates come from enrolled subjects; recent recommendation history is loaded.
- Assignment status uses all submissions, latest feedback is selected correctly, and subject-detail cache lifetime is reduced to 60 seconds. Context/dashboard data may remain cached for five minutes because DB-1 is managed externally.
- Study plans respect task-level daily time budgets; empty agent output has zero confidence. Scores use actual agent and classifier confidence and are heuristic evidence scores, not calibrated probabilities. Team size is no longer treated as a disagreement.
- Course resource recommendations query actual instructor materials for enrolled subjects. Missing material/semester/marks data produces explicit unavailable results.
- Roadmaps consume the actual API plan and preserve daily tasks and durations. Official syllabus Q&A uses DB syllabus text, displays excerpts, labels extractive fallback, and reports service failures.
- Text, PDF, and PPTX uploads are supported with size/expanded-archive limits. Uploaded text persists per account in this browser; removal is supported. OCR and cross-device document storage are not implemented or advertised.
- Redis connects at startup; production rate limits fail closed if unavailable. AI routes have student rate limits. SSE preserves CORS headers. History uses a validated timestamp-and-ID cursor.
- Classifier source files are no longer ignored by Git. Inference avoids blocking the FastAPI event loop. Models remain lazy; CUDA inputs and ensemble reuse are corrected.
- Docker uses the monorepo build context, regenerates both Linux Prisma clients, includes shared contracts, and serves SPA routes through nginx with a same-origin API proxy. Redis, API, and AI ports are internal.

## Required database upgrade

DB-1 is externally managed and is not migrated by this project. DB-2 now needs `MockTest.submittedAt`. Do not deploy the new API before applying the supplied migrations. No remote database was modified during this fix.

Run these commands from `apps/api`, with `NODUEBOT_DATABASE_URL` pointing to the intended database. Back up existing data and compare the existing schema before baselining.

For an existing DB-2 created with `db push`, mark the supplied pre-change baseline as already applied **only if its tables match**:

```sh
npx prisma migrate resolve --applied 202611260000_baseline --schema prisma/noduebot/schema.prisma
npx prisma migrate deploy --schema prisma/noduebot/schema.prisma
```

For a new, empty DB-2, run only `migrate deploy`; it creates the baseline tables and applies the upgrade. Existing attempts are frozen at migration time because their answer keys could already have been exposed. All new attempts start unsubmitted. No existing scores are changed.

Generate local clients after dependencies are installed:

```sh
npx prisma generate --schema prisma/noduenest/schema.prisma
npx prisma generate --schema prisma/noduebot/schema.prisma
```

## Configuration

Copy app `.env.example` files for local development. Use Node 22 and Python 3.11. Install with `npm ci` in each Node app and `python -m pip install -r requirements.txt` in `apps/ai`. Run uvicorn from `apps/ai` so model paths resolve correctly.

For Compose, set the two database URLs, a random `JWT_SECRET` of at least 32 characters, and `GROQ_API_KEY` in the environment or a root `.env` (never commit it). `PUBLIC_WEB_URL` must match the browser origin. Production expects HTTPS and secure cookies. For a local HTTP-only demonstration set `COOKIE_SECURE=false`. Build with `docker compose up --build`; only nginx is published on port 5173. Prisma generation occurs during image build; database migration is a separate deployment step.

The classifier checkpoint directory is mounted read-only from `apps/ai/models`. Checkpoints are not committed. Without a checkpoint, the classifier uses the BART fallback and may need to download model weights. Provider credentials and checkpoint quality require environment-specific validation.

Password email delivery uses `EMAIL_DELIVERY_URL`, `EMAIL_DELIVERY_TOKEN`, and `PUBLIC_WEB_URL`. The configured adapter receives `POST {"to": "…", "subject": "…", "text": "…"}` with Bearer authentication and must return 2xx only when delivery is accepted. Configure an actual mail adapter before advertising account recovery; otherwise requests return 503. Delivery errors are logged without the token and the public response never reveals account existence.

## Verification

Latest local verification (2026-11-30): API typecheck passed; 33 API tests passed and 27 credential-gated tests were skipped. Frontend typecheck and production build passed. All 34 Python tests passed, including real PDF/PPTX extraction. Moving ML imports into inference calls reduced the deterministic Python suite to about one second on this machine. Both Prisma schemas validate. Compose configuration validates, but the Docker Linux engine is unavailable, so container builds/runtime were not verified. Remote database migrations and email delivery have not been executed.

Backend: `npm run typecheck` and `npm test`. The new isolated regression suite uses synthetic data and mocked external services. Credential-gated live suites require explicit test accounts; use a disposable database because they write logs.

Frontend: `npm run build`. Python: `python -m pytest -q`. The regression tests avoid model downloads/provider calls. Docker runtime, mail delivery, remote databases, and real model responses require deployment-specific smoke tests.

The legacy DB-1 schema defaults marks and attendance to zero. The app now preserves zeros rather than hiding them. If historical zero values actually mean “not entered,” the DB-1 owner must identify and migrate those records to an explicit missing-data representation; that cannot be inferred safely by this application.
