import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const evidenceDir = path.resolve(process.cwd(), 'docs/evidence/phase-22-recovery');
if (!fs.existsSync(evidenceDir)) {
  fs.mkdirSync(evidenceDir, { recursive: true });
}

async function run() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const routes = [
    { url: 'http://localhost:3001/', name: '01-homepage' },
    { url: 'http://localhost:3001/worker/login', name: '02-worker-login' },
    { url: 'http://localhost:3001/customer/login', name: '03-customer-login' },
    { url: 'http://localhost:3001/admin/login', name: '04-admin-login' },
  ];

  // Desktop 1440x900
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const desktopPage = await desktopContext.newPage();

  for (const r of routes) {
    console.log(`Navigating desktop: ${r.url}`);
    await desktopPage.goto(r.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await desktopPage.waitForTimeout(1000);
    const screenshotPath = path.join(evidenceDir, `${r.name}-desktop.png`);
    await desktopPage.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`Saved: ${screenshotPath}`);
  }
  await desktopContext.close();

  // Mobile 390x844
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  const mobilePage = await mobileContext.newPage();

  for (const r of routes) {
    console.log(`Navigating mobile: ${r.url}`);
    await mobilePage.goto(r.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await mobilePage.waitForTimeout(1000);
    const screenshotPath = path.join(evidenceDir, `${r.name.replace(/0(\d)/, (m, d) => `0${parseInt(d)+4}`)}-mobile.png`);
    await mobilePage.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`Saved: ${screenshotPath}`);
  }
  await mobileContext.close();

  await browser.close();
  console.log('All screenshots captured successfully.');
}

run().catch((err) => {
  console.error('Screenshot error:', err);
  process.exit(1);
});
