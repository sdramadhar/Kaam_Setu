# AUTHENTICATION AND ROLE-BASED ACCESS CONTROL (RBAC)
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 21 Real Product Transformation  

---

## 1. Authentication Topology

Kaam Setu enforces a tripartite identity model:

```mermaid
flowchart TD
    User([User Ingress]) --> RoleSelect{Role Intent}
    RoleSelect -->|Worker| WorkerAuth[OTP Verification Challenge]
    RoleSelect -->|Customer| CustomerAuth[OTP / Corporate Auth]
    RoleSelect -->|Admin| AdminAuth[PBKDF2 SHA-512 CLI Verified]
    
    WorkerAuth --> TokenWorker[JWT: ROLE_WORKER]
    CustomerAuth --> TokenCustomer[JWT: ROLE_CUSTOMER]
    AdminAuth --> TokenAdmin[JWT: ROLE_SUPER_ADMIN]
    
    TokenWorker --> WorkerAPIs[/api/v1/worker/*]
    TokenCustomer --> CustomerAPIs[/api/v1/customer/*]
    TokenAdmin --> AdminAPIs[/api/v1/admin/*]
```

---

## 2. Administrative Identity Security

Public registration of administrative accounts is **strictly prohibited**.

Admin accounts must be provisioned through the offline administrative provisioning CLI:
```bash
node --experimental-strip-types scripts/bootstrap-admin.ts
```

Credentials are encrypted using:
- **Algorithm:** PBKDF2 with HMAC-SHA512
- **Iterations:** 100,000 rounds
- **Salt:** 16-byte cryptographically secure random salt
- **Storage:** `packages/database/data/administrators.json`
