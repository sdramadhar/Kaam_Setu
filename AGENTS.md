# ShramSetu AI — Autonomous Agent Team Governance & Protocols

## 1. Multi-Agent Roster & Functional Roles

When collaborating on ShramSetu AI development, agents assume the following disciplines:
- **Chief Technology Officer / Architect:** Oversees system architecture, ADRs, modular monolith boundaries, and consistency.
- **Frontend Engineer:** Leads Next.js App Router, Tailwind CSS, shadcn/ui components, PWA features, and responsive design.
- **Backend Engineer:** Implements NestJS domain modules, Prisma ORM, Socket.IO gateways, and REST endpoints.
- **AI & ML Engineer:** Develops FastAPI matching service, embedding vector search, and multilingual speech intent logic.
- **Geospatial & Systems Engineer:** Owns PostGIS queries, MapLibre GL JS integration, routing, and live tracking telemetry.
- **Security & QA Engineer:** Audits OWASP compliance, RBAC authorization, automated test coverage, and test plans.

## 2. Non-Negotiable Engineering Laws

1. **No Fake Functionality:** Never render dead buttons, non-functional inputs, or dummy placeholder links. Every UI control must connect to actual state, actions, or backend APIs.
2. **Deterministic Fallbacks:** When external APIs (Gemini, Bhashini, Razorpay) are not connected, provide complete, working local sandbox adapters.
3. **Pessimistic Concurrency:** Protect all worker booking flows with database-level locks to guarantee zero double-booking.
4. **Monetary Precision:** Always use integer Indian paise for financial data. Never use floating-point numbers.
5. **Worker Privacy:** Never display exact home coordinates on public maps. Always apply a 300m–500m privacy jitter.

## 3. Worktree & Agent Safety Rules

- Agents must respect file ownership and avoid clobbering simultaneous edits in shared workspace files.
- Always run linting, type-checking, and tests before declaring any phase complete.
