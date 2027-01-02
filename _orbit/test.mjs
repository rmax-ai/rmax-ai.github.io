import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';
// Fail closed to the 2D view on machines without WebGL.
const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--disable-webgl', '--disable-dev-shm-usage'],
});
try {
    const page = await browser.newPage();
    const requests = [];
    page.setDefaultTimeout(10000);
    await page.route('**/*', (r) => {
        let { origin, pathname } = new URL(r.request().url());
        if (origin !== 'https://site.test') return r.abort();
        requests.push(pathname);
        if (pathname.endsWith('/')) pathname += 'index.html';
        if (!['.js', '.css', '.html', '.svg', '.png', '.woff2'].includes(extname(pathname)))
            return r.abort();
        return r.fulfill({ path: fileURLToPath(new URL('..' + pathname, import.meta.url)) });
    });
    await page.goto('https://site.test/', { timeout: 60000 });
    await page.locator('#reading-path').waitFor();
    await page.locator('.toolbar [data-orbit-open]').waitFor();
    assert.equal(await page.locator('.hero [data-orbit-open]').count(), 0);
    const companion = page.locator('[data-orbit-companion]');
    await companion.waitFor({ state: 'hidden' });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [
        320, 360, 375, 390, 430, 480, 640, 740, 741, 750, 768, 790, 820, 860, 900, 901, 980, 1024, 1050,
        1051, 1080, 1100, 1140, 1200, 1280, 1366, 1440, 1600, 1700, 1920, 2560, 3200,
    ]) {
        await page.setViewportSize({ width, height: 800 });
        const issues = await page.evaluate(() => {
            const button = document.querySelector('[data-orbit-open]');
            const o = button.getBoundingClientRect();
            const overlap = [...document.querySelectorAll('.toolbar > :is(button, a, nav):not([data-orbit-open])')]
                .filter((el) => {
                    const b = el.getBoundingClientRect();
                    return (
                        b.width > 0 &&
                        b.height > 0 &&
                        o.left < b.right - 1 &&
                        o.right > b.left + 1 &&
                        o.bottom > b.top + 1 &&
                        o.top < b.bottom - 1
                    );
                })
                .map((a) => a.textContent.trim());
            if (document.documentElement.scrollWidth > innerWidth + 1) overlap.push('overflow');
            if (!button.contains(document.elementFromPoint(o.x + o.width / 2, o.y + o.height / 2)))
                overlap.push('covered');
            return overlap;
        });
        assert.deepEqual(issues, [], width + ' ' + issues);
    }
    console.log('Orbit fits in the toolbar at all tested widths');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('.hero-motion');
    assert.equal(await page.getAttribute('.hero-motion', 'title'), 'Pause animation');
    await page.click('.hero-motion');
    assert.equal(await page.getAttribute('.hero-motion', 'title'), 'Play animation');
    await page.getByRole('button', { name: 'Reading list' }).focus();
    await page.keyboard.press('Tab');
    const orbit = page.locator('[data-orbit-open]');
    assert(await orbit.evaluate(button => button === document.activeElement));
    assert(await orbit.locator('img').evaluate(image => image.getAnimations().length > 0));
    await orbit.click();
    assert(!requests.includes('/orbit/model.js'));
    await page.click('[data-orbit-mode]');
    await page.waitForSelector('[data-orbit-fallback]:visible');
    assert(requests.includes('/orbit/model.js'));
    await page.click('[data-reaction=joy]');
    await page.click('[data-orbit-pause]');
    await page.getByText('Resume', { exact: true }).click();
    await page.getByText('Pause', { exact: true }).click();
    await page.click('[data-orbit-guide]');
    await page.waitForSelector('#reading-goal');
    await page.keyboard.press('Escape');
    await page.click('.menu-toggle');
    await page.waitForSelector('#site-nav:visible');
    await companion.waitFor({ state: 'hidden' });
    await page.click('.menu-toggle');
    await companion.waitFor({ state: 'visible' });
    const note = '/notes/what-an-agent-grader-can-prove/';
    await page.goto('https://site.test' + note, { timeout: 60000 });
    await companion.waitFor({ state: 'visible' });
    await page.evaluate(() => {
        const following = document.createElement('button');
        following.id = 'after-companion';
        following.style.cssText = 'position:fixed;left:8px;top:80px';
        document.body.append(following);
        following.focus({preventScroll: true});
    });
    await page.keyboard.press('Shift+Tab');
    assert(await companion.evaluate(button => button === document.activeElement));
    assert(await companion.evaluate(button => button.getAnimations({subtree: true}).length > 0));
    await page.locator('#after-companion').evaluate(button => button.remove());
    const original = await companion.boundingBox();
    await page.keyboard.press('ArrowLeft');
    const nudged = await companion.boundingBox();
    assert(nudged.x < original.x - 20);
    const center = { x: nudged.x + nudged.width / 2, y: nudged.y + nudged.height / 2 };
    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    await page.mouse.move(center.x - 128, center.y - 180, { steps: 6 });
    await page.mouse.up();
    const moved = await companion.boundingBox();
    assert(moved.x < nudged.x - 100 && moved.y < nudged.y - 150);
    await page.reload({ timeout: 60000 });
    await companion.waitFor({ state: 'visible' });
    const restored = await companion.boundingBox();
    assert(Math.abs(restored.x - moved.x) < 1 && Math.abs(restored.y - moved.y) < 1);
    await companion.press('Home');
    const reset = await companion.boundingBox();
    assert(Math.abs(reset.x - original.x) < 1 && Math.abs(reset.y - original.y) < 1);
    await page.click('[data-orbit-open]');
    await page.getByRole('button', { name: 'Hide companion' }).click();
    await page.keyboard.press('Escape');
    await page.reload({ timeout: 60000 });
    await page.locator('[data-orbit-open]').waitFor();
    await companion.waitFor({ state: 'hidden' });
    console.log('Observatory, WebGL fallback, guide, mobile menu, and note preferences passed');
} finally {
    await browser.close();
}
