# Kaam Setu — Phase 15 Defect Tracker & Bug Remediation Ledger

| Bug ID | Severity | Subsystem | Description | Root Cause | Status | Resolution |
| :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| **BUG-001** | P1 | Web Frontend | Build failure: `node:crypto` unhandled scheme in Webpack | Next.js client component (`page.tsx`) imported `@shramsetu/provider-adapters` which uses server-side `node:crypto`. | 🟢 Fixed | Decoupled server-side provider adapters from client component in `apps/web/src/app/page.tsx`. |
| **BUG-002** | P2 | Web Frontend | Build failure: Duplicate identifier `sosActive` | `sosActive` state variable was declared twice in `page.tsx`. | 🟢 Fixed | Removed redundant second declaration. |
| **BUG-003** | P2 | Web Frontend | Build failure: Unexpected token `>` in JSX | Unescaped greater-than sign `(>15m)` in JSX markup. | 🟢 Fixed | Replaced with HTML entity `(&gt;15m)`. |
| **BUG-004** | P2 | Web Frontend | Type error: Missing `BarChart3`, `Award` imports | Icons imported in JSX but missing from `lucide-react` import statement. | 🟢 Fixed | Added `BarChart3` and `Award` to import list. |
| **BUG-005** | P2 | Web Frontend | Type error: `launch_pilot` missing from `activeTab` union | State union was not updated when Phase 14 tab was introduced. | 🟢 Fixed | Added `'launch_pilot'` to `activeTab` state union. |
| **BUG-006** | P1 | Database | In-memory array resets on process restart | Jobs and applications stored only in local arrays in `apps/api/src/app.ts`. | 🟢 Fixed | Implemented `JsonFileRepository` in `@shramsetu/database` providing persistent disk storage. |
| **BUG-007** | P1 | AI Engine | Missing Python dependencies in virtual environment | Virtual environment lacked `fastapi`, `uvicorn`, `pydantic`, `httpx`. | 🟢 Fixed | Created `.venv` and installed dependencies from `requirements.txt`. |
| **BUG-008** | P2 | API Gateway | Worker unauthorized to review attendance corrections missing 403 guard | Endpoint did not check worker role before processing review. | 🟢 Fixed | Added explicit `primaryRole === UserRole.WORKER` guard returning `403 Forbidden`. |
