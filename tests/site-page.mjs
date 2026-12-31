// Exercise site code and assets without sending requests to analytics, CDNs
// or newsletter services. Include child frames in the same network boundary.
export async function sitePage(browser, baseURL, options = {}) {
  const page = await browser.newPage({ baseURL, reducedMotion: 'reduce', ...options });
  const origin = new URL(baseURL).origin;
  await page.context().route(url => url.origin !== origin, route => {
    const document = route.request().resourceType() === 'document';
    return route.fulfill({
      contentType: document ? 'text/html' : 'application/javascript',
      body: document ? '<!doctype html><title>External embed</title>' : '',
    });
  });
  return page;
}
