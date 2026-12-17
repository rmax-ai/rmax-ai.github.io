# Fact-check and editorial review · 16 December 2026, updated 17 December 2026

**Disposition.** Draft approved for publication by the operator on 17 December 2026 after four independent review rounds. This is an author-side check. The strongest unverified statement is the central forecast itself. The essay labels it as a testable proposition.

**Revision 17 December 2026.** Section 11 moved from seven quantitative predictions with decision thresholds to three directional industry forecasts. The retired protocol is not preserved in the dossier. It remains available in the git history. The evidence register, the outline and the backlog were updated to match.

Independent reviews on `gpt-6.3-astra` at medium effort returned BLOCK on four passes. Round 2 assessed the forecast replacement. Rounds 3 and 4 were confirmation passes that checked the previous round's fixes. Each pass confirmed some fixes and found new defects. Every blocking finding is applied in this branch: five in round 2, five in round 3 and five in round 4. The PR carries one comment per round, with the finding and the fix for each.

The findings moved from prose defects to epistemic ones. Early rounds found long sentences, unsupported superlatives and terms used for two things. Later rounds asked whether each forecast can be falsified, whether a claim matches its register row, and whether a dossier file describes the article correctly.

## Checks and counterarguments

| Risk | Finding and editorial decision |
|---|---|
| Merge growth mistaken for delivery | A03 says May and September 2026, daily monorepo merges. CI checkouts have a different denominator. Remove any multiplier for productivity. A faster fleet could reflect demand, headcount or smaller changes. |
| Circular verification | A02 infers user expertise and success from the same session. Preserve this qualification adjacent to the estimate. A10 distinguishes best-of-k and repeated reliability. Neither establishes survival after deployment. |
| Staff displacement | A04 reports shares. Absolute employment can grow while the junior fraction falls. Training recommendations are proposals. No staffing forecast. |
| Selection of unusually successful projects | The Rust migration and compiler have prior implementations. A reference can reproduce historical defects and shadow workloads can omit rare clients. Show a deliberately different policy problem. |
| Fixed review capacity assumed forever | A06 removes workflow steps, A14 automates test construction and A34 automates some proof work. Treat capacity as adjustable and price maintenance of checks. |
| Graders as ground truth | A25 compares with executable reference outcomes. An interval failing to establish improvement cannot prove no improvement. Do not equate role separation with statistical independence. |
| Productivity studies conflict | A28 randomizes allowance on familiar tasks, A30 concerns assistant access and completed tasks. A27 highlights selection and parallel work. No averaging of unlike effects. |
| Security and maintenance harm asserted broadly | A17 tests an older tool and A15 examines a short downstream exercise. No population forecast for defects, breaches or maintenance burden. |
| Quality proxy becomes a target | A surviving release is a provisional observation. Audit quiet approvals and rejected work, report pending and abandoned cohorts, keep value separate. |
| Confusion over costs | At 60 visits, 48 good and 12 bad attempts imply 45.6 good approvals, 1.2 bad approvals and 13.2 total rejects. At 120 visits and a = .30, 24 bad attempts yield 7.2 escapes. Incremental benefit $4,560 divided by six equals $760. A stable rejected stream requires eventual re-entry and enough demand. |
| Unsupported authority | Verification Engineering is a proposed organizational responsibility. No evidence here establishes a broadly adopted job family or superiority to an existing quality, SRE or security team. |

## Prior work and contribution

The [2027 charter](https://rmax.ai/research/charter/) (v1.1, 2026-12-14) places Verification Engineering and Agent Evaluation Engineering together under Verification & Evaluation. Agent Workflow Engineering maps to execution and recovery in Agent Systems & Coordination. Knowledge & Evidence Engineering handles record validity. These are complementary research questions.

| Publication and date | Existing argument | What this essay adds |
|---|---|---|
| [AI-Native SDLC](https://rmax.ai/notes/ai-native-sdlc-proposal/) 2026-03-03 | Start with obligations and layered checks | Track queue visits and price the decision to move a check downstream |
| [Evidence-Carrying Changes](https://rmax.ai/notes/evidence-carrying-changes/) 2026-07-13 | Bind a claim to risk-calibrated evidence | Invalidate evidence after a cache change and count repeat assessments |
| [New Scarcity](https://rmax.ai/notes/new-scarcity-software-engineering/) 2026-07-24 | Constraints migrate | Compare queue growth with and without a reference within one service |
| [Year One](https://rmax.ai/notes/rmax-ai-year-one-from-agents-to-verified-work/) 2026-11-24 | Audit category totals differ by five | Link each attempt record to its intended outcome |
| [Verification Frontier](https://rmax.ai/notes/the-verification-frontier/) 2026-12-09 | Checkability differs across domains | Hold the service fixed and change the type of claim |
| [The Patch You Threw Away](https://rmax.ai/notes/the-patch-you-threw-away/) 2026-12-11 | Alternatives compete for limited attempts | Include repair visits in the next day's capacity |
| [What Is a Failed Experiment Worth?](https://rmax.ai/notes/what-is-a-failed-experiment-worth/) 2026-12-12 | Diagnostic information can survive failure | Retain protected variants and calculate reuse across changes served |

## Open checks before publication

All eight commissioned Anthropic texts were read, including the full trends PDF. The second pass corrected interview sampling, distinguished end-of-build evaluation from a single QA round and added the matched GitHub study cited by the employment report. Recheck mutable links and proof scope at publication. A09 is an indexed lead only. A15, A21 and A22 have publisher access restrictions in direct automated retrieval and were checked through indexed material. The website publishing workflow, HTML rendering, canonical URL activation and independent publication approval are deferred. The draft date is the review cutoff.

Two items stayed open at the operator's decision. The six desk figure variants carry text below 12 px if they render at a 390 px viewport. The article links the 360-unit variants, so the risk is conditional. The H1 uses title case and two section headings open with questions. The two house baseline notes also use title-case H1s. Neither item is a defect the review could settle without the operator.
