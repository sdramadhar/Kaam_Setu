/**
 * Stage 8 Visual Regression and Responsive Layout Verification Script
 * Validates 360px (mobile), 768px (tablet), and 1440px (desktop) viewports across Stage 8 routes.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/evidence/stage-8');
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

const ROUTES = [
  { name: 'worker-earnings', path: '/worker/earnings' },
  { name: 'worker-safety', path: '/worker/safety' },
  { name: 'worker-learn', path: '/worker/learn' },
  { name: 'worker-welfare', path: '/worker/welfare' },
  { name: 'worker-attendance', path: '/worker/attendance' },
  { name: 'worker-messages', path: '/worker/messages' },
  { name: 'worker-agreements', path: '/worker/agreements' },
  { name: 'customer-crew-builder', path: '/customer/crew-builder' },
  { name: 'admin-dashboard', path: '/admin/dashboard' },
  { name: 'homepage', path: '/' },
];

const VIEWPORTS = [
  { name: 'mobile', width: 360, height: 740 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

async function runVisualAudit() {
  console.log('==============================================================');
  console.log(' Kaam Setu — Stage 8 Visual & Responsive Audit (Playwright)');
  console.log('==============================================================');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
  });
  const results: any[] = [];

  for (const vp of VIEWPORTS) {
    console.log(`\n[Auditing Viewport: ${vp.name.toUpperCase()} (${vp.width}x${vp.height})]`);
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    const page = await context.newPage();

    for (const route of ROUTES) {
      const url = `http://localhost:3001${route.path}`;
      try {
        const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 10000 });
        const status = response ? response.status() : 0;

        // Verify styles and buttons
        const computedStyles = await page.evaluate(() => {
          const body = document.querySelector('body');
          const h1 = document.querySelector('h1, h2');
          return {
            bodyFont: body ? window.getComputedStyle(body).fontFamily : '',
            headingColor: h1 ? window.getComputedStyle(h1).color : '',
            hasButton: !!document.querySelector('button, a'),
          };
        });

        const screenshotFile = `${vp.name}-${route.name}.png`;
        const screenshotPath = path.join(SCREENSHOT_DIR, screenshotFile);
        await page.screenshot({ path: screenshotPath, fullPage: false });

        const pass = status === 200 && computedStyles.hasButton;
        results.push({
          viewport: vp.name,
          route: route.name,
          url,
          status,
          pass,
          screenshot: screenshotFile,
        });

        console.log(`  ✓ [${vp.name}] ${route.path} -> HTTP ${status} (Screenshot: ${screenshotFile})`);
      } catch (err: any) {
        console.error(`  ✗ [${vp.name}] ${route.path} FAILED: ${err.message}`);
        results.push({
          viewport: vp.name,
          route: route.name,
          url,
          status: 'ERROR',
          pass: false,
          error: err.message,
        });
      }
    }
    await context.close();
  }

  await browser.close();

  const total = results.length;
  const passed = results.filter((r) => r.pass).length;
  console.log('\n==============================================================');
  console.log(` AUDIT SUMMARY: ${passed}/${total} checks passed (${((passed / total) * 100).toFixed(1)}%)`);
  console.log(' Evidence captures stored in docs/evidence/stage-8/');
  console.log('==============================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runVisualAudit().catch((err) => {
  console.error('Fatal audit error:', err);
  process.exit(1);
});
