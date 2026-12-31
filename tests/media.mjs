// Run against the local production build served by npm run preview.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { sitePage } from './site-page.mjs';

const baseURL = process.env.TEST_SITE || 'http://127.0.0.1:4321';
const root = process.env.SITE_OUTPUT || 'dist';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const totals = { diagrams: 0, audio: 0, video: 0, images: 0 };
const issues = [];
async function openPage() {
  const page = await sitePage(browser, baseURL);
  page.on('pageerror', e => issues.push([page.url(), e.message]));
  page.on('console', m => {
    if (m.type() === 'error') issues.push([page.url(), m.text().slice(0, 180)]);
  });
  return page;
}

try {
  let page;
  let visited = 0;
  const urls = JSON.parse(readFileSync('tests/routes.json', 'utf8'));
  for (const url of urls) {
    const source = readFileSync(join(root, url, 'index.html'), 'utf8');
    if (!/class="mermaid"|<audio |<video |<article[\s>][\s\S]*?<img /.test(source)) continue;
    // Release the SVG trees and video buffers periodically on small runners.
    if (visited++ % 10 === 0) {
      await page?.close();
      page = await openPage();
      console.log('Checking media from', url);
    }
    const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    if (source.includes('id="substack-cta-container"')) {
      const iframe = page.locator('#substack-cta-container iframe');
      assert.equal(await iframe.getAttribute('src'), 'https://rmax.substack.com/embed', url);
    }
    const expected = source.match(/class="mermaid"/g)?.length || 0;
    if (expected) {
      await page.waitForFunction(count =>
        document.querySelectorAll('.mermaid[data-rendered] svg').length === count,
        expected, { timeout: 40000 }).catch(() => {});
      const rendered = await page.locator('.mermaid[data-rendered] svg').count();
      totals.diagrams += rendered;
      if (rendered !== expected) issues.push([url, 'diagrams', rendered, expected]);
    }
    if (expected && await page.locator('.mermaid svg').evaluateAll(nodes =>
      nodes.some(el => el.textContent.includes('<br/>') || el.getBoundingClientRect().height === 0))) {
      issues.push([url, 'invalid diagram layout']);
    }
    const result = await page.evaluate(async () => {
      const images = [...document.querySelectorAll('article img')];
      const errors = [];
      for (const image of images) {
        image.loading = 'eager';
        try { await image.decode(); } catch { errors.push(image.src); }
      }
      const media = [...document.querySelectorAll('audio,video')];
      for (const item of media) {
        item.muted = true;
        try {
          await Promise.race([item.play(), new Promise((_, reject) =>
            setTimeout(() => reject(new Error('playback timeout')), 18000))]);
          if (!(item.duration > 0)) errors.push('missing duration');
          item.pause();
        } catch (e) { errors.push([item.currentSrc, e.message]); }
      }
      return { images: images.length, audio: document.querySelectorAll('audio').length,
        video: document.querySelectorAll('video').length, errors };
    });
    for (const key of ['audio', 'video', 'images']) totals[key] += result[key];
    if (result.errors.length) issues.push([url, result.errors]);
    if (result.errors.length) console.log(url, result.errors);
  }
} finally {
  await browser.close();
}
console.log(totals, issues);
assert.deepEqual(issues, []);
assert(totals.diagrams >= 186 && totals.audio >= 8 && totals.video >= 2);
