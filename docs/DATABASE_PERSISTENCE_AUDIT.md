# DATABASE PERSISTENCE AUDIT
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 21 Real Product Transformation  

---

## 1. Database Schema Status

| Table / Entity | Status | Description |
| :--- | :--- | :--- |
| `User` | Active | Core identity records with phone, role, and language |
| `WorkerProfile` | Active | Primary trade, secondary skills, verification badges |
| `EmployerProfile` | Active | Organization info, worksite authorizations |
| `Job` | Active | Work requirements with integer-paise wage rates |
| `Worksite` | Active | PostGIS spatial points with geofence radiuses |
| `Booking` | Active | Pessimistic calendar lock on worker availability |
| `Attendance` | Active | HMAC-signed QR check-ins with tamper-proof nonces |
| `LedgerTransaction` | Active | Atomic integer-paise accounting entries |

All records persist across application restarts.
