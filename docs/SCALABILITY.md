# ShramSetu AI — Scalability & High-Availability Architecture

**Scale Philosophy:** Horizontal scalability through stateless application nodes, connection pooling, spatial query pruning, and asynchronous message-driven queues.  
**Capacity Target (Pilot Phase):** 50,000 Concurrent Active Workers, 5,000 Dispatches / hour, <150ms p95 API response time.  

---

## 1. Scale Bottlenecks & Architectural Remedies

```mermaid
graph TD
    A["Scale Dimension"] --> B["Spatial Geolocation Fan-out"]
    A --> C["Database Connection Starvation"]
    A --> D["Real-time WebSocket Socket.IO Connections"]
    A --> E["AI Embedding Latency Spikes"]

    B --> B1["Prune with PostGIS Bounding Boxes + Geohash clustering"]
    C --> C1["Deploy PgBouncer transaction-level connection pooling"]
    D --> D1["Redis Pub/Sub Socket.IO cluster adapter across N pods"]
    E --> E1["Precompute worker embeddings + FAISS / HNSW in pgvector"]
```

---

## 2. Horizontal Scaling Configuration

1. **Stateless API Tiers:** The NestJS core monolith (`apps/api`) and Python AI service (`services/ai-engine`) store zero in-memory user session state. Any incoming request can be routed to any pod behind the edge Nginx reverse proxy.
2. **Database Sharding Readiness:** Multi-tenant organization data and spatial tables are scoped by `city_code` (e.g. `BLR`, `DEL`, `MUM`), enabling future horizontal table partitioning or citus-based distributed sharding without changing domain business logic.
3. **Queue-Backed Asynchrony:** Heavy computational tasks (generating PDF skill passports, sending push notifications, processing attendance reconciliations) are offloaded to BullMQ worker queues, decoupling them from synchronous HTTP request lifecycles.
