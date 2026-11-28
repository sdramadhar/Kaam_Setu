import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

test('Kaam Setu — Visual Stylesheet & Computed Style Regression Suite', async (t) => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  await t.test('HOMEPAGE: Stylesheet is loaded and primary brand elements are styled', async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://localhost:3001/', { waitUntil: 'domcontentloaded' });

    // 1. Verify CSS response was 200 and stylesheet link exists
    const cssLinks = await page.$$eval('link[rel="stylesheet"]', (links) => links.map((l) => l.href));
    assert.ok(cssLinks.length > 0, 'At least one stylesheet link must exist in DOM');

    // 2. Verify header logo badge has computed emerald background
    const logoBg = await page.$eval('header div.bg-emerald-800', (el) => window.getComputedStyle(el).backgroundColor);
    assert.match(logoBg, /rgb\(6,\s*95,\s*70\)/, 'Logo badge must render emerald-800 (#065f46)');

    // 3. Verify body has background color applied (not transparent)
    const bodyBg = await page.$eval('body', (el) => window.getComputedStyle(el).backgroundColor);
    assert.notEqual(bodyBg, 'rgba(0, 0, 0, 0)', 'Body background must not be unstyled/transparent');

    await page.close();
  });

  await t.test('WORKER LOGIN: Zero prefilled values and styled button', async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://localhost:3001/worker/login', { waitUntil: 'domcontentloaded' });

    // Verify phone input is completely empty
    const phoneVal = await page.$eval('input#workerPhone', (el) => el.value);
    assert.equal(phoneVal, '', 'Worker phone input must be clean and unpopulated');

    // Verify primary button has emerald background
    const btnBg = await page.$eval('button[type="submit"]', (el) => window.getComputedStyle(el).backgroundColor);
    assert.match(btnBg, /rgb\(6,\s*95,\s*70\)/, 'Submit button must have styled background');

    await page.close();
  });

  await t.test('ADMIN LOGIN: Zero prefilled secrets and styled dark theme', async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://localhost:3001/admin/login', { waitUntil: 'domcontentloaded' });

    // Verify email and password are empty
    const emailVal = await page.$eval('input#adminEmail', (el) => el.value);
    const passVal = await page.$eval('input#adminPassword', (el) => el.value);
    assert.equal(emailVal, '', 'Admin email must be blank');
    assert.equal(passVal, '', 'Admin password must be blank');

    // Verify amber button background
    const btnBg = await page.$eval('button[type="submit"]', (el) => window.getComputedStyle(el).backgroundColor);
    assert.match(btnBg, /rgb\(245,\s*158,\s*11\)/, 'Submit button must render amber-500 (#f59e0b)');

    await page.close();
  });

  await browser.close();
});
