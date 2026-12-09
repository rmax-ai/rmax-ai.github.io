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

## 2b. MEASURED layout config — use exactly this, it took several rounds to find

The house init block quoted in `MERMAID-PAGE-RUNTIME.md` is incomplete in two ways that cost real
rounds on this note. Add these four keys:

```js
flowchart: { htmlLabels: true, useMaxWidth: true, wrappingWidth: 340,
             nodeSpacing: 40, rankSpacing: 45, padding: 10 },
themeVariables: { background: 'transparent', clusterBkg: 'transparent',
                  clusterBorder: '#334155', /* …the rest of the house block… */ }
```

Measured effects on Figure 1 (same diagram source):

| config | desktop h | mobile h | defect |
|---|---|---|---|
| house block as written | 1038 px | 623 px | white cluster boxes; edge labels overflowing their pills; subgraph title colliding with a node |
| + `nodeSpacing/rankSpacing/padding` + `clusterBkg:'transparent'` | 920 px | 627 px | clean |

- **`clusterBkg:'transparent'` is mandatory for subgraphs on this site.** Without it Mermaid paints
  subgraph clusters in the theme's `mainBkg` white/near-white and the figure looks like a bright
  rectangle punched into the dark page.
- **`rankSpacing` and `nodeSpacing` are the height levers.** Defaults produce 100+ px gaps between
  ranks on a TD chart. 40/45 is the point where labels still clear their neighbours.
- **`direction LR` inside a TD subgraph does NOT do what you want** — Dagre dominated the layout and
  still produced a single tall column. Do not use it as a width/height fix. Shape the graph instead.
- **Edge labels are pills sized to their text.** A 4+ word label overflows its pill and collides with
  neighbouring nodes. Keep edge labels to ONE OR TWO WORDS (`diagnostic`, `dead end`, `if reusable`,
  `accepted`, `cluster`, `disagreement`) and put the explanation in the caption.
- **Do not put HTML entities in labels.** `&lt;br/&gt;` renders literally as the text "&lt;br/&gt;".
  In an HTML `<pre class="mermaid">` block, `<br/>` is eaten by the parser; in Markdown it may work.
  The only safe multi-line technique that survives BOTH is to keep labels single-line and short.
- **`flowchart { direction LR }` at the top level** is fine for a wide figure, but verify at 390 px.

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

**`mmdc` does not work on this box. Do not try it, and do not spend time fixing it.** Measured
2026-12-09:
- The current `@mermaid-js/mermaid-cli` no longer accepts `-w`/`-H` — it takes `--size`. The `SKILL.md`
  option table in the global mermaid skill is out of date on this point.
- Even with correct flags it dies at `ChromeLauncher.launch`: puppeteer-core has no usable Chromium
  here, and its auto-download hangs (a `npx` run exceeded 300 s and had to be killed).
- It also needs Node ≥ 22.12 for puppeteer-core 25; this box has Node 20.19.2.

The authoritative renderer is **playwright-chromium against the real note page**, because that is the
only environment that exercises `pre.mermaid` + the page's own `mermaid.initialize()`. Use the tested
script in this directory:

```bash
systemd-run --user --collect --unit=vf-qa --wait --pipe bash -lc \
 'cd /home/rmax-10/src/wt/vf-illus && TMPDIR=/tmp PLAYWRIGHT_BROWSERS_PATH=$HOME/.cache/ms-playwright \
  ~/.hermes/.venv/bin/python3 .agent/drafts/astra-lesson/scripts/qa_render.py'
```

It starts its own HTTP server, renders `notes/the-verification-frontier/` at 1280 px and 390 px,
prints a JSON report (svg count, unrendered count, per-svg widths, horizontal overflow, JS errors),
saves per-figure and full-page screenshots to `.agent/drafts/astra-lesson/shots/`, and exits 0/1.
Paste its JSON into `RENDER-REPORT.md`. Do not hand-collect the numbers.

For a cheap syntax check before you commit to a browser run, ASCII-preview:

```bash
systemd-run --user --collect --unit=vf-mmd-preview --wait --pipe \
  bash -lc 'cd /home/rmax-10/src/wt/vf-illus && npx mermaid2term < file.mmd'
```

`npx mermaid2term` may also need a first-run download; if it does not resolve in ~60 s, skip it and go
straight to `qa_render.py` — a parse error there appears as `unrendered: 1`, which is the same
information.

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

Run `qa_render.py` (section 4). It is the whole gate; do not re-derive the numbers by hand. Write its
complete JSON output into `.agent/drafts/astra-lesson/RENDER-REPORT.md` under a `## qa_render output`
heading, then add a short human summary answering:

1. How many Mermaid figures were added, and does `grep -c '^```mermaid' index.md` equal
   `grep -c '<pre class="mermaid">' index.html`?
2. If Figure 2 is inline SVG: state that explicitly and note it is counted separately (it is a source
   `<svg>`, not a rendered one).
3. The mobile `widths` array, verbatim, and the maximum value.
4. Zero `unrendered` blocks at both viewports.
5. The list of screenshot paths produced.

If a gate fails, fix the figure's SHAPE and re-run. Never edit the measurement. If you cannot make a
figure pass after two shape iterations, say which gate fails and what you tried.

**Note on the harness:** `qa_render.py` lives in `scripts/` and is read-only from your side. If it
itself errors (exit 2, or a traceback), copy the traceback into `RENDER-REPORT.md` and continue with
the remaining figures — do not spend the round debugging another agent's harness.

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
