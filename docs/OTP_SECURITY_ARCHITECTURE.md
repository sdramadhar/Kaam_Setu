# KAAM SETU — OTP SECURITY ARCHITECTURE

**Document ID:** `DOC-KS-SEC-OTP-001`  
**Date:** November 28, 2026  
**Auditor:** Principal DevSecOps & Application Security Engineer

---

## 1. Threat Model & Protections

| Threat | Vulnerability | Applied Mitigation |
| :--- | :--- | :--- |
| **Brute Force Guessing** | 1,000,000 code search space | Max 5 attempts per challenge. Account locked for 15 minutes after 5 consecutive failures. |
| **Replay Attacks** | Intercepted or re-submitted OTP | Challenge deleted immediately upon single-use verification. Previous challenges invalidated upon new request. |
| **Timing Attacks** | String comparison leaks execution time | `crypto.timingSafeEqual` applied across all hash verifications. |
| **Plaintext Leakage** | Database or memory dump exposes active codes | OTPs are salted (`crypto.randomBytes(16)`) and hashed using SHA-256 before storage. |
| **SMS Pumping & Denial of Wallet** | Script repeatedly requesting OTPs | Rate limited to max 3 OTP requests per phone number per 10-minute sliding window. |
| **Stale Session Takeover** | Old codes remaining valid | Strict 180-second TTL (3 minutes expiration). |
| **Account Enumeration** | Timing/response differences for unregistered numbers | Identical response payloads across existing and new phone numbers. |

---

## 2. Cryptographic Workflow

```mermaid
sequenceDiagram
    autonumber
    actor User as Physical User
    participant Web as Web Frontend (Port 3001)
    participant API as API Gateway (Port 4000)
    participant Sec as SecureOtpProvider
    participant SMS as Telco Gateway (MSG91 / Twilio)

    User->>Web: Submits 10-digit mobile number
    Web->>API: POST /api/v1/auth/otp/request (+91XXXXXXXXXX)
    API->>Sec: Rate-limit check (3 per 10m)
    Sec->>Sec: Invalidate any previous unconsumed challenge
    Sec->>SMS: sendOtp(phone, cryptoRandom6Digits)
    SMS-->>Sec: providerMessageId
    Sec->>Sec: Hash OTP (SHA-256 with 16-byte salt)
    Sec-->>API: challengeId (UUIDv4)
    API-->>Web: HTTP 200 { challengeId, expiresInSeconds: 180 }
    Web-->>User: Displays OTP screen + 60s countdown
    SMS-->>User: Delivers SMS to Physical Device
    User->>Web: Inputs 6-digit OTP
    Web->>API: POST /api/v1/auth/otp/verify { challengeId, otpCode }
    API->>Sec: verifyOtp(challengeId, otpCode)
    Sec->>Sec: timingSafeEqual(testHash, record.otpHash)
    Sec->>Sec: Consume & Delete challenge
    API-->>Web: HTTP 200 { accessToken, refreshToken, user }
    Web-->>User: Authenticated Portal Session
```
