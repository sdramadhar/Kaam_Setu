# CUSTOMER & EMPLOYER USER GUIDE
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  

---

## 1. Getting Started for Employers

1. **Visit the Customer Portal:** Go to `http://localhost:3001/customer/login`
2. **Register Your Organization:** Choose Individual Homeowner, Independent Contractor, or Commercial Enterprise.
3. **Post a Work Requirement:** Specify trade skill, required crew count, daily wage rate, and worksite address.
4. **Automated Matching:** The system matches nearby verified workers using PostGIS spatial search.
5. **Pessimistic Concurrency:** Matched workers are locked to prevent double-booking.
6. **Live Transit Telemetry:** Monitor worker transit and arrival in the Control Tower.
7. **Escrow Security:** Funds remain protected in integer-paise escrow until work completion is verified.
