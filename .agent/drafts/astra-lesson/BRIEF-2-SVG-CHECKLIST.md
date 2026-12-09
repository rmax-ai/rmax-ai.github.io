# Brief 2 has no Mermaid form — use an inline SVG with a fixed viewBox

## Why not Mermaid

Brief 2 is a **qualitative scatterplot**: two continuous-ish axes, three horizontal bands, six
point *pairs* joined by fine lines, and marker shapes encoding check class (logical / statistical /
experimental). Mermaid has no scatterplot primitive. `xyChart` exists in recent Mermaid but (a) it
wants numeric axes, which the brief explicitly forbids ("Do not assign numerical distances"), and
(b) it cannot draw paired points joined by a line with a per-pair legend. Faking it as a flowchart
of disconnected boxes loses the whole point — the point is *relative position on two axes*.

So: a hand-placed inline `<svg>`. It inherits the page's dark background, scales via `viewBox`, and
needs no runtime.

## Required attributes

```html
<svg viewBox="0 0 720 460" width="100%" role="img"
     aria-labelledby="fig2-title fig2-desc"
     xmlns="http://www.w3.org/2000/svg" font-family="Inter, system-ui, sans-serif">
  <title id="fig2-title">A frontier map of claims across disciplines</title>
  <desc id="fig2-desc">…what the reader should take away, in one sentence…</desc>
  …
</svg>
```

- `width="100%"` + `viewBox` ⇒ it never overflows the column and never needs a media query.
- Keep the aspect ratio near 720:460 (roughly 16:10); portrait SVG at phone width wastes vertical
  space and the pair labels collide.
- Use `vector-effect="non-scaling-stroke"` on axis lines so they stay 1px when scaled.
- Text: `font-size` in viewBox units (11–13 for labels, 14 for axis titles). At 340px display width
  that is 5–6 CSS px — too small. Therefore: **anchor the six pair labels with short codes**
  (`SW1 SW2 MAT CHEM BIO PHY`) and put the full claim text in a compact legend below the plot,
  inside the SVG, at 12px. Do not try to fit full prose onto the canvas.

## Geometry

- Plot area: x 90→690, y 40→360. Axis arrows from the origin corner.
- x axis label (below): `evaluation timescale →`
- y axis label (rotated, left): `gap: what the check proves  vs.  what the claim needs`
- Three horizontal bands, alternating fills, each with a short right-aligned label:
  `local execution` / `compute-intensive` / `instrument or longitudinal`
- Six pairs. Each pair = two circles joined by a 1px line. Lower circle = what the evaluator
  establishes; upper circle = the intended claim. The vertical distance IS the gap — no numbers.
  | pair | lower (established) | upper (intended) |
  |---|---|---|
  | SW | passes regression | reliable after rollout |
  | MAT | proof inhabits type | formalization captures conjecture |
  | CHIP | logic equivalent | chip meets physical targets |
  | MAT-MAT? → use CHEM | small-cell efficiency | durable module |
  | BIO | predicted structure | improved patient outcome |
  | PHY | stable in simulator | tracks target on TCV |
  (that is SW, MAT, CHIP, CHEM, BIO, PHY — six pairs; keep that order left→right by timescale)
- Marker shape by check class: circle = logical check, square = statistical, diamond = experimental.
- The solar-cell stability point (CHEM upper) gets an extra "slow observation" mark: a small clock
  arc or an hourglass glyph plus a dashed ring, and the brief's note that its endpoint is precise but
  protocol-specific. This is the figure's one deliberate paradox — slow but not unreliable — so it
  must be visually distinct.
- Legend (bottom of the SVG): marker shapes → check class; hollow vs filled → established vs intended.

## Colours (same five tones as the Mermaid palette)

| Use | hex |
|---|---|
| axis / ticks / fine pair lines | `#94a3b8` |
| band fill (alternate) | `#0f1724` and `#111c2e` |
| band boundary | `#334155` |
| logical check marker | `#3b82f6` |
| statistical check marker | `#22c55e` |
| experimental check marker | `#7c3aed` |
| slow-observation highlight | `#ef4444` |
| label text | `#e6eef8` / secondary `#94a3b8` |

Colour is backed by shape (circle/square/diamond), so a greyscale print still parses.

## Checks specific to this figure

- No number appears anywhere except the brief-permitted ones (none). Do not add "1,200 h" on the
  canvas — put it in the caption/second sentence if needed, and the caption is fixed anyway.
- Open the page at 390px and confirm no label overlaps another (a visual check plus a screenshot; SVG
  text does not reflow, so this is a real failure mode).
- Confirm the `<desc>` names all six domains so a screen reader gets the content without the picture.
