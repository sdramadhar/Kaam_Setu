# ShramSetu AI — Payment Architecture & Financial Ledger

**Settlement Standard:** Real-time Indian Unified Payments Interface (UPI) & IMPS  
**Precision Standard:** Integer Indian Paise (100 paise = 1 INR)  
**Ledger Model:** Double-Entry Bookkeeping with Idempotency Locks  

---

## 1. End-to-End Payment Flow

```mermaid
sequenceDiagram
    autonumber
    actor E as Employer
    participant API as ShramSetu Backend
    participant PG as Payment Gateway (Razorpay/UPI Sandbox)
    participant DB as PostgreSQL Ledger
    actor W as Worker

    Note over E,W: Shift completed & Timesheet approved
    E->>API: POST /api/v1/payments/orders (assignmentId, amountPaise)
    API->>PG: Create Payment Order (amountPaise, idempotencyKey)
    PG-->>API: Order Created (order_id, razorpay_order_id)
    API-->>E: Return Order Payload for UPI Intent checkout
    
    E->>PG: Authorize Payment via UPI (GPay/PhonePe/Paytm)
    PG-->>API: Webhook: payment.captured (HMAC-SHA256 signature)
    
    API->>API: Verify HMAC signature using shared secret
    API->>DB: BEGIN TRANSACTION
    API->>DB: INSERT INTO payments (status='CAPTURED', provider_payment_id=...)
    API->>DB: INSERT INTO ledger_entries (Debit Employer, Credit Worker)
    API->>DB: UPDATE assignments SET status='PAID'
    API->>DB: COMMIT TRANSACTION
    
    API-->>W: Push / SMS Notification: "₹850 received for Masonry shift"
    API-->>E: Digital Payment Receipt generated
```

---

## 2. Double-Entry Ledger Invariants

Every financial movement within the platform records balanced debit and credit entries in the `ledger_entries` table:

1. **Sum Zero Constraint:** For any closed transaction set, $\sum \text{Credits} - \sum \text{Debits} = 0$.
2. **Idempotency Guarantee:** Payment creation and webhook handling require a unique `idempotency_key` (derived from `assignment_id + attempt_number`). Duplicate requests with the same key return the cached transaction response without reprocessing.
3. **No Unlicensed Wallet Holding:** ShramSetu AI does not operate an unlicensed closed/semi-closed digital wallet or take credit risk. Funds flow directly through RBI-authorized payment aggregators (e.g., Razorpay / Cashfree / Setu) with instantaneous split settlement directly into the worker's bank account or VPA (UPI ID).
