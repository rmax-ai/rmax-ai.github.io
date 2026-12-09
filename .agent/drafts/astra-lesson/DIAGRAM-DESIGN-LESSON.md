# Lesson: authoring Mermaid diagrams for an rmax.ai note (read this before writing any .mmd)

You are adding figures to `notes/the-verification-frontier/`. The figure *intent* is frozen in
`notes/the-verification-frontier/diagram-briefs.md`. Your job is to turn each brief into Mermaid
source that renders legibly in the note's 800px column and on a 390px phone, in the site's dark
palette. You are NOT redrawing the article's argument; you are encoding it.

## 1. Hard syntax rules (each one has cost a round before)

- `flowchart TD` only (top-down). Do not use `graph LR` for these figures: wide fans overflow mobile.
- Chains inline: `A["text"] --> B["text"] --> C["text"]`. Every label in double quotes.
- Body lines indented 4 spaces. `classDef` statements LAST, one per role you use.
- No `<` and no raw `&` anywhere in a diagram block. `-->`, `->`, `=>`, `≈` inside labels are fine.
- No `<br/>` in labels (the note embeds diagrams as `<pre class="mermaid">`, where HTML parsing eats
  the tag). Let the renderer wrap. Keep labels short (2–5 words where possible).
- Subgraph labels: TWO OR THREE WORDS MAXIMUM. **The subgraph title sets the SVG width, not the
  nodes** — a long subgraph label is the #1 cause of a 520px-wide diagram clipped on desktop. Put the
  scope/arm explanation in the italic figure caption under the diagram instead.
- Force two subgraphs to stack vertically instead of sitting side by side:
  `LAST_NODE_OF_FIRST ~~~ FIRST_NODE_OF_SECOND` (invisible link).
- No `%%{init}%%` per diagram. The page-level init supplies the theme; per-diagram init fights it.
- Avoid node ids that collide with Mermaid keywords (`end`, `graph`, `class`, `state`, `style`).
  Prefix ids (`g_`, `e_`, `v_`) and keep them ASCII.

## 2. Palette (only these five tones; every classDef ends `color:#e6eef8`)

| Role | classDef |
|---|---|
| neutral / stage / input | `fill:#1f2937,stroke:#6b7280,color:#e6eef8` |
| blue (reasoning / second path) | `fill:#1e3a5f,stroke:#3b82f6,color:#e6eef8` |
| purple (accent / gate / evaluator) | `fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8` |
| green (cheap / positive path) | `fill:#14532d,stroke:#22c55e,color:#e6eef8` |
| red (human gate / stop / failure) | `fill:#7f1d1d,stroke:#ef4444,color:#e6eef8` |

Colour is never the ONLY signal (some readers are colour-blind, and the note appears in print): pair
a colour with a distinct node shape or edge style. E.g. "diagnostic failure" is red AND a dashed
edge; "uninformative rejection" is neutral AND a dotted edge.

## 3. Which Mermaid type to use (and when NOT to use Mermaid)

- **Flows, feedback loops, pipelines, swimlanes, state changes** → `flowchart TD`. This covers briefs
  1 and 3.
- **A two-axis qualitative map with bands** (brief 2: cost/latency bands × claim-vs-evidence gap) is
  NOT expressible well in Mermaid. Mermaid has no scatterplot. Do not fake it with a flowchart of
  disconnected boxes. For brief 2, use an inline SVG `<svg>` with a fixed `viewBox` (so it scales),
  explicit axis labels, three horizontal band rectangles, and points placed by hand. See
  `BRIEF-2-SVG-CHECKLIST.md`. The SVG must inherit the same five colours.
- **Do not** use `pie`/`gantt`/`journey` here. They add decoration, not information, and `journey`
  caps scores at 1–5 which would invent numbers the article does not have.

## 4. Render-QA loop (run it; do not eyeball the source)

Chromium under the gateway cgroup OOMs. Run every render/preview OUTSIDE it:

```bash
# ASCII preview first — instant, no browser. Only facts: does it parse, is it LR/TD sane.
systemd-run --user --collect --unit=vf-mmd-preview --wait --pipe \
  bash -lc 'cd /home/rmax-10/src/wt/vf-illus && npx mermaid2term < file.mmd'

# Real render (PNG) via mermaid-cli; needs no sandbox flags on this host.
systemd-run --user --collect --unit=vf-mmd-render --wait --pipe \
  bash -lc 'cd /home/rmax-10/src/wt/vf-illus && npx -p @mermaid-js/mermaid-cli mmdc -i file.mmd -o file.png -t dark -b "#071028" -w 900 -s 2'
```

`mmdc` fetches packages + a browser on first run; it can be slow. If `npx mmdc` fails on this box,
fall back to rendering through playwright-chromium against the *note page itself* (section 6) —
that is the authoritative check anyway, because it proves the diagram renders inside the real
`<pre class="mermaid">` + page init, not in mermaid-cli's separate environment.

## 5. Width discipline (the real gate)

The column is 800px with 24px padding, so a diagram gets ~750px on desktop and ~340px on a phone.
Design for the phone: prefer a vertical chain of 5–8 nodes over a horizontal row of 4+ siblings.
If a figure needs more, split it into two stacked subgraphs with the invisible-link trick. After you
render, measure in the browser:

```js
[...document.querySelectorAll('pre.mermaid svg')].map(s => Math.round(s.getBoundingClientRect().width))
```

Every value must be ≤ 389 at a 390px viewport. Anything wider is a redesign, not a CSS tweak —
`useMaxWidth` will shrink it but the text becomes unreadable. Fix the shape.

## 6. Verification you must perform and report

Write the acceptance evidence into `.agent/drafts/astra-lesson/RENDER-REPORT.md`:

1. `grep -c '^```mermaid' index.md` and `grep -c '<pre class="mermaid">' index.html` — the two counts
   must match the number of Mermaid figures you added.
2. `grep -c '<svg' index.html` after render equals the number of Mermaid figures (each renders one svg);
   the brief-2 inline SVG is a source svg and counts separately — state both numbers explicitly.
3. Zero Mermaid parse errors in the browser console
   (`page.on('console')` / `page.on('pageerror')`, filter for `mermaid`).
4. SVG widths at 390px viewport (paste the array).
5. A PNG screenshot of each figure and one full-page screenshot, saved under `.agent/drafts/astra-lesson/shots/`.

If a figure fails a gate, fix the shape and re-run. Do not report success on an unmeasured claim.

## 7. Content fidelity

- Every label that names a quantity, a paper, or a verdict must come from `index.md` or the brief.
  Do not invent numbers, and do not add counts ("6 stages") the prose does not support.
- Keep figure captions byte-identical to the caption text in `diagram-briefs.md`.
- Number the figures 1, 2, 3 in article order (Part III, Part IV, Part V).

## 8. Deliverables (exact paths)

- `notes/the-verification-frontier/index.md` — three ```mermaid blocks (or two + one inline svg for
  brief 2) at the anchors in `NOTE-EDIT-TASK.md`, each followed by a blank line and
  `*Figure N — caption.*`
- `notes/the-verification-frontier/index.html` — the same diagram text inside
  `<pre class="mermaid">` (flush-left at column 0, content indented 4 spaces) and, for brief 2, the
  inline `<svg>`; plus the mermaid module `<script type="module">` inserted immediately BEFORE the
  `window.footerThoughts` script, using the exact init in `MERMAID-PAGE-RUNTIME.md`.
- `.agent/drafts/astra-lesson/RENDER-REPORT.md` + `shots/*.png`
- `.agent/drafts/astra-lesson/DIAGRAMS.mmd` — one file containing all Mermaid sources, separated by
  `%% ---- figure N ----` comments, so a reviewer can render them independently.

Do NOT touch: frontmatter dates, `sitemap.xml`, `CHANGELOG.md`, the companion pages, `notes/index.md`.
Those are the orchestrator's closeout step, applied after your work is verified.
