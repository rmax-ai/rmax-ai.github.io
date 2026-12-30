import { publishedNotes } from '../lib/notes';
import type { APIRoute } from 'astro';

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export const GET: APIRoute = async ({ site }) => {
  const items = (await publishedNotes()).map(({ entry: { data }, url }) => {
    const link = new URL(url, site);
    return `<item>
      <title>${escape(data.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description>${escape(data.description)}</description>
      <pubDate>${new Date(data.date).toUTCString()}</pubDate>
    </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>RMax.ai research notes</title>
  <link>${site}notes/</link>
  <description>Applied AI research by Max</description>
  ${items.join('\n  ')}
</channel></rss>\n`, { headers: { 'Content-Type': 'application/rss+xml' } });
};
