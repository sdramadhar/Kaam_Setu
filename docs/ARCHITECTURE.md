# ShramSetu AI — System Architecture & Technical Design

**Architecture Paradigm:** Modular Monolith with Specialized Asynchronous AI & Worker Engines  
**Target Environment:** Containerized Micro-architecture (Docker / Kubernetes Ready)  

---

## 1. High-Level Architectural Topology

```mermaid
graph TB
    subgraph ClientLayer ["1. Client Tier (Progressive Web Application)"]
        WEB["Next.js App Router (PWA)"]
        SW["Service Worker & Cache Storage"]
        IDB["IndexedDB (Offline Drafts & Sync Queue)"]
        WEB --- SW
        WEB --- IDB
    end

    subgraph GatewayEdge ["2. Edge & Ingress Tier"]
        NGINX["Reverse Proxy & TLS Termination"]
        WAF["Rate Limiter & Geo-Filter (OpenResty)"]
        NGINX --- WAF
    end

    subgraph CoreBackend ["3. Core Application Monolith (NestJS Node.js)"]
        AUTH_MOD["Auth & Session Module"]
        JOB_MOD["Jobs & Marketplace Module"]
        DISPATCH_MOD["Dispatch & State Engine"]
        TRACK_MOD["Live Tracking & Geofence Gateway"]
        AGREE_MOD["Work Agreement & Timesheets"]
        PAY_MOD["Payment & Ledger Subsystem"]
        SOC_GW["Socket.IO Real-time Gateway"]
    end

    subgraph AIEngineService ["4. AI & Semantic Engine (Python FastAPI)"]
        EMBED["SentenceTransformer / MiniLM"]
        RANKER["Hybrid Re-Ranking Pipeline"]
        COPILOT["Rozgar Multilingual Intent Processor"]
    end

    subgraph AsyncWorkerQueue ["5. Asynchronous Queue Processing (BullMQ)"]
        Q_DISPATCH["Dispatch Expiry & Fallback Worker"]
        Q_NOTIF["Push / SMS / WhatsApp Notification Worker"]
        Q_RECON["Payment Webhook Reconciliation Worker"]
    end

    subgraph DataStorage ["6. Persistence & State Tier"]
        PG[("PostgreSQL 16")]
        POSTGIS["PostGIS Extension (Spatial Indexes)"]
        PGVEC["pgvector Extension (Embedding Indexes)"]
        REDIS[("Redis 7.2 (Pub/Sub, BullMQ, Session Cache)")]
        S3["S3-Compatible Object Store (MinIO / Cloudflare R2)"]
        PG --- POSTGIS
        PG --- PGVEC
    end

    WEB -->|HTTPS REST & WS| NGINX
    NGINX --> CoreBackend
    CoreBackend -->|gRPC / HTTP Private Subnet| AIEngineService
    CoreBackend -->|Enqueue Tasks| AsyncWorkerQueue
    AsyncWorkerQueue --- REDIS
    CoreBackend --> PG
    CoreBackend --> REDIS
    CoreBackend --> S3
```

---

## 2. Monorepo Domain Boundaries & Package Layout

```
shramsetu-ai/
├── apps/
│   ├── web/                    # Next.js 14+ PWA (Worker, Employer, Admin, Partner Portals)
│   ├── api/                    # NestJS Core Business Modular Monolith (REST + Socket.IO)
│   └── background-worker/      # BullMQ Asynchronous Task Consumer (Redis Queue)
├── services/
│   └── ai-engine/              # Python FastAPI (Embeddings, Ranking, Rozgar Voice Copilot)
├── packages/
│   ├── shared-types/           # Cross-cutting TypeScript DTOs, Enums, State Enums
│   ├── validation/             # Zod Validation Schemas shared by Client & Server
│   ├── config/                 # Environment schemas, Constants, Pricing, Wage Policies
│   ├── ui/                     # Shared UI Design Tokens, Component Primitives (Tailwind/Radix)
│   ├── api-client/             # Fully-typed REST API & WebSocket client
│   ├── i18n/                   # Multilingual Dictionaries (en, hi, kn) & Transliterations
│   ├── provider-adapters/      # Adapters for SMS, Maps (MapLibre/OSRM), UPI Payments
│   └── database/               # Prisma Schema, Migrations, PostGIS Native SQL, Seeders
├── infrastructure/
│   ├── docker/                 # Container files (Dockerfile, entrypoints)
│   ├── terraform/              # Declarative Cloud Infrastructure
│   └── monitoring/             # Prometheus, Grafana, OpenTelemetry Exporter configurations
├── docs/                       # Comprehensive Architecture & Engineering Documentation
├── turbo.json                  # Turborepo Pipeline Orchestration
├── pnpm-workspace.yaml         # Monorepo Workspace Definitions
├── docker-compose.yml          # Unified Local Multi-container Development Environment
└── README.md                   # Operational Quickstart & System Handbook
```

---

## 3. Communication Patterns & Service Contracts

| Interaction Vector | Source | Target | Protocol | Contract / Serialization |
| :--- | :--- | :--- | :--- | :--- |
| Client Data Mutation | `apps/web` | `apps/api` | HTTPS (REST) | OpenAPI v3 Specification, JSON payload with Zod schema validation |
| Real-time Location Stream | `apps/web` | `apps/api` | WSS (Socket.IO) | Binary / JSON packets scoped to assignment JWT room |
| Semantic Embedding & Ranking | `apps/api` | `services/ai-engine` | HTTP/2 (mTLS) | Pydantic strict schemas (`/v1/embeddings`, `/v1/match/rank`) |
| Async Event Distribution | `apps/api` | `apps/background-worker` | Redis Protocol | BullMQ Job Envelope with exponential backoff & Dead-Letter-Queue |
| Spatial Proximity Calculations | `apps/api` | `PostgreSQL (PostGIS)` | TCP (Postgres wire) | Parameterized SQL using `ST_DWithin`, `ST_DistanceSphere` with GiST indexes |

---

## 4. Transactional Outbox & Event-Driven Reliability

To prevent distributed dual-write inconsistency between database state mutations and asynchronous events, ShramSetu AI implements the **Transactional Outbox Pattern**:

```mermaid
sequenceDiagram
    autonumber
    participant API as NestJS Business Domain
    participant DB as PostgreSQL (ACID Boundary)
    participant RELAY as Outbox Relay (BullMQ)
    participant BROKER as Redis Pub/Sub

    API->>DB: BEGIN TRANSACTION
    API->>DB: INSERT INTO assignments (...)
    API->>DB: INSERT INTO outbox_events (event_name, payload, status='PENDING')
    API->>DB: COMMIT TRANSACTION
    Note over DB: Atomicity guaranteed: State & Event committed together
    RELAY->>DB: SELECT * FROM outbox_events WHERE status='PENDING' FOR UPDATE SKIP LOCKED
    RELAY->>BROKER: Publish event to Redis channel
    RELAY->>DB: UPDATE outbox_events SET status='PUBLISHED' WHERE id=...
```
