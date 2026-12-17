---
name: evidence-register
description: Build, extend or audit a claim-evidence register for an rmax.ai research draft. Use when tracing statements to primary sources, recording limitations, or revising claims after a source changes.
---

# Evidence register

Work in the requested staging directory. Use [the register format and examples](../../docs/researchctl.md). Preserve existing IDs so earlier reviews remain intelligible.

- Split compound claims when their support, population or confidence differs. Add one A row per source-backed statement in `evidence.md`. Reusing a URL is expected. Record the original publication date and later revisions separately from access time. Use undated only when the date cannot be established.
- Read the primary material. Record a precise passage locator and the relevant observation, including units, population, dates, denominator and uncertainty when available. Mark paraphrases and keep quotations brief. For restricted or missing evidence, describe access limits and lower confidence or withdraw the claim.
- Distinguish confidence in what a vendor reported from confidence in the claimed effect. Record nonrandom selection, missing outcomes, conflicts of interest and dependent evidence. Use H for strong direct support, M for qualified support and L for weak or partial evidence.
- Link each inference, hypothesis, model or prediction to the A IDs that motivate it. Record assumed numbers as assumptions. Give predictions an observable failure condition. A source motivating a prediction supplies no empirical validation of its threshold.
- Use matching inline URLs in the draft. When a source changes, follow its IDs into derived rows and the draft, preserving differences and recheck decisions in the review. A changed digest alone cannot establish a semantic change.

Run `scripts/researchctl sources audit -w <workspace>`, then `scripts/researchctl claims check -w <workspace>`. Resolve structural errors without inventing evidence. Report remaining semantic gaps to the reviewer.
