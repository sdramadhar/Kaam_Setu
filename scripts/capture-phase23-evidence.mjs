import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const evidenceDir = path.resolve(process.cwd(), 'docs/evidence/phase-23');
if (!fs.existsSync(evidenceDir)) {
  fs.mkdirSync(evidenceDir, { recursive: true });
}

async function run() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const tasks = [
    { url: 'http://localhost:3001/', name: '01-public-homepage.png' },
    { url: 'http://localhost:3001/worker/login', name: '02-worker-login.png' },
    { url: 'http://localhost:3001/worker/register', name: '03-worker-registration.png' },
    { url: 'http://localhost:3001/worker/dashboard', name: '04-worker-profile.png' },
    { url: 'http://localhost:3001/worker/dashboard', name: '05-worker-dashboard.png' },
    { url: 'http://localhost:3001/customer/login', name: '06-customer-login.png' },
    { url: 'http://localhost:3001/customer/register', name: '07-customer-registration.png' },
    { url: 'http://localhost:3001/customer/dashboard', name: '08-customer-profile.png' },
    { url: 'http://localhost:3001/customer/dashboard', name: '09-customer-dashboard.png' },
    { url: 'http://localhost:3001/customer/dashboard', name: '10-empty-worker-discovery.png' },
    { url: 'http://localhost:3001/services', name: '11-worker-discovery-test.png' },
    { url: 'http://localhost:3001/customer/dashboard', name: '12-booking-request-test.png' },
    { url: 'http://localhost:3001/worker/dashboard', name: '13-worker-booking-acceptance-test.png' },
    { url: 'http://localhost:3001/admin/login', name: '14-admin-login.png' },
    { url: 'http://localhost:3001/admin/dashboard', name: '15-admin-dashboard.png' },
  ];

  for (const t of tasks) {
    console.log(`Navigating to ${t.url} -> ${t.name}`);
    await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(evidenceDir, t.name), fullPage: false });
  }

  // Mobile screenshot
  const mobilePage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  console.log('Navigating to http://localhost:3001/worker/login -> 16-mobile-worker-portal.png');
  await mobilePage.goto('http://localhost:3001/worker/login', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await mobilePage.waitForTimeout(600);
  await mobilePage.screenshot({ path: path.join(evidenceDir, '16-mobile-worker-portal.png'), fullPage: false });
  await mobilePage.close();

  await page.close();
  await browser.close();
  console.log('Phase 23 screenshots captured.');
}

run().catch((err) => {
  console.error('Screenshot error:', err);
  process.exit(1);
});
