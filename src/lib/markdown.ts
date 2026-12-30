import { readFileSync } from 'node:fs';
import { publishedNotes } from './notes';

export async function markdownIndex(template: string) {
  const list = (await publishedNotes()).map(({ entry: { data }, date, url }) =>
    `### [${data.title}](${url})\n*${date}* — ${data.description}`
  ).join('\n\n');
  return new Response(readFileSync(template, 'utf8').replace('<!-- NOTES -->', () => list),
    { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
