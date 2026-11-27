# Kaam Setu (काम सेतु) — External Provider Activation Guide

**Policy:** Third-party production API keys are strictly sandboxed until formal merchant/DLT approval.

---

## 1. Provider Checklist & Integration Requirements

1. **Payment Gateway (Razorpay / Cashfree):**
   - Requirements: Private Limited / LLP Certificate of Incorporation, PAN, GSTIN, Current Bank Account.
   - Integration: Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in Google Secret Manager.
2. **DLT Telecom SMS (Gupshup / Airtel IQ):**
   - Requirements: TRAI DLT Entity Registration, Header Registration (`KMSETU`), Template Whitelisting.
   - Status: Sandbox SMS provider active; zero telecom costs incurred in test runs.
3. **Map Tiles & Routing (MapLibre / OSRM):**
   - Production Setup: Self-hosted OSRM container or commercial OpenMapTiles plan with pre-cached Bengaluru bounding box.
