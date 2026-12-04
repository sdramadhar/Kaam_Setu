# Kaam Setu (काम सेतु) — Founder Acceptance Checklist

**Purpose:** Comprehensive, hands-on verification checklist for the founder to evaluate every critical platform capability before authorizing public release.

---

## 1. Founder Hands-On Test Journey

- [ ] **1. Worker Registration:** Open `http://localhost:3001/worker/login` -> Select Hindi -> Input mobile number -> Read single-use OTP from API console (`[OTP CODE]`) -> Verify OTP -> Profile created.
- [ ] **2. Employer Job Posting:** Switch to Employer view -> Post Masonry job at Whitefield worksite -> Wage set to ₹950 (95,000 paise).
- [ ] **3. Nearby Job Search:** Return to Worker view -> See posted job within 10 km radius with transit deduction displayed.
- [ ] **4. Application & Offer:** Apply for job -> Switch to Employer view -> Accept application -> Worker confirms digital agreement.
- [ ] **5. Live Journey Tracking:** Worker taps "Start Journey" -> Employer opens Control Tower -> Moving coordinates displayed with ETA.
- [ ] **6. Geofence Arrival:** Worker enters worksite perimeter -> Arrival punch acknowledged within 15 seconds.
- [ ] **7. Dynamic QR Attendance:** Scan worksite QR code -> Check-in timestamp recorded in database.
- [ ] **8. Timesheet & Overtime:** Employer views timesheet -> 1.5x overtime calculated accurately in integer paise -> Approves shift.
- [ ] **9. Financial Ledger:** Verify double-entry journal balance shows zero discrepancy.
- [ ] **10. Founder Dashboard:** Open `http://localhost:3001/admin/login` founder view -> Sign in with PBKDF2 admin credentials -> Inspect metrics, user directory, system health, and audit trail.
