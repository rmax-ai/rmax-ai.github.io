import { getCollection } from 'astro:content';
import editions from './editions.json';

const originals = new Map(Object.entries(editions));
const order = new Map([...originals.keys()].map((key, i) => [key, i]));
const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export async function publishedNotes() {
  const sources = new Map<string, string>();
  const entries = await getCollection('notes');
  return entries.filter(entry => entry.data.status === 'published').map(entry => {
    const { data, id } = entry;
    const slug = id.replace(/(\/index)?\.mdx?$/, '');
    const url = '/notes/' + slug + '/';
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug === 'index' ||
        (data.slug && data.slug !== slug) ||
        (data.canonical_url && data.canonical_url !== 'https://rmax.ai' + url)) {
      throw new Error('Invalid note path or canonical URL for ' + id);
    }
    if (sources.has(slug)) throw new Error('Duplicate route: ' + sources.get(slug) + ' and ' + id);
    sources.set(slug, id);
    const original = originals.get(slug);
    const words = entry.body?.trim().split(/\s+/).length ?? 0;
    return {
      entry, slug, url, original,
      topic: data.topic ?? original?.topic ?? 'agents',
      date: format.format(new Date(data.date)),
      length: data.reading_time?.replace(/ read$/, '') ?? Math.max(1, Math.ceil(words / 220)) + ' min',
    };
  }).sort((a, b) => b.entry.data.date.localeCompare(a.entry.data.date)
    || (order.get(a.slug) ?? Infinity) - (order.get(b.slug) ?? Infinity)
    || a.slug.localeCompare(b.slug));
}

export type Note = Awaited<ReturnType<typeof publishedNotes>>[number];
