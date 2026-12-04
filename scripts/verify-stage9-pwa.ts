/**
 * Stage 9 Comprehensive PWA, Offline Fallback, Cross-Portal & Responsive Audit (Playwright)
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/evidence/stage-9');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const ROUTES = [
  { name: 'homepage', path: '/' },
  { name: 'install-pwa', path: '/install' },
  { name: 'offline-fallback', path: '/offline' },
  { name: 'worker-login', path: '/worker/login' },
  { name: 'worker-register', path: '/worker/register' },
  { name: 'worker-dashboard', path: '/worker/dashboard' },
  { name: 'worker-attendance', path: '/worker/attendance' },
  { name: 'worker-earnings', path: '/worker/earnings' },
  { name: 'worker-safety', path: '/worker/safety' },
  { name: 'worker-learn', path: '/worker/learn' },
  { name: 'worker-notifications', path: '/worker/notifications' },
  { name: 'customer-login', path: '/customer/login' },
  { name: 'customer-dashboard', path: '/customer/dashboard' },
  { name: 'customer-notifications', path: '/customer/notifications' },
  { name: 'admin-login', path: '/admin/login' },
  { name: 'admin-dashboard', path: '/admin/dashboard' },
  { name: 'admin-notifications', path: '/admin/notifications' },
  { name: 'find-workers', path: '/find-workers' },
];

const VIEWPORTS = [
  { name: 'mobile', width: 360, height: 740 },
  { name: 'desktop', width: 1440, height: 900 },
];

async function runStage9Verification() {
  console.log('==============================================================');
  console.log(' Kaam Setu — Stage 9 PWA, Offline & Responsive Verification');
  console.log('==============================================================');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
  });

  // 1. Verify PWA assets (manifest, icons, service worker)
  const manifestRes = await fetch('http://localhost:3001/manifest.json');
  const manifest = await manifestRes.json();
  if (manifestRes.status !== 200 || !manifest.short_name || !Array.isArray(manifest.icons)) {
    throw new Error('Invalid /manifest.json');
  }
  console.log(`✓ Manifest validated (${manifest.icons.length} icons, display=${manifest.display})`);

  for (const iconPath of ['/icons/icon-192x192.png', '/icons/icon-512x512.png', '/icons/icon-maskable-512x512.png', '/sw.js']) {
    const res = await fetch(`http://localhost:3001${iconPath}`);
    if (res.status !== 200) throw new Error(`Missing PWA asset: ${iconPath} (${res.status})`);
    console.log(`✓ PWA asset verified HTTP 200: ${iconPath}`);
  }

  // 2. Verify Service Worker registration & real offline navigation fallback
  const pwaContext = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const pwaPage = await pwaContext.newPage();
  await pwaPage.goto('http://localhost:3001/', { waitUntil: 'networkidle' });

  const swRegState = await pwaPage.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'UNSUPPORTED';
    const reg = await navigator.serviceWorker.ready;
    return reg.active ? reg.active.state : 'NO_ACTIVE_SW';
  });
  console.log(`✓ Service Worker state: ${swRegState}`);

  // Wait briefly for SW claim & offline precache
  await pwaPage.waitForTimeout(800);
  await pwaContext.setOffline(true);
  await pwaPage.goto('http://localhost:3001/some-uncached-offline-route-check', { waitUntil: 'domcontentloaded' }).catch(() => {});
  const offlineText = await pwaPage.textContent('body');
  const offlineServed = (offlineText || '').includes('Offline Mode') || (offlineText || '').includes('112');
  if (!offlineServed) {
    throw new Error('Service Worker offline fallback page did not render while offline');
  }
  console.log('✓ Real offline navigation fallback verified via browser network offline simulation');
  await pwaContext.close();

  // 3. Audit all Stage 9 routes across mobile (360px) and desktop (1440px)
  const results: any[] = [];
  for (const vp of VIEWPORTS) {
    console.log(`\n[Auditing ${vp.name.toUpperCase()} (${vp.width}x${vp.height})]`);
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    for (const route of ROUTES) {
      const url = `http://localhost:3001${route.path}`;
      const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
      const status = res ? res.status() : 0;

      const metrics = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 2;
        const bodyBg = window.getComputedStyle(document.body).backgroundColor;
        return { overflow, bodyBg, hasRootText: document.body.innerText.trim().length > 20 };
      });

      const screenshotFile = `${vp.name}-${route.name}.png`;
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, screenshotFile), fullPage: false });

      const pass = status === 200 && metrics.hasRootText && !metrics.overflow;
      results.push({ viewport: vp.name, route: route.path, status, ...metrics, pass });
      console.log(
        `  ${pass ? '✓' : '✗'} [${vp.name}] ${route.path} -> HTTP ${status}, overflow=${metrics.overflow} (${screenshotFile})`
      );
    }
    await context.close();
  }

  await browser.close();

  const passed = results.filter((r) => r.pass).length;
  const total = results.length;
  console.log(`\nAUDIT SUMMARY: ${passed}/${total} checks passed (${((passed / total) * 100).toFixed(1)}%)`);
  if (passed !== total) process.exit(1);
}

runStage9Verification().catch((err) => {
  console.error('Stage 9 verification failed:', err);
  process.exit(1);
});
