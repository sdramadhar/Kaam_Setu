import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_WEB = 'http://127.0.0.1:3001';
const EVIDENCE_DIR = path.resolve(process.cwd(), 'docs/evidence/registration-recovery');
const DATA_DIR = path.resolve(process.cwd(), 'packages/database/data');
fs.mkdirSync(EVIDENCE_DIR, { recursive: true });

function readLogOtpAfter(logPath, prevLen, phoneDigits10) {
  if (!logPath || !fs.existsSync(logPath)) return '';
  const content = fs.readFileSync(logPath, 'utf8').slice(prevLen);
  const blocks = content.split('==============================================================');
  for (let i = blocks.length - 1; i >= 0; i--) {
    const blk = blocks[i];
    if (blk.includes(phoneDigits10) || blk.includes('[OTP CODE]')) {
      const m = blk.match(/\[OTP CODE\]\s+(\d{6})/);
      if (m) return m[1];
    }
  }
  return '';
}

async function waitForOtpFromLog(logPath, prevLen, phoneDigits10, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const code = readLogOtpAfter(logPath, prevLen, phoneDigits10);
    if (code) return code;
    await new Promise((r) => setTimeout(r, 200));
  }
  return '';
}

async function main() {
  const apiLogPath = process.env.API_LOG_PATH || '';
  assert.ok(apiLogPath && fs.existsSync(apiLogPath), 'API_LOG_PATH must point to running API task log');

  const dataFiles = ['users.json', 'employer_profiles.json', 'worker_profiles.json'];
  const snapshots = new Map(
    dataFiles.map((f) => {
      const p = path.join(DATA_DIR, f);
      return [p, fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null];
    })
  );

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 850 } });
    const page = await context.newPage();

    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. /customer/register: Invalid input check -> readable alert, NEVER [object Object]
    await page.goto(`${BASE_WEB}/customer/register`, { waitUntil: 'networkidle' });
    await page.fill('#customerName', 'Anand Contractor');
    await page.selectOption('#customerType', 'CONTRACTOR');
    await page.fill('#customerPhone', '12345');
    await page.click('button[type="submit"]');
    const invalidAlert = await page.locator('[role="alert"]:not(#__next-route-announcer__)').textContent();
    assert.ok(invalidAlert && !invalidAlert.includes('[object Object]'), `Unexpected alert text: ${invalidAlert}`);
    assert.match(invalidAlert, /valid 10-digit Indian mobile/i);
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'customer-register-validation.png') });

    // 2. /customer/register: Valid Independent Contractor registration WITHOUT company name
    const contractorDigits = '9000011101';
    const logOffset1 = fs.statSync(apiLogPath).size;
    await page.fill('#customerPhone', contractorDigits);
    await page.click('button[type="submit"]');

    await page.waitForSelector('#customerOtp', { timeout: 10000 });
    const otp1 = await waitForOtpFromLog(apiLogPath, logOffset1, contractorDigits);
    assert.match(otp1, /^\d{6}$/, 'Dynamic sandbox OTP must be logged for real browser verification');

    // 2b. Test Wrong OTP displays human-readable message (NEVER [object Object])
    await page.fill('#customerOtp', '000000');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[role="alert"]:not(#__next-route-announcer__)', { timeout: 6000 });
    const wrongOtpAlert = await page.locator('[role="alert"]:not(#__next-route-announcer__)').textContent();
    assert.ok(wrongOtpAlert && !wrongOtpAlert.includes('[object Object]'));

    // 2c. Enter valid OTP -> redirects to /customer/dashboard showing registered contractor profile (without phone in screenshot)
    await page.fill('#customerOtp', otp1);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/customer/dashboard', { timeout: 15000 });
    await page.waitForTimeout(500);
    const custBodyText = await page.locator('body').innerText();
    assert.ok(!custBodyText.includes('[object Object]'));
    assert.ok(custBodyText.includes('Independent Contractor') || custBodyText.includes('Anand Contractor'));
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'customer-dashboard-verified.png') });

    // 2d. Sign Out -> clears session & redirects to /customer/login
    await page.click('button:has-text("Sign Out")');
    await page.waitForURL('**/customer/login', { timeout: 10000 });

    // 2e. Login back via /customer/login using same registered mobile number + OTP
    const logOffsetLogin = fs.statSync(apiLogPath).size;
    await page.fill('#customerPhone', contractorDigits);
    await page.click('button[type="submit"]');
    await page.waitForSelector('#customerOtp', { timeout: 10000 });
    const loginOtp = await waitForOtpFromLog(apiLogPath, logOffsetLogin, contractorDigits);
    assert.match(loginOtp, /^\d{6}$/);
    await page.fill('#customerOtp', loginOtp);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/customer/dashboard', { timeout: 15000 });
    await page.waitForTimeout(400);
    const reLoginText = await page.locator('body').innerText();
    assert.ok(reLoginText.includes('Independent Contractor') || reLoginText.includes('Anand Contractor'));

    // 3. /worker/register: Valid Skilled Worker registration + dashboard redirect
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${BASE_WEB}/worker/register`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'worker-register-form.png') });

    const workerDigits = '9000011102';
    const logOffset2 = fs.statSync(apiLogPath).size;
    await page.fill('#workerName', 'Kiran Carpenter');
    await page.fill('#workerRegPhone', workerDigits);
    await page.selectOption('#workerSkill', 'CARPENTER');
    await page.click('button[type="submit"]');

    await page.waitForSelector('#workerRegOtp', { timeout: 10000 });
    const otp2 = await waitForOtpFromLog(apiLogPath, logOffset2, workerDigits);
    assert.match(otp2, /^\d{6}$/);
    await page.fill('#workerRegOtp', otp2);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/worker/dashboard', { timeout: 15000 });
    await page.waitForTimeout(500);
    const workerBodyText = await page.locator('body').innerText();
    assert.ok(!workerBodyText.includes('[object Object]'));
    assert.ok(workerBodyText.includes('Kiran Carpenter') && workerBodyText.includes('CARPENTER'));
    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'worker-dashboard-verified.png') });

    // 4. Verify all other auth portal routes render cleanly without [object Object] or JS errors
    for (const portalRoute of ['/worker/login', '/admin/login', '/admin/dashboard']) {
      await page.goto(`${BASE_WEB}${portalRoute}`, { waitUntil: 'networkidle' });
      const text = await page.locator('body').innerText();
      assert.ok(!text.includes('[object Object]'), `${portalRoute} rendered [object Object]`);
    }

    assert.equal(pageErrors.length, 0, `Browser runtime pageErrors detected: ${pageErrors.join('; ')}`);
    console.log(
      JSON.stringify(
        {
          success: true,
          contractorRegisteredAndReauthenticated: true,
          workerRegisteredAndVerified: true,
          authPortalsChecked: ['/customer/register', '/customer/login', '/customer/dashboard', '/worker/register', '/worker/login', '/worker/dashboard', '/admin/login', '/admin/dashboard'],
          screenshotsSaved: fs.readdirSync(EVIDENCE_DIR),
        },
        null,
        2
      )
    );
    await context.close();
  } finally {
    await browser.close();
    for (const [p, content] of snapshots.entries()) {
      if (content === null) {
        if (fs.existsSync(p)) fs.unlinkSync(p);
      } else {
        fs.writeFileSync(p, content, 'utf8');
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
