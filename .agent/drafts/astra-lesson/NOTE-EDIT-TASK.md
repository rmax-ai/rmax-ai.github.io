# Task: add the three editorial figures to "The Verification Frontier"

Repo: this worktree (`editorial/vf-illustrations`). Base: `origin/main` @ #111, where the note was
published with **zero** figures and zero Mermaid runtime. The three figure intents are already
written in `notes/the-verification-frontier/diagram-briefs.md`; the companion page at
`.../diagram-briefs/` still says "three specifications for figures not yet produced". Produce them.

Read, in this order, before writing anything:
1. `notes/the-verification-frontier/index.md` (the prose — the only source of truth for labels)
2. `notes/the-verification-frontier/diagram-briefs.md` (the three briefs, verbatim)
3. `.agent/drafts/astra-lesson/DIAGRAM-DESIGN-LESSON.md` (syntax, palette, width rules, QA loop)
4. `.agent/drafts/astra-lesson/MERMAID-PAGE-RUNTIME.md` (the exact HTML runtime block)
5. `.agent/drafts/astra-lesson/BRIEF-2-SVG-CHECKLIST.md` (why brief 2 is inline SVG)

## Insertion anchors (exact, in `index.md`)

| Figure | Section | Insert AFTER this paragraph | Insert BEFORE |
|---|---|---|---|
| 1 | III. The economics of verification | the paragraph beginning "A first approximation is **useful discovery throughput**…" (ends "…excellent repeatability.") | the paragraph beginning "Latency matters independently of cost." |
| 2 | IV. Which sciences come next? | the `</table></div>` block (the six-row field table) | the paragraph beginning "Three experiments locate that boundary more precisely." |
| 3 | V. The changing role of experts | the paragraph beginning "Imagine giving a mathematician another hundred agents." | the paragraph beginning "That is a plausible occupation for a research harness engineer." |

Mirror each insertion in `index.html` at the corresponding element (same anchors, HTML forms).

## Figure 1 — "When a verified result changes the next search" (Mermaid flowchart)

Two stacked subgraphs (invisible link so they stack):
- Top subgraph (`Attempts` — keep the label to one or two words) is the attempt loop:
  candidate generation → queued evaluation → a three-way decision.
  - diagnostic failure → back to the search policy (red, dashed edge)
  - uninformative rejection → failure log (neutral, dotted edge); beside it show BOTH messages
    `"false"` and `"counterexample at input x"` in two small nodes, distinguished by line style AND
    colour, because the brief asks that a reader see the difference between a dead end and a lead.
  - acceptance → independent validation (purple)
- Bottom subgraph (`Reuse`) is the return path: validated result → versioned library → back to the
  next problem's search policy. That final arrow is DASHED and labelled `"only if retrievable and relevant"`.
- Name the concrete return path in a node or edge label: an Erdős proof importing an existing Mathlib
  lemma. Keep it short — `"Erdős 728 imports Mathlib lemma"`.
- Alt text (put in the HTML `alt`/`aria-label` of a wrapping `<figure>`, or a `<p class="fig-alt">`
  immediately after — pick ONE and use it consistently): explain that a failed attempt can also
  improve future searches when its diagnostic is informative.
- Caption, verbatim: `More attempts increase volume. A reusable result can change the odds on a later problem.`

## Figure 2 — "A frontier map of claims across disciplines" (inline SVG, NOT Mermaid)

Full spec in `BRIEF-2-SVG-CHECKLIST.md`. Summary: qualitative map, x = evaluation timescale
(arrow left→right: local execution → compute-intensive → instrument/longitudinal follow-up), y =
gap between what the evaluator establishes and the intended claim (small at bottom, large at top).
No numeric axis ticks — this must read as qualitative. Three horizontal band rectangles. Six claim
PAIRS joined by a fine line, drawn from the table in Part IV and marked with a slow-observation
symbol for the solar-cell 1,200-hour stability point. Marker shape encodes check class (logical /
statistical / experimental) — say which shape means which in a small legend inside the SVG.
- Caption, verbatim: `A profession occupies several positions. Changing the claim changes the price of evidence.`

## Figure 3 — "Where expert time goes in an agent-supervised research group" (Mermaid, two swimlanes)

Two stacked subgraph panels with IDENTICAL left-to-right phases: `formulate → explore → evaluate →
interpret`.
- Panel A (baseline research): researcher selects a problem, pursues a route, inspects argument or
  sample, revises. Show the computer/instrument assisting at evaluation — the baseline must reflect
  real practice, not a strawman.
- Panel B (agent-supervised): researcher specifies objective + controls; a scheduler assigns DISTINCT
  routes to agents; an evaluator supplies diagnostics; an independent reviewer or instrument checks
  finalists. Two explicit return paths to the researcher: (i) clustered failures → reformulation,
  (ii) disagreement at independent review → specification or calibration audit. End at
  `"decide what the result means"` owned by the domain expert (red = human gate).
- Use the invisible-link trick to stack A above B, and keep every node label short.
- Caption, verbatim: `Delegation multiplies attempts. Experts remain accountable for the target, the evidence and the decision to pursue it.`

## Bookkeeping you OWN

- Flip the companion line in `index.md` + `index.html` from
  "Diagram briefs: three specifications for figures not yet produced." to
  "Diagram briefs: the specifications these three figures were built from."
  (keep the link path unchanged).
- Do NOT touch frontmatter `date`/`updated`, `sitemap.xml`, `CHANGELOG.md`, `notes/index.md`, root
  `index.*`. The orchestrator bumps those at closeout.

## Stop rule

Stop and write `BLOCKED.md` (why, what you need) only if: a brief is genuinely ambiguous in a way
that changes meaning, or an anchor paragraph is not found verbatim. Otherwise proceed: the intent is
fully specified and a reversible default exists for every cosmetic choice.
