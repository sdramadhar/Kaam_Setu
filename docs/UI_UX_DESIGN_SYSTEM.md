# UI/UX DESIGN SYSTEM SPECIFICATION
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 22 Professional Product UI/UX Transformation  

---

## 1. Brand Palette & Color Invariants

| Color Token | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Forest Green (Primary)** | `#103F32` | Primary header brand accents, high-priority buttons |
| **Emerald (Secondary)** | `#16936A` | Active states, selection highlights, verified badges |
| **Amber (Accent)** | `#F59E0B` | Admin command center, warnings, attention indicators |
| **Background** | `#F8FAFC` | Platform canvas background (slate-50) |
| **Surface** | `#FFFFFF` | Card surfaces, modals, elevated panels |
| **Primary Text** | `#0F172A` | High-contrast typography (slate-900) |
| **Secondary Text** | `#64748B` | Subtle metadata, subtitles, timestamps (slate-500) |
| **Error / Alert** | `#DC2626` | Validation errors, emergency SOS indicators |

---

## 2. Typography & Multilingual Support

- **Base Sans:** Inter, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`
- **Indic Script Support:**
  - Devanagari (हिन्दी): `Noto Sans Devanagari`
  - Kannada (ಕನ್ನಡ): `Noto Sans Kannada`
- **Monospace:** `font-mono` for OTP inputs, transaction hashes, and integer-paise amounts.

---

## 3. Form & Component Standards

- **Empty Inputs by Default:** Zero prefilled phone numbers, test passwords, or universal OTPs in production forms.
- **Two-Step OTP Interaction:** Clean separation of phone challenge request (`/api/v1/auth/otp/request`) and cryptographic verification (`/api/v1/auth/otp/verify`).
- **Resend Countdown:** 60-second cooldown timer on verification challenges.
- **Micro-interactions:** Accessible focus rings (`focus:ring-2 focus:ring-emerald-700`), loading spinners (`RefreshCw animate-spin`), and clear error banners.
