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

## 4. Fast Development Mode & Execution Protocols

1. **Service Preservation:** Keep healthy background processes (`apps/api` on Port 4000, `apps/web` on Port 3001) running without unnecessary restarts or wait loops. Preserve Port 3000 (SIH Voice Cloning project) completely untouched.
2. **Targeted Inspections:** Inspect only files relevant to the active task; avoid full-repo audits or re-reading unchanged static documentation.
3. **Incremental Implementation:** Break UI/UX work into small, staged batches (Design System -> Homepage -> Worker -> Customer -> Admin).
4. **Targeted Testing:** Execute targeted module assertions during active development; reserve full monorepo regressions and production builds for major release checkpoints.
5. **Concise Reporting:** Report strictly: Changes implemented, Files modified, Tests executed, Verification results, Remaining blockers, and Next recommended task.
6. **External Blocker Handling:** Do not wait for external keys or loop on external integrations without credentials. Record blockers and proceed with independent UI/UX and domain logic.

