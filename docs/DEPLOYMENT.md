# ShramSetu AI — Deployment & Infrastructure Guide

**Infrastructure Topology:** Containerized Micro-architecture orchestrated via Docker Compose (Local & Staging) and Terraform / Kubernetes (Production Cloud)  
**Configuration Paradigm:** 12-Factor App methodology; environment variables injected at runtime via `.env`  

---

## 1. Container Topology (`docker-compose.yml`)

The complete local and staging stack runs via Docker Compose with dedicated health checks:

| Service Name | Image / Base | Internal Port | External Port | Role |
| :--- | :--- | :---: | :---: | :--- |
| `postgres` | `postgis/postgis:16-3.4` | 5432 | 5432 | Relational DB + PostGIS + pgvector |
| `redis` | `redis:7.2-alpine` | 6379 | 6379 | Session store, BullMQ, Socket.IO adapter |
| `api` | `node:20-alpine` | 4000 | 4000 | Express 4 core backend REST API |
| `ai-engine` | `python:3.11-slim` | 8000 | 8000 | FastAPI AI semantic matching & copilot |
| `web` | `node:20-alpine` | 3001 | 3001 | Next.js PWA web frontend (Port 3000 preserved untouched) |
| `background-worker`| `node:20-alpine` | - | - | BullMQ queue processor |

---

## 2. CI/CD Pipeline (GitHub Actions)

```mermaid
graph LR
    A["Push / Pull Request"] --> B["Lint & Typecheck (turbo run lint check-types)"]
    B --> C["Unit Tests (turbo run test)"]
    C --> D["Container Build & Security Scan (Trivy)"]
    D --> E["Staging Automated Deployment"]
    E --> F["Playwright E2E Verification"]
    F --> G["Production Release (Canary Deployment)"]
```

---

## 3. Environment Variables & Secret Configuration

Key variables documented in `.env.example`:

```bash
# Node & Application Runtime
NODE_ENV=development
PORT=4000
WEB_PORT=3001
API_BASE_URL=http://localhost:4000
WEB_BASE_URL=http://localhost:3001

# Database & Cache
DATABASE_URL=postgresql://shramsetu_user:shramsetu_pass@localhost:5432/shramsetu_db?schema=public
REDIS_URL=redis://localhost:6379

# JWT & Cryptography
JWT_ACCESS_SECRET=dev_jwt_access_secret_min_32_chars_long_12345
JWT_REFRESH_SECRET=dev_jwt_refresh_secret_min_32_chars_long_67890
SESSION_ENCRYPTION_KEY=dev_session_encryption_aes256_key_32chars

# AI Microservice
AI_SERVICE_URL=http://localhost:8000
GEMINI_API_KEY=mock_dev_gemini_key

# External Adapters (Sandbox Fallbacks Provided)
SMS_PROVIDER=SANDBOX_MOCK
MAPS_PROVIDER=MAPLIBRE_OSM
PAYMENT_PROVIDER=SANDBOX_UPI
```
