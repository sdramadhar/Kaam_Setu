# ShramSetu AI — Smart Dispatch Engine & State Machine

**Engine Package:** `apps/api/src/modules/dispatch`  
**Execution Paradigm:** Event-Driven, Finite State Machine with Pessimistic Locking & BullMQ Timers  

---

## 1. Journey State Machine

```mermaid
stateDiagram-v2
    [*] --> REQUESTED: Employer triggers booking
    REQUESTED --> OFFERED: AI selects candidate & creates offer (90s TTL)
    
    OFFERED --> ACCEPTED: Worker accepts offer
    OFFERED --> EXPIRED: 90s timer lapses without response
    OFFERED --> REJECTED: Worker declines offer
    
    EXPIRED --> OFFERED: Cascade to next best candidate in pool
    REJECTED --> OFFERED: Cascade to next best candidate in pool
    
    ACCEPTED --> PREPARING: Worker preparing tools / gear
    PREPARING --> EN_ROUTE: Worker clicks "Start Journey" (Tracking begins)
    
    EN_ROUTE --> NEARBY: Worker reaches within 250m of worksite
    NEARBY --> ARRIVED: Worker reaches worksite boundary
    
    ARRIVED --> CHECKED_IN: Geofenced GPS / QR attendance validated
    CHECKED_IN --> WORKING: Shift in progress
    
    WORKING --> COMPLETED: Worker & Supervisor punch out
    COMPLETED --> PAYMENT_PENDING: Timesheet confirmed
    PAYMENT_PENDING --> PAID: UPI wage transfer settled
    
    PAID --> [*]
    
    EN_ROUTE --> CANCELLED: Employer/Worker cancels (Triggers dispute / cancellation policy)
    PREPARING --> CANCELLED: Employer/Worker cancels
    WORKING --> DISPUTED: Discrepancy logged by either party
```

---

## 2. Concurrency Control & Double-Booking Prevention

To eliminate race conditions where two simultaneous employers book the same worker for overlapping shifts, ShramSetu AI utilizes PostgreSQL **Row-Level Pessimistic Locking**:

```typescript
// Atomically reserve worker for dispatch offer
async function lockWorkerForOffer(tx: PrismaTransaction, workerId: string, shiftStart: Date, shiftEnd: Date): Promise<boolean> {
  const conflictingAssignment = await tx.$queryRaw`
    SELECT id FROM assignments
    WHERE worker_id = ${workerId}::uuid
      AND status NOT IN ('COMPLETED', 'CANCELLED', 'PAID')
      AND (started_at, completed_at) OVERLAPS (${shiftStart}::timestamptz, ${shiftEnd}::timestamptz)
    FOR UPDATE SKIP LOCKED;
  `;

  return conflictingAssignment.length === 0;
}
```

---

## 3. Dispatch Cascade & Failover Logic

1. **Candidate Pool Generation:** When an employer requests instant dispatch for job $J$, the matching engine returns the top 5 eligible workers sorted by composite score.
2. **Sequential Offer Window:** Offer is sent to Candidate #1 with a strict **90-second countdown timer** managed by BullMQ delayed job.
3. **Automatic Fallback:**
   - If Candidate #1 accepts $\rightarrow$ Atomic assignment created; remaining candidate reservations released.
   - If Candidate #1 rejects or timer expires $\rightarrow$ System immediately dispatches offer to Candidate #2, emitting a push notification and WhatsApp alert.
4. **Pool Exhaustion:** If all 5 candidates decline, the system alerts the employer and expands the search radius by 5 km with recommended wage adjustment guidance.
