import { publishedNotes } from '../lib/notes';
import { pages, redirect } from '../lib/routes';
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const links = ['/', '/notes/', ...pages.filter(page => page !== redirect).map(page => '/' + page + '/')];
  const items = links.map(path => `<url><loc>${new URL(path, site)}</loc></url>`);
  for (const { url, entry: { data } } of await publishedNotes()) {
    items.push(`<url><loc>${new URL(url, site)}</loc><lastmod>${data.updated ?? data.date}</lastmod></url>`);
  }
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items.join('\n')}
</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
