// With playwright-core available, serve the repository at localhost:8000 and run
// node tests/reading.mjs. Set CHROMIUM to override the Playwright browser path.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const baseURL = 'http://127.0.0.1:8000';
const arm = '/notes/one-browser-at-a-time-on-a-small-arm64-host/';
const errors = [];
try {
  const page = await browser.newPage({ baseURL, reducedMotion: 'reduce' });
  page.on('pageerror', e => errors.push(e));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('https://**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  page.setDefaultTimeout(5000);
  const dialog = page.locator('dialog[open]');
  const click = name => page.getByRole('button', { name, exact: true }).click();
  const close = async () => {
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  };
  const links = list => list.evaluateAll(items => items.map(a => a.getAttribute('href')));

  await page.goto('/notes/');
  const box = page.locator('#note-search');
  await box.waitFor();
  const all = await links(page.locator('.note-item'));
  assert(all.includes(arm));
  const results = new Map();
  for (const q of ['one browser at a time', 'verification', 'multi-agent', 'multi agent', 'handoff', 'no-match-zzz']) {
    await box.fill(q);
    const archive = await links(page.locator('.note-item:visible'));
    await page.keyboard.press('Control+k');
    await dialog.getByRole('searchbox').fill(q);
    assert.deepEqual(await links(dialog.locator('.read-note')), archive, q);
    results.set(q, archive);
    await close();
  }
  assert.deepEqual(results.get('one browser at a time'), [arm]);
  assert(results.get('multi agent').length > 0);
  assert.deepEqual(results.get('multi agent'), results.get('multi-agent'));
  assert.deepEqual(results.get('no-match-zzz'), []);

  await page.goto(arm);
  await page.locator('.article-tools [data-save]').click();
  await click('Mark as read');
  await page.reload();
  await click('Reading list');
  await dialog.locator('.read-note').click();
  assert.equal(await dialog.locator('a.primary').getAttribute('href'), arm);
  assert.equal(await dialog.locator('[data-mark]').getAttribute('aria-pressed'), 'true');
  await click('Back');
  await dialog.locator('[data-save]').click();
  assert.equal(await dialog.locator('.read-note').count(), 0);
  await close();

  await page.goto('/');
  const rows = page.locator('#notes .read-note');
  await rows.first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 1024, 768, 740, 510, 390, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme });
      await page.waitForSelector('html[data-theme="' + colorScheme + '"]');
      assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    }
    if (width === 390) assert((await page.locator('#notes').boundingBox()).height < 850);
  }
  assert.deepEqual(await links(rows), all.slice(0, 4));
  await rows.nth(1).click();
  assert.equal(await dialog.locator('a.primary').getAttribute('href'), arm);
  assert.deepEqual(await dialog.locator('h3').allTextContents(), ['Try it', 'Related reading']);
  assert(all.includes(await dialog.locator('a').last().getAttribute('href')));
  await close();
  assert(await rows.nth(1).evaluate(a => document.activeElement === a));
  await page.locator('#notes .plain').click();
  assert.deepEqual(await links(rows), all);
  assert(await rows.nth(4).evaluate(a => document.activeElement === a));
  await click('Knowledge');
  assert(await rows.count() > 4);
  await page.locator('#notes .plain').click();
  assert.equal(await rows.count(), 4);
  for (const program of await page.locator('.program').all()) {
    await program.click();
    assert(await dialog.getByText('Sample experiment').isVisible());
    await close();
  }
  await page.locator('#research .section-title a').click();
  assert.equal(await dialog.locator('h3').count(), 3);
  await close();

  await click('Find a reading path');
  for (const [goal, pick] of [
    ['Improve memory', 'stateful-enterprise-cognition'],
    ['Coordinate agents', 'codex-swarm-weekend'],
    ['Check a result', 'the-patch-you-threw-away'],
  ]) {
    await click(goal);
    for (const budget of [5, 10, 20]) {
      await click(budget + ' min');
      const path = await links(dialog.locator('.read-note'));
      assert(path.length > 0 && path.length <= 3);
      if (budget === 10) assert.deepEqual(path, ['/notes/' + pick + '/']);
      const durations = await dialog.locator('[data-duration]').evaluateAll(items =>
        items.map(item => Math.max(...item.dataset.label.match(/\d+/g).map(Number))));
      assert(durations.reduce((a, b) => a + b) <= budget);
    }
  }
  await dialog.locator('.read-note').first().click();
  await click('Back');
  await close();
  await click('Find a reading path');
  assert.equal(await dialog.locator('input').inputValue(), 'Check a result');
  assert.equal(await dialog.locator('.budget [aria-pressed=true]').textContent(), '20 min');
  await close();
  assert.deepEqual(errors, []);
  await page.route('**/notes/', route => route.fulfill({ status: 200, body: '<html></html>' }));
  const fallback = page.waitForResponse(response => response.url() === baseURL + '/notes/');
  await page.reload();
  await fallback;
  await page.locator('.enhanced').waitFor();
  assert.deepEqual(await links(page.locator('#notes .note-item')), all.slice(0, 4));
  assert(await page.locator('.archive-link').isVisible());
  assert.deepEqual(errors, []);
  console.log('Reading tools passed for ' + all.length + ' notes.');
} finally {
  await browser.close();
}
