import { globSync, lstatSync, readFileSync } from 'node:fs';
import { lookup } from 'mrmime';
import { publishedNotes } from '../../../lib/notes';
import type { APIRoute } from 'astro';

// Preserve relative links, audio downloads, diagrams and published supplements.
// Never mirror the repository, drafts, dotfiles or unlisted source code.
const supplements = new Set([
  'notes/what-an-agent-grader-can-prove/verify_the_verifier.py',
  'notes/ai-native-engineering/addy-osmani-slides-summary.md',
  'notes/ai-native-engineering/addy-osmani-transcription-summary.md',
  'notes/codex-swarm-weekend/evidence/index.md',
  'notes/the-verification-frontier/diagram-briefs.md',
  'notes/the-verification-frontier/references.md',
  'notes/the-verification-frontier/scorecard.md',
]);

export async function getStaticPaths() {
  const paths = [];
  for (const { slug, entry } of await publishedNotes()) {
    // The historical index.md download follows the article's single source.
    paths.push({ params: { slug, asset: 'index.md' }, props: { file: 'notes/' + entry.id } });
    if (!entry.id.includes('/')) continue;
    const cwd = 'notes/' + slug;
    for (const asset of globSync('**/*', { cwd })) {
      const file = cwd + '/' + asset;
      const supplement = supplements.has(file);
      if (!supplement && !/\.(svg|png|jpe?g|webp|gif|mp3|ogg|mp4|vtt|pdf|css)$/i.test(asset)) continue;
      if (!lstatSync(file).isFile()) continue;
      paths.push({ params: { slug, asset }, props: { file } });
    }
  }
  return paths;
}

export const GET: APIRoute = ({ props: { file } }) => new Response(readFileSync(file), {
  headers: { 'Content-Type': file.endsWith('.mdx') ? 'text/markdown; charset=utf-8' : lookup(file) || 'text/plain' },
});
