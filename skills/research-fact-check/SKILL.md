---
name: research-fact-check
description: Challenge a research article against its original sources, calculations and competing explanations. Use for prepublication review, disputed claims or a new evidence revision in an rmax.ai commission.
---

# Research fact-check

Identify the exact draft revision and [workspace](../../docs/researchctl.md). Record the review date, scope, reviewer relationship to the author and materials actually accessed. Preserve prior review history in `review.md`. If asked for read-only feedback, return findings in chat.

1. Read the article before relying on its register. List consequential factual, numerical, causal and comparative claims, including captions and unlinked assertions. Run `scripts/researchctl claims check -w <workspace>`. Reconcile that inventory with registered statements.
2. Reopen primary sources. Verify dates, units, selection, denominator, uncertainty, revisions and context against the actual passage. Check whether sources repeat the same underlying observation. Mark unavailable material unresolved.
3. Independently recompute quantitative examples from inputs. Test a boundary case and check dimensional consistency. Challenge proxy substitutions, selection effects, alternative causal paths and generalization beyond the study population.
4. Compare the argument with the charter and prior notes. For each prediction identify what would count against it and distinguish a failed test from an underpowered one.
5. Record a finding per issue with location, evidence ID or missing support, severity, conclusion and proposed correction. Distinguish corrected findings from open ones. Give a disposition and explain what would change it. Block a positive verdict for unresolved material claims.

Run `scripts/researchctl review -w <workspace>` and report its mechanical result separately. An author self-check cannot supply independent approval. Leave publication and changes to the draft to the authorized workflow.
