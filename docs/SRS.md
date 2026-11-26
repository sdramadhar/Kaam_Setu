# ShramSetu AI — Software Requirements Specification (SRS)

**Standard:** IEEE 830 / ISO/IEC/IEEE 29148  
**System Name:** ShramSetu AI Workforce Operating System  
**Version:** 1.0.0-PROD  

---

## 1. System Scope & Context

ShramSetu AI is architected as an integrated modular distributed system comprising:
1. **Frontend App (`apps/web`):** Next.js 14/15 PWA leveraging React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, and Zustand.
2. **Core Backend Monolith (`apps/api`):** NestJS application structured into modular domain boundaries exposing REST OpenAPI v3 endpoints and Socket.IO real-time gateways.
3. **AI Matching & Intelligence Engine (`services/ai-engine`):** Python FastAPI microservice providing semantic embedding computation, hybrid re-ranking, and speech-to-intent pipelines.
4. **Asynchronous Background Worker (`apps/background-worker`):** BullMQ queue processor backed by Redis for dispatch timeout sweeps, geofence reconciliations, and push notifications.
5. **Persistence Layer:** PostgreSQL 16 with PostGIS extension for spherical geospatial geometry calculations and pgvector for 384-dimensional dense semantic embeddings.

---

## 2. External Interface Requirements

### 2.1 User Interfaces
- **Responsive Viewports:** 360px (Ultra-compact mobile e.g., JioPhone Next / Redmi A series), 390px/412px (Standard mobile), 768px (Tablet), 1024px+ (Desktop supervisor / contractor portal).
- **Sensory Modalities:** Touch, Voice (Microphone Web Audio API), Screen Reader (ARIA labels, landmark roles, semantic tags).

### 2.2 Hardware Interfaces
- **Location Sensor:** HTML5 Geolocation API (`navigator.geolocation.watchPosition` with `{ enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }`).
- **Audio I/O:** `MediaRecorder` API for capturing Opus/WebM audio blobs at 16kHz mono for speech processing.

### 2.3 Software & Provider Interfaces
- **Database:** PostgreSQL wire protocol with connection pooling (`pgBouncer` / Prisma Client).
- **Cache & Pub/Sub:** Redis RESP protocol for BullMQ jobs and Socket.IO multi-pod synchronization.
- **Maps Provider:** Vector tile server adhering to Mapbox Vector Tile (MVT) standard via MapLibre GL JS; Fallback raster OpenStreetMap tiles.
- **Routing Engine:** Open Source Routing Machine (OSRM) / Valhalla HTTP API for multi-modal travel duration and polyline decode.
- **Payment Gateway:** Razorpay / Cashfree Standard Webhook & Payment Order REST API (Sandboxed adapter with HMAC SHA-256 validation).
- **Speech & Translation:** IndicTrans / Bhashini / Gemini Multimodal REST APIs (Sandboxed local mock adapter for offline dev).

---

## 3. Detailed System Features & Operational Constraints

```mermaid
sequenceDiagram
    autonumber
    actor W as Worker (Mobile PWA)
    participant GW as API Gateway (NestJS)
    participant AI as AI Engine (FastAPI)
    participant DB as PostgreSQL (PostGIS)
    participant REDIS as Redis & BullMQ
    actor E as Employer (Web App)

    E->>GW: POST /api/v1/jobs (Skill, Worksite, Wage, Headcount)
    GW->>DB: INSERT into jobs (Coordinates, Status=OPEN)
    GW->>REDIS: DispatchJobEvent(jobId)
    REDIS->>GW: Worker candidate search triggered
    GW->>DB: PostGIS ST_DWithin(worker_location, worksite, 5000m)
    GW->>AI: POST /v1/match/rank (candidates, job_vector)
    AI-->>GW: Ranked Candidate Pool (Scores & Net Wage)
    GW->>REDIS: Enqueue Dispatch Offer (Worker W, 90s TTL)
    GW-->>W: Socket.IO Event: DISPATCH_OFFER_RECEIVED
    W->>GW: POST /api/v1/dispatch/offers/{id}/accept
    GW->>DB: Transactional Lock & INSERT INTO assignments
    GW-->>E: Socket.IO Event: WORKER_ASSIGNED (Live polyline ready)
    W->>GW: POST /api/v1/tracking/start (Consent granted)
    loop Journey Tracking (Every 10s)
        W->>GW: Socket.IO emit: WORKER_LOCATION_UPDATE(lat, lng, heading)
        GW->>REDIS: Update worker live cache
        GW-->>E: Socket.IO emit: TRACKING_UPDATE(lat, lng, eta_minutes)
    end
    W->>GW: POST /api/v1/attendance/check-in (lat, lng, QR code)
    GW->>DB: PostGIS Geofence validation (distance < 75m)
    GW-->>E: Attendance Verified Notification
```

---

## 4. Mathematical & Algorithmic Specifications

### 4.1 PostGIS Spherical Distance Formula
All proximity searches compute great-circle distance over the WGS 84 ellipsoid using PostGIS `ST_DWithin` on `geography(Point, 4326)`:
$$\text{ST\_DWithin}(w.\text{current\_location}, j.\text{worksite\_location}, R)$$
Where $R$ is the search radius in meters ($1,000 \le R \le 25,000$). GiST indexes over spatial columns ensure $O(\log N)$ logarithmic spatial query performance.

### 4.2 Net Earnings Optimizer Formulation
For any job opportunity $j$ evaluated for worker $w$:
$$\text{NetEarnings}(w, j) = \text{OfferedWage}(j) - \text{EstimatedTravelCost}(w, j) - \text{IncidentalCosts}(j)$$
Where:
$$\text{EstimatedTravelCost}(w, j) = \text{BaseTransitFare} + (\text{DistanceInKm}(w, j) \times \text{PerKmRate})$$
$$\text{NetHourlyRate}(w, j) = \frac{\text{NetEarnings}(w, j)}{\text{WorkDurationHours}(j) + \text{CommuteDurationHours}(w, j)}$$

---

## 5. System Invariants & Non-Negotiable Constraints

1. **Monetary Precision:** All currency representations throughout schemas, APIs, and client DTOs MUST be unsigned integers denoting **Indian Paise** ($1 \text{ INR} = 100 \text{ paise}$). Floating-point values for financial calculations are strictly disallowed.
2. **Timezone Harmonization:** All database timestamps MUST be persisted in **UTC ISO 8601** format with explicit millisecond precision (`TIMESTAMPTZ`). Local rendering in IST (UTC+05:30) is the exclusive concern of the client formatting layer.
3. **No Unilateral Contract Alterations:** Once a Digital Work Agreement is accepted by both parties, its database record becomes append-only and cryptographically sealed via an immutable checksum.
4. **Zero Continuous Background Surveillance:** GPS tracking permissions are valid exclusively within the temporal bounds of an active dispatch assignment (`STATUS = EN_ROUTE`). The tracking stream automatically self-terminates upon geofenced site arrival.
