// Exercise a clean project outside the checkout so concurrent builds and the
// deployment artifact cannot pick up the synthetic publications.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, symlinkSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = mkdtempSync(join(tmpdir(), 'rmax-publish-'));
try {
  for (const path of ['src', 'astro.config.mjs', 'package.json', 'index.md', 'notes/index.md', 'notes/schema.yaml']) {
    cpSync(path, join(root, path), { recursive: true });
  }
  symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'dir');
  const front = '---\ntitle: A < B & C\ndescription: Check escaping\ndate: 2030-04-05\n';
  const write = (file, source) => writeFileSync(join(root, 'notes', file), source);
  write('one-file.md', front + '---\n\n## Results\n\nJust **Markdown**.');
  write('secret.md', front + 'status: draft\n---\nHidden prose');
  write('rich.mdx', front + 'topic: verify\n---\nimport ReviewBudget from "../src/components/ReviewBudget";\n\n<ReviewBudget client:visible />');
  // An ordinary text edit must leave the media and anchors in place.
  const slug = 'fde-intake-like-a-technical-leader';
  mkdirSync(join(root, 'notes', slug));
  const original = readFileSync('notes/' + slug + '/index.mdx', 'utf8');
  write(slug + '/index.mdx', original + '\n\nA fresh paragraph.\n');
  const build = () => execFileSync(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
    cwd: root, env: { ...process.env, SITE_OUTPUT: join(root, 'dist') }, stdio: 'pipe',
  });
  build();
  const read = path => readFileSync(join(root, 'dist', path), 'utf8');
  const edited = read('notes/' + slug + '/index.html');
  assert.match(edited, /A fresh paragraph/);
  assert.match(edited, /src="podcast.mp3"/);
  assert.match(edited, /src="podcast.ogg"/);
  assert.match(edited, /class="mermaid"/);
  assert.match(read('notes/' + slug + '/index.md'), /A fresh paragraph/);
  const article = read('notes/one-file/index.html');
  assert.match(article, /<strong>Markdown<\/strong>/);
  assert.match(article, /<h1>A &lt; B &amp; C<\/h1>/);
  assert.match(article, /1 min read/);
  assert.doesNotMatch(article, /<astro-island/);
  const rich = read('notes/rich/index.html');
  assert.match(rich, /Review capacity/);
  assert.match(rich, /<astro-island/);
  assert.equal(existsSync(join(root, 'dist/notes/secret')), false);
  for (const file of ['index.html', 'notes/index.html', 'sitemap.xml', 'rss.xml', 'notes/index.md', 'index.md']) {
    assert.match(read(file), /\/notes\/one-file\//);
    assert.match(read(file), /\/notes\/rich\//);
    assert.doesNotMatch(read(file), /\/notes\/secret\//);
  }
  mkdirSync(join(root, 'notes/one-file'));
  write('one-file/index.md', front + '---\nCollision');
  assert.throws(build, /Duplicate route/);
  console.log('Passed Markdown, MDX, draft, discovery and duplicate route checks');
} finally {
  rmSync(root, { recursive: true, force: true });
}
