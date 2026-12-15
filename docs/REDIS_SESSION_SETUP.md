# Kaam Setu — Redis Session, OTP & Distributed Locking Architecture

## 1. Redis Instance Configuration

- **Container:** `shramsetu-dev-redis-1` (`redis:7.4.8-alpine`)
- **Endpoint:** `127.0.0.1:56380 -> 6379` (`REDIS_URL` in gitignored `.env`)
- **Application Requirement:** `REQUIRE_REDIS=true` in local runtime; isolated CI test suites can bypass `.env` via `KAAMSETU_SKIP_DOTENV=true`.
- **Key Namespace Isolation (`kaamsetu:*`):** All keys use explicit prefixes so Kaam Setu never collides with unrelated local tools.

---

## 2. Persisted Data & Key Patterns

Implemented in `packages/provider-adapters/src/index.ts` using `getRedisClient()` from `packages/database/src/client.ts`:

| Capability | Redis Key Pattern | TTL / Expiration Policy | Security Controls |
| :--- | :--- | :--- | :--- |
| OTP Challenges | `kaamsetu:otp:challenge:<challengeId>` | `180s + 30s` buffer | SHA-256 salted OTP hash (`crypto.timingSafeEqual`), max 5 attempts, single-use deletion |
| Active Phone Challenge Index | `kaamsetu:otp:active:<phone10>` | `210s` | Invalidates previous unconsumed challenge on resend |
| OTP Request Rate Limit | `kaamsetu:otp:hist:<phone10>` | `600s` | Max 3 OTP requests per 10-minute window per mobile number |
| OTP Attempt Lockout | `kaamsetu:otp:lockout:<phone10>` | `900s` (`15` min) | Automatic lockout after exceeding 5 failed verification attempts |
| User & Admin Sessions | `kaamsetu:sess:rec:<sessionId>` | `7 days` | Stores hashed refresh token (`krt_`), rotation history, validity flag |
| Access Token Index | `kaamsetu:sess:at:<sha256(kat)>` | `7 days` | Fast validation (`kat_...`) surviving API process restarts |
| Refresh Token Index | `kaamsetu:sess:rt:<sha256(krt)>` | `7 days` | Token rotation + token reuse detection (revokes full session on replay) |
| User Active Session Set | `kaamsetu:sess:user:<userId>` | `7 days` | Supports `revokeAllUserSessions()` across sessions |
| Admin Login Rate Limit | `kaamsetu:rl:admin_login:<ip>:<email>` | `900s` (`15` min) | Blocks brute-force attempts after 10 requests (`429 Too Many Requests`) |
| Distributed Booking Lock | `kaamsetu:lock:booking:<jobId>:<workerId>` | `10s` (`SET NX PX`) | Atomic Lua compare-and-delete release paired with Postgres `SELECT ... FOR UPDATE` |

---

## 3. Verification

- Confirmed `PONG` connectivity and live health metrics via `checkInfrastructureHealth()` (`OPERATIONAL_REDIS`).
- Verified session survival across server teardown and fresh `createApp()` restart in `tests/unit/stage11_postgres_redis.test.mjs`.
- Development Sandbox SMS logs dynamic 6-digit OTPs to the local API console only; real telco SMS delivery remains disabled pending DLT/MSG91/Twilio credentials.
