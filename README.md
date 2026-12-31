# rMax.AI — Agent-driven research lab

rMax.AI is an agent-first research lab focused on building, evaluating, and publishing reproducible research about AI-native systems and agent architectures. This repository contains the public site, research notes, agent prompts and minimal operational artifacts used to run, audit, and iterate on agent-driven workflows.

## Why rMax.AI

- Agent-first engineering: treat agents as modular specialists that can be composed, tested, and audited.
- Authority-first design: give agents clear, scoped authority and explicit success criteria to reduce risky open-ended behavior.
- Failure-oriented orchestration: build workflows that detect, contain, and recover from partial failures.
- Earned autonomy: grant more responsibility to agents only after human-reviewed performance and safety checks.
- Transparency & reproducibility: store prompts, drafts, and publish artifacts in the repo so research is auditable and repeatable.

## Repository layout (high level)
- .agent/: agent and mode definitions describing responsibilities and orchestration.
- .agent/prompts/: reusable prompt templates for writing, reviewing, and publishing notes.
- inbox/: captured ideas and raw inputs that feed agent workflows.
- processed/: agent-produced drafts and intermediate artifacts.
- [Research tooling](docs/researchctl.md) scaffolds commissions and checks staged evidence, citations and figures.
- notes/: Markdown and MDX articles with their media.
- research/: longer-form projects, experiments and notebooks.
- scripts/: helper scripts (e.g., scripts/generate-sitemap.py).
- docs/: supporting documentation and operational playbooks.
- public/: shared assets served at their original URLs.
- src/: Astro pages, layouts, components and content collections.

## Agent workflow (high-level)
1. Idea captured in inbox/.
2. Orchestration agent decomposes the idea into tasks and assigns subagents.
3. Subagents synthesize drafts, run experiments, or generate artifacts and drop them into processed/.
4. Human reviewers use review prompts (see .agent/prompts/) to audit and iterate.
5. After approval, artifacts are published to notes/ and the site is updated.

## Adding or changing agents
1. Add a mode / metadata file in .agent/mode/<name>.agent.md describing inputs, outputs, responsibilities and failure modes.
2. Add or update prompt templates in .agent/prompts/ (use existing prompts as examples).
3. Prefer small, testable behaviors with explicit success criteria and recovery paths.
4. Test changes by running the agent orchestration in a controlled environment or via manual prompt simulations.

## Publish one article

Add one file such as `notes/verification-costs.md` and submit it for review.

```markdown
---
title: Verification costs
description: How long does it take to review a proposed change?
date: 2026-12-30
topic: verify
---

Start the article here.

## Results

A reviewer checked **six changes** in thirty minutes.
```

The filename gives the stable URL `/notes/verification-costs/`. Use lowercase words separated by hyphens. The title, description and ISO date are required. The template supplies the main heading, author (Max) and reading time. Topic is optional and accepts `agents` (default), `knowledge` or `verify`. Set `status: draft` to omit the page from publication. Dates control order, not scheduling. Keep confidential drafts outside this public repository.

A build generates the article, the latest four on the homepage, the full archive used by search and reading tools, both Markdown indexes, the sitemap and RSS. The build discovers notes automatically. Only the article source needs to change.

For local media use `notes/verification-costs/index.md` with assets alongside it. Use one form per slug. The format also accepts the existing metadata in `notes/schema.yaml`. For interactive content use `.mdx` and import a component after the frontmatter. For example, in `notes/verification-costs.mdx` use

```mdx
import ReviewBudget from '../src/components/ReviewBudget';

<ReviewBudget minutes={30} perReview={5} client:visible />
```

MDX can execute code at build time. Review imports and expressions like other source code. Ordinary Markdown needs no React components.

## Build and preview

Use Node from `.node-version` and Python 3. Run `npm ci`, then `npm run dev` for local editing. Run `npm test` before merging. This builds the site, runs route and repository checks and compiles disposable Markdown and MDX articles outside the working tree. Run `npm run preview` to serve the tested `dist/`. Run `npx --no-install playwright-core install --only-shell chromium` once if Chromium is missing. Run `node tests/preview.mjs` after `npm test` to serve the build temporarily and check the homepage animation, navigation, reading tools, mobile layout, diagrams, images and playback. Set `CHROMIUM` to use a local executable. To test an existing server, set `TEST_SITE` and run `node tests/browser.mjs` and `node tests/media.mjs` individually.

### Media in articles

All 87 migrated articles use `notes/<slug>/index.mdx`. Edit the MDX directly. The historical `/notes/<slug>/index.md` download serves the same source. The layout supplies the title, byline, canonical URL and footer. Keep published heading IDs when editing headings.

The article template provides the following components without imports. Keep each block on its own with a blank line on each side.

```mdx
<AudioPlayer src="podcast.mp3" ogg="podcast.ogg" label="Listen to the discussion" />

<VideoPlayer src="demo.mp4" label="Review workflow" />

<Diagram source={`
flowchart LR
  A[Propose] --> B[Review]
  B --> C[Deliver]
`} />

<Figure src="overview.svg" alt="The three stages of review"
  alternate="overview-wide.svg" media="(min-width: 701px)">
  A proposal passes through review before delivery.
</Figure>
```

The audio player accepts an optional OGG alternative. Video accepts `poster` and `captions` URLs. Mermaid loads from the site on pages with diagrams. When JavaScript is unavailable readers can still see the diagram source. Use `math: true` for display equations and `newsletter: true` for the subscription form.

Companion articles live in `src/content/`. Astro pages and the historical redirect live in `src/pages/`. Shared assets live in `public/`. The standalone sitemap entries are listed in `src/lib/routes.ts`.

### Deployment

Deploy only the contents of `dist/`. Serve directory indexes and keep the original paths, including article assets. Canonical URLs point to rmax.ai. Preview hosts must keep access controls in place.

[Static site](.github/workflows/site.yml) builds and tests pull requests and pushes to `migrate/astro-mdx` and `main`. Only a successful push to `main` uploads the tested `dist/` artifact and deploys to the `github-pages` environment. Keep action revisions pinned to full commit SHAs.

For the initial cutover, wait for the site owner's explicit production approval. Coordinate switching the GitHub Pages source from the root of `main` to GitHub Actions with the migration merge. Keep the custom domain and DNS unchanged. Check the deployment run, homepage, article media, archive, RSS and sitemap. If the migration needs to be rolled back, restore the pre-migration site on `main` and restore the old Pages source. Preview deployments remain separate.

After cutover, publish a note by merging the one-file change above after review and passing checks. The workflow rebuilds all indexes and deploys automatically.

## Contributing
- Open issues or PRs on GitHub: https://github.com/rmax-ai/rmax-ai.github.io
- Add new ideas to inbox/ to feed agent workflows.
- Propose changes to modes and prompts with examples and expected outputs.

## Safety & governance
- All agent actions producing public artifacts go through human review before publication.
- Failure-mode reviews and review prompts are first-class artifacts in .agent/prompts/.
- The project prioritizes reproducibility, auditability and clear, testable agent behavior.

## Contact & links
- Website: https://rmax.ai
- Repo: https://github.com/rmax-ai/rmax-ai.github.io
- Issues: https://github.com/rmax-ai/rmax-ai.github.io/issues

## License
- No license specified in this repository. Add a LICENSE file or contact the project owner if you need reuse terms.

## Tooling (mise + moon)
- Install pinned tools: `mise install`.
- Run a task: `MOON_TOOLCHAIN_FORCE_GLOBALS=true moon run <task>`.
- `fmt`, `lint`, `test`, and `build` are explicit no-ops for now.
- Run `MOON_TOOLCHAIN_FORCE_GLOBALS=true moon run check` to aggregate them.
- Use the npm commands above for site builds and previews.
