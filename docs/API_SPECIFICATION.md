# ShramSetu AI — API Specification (REST & Real-time)

**Version:** 1.0.0-PROD  
**Base Path:** `/api/v1`  
**Authentication Scheme:** Bearer JWT in `Authorization` HTTP header or HttpOnly Cookie `__Host-shramsetu-session`  

---

## 1. REST Endpoint Catalog

### 1.1 Authentication & Profile (`/api/v1/auth`)
| Method | Path | Summary | Auth Level |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/request-otp` | Request 6-digit SMS OTP | Public |
| `POST` | `/auth/verify-otp` | Verify OTP and issue JWT session token | Public |
| `GET` | `/auth/me` | Fetch active authenticated profile & permissions | Bearer Token |
| `POST` | `/auth/onboarding` | Submit onboarding profile (Role, Trades, Languages) | Bearer Token |
| `POST` | `/auth/logout` | Revoke active session and clear cookies | Bearer Token |

### 1.2 Workers & Skill Passport (`/api/v1/workers`)
| Method | Path | Summary | Auth Level |
| :--- | :--- | :--- | :--- |
| `GET` | `/workers/nearby` | Discover workers within radius (Privacy masked) | Employer / Admin |
| `GET` | `/workers/:id/passport` | Fetch verified Digital Skill Passport payload | Public (Read-only) |
| `PATCH` | `/workers/availability` | Toggle online/offline status and current coordinate | Worker |
| `PATCH` | `/workers/preferences` | Update expected wage, travel radius, skills | Worker |

### 1.3 Jobs & Marketplace (`/api/v1/jobs`)
| Method | Path | Summary | Auth Level |
| :--- | :--- | :--- | :--- |
| `GET` | `/jobs` | Paginated job discovery with spatial radius filter | Public / Authenticated |
| `POST` | `/jobs` | Create new job posting with worksite coordinates | Employer |
| `GET` | `/jobs/:id` | Retrieve comprehensive job detail & requirements | Public / Authenticated |
| `POST` | `/jobs/:id/apply` | Apply for open job posting | Worker |
| `POST` | `/jobs/:id/dispatch` | Trigger smart dispatch cascade for job | Employer |

### 1.4 Dispatch & Journey State (`/api/v1/dispatch`)
| Method | Path | Summary | Auth Level |
| :--- | :--- | :--- | :--- |
| `GET` | `/dispatch/active-offers` | Worker checks pending dispatch offers (90s TTL) | Worker |
| `POST` | `/dispatch/offers/:id/accept` | Atomically accept offer and lock assignment | Worker |
| `POST` | `/dispatch/offers/:id/decline`| Decline offer and failover to next candidate | Worker |
| `PATCH`| `/dispatch/assignments/:id/transition` | Advance state machine (e.g. EN_ROUTE) | Worker / Employer |

### 1.5 Geofenced Attendance & Timesheets (`/api/v1/attendance`)
| Method | Path | Summary | Auth Level |
| :--- | :--- | :--- | :--- |
| `POST` | `/attendance/check-in` | GPS-validated worksite check-in | Worker |
| `POST` | `/attendance/check-out` | GPS-validated shift completion check-out | Worker |
| `POST` | `/attendance/supervisor-approve`| Supervisor approves / amends timesheet hours | Employer / Supervisor |

### 1.6 Payments & Settlements (`/api/v1/payments`)
| Method | Path | Summary | Auth Level |
| :--- | :--- | :--- | :--- |
| `POST` | `/payments/orders` | Create UPI payment order for approved assignment | Employer |
| `POST` | `/payments/webhook` | Verified payment gateway status webhook | Webhook (HMAC) |
| `GET` | `/payments/receipt/:id` | Fetch signed digital receipt and breakdown | Worker / Employer |

### 1.7 AI Rozgar Copilot & Match (`/api/v1/ai`)
| Method | Path | Summary | Auth Level |
| :--- | :--- | :--- | :--- |
| `POST` | `/ai/copilot/chat` | Multilingual assistant with tool-calling schema | Authenticated |
| `POST` | `/ai/jobs/recommendations` | Get hybrid ranked job list with explainability | Worker |
| `POST` | `/ai/jobs/generate-description`| Generate structured job spec from voice/text | Employer |

---

## 2. Real-time WebSocket Protocol (Socket.IO)

### 2.1 Connection Handshake & Authentication
```typescript
const socket = io('wss://api.shramsetu.in/realtime', {
  auth: { token: 'JWT_ACCESS_TOKEN' },
  transports: ['websocket']
});
```

### 2.2 Client-to-Server Events
- `JOIN_ASSIGNMENT_ROOM`: `{ assignmentId: string }`
- `WORKER_LOCATION_UPDATE`:  
  ```json
  {
    "assignmentId": "uuid-1234",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "accuracy": 8.5,
    "heading": 182.4,
    "speed": 4.2,
    "recordedAt": "2026-11-26T10:30:00.000Z"
  }
  ```
- `EMERGENCY_SOS_TRIGGERED`: `{ assignmentId: string, latitude: number, longitude: number }`

### 2.3 Server-to-Client Events
- `DISPATCH_OFFER_RECEIVED`: `{ offerId: string, jobTitle: string, offeredWagePaise: number, distanceMeters: number, expiresAt: string }`
- `TRACKING_LOCATION_BROADCAST`: `{ latitude: number, longitude: number, etaMinutes: number, distanceRemainingMeters: number }`
- `ASSIGNMENT_STATE_CHANGED`: `{ assignmentId: string, newStatus: string, timestamp: string }`
