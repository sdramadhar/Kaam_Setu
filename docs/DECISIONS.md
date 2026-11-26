# ShramSetu AI — Architecture Decision Records (ADR)

---

## ADR-001: Selection of Modular Monolith over Microservices

### Context
Building an early-stage startup operating system requires rapid iteration, strict relational integrity across transactional state machines (jobs, assignments, attendance, payments), and minimal operational overhead. A microservice architecture with multiple databases and distributed sagas would introduce premature complexity and distributed failure modes.

### Decision
Adopt a **Modular Monolith** architecture for core business services (`apps/api`), with distinct domain module boundaries (Auth, Jobs, Dispatch, Tracking, Agreements, Payments). Separate only:
1. The **AI Semantic Engine** (`services/ai-engine`) into a Python FastAPI service to leverage the Python ML/NLP ecosystem (MiniLM, SentenceTransformers, NumPy).
2. The **Asynchronous Worker** (`apps/background-worker`) for BullMQ queue processing.

### Consequences
- **Positive:** Single PostgreSQL database with ACID transactions, atomic row-level locks, trivial local orchestration, zero distributed network latency for internal transactions.
- **Negative:** Strict code discipline required to avoid tight coupling between domain modules.

---

## ADR-002: Integer Indian Paise for Financial Data Representation

### Context
Floating-point arithmetic (e.g., IEEE 754) introduces non-deterministic rounding errors in currencies. Furthermore, Indian currency values (Rupees) frequently involve split paise calculations for daily wage fractions and platform fees.

### Decision
Represent all monetary values throughout database columns, TypeScript interfaces, REST APIs, and client calculations as **unsigned integers denoting Indian Paise** ($1 \text{ INR} = 100 \text{ paise}$).

### Consequences
- **Positive:** Zero rounding drift, exact integer arithmetic, standard compatibility with Indian payment gateways (Razorpay, Cashfree, UPI).
- **Negative:** Display layer must format paise into Rupee notation (`₹{(paise / 100).toFixed(2)}`).

---

## ADR-003: PostGIS Geography Types over Geometry Types

### Context
ShramSetu AI operates across cities in India (latitude 8°N to 37°N). Euclidean planar calculations (`geometry`) introduce significant spherical distortion and distance errors when querying sub-kilometer radii over long distances.

### Decision
Use PostGIS `geography(Point, 4326)` for all coordinates (`current_location`, `worksite_location`, `home_location`).

### Consequences
- **Positive:** Direct, exact geodesic calculations in meters without manual projection switching.
- **Negative:** Slight computation overhead compared to planar geometry, mitigated via GiST spatial indexes.
