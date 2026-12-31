// Serve the exact static build under test, independent of any open dev server.
import { preview } from 'astro';

const site = await preview({ server: { host: '127.0.0.1', port: 0 } });
try {
  process.env.TEST_SITE = `http://127.0.0.1:${site.port}`;
  await import('./browser.mjs');
  await import('./media.mjs');
} finally {
  await site.stop();
}
