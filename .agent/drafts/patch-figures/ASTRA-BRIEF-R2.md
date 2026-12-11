ROLE
You are the ASTRA illustration author for the rmax.ai note "The Patch You Threw Away".
This is ROUND 2. You produced four SVGs in round 1. Two need repair; two are approved.

APPROVED — DO NOT TOUCH
  fig1.svg  — approved, leave byte-identical.
  fig2.svg  — approved, leave byte-identical.

BOUNDARIES (unchanged)
- Write ONLY inside: .agent/drafts/patch-figures/
- Do NOT touch notes/the-patch-you-threw-away/index.md or index.html, CHANGELOG.md, sitemap.xml,
  any listing file, git, or the branch.
- Update MANIFEST.md for the two files you change. Keep fig1/fig2 rows as they are.
- Real <text> elements only. No filters, no faux-textures, no stretching. Deterministic geometry.

======================================================================
DEFECT 1 — fig3.svg: THE MATRIX MIXES UP WHICH BUDGET IS WHICH COLUMN.
======================================================================
Ignore the current figure's column semantics. Rebuild it from this authoritative truth table, which
is derived from the article's own rule (`selected A iff "A" in run and "B" not in run`) and confirmed
by exhaustive enumeration of all 256 four-attempt sequences.

AUTHORITATIVE NUMBERS
  transitions over the same 256 sequences, two attempts -> four attempts:
      retained  45   (audit pass at 2, audit pass at 4)
      displaced 35   (audit pass at 2, no audit pass at 4)
      rescued   20   (no audit pass at 2, audit pass at 4)
      neither  156   (no audit pass at 2, no audit pass at 4)
      sum      256
  marginals:
      at TWO attempts:   audit pass = 45 + 35 = 80 ;  no audit pass = 20 + 156 = 176
      at FOUR attempts:  audit pass = 45 + 20 = 65 ;  no audit pass = 35 + 156 = 191

REQUIRED LAYOUT — a transition matrix
  ROWS    = outcome at FOUR attempts, top row "audit pass", bottom row "no audit pass"
  COLUMNS = outcome at TWO attempts, left column "audit pass", right column "no audit pass"
  Cell placement (row, column):
      (four=pass, two=pass) = 45  "retained"
      (four=pass, two=fail) = 20  "rescued"
      (four=fail, two=pass) = 35  "displaced"
      (four=fail, two=fail) = 156 "neither"
  Row totals (right edge):  four=pass -> 45+20 = 65 ;  four=fail -> 35+156 = 191
  Column totals (bottom):   two=pass  -> 45+35 = 80 ;  two=fail  -> 20+156 = 176
  Grand total: 256.
  This reading matches the prose ("freeze the first two attempts and append two more … rescues 20 and
  displaces 35") and keeps all four transition names visible.
Keep: the colour coding (accent #7c3aed = displaced, green #22c55e = retained, blue #3b82f6 =
rescued, muted = neither), the four-line key block, the "No audit pass includes abstentions." note,
viewBox width 360, and all font sizes >= 12.
Update the <desc> to state the transition reading (outcome at two attempts versus outcome at four).
Put the axis titles where they cannot be misread: label rows "four attempts" and columns "two attempts"
explicitly (e.g. a rotated or leading axis label), not just as two floating headers.

======================================================================
DEFECT 2 — hero.svg: DOES NOT READ. Rebuild it.
======================================================================
Round 1 renders as a generic document with a corner fold and a bracket. It fails to communicate the
idea and the "two booking blocks touching at one seam" is invisible.

What it must read as, left-to-right or top-to-bottom, as a restrained editorial still life:
  (a) A CODE REVIEW TRAY: a shallow, open, rectangular tray/plate seen in perspective — draw it as a
      horizontal plate with a raised back lip and a visible front edge, so it reads as a receptacle
      holding something, not a page.
  (b) Resting IN the tray: a THIN narrow PATCH strip (a short horizontal bar, clearly narrower than
      the tray). On that strip, ONE equality glyph "=" where exactly one of its two bars is a
      punched-out hole (draw the bar as negative space / a slot cut through the strip). This is the
      smaller patch that was chosen for review. Muted, low-emphasis, near-monochrome.
  (c) BELOW the tray, offset and lower: a DISCARDED SHEET, clearly larger than the patch, drawn with
      the site accent #7c3aed. On the sheet, an equality glyph "=" with BOTH bars punched out as holes.
      (d) At the lower part of that sheet: TWO ADJACENT BOOKING BLOCKS — two rectangles of unequal
      width sharing exactly ONE vertical edge, with a single visible seam line between them. The
      seam must be visually obvious (a crisp 1.5px accent line), and the two blocks must be
      unmistakably touching at that one seam, not overlapping and not gapped. Label them only with
      abstract blocks, no words needed, or at most a tiny "10:00" tick at the seam.
Composition rules:
  - Hero is wide: viewBox 0 0 1200 420 is fine (it is a hero, scaled down, and it carries NO text,
    so the 360px font floor does not apply — keep it word-free).
  - CENTRAL-CROP SAFE: all meaningful marks inside x ∈ [300, 900] and y ∈ [60, 360], so a 1:1 and a
    1.91:1 social crop both keep the mark intact. State the safe box in MANIFEST.
  - Restraint: flat geometric shapes, 1.5px strokes, no gradients beyond flat fill-opacity, no
    shadows, no glows, no UI chrome, no robots.
  - Hierarchy must be legible at a glance: the tray+patch = quiet/muted; the discarded sheet = accent
    and visually the largest element. The eye should read "something small was kept, something
    complete was thrown away".
  - The hero MUST be understandable with no words. Do not add lettering.

VERIFICATION YOU MUST DO AND PRINT
1. Parse every SVG you write (xml.etree) and rasterize it; quote the commands and their output.
2. For fig3: print the rebuilt matrix with all four cells, both row totals, both column totals, and
   assert 45+35+20+156 == 256 and that each marginal equals its arithmetic sum.
3. For hero: print the bounding box of each of the four elements (tray, patch strip, sheet, the two
   booking blocks) and assert every one lies inside the stated central-crop safe box.
4. Confirm fig1.svg and fig2.svg are byte-identical to before you started (print sha256sum before and
   after — capture the "before" digests at the very start of your run).
5. State the final viewBox and dimensions of both changed files.

Report: what you changed, the printed verification output, and any judgement call you made.
