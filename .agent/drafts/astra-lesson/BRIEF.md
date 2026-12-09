# Brief: three figures for "The Verification Frontier" (rmax.ai)

You are working in `/home/rmax-10/src/wt/vf-illus` on branch `editorial/vf-illustrations`.

The note `notes/the-verification-frontier/` was published with **no figures**. Its author already
wrote the three figure specifications in `notes/the-verification-frontier/diagram-briefs.md` and
promised them on the companion page ("three specifications for figures not yet produced"). Your job
is to produce them and wire them into the note.

## Read these first, in this order (they are short and they are binding)

1. `.agent/drafts/astra-lesson/NOTE-EDIT-TASK.md` — the anchors, the per-figure spec, the bookkeeping
   you own, and the stop rule.
2. `.agent/drafts/astra-lesson/DIAGRAM-DESIGN-LESSON.md` — Mermaid syntax rules, the five-tone
   palette, the width discipline, the render-QA loop, and the exact deliverable paths.
3. `.agent/drafts/astra-lesson/MERMAID-PAGE-RUNTIME.md` — the byte-exact page runtime block.
4. `.agent/drafts/astra-lesson/BRIEF-2-SVG-CHECKLIST.md` — why Figure 2 is inline SVG, and its geometry.
5. `.agent/drafts/astra-lesson/IMAGE-GENERATION-LESSON.md` — only if you decide a figure needs raster
   art. Default answer: **it does not.** All three briefs describe information, so they must be
   vector (Mermaid or SVG). Read it so you know why, and so you do not burn budget on it.

## Non-negotiables

- **The prose is frozen.** Do not reword a sentence, retitle a section, reorder a section, or "improve"
  the article. You insert figures and flip one companion line. Nothing else in the body changes.
- **Two files move together:** `index.md` and `index.html`. Diagram text must be byte-identical
  between them.
- **Do not touch:** frontmatter `date`/`updated`, `sitemap.xml`, `CHANGELOG.md`, `notes/index.md`,
  root `index.*`, or the three companion pages' content beyond the one line above.
- **No hand-waving.** Every gate in `DIAGRAM-DESIGN-LESSON.md` §6 must be RUN and its real output
  pasted into `RENDER-REPORT.md`. A figure that has not been rendered and measured is not delivered.
- **No invented content.** Labels come from the prose or the brief. No counts, no numbers, no claims
  the article does not make.

## Deliverables

```
notes/the-verification-frontier/index.md            (3 figures + caption lines + 1 companion line)
notes/the-verification-frontier/index.html          (same, in HTML forms + runtime script)
.agent/drafts/astra-lesson/DIAGRAMS.mmd             (all Mermaid sources, fenced per figure)
.agent/drafts/astra-lesson/RENDER-REPORT.md         (the measured gate output)
.agent/drafts/astra-lesson/shots/*.png              (per-figure + full page)
```

Do not commit. Do not push. Leave the worktree with your changes visible; the orchestrator reviews
and commits.

## Working method

1. Draft each Mermaid source as plain text first in `.agent/drafts/astra-lesson/DIAGRAMS.mmd`.
2. ASCII-preview each (`mermaid2term`) to catch parse errors cheaply and confirm direction/flow.
3. Only then paste into `index.md` and `index.html`.
4. Add the runtime script, serve the worktree, render, and measure.
5. Iterate on shape until every figure fits 390 px.
6. Write `RENDER-REPORT.md` with real numbers.

If a render fails because of the environment (chromium OOM under the gateway cgroup), re-run the
render through `systemd-run --user … --pipe` as shown in the lesson, and say so in the report. If it
fails twice for an environmental reason you cannot route around, write `BLOCKED.md` naming exactly
the command, its exit code, and its first error line.
