import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_WEB = 'http://127.0.0.1:3001';
const EVIDENCE_DIR = path.resolve(process.cwd(), 'docs/evidence/stage-10');
fs.mkdirSync(EVIDENCE_DIR, { recursive: true });

const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 640 },
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

const ROUTES = [
  '/',
  '/find-workers',
  '/worker/login',
  '/worker/dashboard',
  '/worker/copilot',
  '/worker/earnings',
  '/worker/attendance',
  '/worker/agreements',
  '/worker/messages',
  '/worker/safety',
  '/customer/login',
  '/customer/dashboard',
  '/customer/crew-builder',
  '/admin/login',
  '/admin/dashboard',
];

const SCREENSHOT_TARGETS = new Map([
  ['desktop-1440::/', 'home-desktop-1440.png'],
  ['mobile-360::/', 'home-mobile-360.png'],
  ['mobile-320::/worker/login', 'worker-login-320.png'],
  ['mobile-390::/worker/dashboard', 'worker-dashboard-390.png'],
  ['desktop-1440::/customer/dashboard', 'customer-dashboard-1440.png'],
  ['desktop-1440::/admin/login', 'admin-login-1440.png'],
  ['desktop-1440::/admin/dashboard', 'admin-dashboard-1440.png'],
]);

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });
  const results = [];
  let totalFailures = 0;

  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();

      for (const route of ROUTES) {
        // Test key viewports across all routes; capture full 7-viewport sweep on core landing/portals
        const isCoreRoute = ['/', '/worker/login', '/worker/dashboard', '/customer/dashboard', '/admin/login'].includes(route);
        if (!isCoreRoute && !['mobile-360', 'tablet-768', 'desktop-1440'].includes(vp.name)) {
          continue;
        }

        const pageErrors = [];
        const failed5xx = [];
        const networkFailures = [];
        const onPageError = (err) => pageErrors.push(err.message);
        const onResponse = (res) => {
          if (res.status() >= 500) {
            failed5xx.push(`${res.status()} ${res.url()}`);
          }
        };
        const onRequestFailed = (req) => {
          networkFailures.push(`${req.failure()?.errorText || 'FAILED'} ${req.url()}`);
        };

        page.on('pageerror', onPageError);
        page.on('response', onResponse);
        page.on('requestfailed', onRequestFailed);

        let navStatus = 0;
        let overflowPx = 0;
        let styleSheetsCount = 0;
        let bodyFont = '';
        let adminAuthPromptVisible = null;

        try {
          const response = await page.goto(`${BASE_WEB}${route}`, { waitUntil: 'networkidle', timeout: 20000 });
          navStatus = response ? response.status() : 0;

          await page.waitForTimeout(300);

          const metrics = await page.evaluate(() => {
            const docEl = document.documentElement;
            const bodyStyle = window.getComputedStyle(document.body);
            return {
              scrollWidth: docEl.scrollWidth,
              innerWidth: window.innerWidth,
              overflowPx: Math.max(0, docEl.scrollWidth - window.innerWidth),
              styleSheetsCount: document.styleSheets.length,
              fontFamily: bodyStyle.fontFamily,
              textLen: (document.body.innerText || '').trim().length,
            };
          });

          overflowPx = metrics.overflowPx;
          styleSheetsCount = metrics.styleSheetsCount;
          bodyFont = metrics.fontFamily;

          if (route === '/admin/dashboard') {
            adminAuthPromptVisible = await page.locator('text=Administrator Authentication Required').isVisible();
          }

          const shotKey = `${vp.name}::${route}`;
          if (SCREENSHOT_TARGETS.has(shotKey)) {
            await page.screenshot({
              path: path.join(EVIDENCE_DIR, SCREENSHOT_TARGETS.get(shotKey)),
              fullPage: false,
            });
          }

          const passed =
            navStatus >= 200 &&
            navStatus < 400 &&
            pageErrors.length === 0 &&
            failed5xx.length === 0 &&
            styleSheetsCount > 0 &&
            metrics.textLen > 20 &&
            overflowPx <= 2 &&
            (route !== '/admin/dashboard' || adminAuthPromptVisible === true);

          if (!passed) totalFailures++;

          results.push({
            viewport: vp.name,
            route,
            navStatus,
            overflowPx,
            styleSheetsCount,
            pageErrorsCount: pageErrors.length,
            failed5xxCount: failed5xx.length,
            networkFailuresCount: networkFailures.length,
            adminAuthPromptVisible,
            passed,
            bodyFont: bodyFont.slice(0, 60),
          });
        } finally {
          page.off('pageerror', onPageError);
          page.off('response', onResponse);
          page.off('requestfailed', onRequestFailed);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }

  console.log(JSON.stringify({ totalChecks: results.length, totalFailures, results }, null, 2));
  if (totalFailures > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
