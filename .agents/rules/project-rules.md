# Project Rules

- `/apps/api` and `/apps/web`: TypeScript only. Use Fastify patterns, Prisma for all DB access, ioredis for Redis, TanStack Query in React.
- `/apps/ai`: Python only. Follow PEP 8. Every function must have a docstring. Use FastAPI + Pydantic for all endpoints.
- Never hardcode API keys or secrets. Use `.env` files.
- All DB access goes through Prisma — never raw SQL.
- Agent files in `/apps/api/src/agents/` follow the pattern: `async function runXAgent(context: StudentContext): Promise<AgentOutput>`
- Python model loading is lazy — load models only on first request, cache in module scope.
