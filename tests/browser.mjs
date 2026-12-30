import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const baseURL = process.env.TEST_SITE || 'http://127.0.0.1:4321';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({ baseURL, reducedMotion: 'reduce', colorScheme: 'light' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => {
    if (r.url().startsWith(baseURL) && r.status() >= 400) errors.push(r.url());
  });
  await page.route('https://**', route => route.request().url().startsWith(baseURL)
    ? route.continue() : route.fulfill({ contentType: 'application/javascript', body: '' }));
  page.setDefaultTimeout(7500);
  const dialog = page.locator('dialog[open]');
  const close = async () => {
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  };
  await page.goto('/');
  const rows = page.locator('#notes .read-note');
  await rows.first().waitFor();
  assert.equal(await rows.count(), 4);
  await page.locator('.theme-toggle').click();
  await page.locator('html[data-theme=dark]').waitFor();
  await page.locator('#reading-path').click();
  await dialog.waitFor();
  await close();
  await page.locator('.program').first().click();
  await dialog.waitFor();
  await close();
  await page.goto('/notes/');
  await page.locator('html[data-theme=dark]').waitFor();
  await page.locator('#note-search').fill('one browser at a time');
  const result = page.locator('.note-item:visible');
  assert.equal(await result.count(), 1);
  const path = await result.getAttribute('href');
  await page.locator('.toolbar.enhanced').waitFor();
  await page.keyboard.press('Control+k');
  await dialog.getByRole('searchbox').fill('one browser at a time');
  assert.equal(await dialog.locator('.read-note').first().getAttribute('href'), path);
  await close();
  await result.click();
  await page.locator('.article-tools [data-save]').click();
  await page.locator('.article-tools [data-mark]').click();
  await page.reload();
  await page.locator('[data-mark][aria-pressed=true]').waitFor();
  await page.getByRole('button', { name: 'Reading list' }).click();
  assert.equal(await dialog.locator('.read-note').getAttribute('href'), path);
  await close();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.menu-toggle').click();
  await page.locator('#site-nav').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#site-nav').waitFor({ state: 'hidden' });
  for (const url of ['/', '/notes/', '/notes/beyond-the-slop-manifesto/', '/research/']) {
    await page.goto(url);
    await page.locator('.toolbar.enhanced').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth), url);
  }
  assert.deepEqual(errors, []);
  console.log('Passed navigation, search, reading tools, persistence and mobile checks');
} finally {
  await browser.close();
}
