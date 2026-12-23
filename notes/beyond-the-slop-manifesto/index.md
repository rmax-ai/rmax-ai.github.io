---
title: "Beyond the Slop Manifesto: Engineering Systems That Scale Verification with Generation"
slug: beyond-the-slop-manifesto
description: "A shared replay can narrow eight patches to one review, but the team still needs to count time spent fixing the replay and checking rejected patches."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-19
updated: 2026-12-23
tags:
  - verification engineering
  - code review
  - coding agents
  - software testing
reading_time: "9–10 min"
canonical_url: "https://rmax.ai/notes/beyond-the-slop-manifesto/"
license: "CC BY 4.0"
---

# Beyond the Slop Manifesto: Engineering Systems That Scale Verification with Generation

A coding agent fixes a duplicate invoice export. Seven more agents produce seven alternatives. The team has one bug, eight patches and a reviewer with half an hour. Each patch passes the existing tests. Suppose the agents come back with another eight. How many more minutes does the team owe them?

A maintainer can reproduce the failure once and run the same replay against every patch. The saving depends on how often the next result makes someone stop and investigate. A queue with one entry can still hide sixteen investigations.

![Eight candidate patches surround a single incident with two import receipts.](figures/hero.svg)

*Eight patches compete for one review decision.*

## The second export

In this hypothetical service, an export worker writes a file to a partner's inbox. The partner accepts the file. The worker loses the acknowledgement and retries. By morning the partner has imported the same invoices twice.

One candidate adds a local flag after the acknowledgement arrives. Another checks the flag under a lock. A third gives each attempt a unique identifier. All three pass a test that calls the worker twice after a successful return. That test starts the second call too late.

A reviewer could spend the afternoon comparing locking strategies. A smaller piece of work would settle the first question. A test partner records each accepted import, drops the first acknowledgement and lets the worker retry. The fixture then counts the imports the partner accepted. A test that counts local success records can pass while the partner is still cleaning up duplicates.

The team also needs a second case. An operator deliberately submits a fresh export with identical content. The partner should accept it. A patch that suppresses every repeated file by content hash looks excellent on the first case. It loses a legitimate export on the second.

The two cases give the reviewer a reason to care about the definition of a request. Which identifier survives a retry? Which event creates a new request? The answers depend on the agreement with the partner. A reviewer who knows that agreement can often settle the question before any agent writes a patch.

![A retried export E1 is imported once; a fresh export E2 with the same bytes produces a second accepted import.](figures/sequence.svg)

*Request identity separates retries from fresh exports.*

## The cost that moves to the reader

The speakers and attendees of AIE Code Summit 2026 wrote [No AI Slop: A Manifesto](https://www.slopmanifesto.com/). They ask authors to own the consequences of agent work, reserve human attention for decisions that warrant it and turn recurring mistakes into automated checks. The manifesto also suggests that a gap between the effort spent producing an artifact and the effort required to understand it signals poor work.

A five-line report that reliably reproduces a race condition can occupy a maintainer for a week. The report may be the most valuable contribution the project receives that month. The useful distinction is which part of that week the author could have spared the maintainer.

In the export case, a maintainer has to decide whether the partner can identify a logical request. Reconstructing the same timeout from eight different pull request descriptions is avoidable. The author of the change can supply one failing trace, one agreed expectation and a way to replay the failure. Every candidate can face the same question.

That distinction changes where a team spends its automation budget. Generating eight summaries would leave eight accounts of the incident to reconcile. Building one replay gives the reviewer a common observation across all eight patches.

## Review clocks measure different things

The manifesto treats the cost of review as roughly constant while generation gets cheaper. Public pull request data give a more complicated picture.

[Haoran Yu and colleagues](https://arxiv.org/abs/2606.22721) studied 11,429 reviews by 400 repeat reviewers of agent code over seven months. Comparing earlier and later reviews, they report approval rates rising from 30.1% to 36.8%. They also report a 22% decline in inline comment volume and a 3.5-fold increase in review latency. The authors interpret the pattern as consistent with habituation. A timestamp cannot tell how long a maintainer spent reading a diff. A quiet review leaves little evidence of the reasoning behind it.

[Antonio Collante and colleagues](https://arxiv.org/abs/2508.11034) studied 25,473 pull requests across 9,254 GitHub projects. They report median resolution times of nine hours for GPT-assisted pull requests and 23 hours for the comparison group. Their classification used heuristics and manual checks. Developers may have chosen when to use assistance. The observed difference could partly reflect which tasks they chose.

Both papers are cited here as observational preprints. The second compares groups of pull requests. The first follows reviewers as they gain experience with agent submissions. A team could resolve assisted changes sooner and still spend more of its working day reviewing them. A larger number of small requests is enough to produce that result.

A team interested in attention has to measure active review time directly. A team interested in customer impact also has to follow changes beyond merge. A fast approval that creates two days of reconciliation work looks cheap in either study's clock.

## One decision per incident

An engineering team can give the incident a single place in its review queue. The coordinator keeps candidate patches and run logs available behind that entry. It promotes one candidate with a short account of the decision. An unresolved disagreement can go to a human before a candidate is selected.

For the export incident, a proposed review entry might read as follows.

| Question | Evidence available to the reviewer |
| --- | --- |
| What failed? | The partner accepted an export twice after a lost acknowledgement. |
| What changed? | The worker reuses the logical export ID across attempts. A fresh request gets a fresh ID. |
| What did the fixture observe? | One accepted import after a retry. Two accepted imports for two deliberate requests with identical content. |
| What remains open? | The partner's retention period for request IDs may be shorter than the worker's retry window. |
| What decision is needed? | The service owner must establish the supported retry window before release. |

These are hypothetical observations. A real entry would link to a specific revision, fixture version, input and recorded partner events. A fresh commit invalidates the association between the patch and the earlier result. A review system that carries the green check forward can quietly defeat the entire design.

The unresolved question is material. Suppose the partner remembers an ID for one day and a recovery job can replay a request after three days. A retry on day three can produce a second import even with a stable ID. A local simulator can reproduce whatever retention rule its author supplied. The partner's actual behavior requires separate evidence.

When that evidence is unavailable, the team can hold ambiguous retries for reconciliation. That choice trades delayed exports and operator work for fewer duplicate imports. The service owner has to accept the trade. A ninth candidate has little to add.

[What an Agent Grader Can Prove](https://rmax.ai/notes/what-an-agent-grader-can-prove/) examines the limit imposed by missing observations. [The Patch You Threw Away](https://rmax.ai/notes/the-patch-you-threw-away/) examines the selection decision among candidates. The queue introduces a further question. How much work does the selection process pass to the next person, including the cost of finding a good patch that it discarded?

## What the next eight patches cost

Consider an illustrative budget for eight candidates. A maintainer spends six active minutes on each independent review. That costs 48 minutes. In a second workflow the maintainer spends 18 minutes preparing a shared replay, ten minutes reviewing one finalist and six minutes auditing a rejected candidate. The total is 34 minutes. The difference is 14 minutes for this incident.

The arithmetic gives the team a break-even point. With ten minutes for the finalist and six for the audit, the shared replay can consume 32 minutes before the two workflows tie. If a specialist spends another 20 minutes correcting the fixture on top of the original 18, the second workflow costs 54 minutes. The corrected workflow costs the team six more minutes overall, and 20 minutes of that workflow fall on the specialist.

![Three bars sum to 48, 34 and 54 active minutes. The shared workflow adds a 20-minute specialist correction.](figures/budget.svg)

*Illustrative labour per incident, including specialist time.*

Now let the audit grow with the pool. The maintainer spends the same 18 minutes preparing the replay and ten reviewing the finalist. For every eight rejected patches, or part thereof, the maintainer picks one at random and spends six minutes checking the rejection. With a single candidate there is nothing to audit. Assume each pool yields one finalist and the replay runs unattended.

| Patches | Review every patch (min) | Rejections audited | Shared replay, review and audit (min) |
| ---: | ---: | ---: | ---: |
| 1 | 6 | 0 | 28 |
| 4 | 24 | 1 | 34 |
| 8 | 48 | 1 | 34 |
| 16 | 96 | 2 | 40 |
| 32 | 192 | 4 | 52 |

Going from eight patches to sixteen costs another 48 minutes of independent review. The shared workflow adds six minutes for a second audit. The maintainer already did the hard part of arranging for the partner to accept a file and lose the acknowledgement. The next eight patches can all fail in exactly that spot without anyone having to reconstruct the incident.

That leaves 42 minutes of room for surprises. If three of the extra patches hang in the fixture and each takes 15 minutes to diagnose, the next eight cost 51 minutes. The shared workflow still wins on the total at sixteen patches, 85 minutes against 96. On the last eight alone, it cost three extra minutes.

The audit rule is a guess. A reviewer who samples two of fifteen rejections can easily miss the only working fix. And a team that usually reviews one patch in six minutes has little reason to celebrate spending 40 minutes on sixteen. What did those extra attempts fix?

Machine costs belong in a separate column. Running an integration suite eight times can exhaust a shared runner pool and delay unrelated changes. A coordinator can run the incident replay first, reserve expensive checks for survivors and stop generating candidates when further attempts have little expected value. The team should record runner minutes and waiting time even if a subscription hides the marginal price of generation.

## A pilot that could reject the proposal

Take twelve historical bugs with independent regression cases. For each bug, freeze the repository before the fix and withhold the regression case from agents, replay authors and reviewers. Generate sixteen patches, shuffle them once and keep the first one, the first eight and all sixteen as three pools. Every patch available at eight is still available at sixteen.

Give each pool to two reviewers. One follows the team's usual triage process and can stop early. The other gets one finalist, the replay evidence and any unresolved assumptions, then audits rejections under the sampling rule above. Either policy can decline every patch. Record how many patches each policy actually examines.

Six reviewers can each see every bug once. Rotate the six assignments across bugs so each reviewer tries every combination twice. That makes 72 sessions. At an average of half an hour each, that would take 36 person-hours. Let the clock run on longer reviews so the budget estimate cannot hide the extra work.

For each bug, add up active minutes across contributors at each pool size. Charge each shared workflow the full cost of preparing the replay once, even if the lab reuses it across sessions. Include fixture repairs and time spent investigating odd results. Keep the evaluator's research time separate.

An independent evaluator runs the withheld case on every patch. Report bugs resolved, broken patches accepted and missed fixes at each pool size. Count a missed fix whenever a pool contained a passing patch and the policy selected a failing one or declined them all.

Compare the extra minutes each policy needed to go from eight patches to sixteen on the same bug. If the shared replay costs as much extra time as ordinary triage, the smaller queue bought no advantage on those eight. Then compare each policy with its own one-patch result. Even cheap extra attempts need to resolve more bugs to justify the work. Report any increase in false acceptances alongside those gains. Twelve bugs can expose a bad trade and still leave rare failures unseen.

## Practical takeaways

- Compare the time spent on the next eight patches with the number of additional bugs they resolve.
- A replay gains diagnostic value when a second case defeats an easy but incorrect fix.
- Active review time, queue delay and downstream repair work belong in separate measurements.
- Auditing rejected candidates gives the team a chance to discover when its selection rule hides a working fix.

The export incident has a useful stopping point. Once the remaining uncertainty concerns the partner's retention policy, the next unit of work is a conversation with the partner. A well-designed coordinator knows when to leave the remaining generation budget unspent.

## Positioning

This note extends the rmax.ai work on verification engineering to the allocation of human review time across competing patches.

## Status and scope

This personal lab note describes a proposed experiment. The export service, traces and time budgets are illustrative. The lab has yet to run the comparison. Passing a local replay establishes behavior within that fixture. Production delivery guarantees depend on the partner agreement and operational evidence.

## References

1. AIE Code Summit speakers and attendees. [No AI Slop: A Manifesto](https://www.slopmanifesto.com/). AIE Code Summit, 2026.
2. Haoran Yu et al. [Habituation at the Gate: Rising Approval and Declining Scrutiny in Human Review of AI Agent Code](https://arxiv.org/abs/2606.22721). arXiv preprint, 2026.
3. Antonio Collante et al. [The Impact of Large Language Models (LLMs) on Code Review Process](https://arxiv.org/abs/2508.11034). arXiv preprint, 2025.
