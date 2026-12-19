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
updated: 2026-12-19
tags:
  - verification engineering
  - code review
  - coding agents
  - software testing
reading_time: "8–9 min"
canonical_url: "https://rmax.ai/notes/beyond-the-slop-manifesto/"
license: "CC BY 4.0"
---

# Beyond the Slop Manifesto: Engineering Systems That Scale Verification with Generation

A coding agent fixes a duplicate invoice export. Seven more agents produce seven alternatives. The team has one bug, eight patches and a reviewer with half an hour. Each patch passes the existing tests. The engineering decision is how much of that work deserves a place in the review queue. A team can keep the queue small by asking for evidence against a specific failure before a candidate reaches a human. The cost of the candidates that disappear still belongs on the bill.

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

## The cost of rejected work

Consider an illustrative budget for eight candidates. A maintainer spends six active minutes on each independent review. That costs 48 minutes. In a second workflow the maintainer spends 18 minutes preparing a shared replay, ten minutes reviewing one finalist and six minutes auditing a rejected candidate. The total is 34 minutes. The difference is 14 minutes for this incident.

The arithmetic gives the team a break-even point. With ten minutes for the finalist and six for the audit, the shared replay can consume 32 minutes before the two workflows tie. If a specialist spends another 20 minutes correcting the fixture on top of the original 18, the second workflow costs 54 minutes. The corrected workflow costs the team six more minutes overall, and 20 minutes of that workflow fall on the specialist.

![Three bars sum to 48, 34 and 54 active minutes. The shared workflow adds a 20-minute specialist correction.](figures/budget.svg)

*Illustrative labour per incident, including specialist time.*

These figures are hypothetical. The comparison assumes the first workflow really would review all eight candidates. A team that normally asks for one patch and reviews it in six minutes has a much cheaper baseline. That team needs evidence that extra attempts improve outcomes enough to pay for them.

Machine costs belong in a separate column. Running an integration suite eight times can exhaust a shared runner pool and delay unrelated changes. A coordinator can run the incident replay first, reserve expensive checks for survivors and stop generating candidates when further attempts have little expected value. The team should record runner minutes and waiting time even if a subscription hides the marginal price of generation.

## A pilot that could reject the proposal

A small lab could start with twelve historical bugs that have independent regression cases. A maintainer would freeze each repository before its fix and keep the original regression case out of the agents' context. The lab would allocate the same candidate pool to two review policies for each bug.

Under the baseline policy, a reviewer follows the team's usual triage process and can stop early. Under the proposed policy, a reviewer receives a single selected patch, replay evidence and unresolved assumptions. Both policies can decline every candidate. A separate evaluator runs the withheld cases on each selected revision and on the discarded candidates.

Two reviewers could split the twelve bugs, each seeing a given bug under only one policy. The assignment would alternate across bugs so each reviewer uses both policies. With a twenty-minute cap on each of 24 review sessions, the review budget is eight person-hours. Fixture preparation, candidate generation, adjudication and follow-up are additional costs. A solo run could establish whether the instrumentation works, although memory of earlier patches would weaken a comparison of policies.

The lab would report the number of bugs resolved under the independent checks, total active minutes across contributors, and false acceptances. It would also count cases where a discarded patch passed after the selected patch failed. An abstention stays in the denominator. The lab would record time spent repairing a faulty replay against the policy that needed it.

A policy that saves reviewer minutes by declining hard cases fails if fewer bugs get resolved. A policy that passes more broken patches fails the safety comparison. Twelve bugs can expose either failure. Even a clean pilot would leave considerable uncertainty about rare production incidents.

## Practical takeaways

- One review entry can represent an incident while retaining the complete candidate history for inspection.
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
