# ShramSetu AI — Role & Permission Matrix (RBAC & ABAC)

**Model:** Role-Based Access Control (RBAC) with Attribute-Based Policy Guards (ABAC)  

---

## 1. User Roles

1. `GUEST`: Unauthenticated public visitor exploring listings and marketing pages.
2. `WORKER`: Unskilled / general laborer looking for daily or task-based jobs.
3. `SKILLED_PROFESSIONAL`: Certified tradesperson (electrician, plumber, mason, welder).
4. `INDIVIDUAL_EMPLOYER`: Household, homeowner, or individual hiring for residential tasks.
5. `CONTRACTOR`: Civil contractor, builder, or interior firm hiring multiple workers.
6. `ENTERPRISE_OWNER`: Large enterprise, facility management, or logistics operator.
7. `ORGANIZATION_MANAGER`: Manager within an enterprise managing multiple worksites.
8. `SITE_SUPERVISOR`: On-site manager responsible for check-ins, safety, and timesheets.
9. `NGO_PARTNER`: Civil society partner assisting informal workers with onboarding.
10. `TRAINING_INSTITUTE`: PMKVY, ITI, or vocational school administering certifications.
11. `SUPPORT_AGENT`: Customer support representative handling inquiries.
12. `VERIFICATION_OFFICER`: Agent verifying identity documents and trade certificates.
13. `SAFETY_MODERATOR`: Operations team member reviewing SOS triggers and safety reports.
14. `FINANCE_ADMIN`: Platform accountant handling reconciliations and payouts.
15. `CITY_ADMINISTRATOR`: Regional operations lead managing local skill supply and demand.
16. `SUPER_ADMIN`: Root system administrator with complete operational oversight.

---

## 2. Granular Permissions Matrix

| Permission Key | Description | Guest | Worker | Skilled | Indiv Emp | Contractor | Supervisor | NGO / ITI | Verification | Super Admin |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `jobs:read:public` | View anonymized job board | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `jobs:create` | Post new job requirements | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| `jobs:apply` | Apply to open job vacancies | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `dispatch:receive` | Receive real-time dispatch offers | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `dispatch:trigger` | Trigger smart on-demand dispatch | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| `tracking:stream` | Broadcast GPS journey stream | ❌ | ✅* | ✅* | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `tracking:view` | View assigned worker's live ETA | ❌ | ❌ | ❌ | ✅* | ✅* | ✅* | ❌ | ❌ | ✅ |
| `attendance:punch` | Check-in/out at worksite geofence | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `attendance:approve`| Approve or dispute timesheets | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| `payments:initiate` | Authorize UPI wage disbursement | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| `payments:view_ledg`| Audit platform double-entry ledger | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| `verify:credentials`| Approve government IDs & badges | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| `sos:monitor` | Receive live SOS emergency stream | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

*\*Note: Tracking permissions are bounded strictly by assignment ownership (ABAC guard). A worker can only stream location to an assignment they belong to, and an employer can only observe workers currently assigned and actively en-route to their worksite.*
