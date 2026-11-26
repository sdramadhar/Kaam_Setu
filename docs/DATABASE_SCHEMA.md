# ShramSetu AI — Database Schema Specification

**Database Engine:** PostgreSQL 16  
**Extensions:** `postgis` (Geospatial calculations), `pgvector` (Vector similarity search), `uuid-ossp` (UUID v4 generation), `pg_trgm` (Fuzzy text search)  

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ ROLES : "has assigned"
    USERS ||--o| WORKER_PROFILES : "owns"
    USERS ||--o| EMPLOYER_PROFILES : "owns"
    USERS ||--o{ REVIEWS : "gives/receives"
    USERS ||--o{ AUDIT_LOGS : "triggers"
    
    WORKER_PROFILES ||--o{ WORKER_SKILLS : "possesses"
    SKILLS ||--o{ WORKER_SKILLS : "categorizes"
    SKILLS ||--o{ JOB_SKILLS : "required by"
    
    EMPLOYER_PROFILES ||--o{ ORGANIZATIONS : "manages"
    ORGANIZATIONS ||--o{ WORKSITES : "operates"
    
    EMPLOYER_PROFILES ||--o{ JOBS : "posts"
    WORKSITES ||--o{ JOBS : "hosts"
    JOBS ||--o{ JOB_SKILLS : "specifies"
    JOBS ||--o{ JOB_APPLICATIONS : "receives"
    
    JOBS ||--o{ DISPATCH_REQUESTS : "triggers"
    DISPATCH_REQUESTS ||--o{ DISPATCH_OFFERS : "fans out"
    
    JOBS ||--o{ ASSIGNMENTS : "fulfills"
    WORKER_PROFILES ||--o{ ASSIGNMENTS : "undertakes"
    
    ASSIGNMENTS ||--|| WORK_AGREEMENTS : "governed by"
    ASSIGNMENTS ||--o| TRACKING_SESSIONS : "monitors"
    TRACKING_SESSIONS ||--o{ LOCATION_UPDATES : "records"
    
    ASSIGNMENTS ||--o{ ATTENDANCES : "logs"
    ASSIGNMENTS ||--o{ TIMESHEETS : "aggregates"
    ASSIGNMENTS ||--o{ PAYMENTS : "compensates"
    
    PAYMENTS ||--o{ LEDGER_ENTRIES : "posts"
```

---

## 2. Core Relational DDL & PostGIS Definitions

### 2.1 Identity, Users & Roles
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE user_role_enum AS ENUM (
    'GUEST', 'WORKER', 'SKILLED_PROFESSIONAL', 'INDIVIDUAL_EMPLOYER', 
    'CONTRACTOR', 'ENTERPRISE_OWNER', 'SITE_SUPERVISOR', 'NGO_PARTNER', 
    'TRAINING_INSTITUTE', 'VERIFICATION_OFFICER', 'SAFETY_MODERATOR', 
    'FINANCE_ADMIN', 'SUPER_ADMIN'
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    phone_verified_at TIMESTAMPTZ,
    email VARCHAR(255) UNIQUE,
    full_name VARCHAR(128) NOT NULL,
    avatar_url TEXT,
    preferred_language VARCHAR(5) DEFAULT 'en' NOT NULL, -- 'en', 'hi', 'kn'
    primary_role user_role_enum DEFAULT 'WORKER' NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    is_suspended BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_role ON users(primary_role);
```

### 2.2 Worker Profile & Geospatial Availability
```sql
CREATE TABLE worker_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    headline VARCHAR(255),
    experience_years NUMERIC(4,1) DEFAULT 0.0 NOT NULL,
    daily_rate_expected_paise INT NOT NULL, -- integer in paise (e.g. 80000 = Rs 800)
    hourly_rate_expected_paise INT,
    service_radius_meters INT DEFAULT 5000 NOT NULL, -- 5 km default
    home_location geography(Point, 4326),
    current_location geography(Point, 4326),
    last_location_update_at TIMESTAMPTZ,
    is_available_now BOOLEAN DEFAULT FALSE NOT NULL,
    verified_badge BOOLEAN DEFAULT FALSE NOT NULL,
    average_rating NUMERIC(3,2) DEFAULT 0.00 NOT NULL,
    total_reviews_count INT DEFAULT 0 NOT NULL,
    completed_jobs_count INT DEFAULT 0 NOT NULL,
    embedding vector(384), -- dense vector for semantic skill matching
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_worker_current_location ON worker_profiles USING GIST(current_location);
CREATE INDEX idx_worker_home_location ON worker_profiles USING GIST(home_location);
CREATE INDEX idx_worker_availability ON worker_profiles(is_available_now) WHERE is_available_now = TRUE;
```

### 2.3 Worksites, Jobs & Spatial Work Locations
```sql
CREATE TYPE job_status_enum AS ENUM (
    'DRAFT', 'OPEN', 'MATCHING', 'DISPATCHED', 'IN_PROGRESS', 
    'COMPLETED', 'CANCELLED', 'EXPIRED'
);

CREATE TYPE wage_type_enum AS ENUM ('DAILY', 'HOURLY', 'PIECE_RATE', 'CONTRACT');

CREATE TABLE worksites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    title VARCHAR(128) NOT NULL,
    address_line TEXT NOT NULL,
    landmark VARCHAR(255),
    city VARCHAR(64) NOT NULL,
    state VARCHAR(64) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    location geography(Point, 4326) NOT NULL,
    geofence_radius_meters INT DEFAULT 75 NOT NULL, -- geofence boundary in meters
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_worksites_location ON worksites USING GIST(location);

CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    worksite_id UUID NOT NULL REFERENCES worksites(id) ON DELETE RESTRICT,
    title VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    wage_type wage_type_enum DEFAULT 'DAILY' NOT NULL,
    wage_offered_paise INT NOT NULL, -- e.g. 95000 = Rs 950
    headcount_required INT DEFAULT 1 NOT NULL,
    headcount_filled INT DEFAULT 0 NOT NULL,
    start_date DATE NOT NULL,
    start_time TIME NOT NULL,
    estimated_duration_hours NUMERIC(4,1) DEFAULT 8.0 NOT NULL,
    required_experience_years NUMERIC(4,1) DEFAULT 0.0,
    safety_gear_required TEXT[], -- ['HELMET', 'STEEL_TOE_BOOTS', 'GLOVES']
    tools_provided BOOLEAN DEFAULT FALSE NOT NULL,
    status job_status_enum DEFAULT 'OPEN' NOT NULL,
    location geography(Point, 4326) NOT NULL,
    embedding vector(384),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_jobs_location ON jobs USING GIST(location);
CREATE INDEX idx_jobs_status ON jobs(status);
```

### 2.4 Assignments, State Machine & Journey Tracking
```sql
CREATE TYPE assignment_status_enum AS ENUM (
    'REQUESTED', 'OFFERED', 'ACCEPTED', 'PREPARING', 
    'EN_ROUTE', 'NEARBY', 'ARRIVED', 'CHECKED_IN', 
    'WORKING', 'COMPLETED', 'PAYMENT_PENDING', 'PAID', 
    'CANCELLED', 'DISPUTED'
);

CREATE TABLE assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE RESTRICT,
    worker_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    employer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status assignment_status_enum DEFAULT 'ACCEPTED' NOT NULL,
    agreed_wage_paise INT NOT NULL,
    tracking_consent_granted BOOLEAN DEFAULT FALSE NOT NULL,
    started_at TIMESTAMPTZ,
    arrived_at TIMESTAMPTZ,
    checked_in_at TIMESTAMPTZ,
    checked_out_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_worker_job UNIQUE (worker_id, job_id)
);

CREATE INDEX idx_assignments_worker ON assignments(worker_id);
CREATE INDEX idx_assignments_status ON assignments(status);

CREATE TABLE location_updates (
    id BIGSERIAL PRIMARY KEY,
    assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    location geography(Point, 4326) NOT NULL,
    accuracy_meters NUMERIC(6,2),
    speed_mps NUMERIC(6,2),
    heading_degrees NUMERIC(5,2),
    recorded_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_location_updates_assignment ON location_updates(assignment_id, recorded_at DESC);
```

### 2.5 Work Agreements & Immutable Cryptographic Audit
```sql
CREATE TABLE work_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assignment_id UUID UNIQUE NOT NULL REFERENCES assignments(id) ON DELETE RESTRICT,
    terms_payload JSONB NOT NULL, -- Scope, overtime terms, tools, safety
    worker_accepted_at TIMESTAMPTZ NOT NULL,
    employer_accepted_at TIMESTAMPTZ NOT NULL,
    sha256_checksum VARCHAR(64) NOT NULL, -- SHA-256 hash of immutable terms payload
    version INT DEFAULT 1 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

### 2.6 Financial Ledger & Payments
```sql
CREATE TYPE payment_status_enum AS ENUM (
    'CREATED', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED'
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE RESTRICT,
    payer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    payee_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    amount_paise INT NOT NULL,
    platform_fee_paise INT DEFAULT 0 NOT NULL,
    status payment_status_enum DEFAULT 'CREATED' NOT NULL,
    provider VARCHAR(32) DEFAULT 'SANDBOX_UPI' NOT NULL,
    provider_order_id VARCHAR(128),
    provider_payment_id VARCHAR(128),
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID REFERENCES payments(id),
    account_id UUID NOT NULL REFERENCES users(id),
    entry_type VARCHAR(16) NOT NULL, -- 'DEBIT' or 'CREDIT'
    amount_paise INT NOT NULL,
    balance_after_paise INT NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```
