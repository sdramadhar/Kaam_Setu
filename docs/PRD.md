# ShramSetu AI — Product Requirements Document (PRD)

**Document Version:** 1.0.0-PROD  
**Target Release:** MVP + Pilot Phase 1  
**Author:** Principal Software Architect & Product Management Team  

---

## 1. Product Objectives & Key Results (OKRs)

### Objective 1: Eliminate Search Friction & Underemployment for Blue-Collar Workers
- **KR 1.1:** Reduce average time-to-first-offer from 4 hours at physical labor chowks to <12 minutes via automated hyperlocal dispatch.
- **KR 1.2:** Achieve >85% job acceptance rate for dispatch offers within a 5 km radius.
- **KR 1.3:** Maintain zero platform registration fees or discovery commissions charged to workers for basic livelihood access.

### Objective 2: Maximize Livelihood Security & Timely Wage Settlement
- **KR 2.1:** Ensure 100% of completed assignments have verifiable timesheets and automated UPI settlement records.
- **KR 2.2:** Reduce wage dispute rate to <2.5% through binding, pre-journey Digital Work Agreements.
- **KR 2.3:** Provide 100% of active workers with an automated Digital Skill Passport detailing cumulative hours, ratings, and verified competencies.

### Objective 3: Deliver Radical Accessibility for Low-Literacy & Regional Populations
- **KR 3.1:** 100% feature parity across English, Hindi, and Kannada on voice input and audio readout.
- **KR 3.2:** Maintain PWA initial interactive load time <2.5s on simulated 3G network conditions (750kbps latency 150ms).
- **KR 3.3:** Enable full end-to-end job discovery and application via pure speech interaction.

---

## 2. Functional Requirements Matrix

### 2.1 Identity, Authentication & Profile Domain (AUTH)
| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-AUTH-01** | Mobile OTP Login & Registration | All | P0 | Enter 10-digit Indian mobile number; receive 6-digit OTP within 15s; auto-fill support via WebOTP API. Local dev environment provides deterministic sandbox OTP `777888`. |
| **REQ-AUTH-02** | Multi-Role Profile Selection | Worker, Employer, Partner | P0 | Seamless role initialization during onboarding; granular permission flags stored in database session JWT/cookie. |
| **REQ-AUTH-03** | Multilingual & Voice Onboarding | Worker | P0 | Visual language picker (EN, HI, KN); audio welcome message; option to record name, trade, and experience via microphone. |
| **REQ-AUTH-04** | Digital Skill Passport Generation | Worker | P1 | Dynamic SVG/PDF profile card with verifiable QR code linking to read-only worker verification token. |
| **REQ-AUTH-05** | Identity & Skill Credential Verification | Worker, Admin | P1 | Optional upload of government ID (driving license, voter ID, PAN) or skill certificate; async human verification queue for verification officers. |

### 2.2 Geospatial & Hyperlocal Discovery Domain (GEO)
| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-GEO-01** | Privacy-Preserving Location Capture | Worker, Employer | P0 | HTML5 Geolocation API with user consent; reverse geocoding to human-readable neighborhood/landmark; home location jittered/masked by 500m on public maps. |
| **REQ-GEO-02** | Sub-Kilometer Spatial Search | Worker, Employer | P0 | PostGIS `ST_DWithin` query indexed with GiST; filter jobs or workers within 1 km, 3 km, 5 km, 10 km, or 25 km radius. |
| **REQ-GEO-03** | Interactive Map & List Synchronized View | All | P0 | MapLibre GL JS vector map with customized markers showing job density, commute routes, and worksite locations; responsive bottom sheet list. |
| **REQ-GEO-04** | Assignment-Scoped Live Journey Tracking | Worker, Employer | P0 | WebSocket bi-directional streaming of GPS coordinates strictly between assignment `ACCEPTED` and `ARRIVED` states. Stops automatically upon arrival. |
| **REQ-GEO-05** | Geofenced Check-In & Check-Out | Worker, Supervisor | P0 | Worksite circular geofence (50m to 200m radius); validates worker GPS coordinates at moment of attendance punch; manual supervisor override with audit logging. |

### 2.3 Jobs, Marketplace & Smart Dispatch Domain (DISPATCH)
| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-JOB-01** | Structured Job Creation & AI Assistance | Employer | P0 | Step-by-step wizard for skill type, headcount, worksite, wage mode (hourly/daily/piece-rate), and safety tools; AI auto-generates description. |
| **REQ-JOB-02** | Instant On-Demand Dispatch | Employer | P0 | Trigger real-time matching algorithm; broadcast candidate offers sequentially or in controlled batches (top 3) with 90s acceptance timer. |
| **REQ-JOB-03** | Atomic Assignment & Double-Booking Lock | System | P0 | PostgreSQL serializable/row-level lock (`SELECT FOR UPDATE`) guaranteeing no worker can be booked on overlapping schedules. |
| **REQ-JOB-04** | Journey State Machine Execution | System, Worker, Employer | P0 | Server-validated transitions: `REQUESTED` -> `OFFERED` -> `ACCEPTED` -> `PREPARING` -> `EN_ROUTE` -> `ARRIVED` -> `CHECKED_IN` -> `COMPLETED` -> `PAID`. |
| **REQ-JOB-05** | Job Rescue & Cancellation Failover | System | P1 | If an employer cancels after worker departure, trigger immediate nearby replacement jobs and calculate travel reimbursement allowance. |

### 2.4 AI Intelligence & Rozgar Copilot Domain (AI)
| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-AI-01** | Hybrid Ranking Pipeline | System | P0 | Combines hard filters (availability, qualifications) + PostGIS distance + structured skill similarity + semantic embedding vectors + wage fairness. |
| **REQ-AI-02** | Multilingual Conversational Copilot | Worker, Employer | P0 | Natural language query support ("Mujhe kal Whitefield me painting ka kaam chahiye"); tool calling with strict JSON schemas; deterministic fallback. |
| **REQ-AI-03** | Net Earnings Optimizer | Worker | P1 | Calculates projected take-home pay = Offered Wage - Estimated Public Transit Cost (BMTC/DTC transit cost matrix + travel time valuation). |
| **REQ-AI-04** | Cold-Start Opportunity Fairness | Worker | P1 | Guarantees minimum 15% quota in dispatch candidate pools for verified workers with <3 platform reviews to democratize work. |

### 2.5 Work Agreements, Attendance & Financial Domain (FIN)
| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-FIN-01** | Digital Work Agreement Creation | Worker, Employer | P0 | Immutable JSON payload containing employer, worker, scope, daily rate (in integer paise), overtime multiplier, signed with SHA-256 hash. |
| **REQ-FIN-02** | Verified Attendance & Timesheets | Supervisor, Worker | P0 | Start time, end time, break duration; automatic calculation of payable hours and overtime; supervisor digital signature. |
| **REQ-FIN-03** | UPI Payment & Payout Records | Employer, Worker | P0 | Mock/Sandbox UPI integration (Razorpay/Cashfree architecture); generates signed receipt; stores integer paise; zero card data retention. |
| **REQ-FIN-04** | Transparent Digital Ledger | All | P0 | Double-entry transaction logging for employer deposits, platform billing, worker credits, and payout reconciliation. |

### 2.6 Trust, Safety & Welfare Domain (SAFE)
| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-SAFE-01** | Emergency SOS Trigger | Worker | P0 | Prominent red SOS button during active journey/worksite; shares live coordinates and employer contact with trusted emergency contacts and admin audit desk. |
| **REQ-SAFE-02** | Two-Way Mutual Review System | Worker, Employer | P0 | Blind review mechanism: ratings (1-5 stars) and pre-set badges ("Prompt Payer", "Safety Compliant", "Punctual") revealed only after both parties submit. |
| **REQ-SAFE-03** | e-Shram & Government Scheme Hub | Worker, Partner | P1 | Curated directory of official welfare schemes (PMSYM, Ayushman Bharat, BOCW welfare board) with eligibility calculator and direct external links. |

---

## 3. Non-Functional Requirements (NFR)

1. **Performance:**  
   - API p95 response time <180ms for spatial search queries up to 10,000 active records.
   - Real-time location dispatch latency <250ms via Socket.IO/Redis pub-sub.
2. **Security & Compliance:**  
   - Digital Personal Data Protection Act (DPDPA 2023) alignment: explicit granular consent modals, complete data export in JSON format, and right-to-be-forgotten erasure workflows.
   - Strict RBAC enforcement at every API controller level; zero trust tenancy boundaries.
3. **Availability & Resilience:**  
   - System designed for 99.9% uptime with automated health checks, Graceful Shutdown, and Docker restart policies.
   - PWA Service Worker caching app shell and recent jobs for offline review.
4. **Accessibility:**  
   - WCAG 2.2 Level AA compliance across mobile web viewports. Minimum target touch area 48x48px; high contrast ratio (>4.5:1).
