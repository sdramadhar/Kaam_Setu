# Kaam Setu (काम सेतु) — External Provider Activation Guide

**Policy:** Third-party production API keys are strictly sandboxed until formal merchant and DLT authorization.

---

## 1. Third-Party Provider Integration Matrix

| Integration Domain | Primary Target Provider | Sandbox Adapter Active? | Production Credential Required | Founder Action Required |
| :--- | :--- | :---: | :--- | :--- |
| **Payment Gateway** | Razorpay Route / Cashfree | Yes (`LocalPaymentSandboxAdapter`)| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Merchant Current Account & KYC |
| **SMS OTP Service** | Gupshup / Airtel IQ | Yes (`LocalSmsAdapter`) | `SMS_API_KEY`, DLT Entity ID | TRAI DLT Header (`KMSETU`) |
| **Map Tiles & Routing** | MapLibre GL / OSRM | Yes (Simulated 1.28x Circuity) | Self-hosted OSRM container or MapTiler key | Self-hosted tile container deployment |
| **Speech Recognition** | Bhashini / OpenAI Whisper | Yes (Phonetic Hindi/Kannada) | `BHASHINI_API_KEY` | Govt Bhashini API application |
| **Cloud Hosting** | Google Cloud Run (Mumbai) | Yes (`docker-compose.staging.yml`) | GCP Service Account Key | Founder GCP billing authorization |
