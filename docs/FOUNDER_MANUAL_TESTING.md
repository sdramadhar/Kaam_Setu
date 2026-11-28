# FOUNDER MANUAL TESTING & VERIFICATION GUIDE
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 23 Verified Local Marketplace Checkpoint  

---

## 1. Verified Local Service URLs

- **Public Marketing Website:** [http://localhost:3001/](http://localhost:3001/)
- **Worker Portal:** [http://localhost:3001/worker/login](http://localhost:3001/worker/login)
- **Worker Registration:** [http://localhost:3001/worker/register](http://localhost:3001/worker/register)
- **Customer Portal:** [http://localhost:3001/customer/login](http://localhost:3001/customer/login)
- **Customer Registration:** [http://localhost:3001/customer/register](http://localhost:3001/customer/register)
- **Admin Command Center:** [http://localhost:3001/admin/login](http://localhost:3001/admin/login)
- **Backend API Health:** [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health)

---

## 2. Step-by-Step Founder Verification

### Step 1: Verify Customer Registration
1. Open Google Chrome and visit `http://localhost:3001/customer/register`.
2. Confirm the page renders cleanly with input fields for Contact Name, Mobile Phone, and Account Type.
3. Submit the form to verify navigation to `/customer/dashboard`.

### Step 2: Verify Worker Login Challenge
1. Open `http://localhost:3001/worker/login`.
2. Enter any 10-digit mobile number (e.g. `9845012345`).
3. Click **"Send OTP"**.
4. Confirm the challenge is received and the form transitions to the 6-digit OTP view with countdown without any `<!DOCTYPE>` JSON errors.

### Step 3: Verify Administrator Authentication
1. Open `http://localhost:3001/admin/login`.
2. Enter your superadmin email (`founder@kaamsetu.in`) and the password created during bootstrap CLI setup.
3. Submit to access the platform Command Center.
