---
title: "After the Software Singularity: The Verification Bottleneck"
slug: after-the-software-singularity-the-verification-bottleneck
description: "A proposed test of whether additional review capacity increases correct acceptances in agent-assisted engineering."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-23
updated: 2026-12-23
tags:
  - AI engineering
  - software verification
  - agent evaluation
reading_time: "6–8 min"
canonical_url: "https://rmax.ai/notes/after-the-software-singularity-the-verification-bottleneck/"
license: "CC BY 4.0"
---
# After the Software Singularity: The Verification Bottleneck

A coding agent can finish a patch in minutes. The team may still need a day to decide whether two attempts at the same request can charge the customer twice. That delay could come from a busy reviewer, a missing test, or a decision about what counts as a duplicate. Each calls for a different intervention. A team can test whether review capacity limits delivery by holding the candidate patches constant and varying the number of review workers.

![Four candidate patches fan out from one request and converge on a single receipt.](figures/hero.svg)

*Several attempts converge on one accepted request.*

## The roadmap that lasted a month

In [We are entering the software singularity](https://borischerny.com/ai/2026/12/21/software-singularity.html), Boris Cherny describes what happened to six-month roadmaps on the Claude Code team. The first took four to six months to complete. The next took two to three. A subsequent one took a month. The team stopped making long-term roadmaps. It agreed on goals and an approach, then left execution to individuals and smaller teams.

There is a measurement problem in that story. A roadmap has no standard unit of work. Its contents can change as a team learns which problems are worth solving. The striking observation is that the team changed how it planned. The anecdote gives another organization little basis for estimating its own speedup.

A broader result puts some distance between writing and shipping. In the September 2026 revision of [NBER Working Paper 35275](https://www.nber.org/papers/w35275), Mert Demirer, Leon Musolff and Liyuan Yang combine AI usage telemetry with data on more than 500,000 GitHub developers. Their matched event study estimates cumulative effects associated with autonomous coding agents of **+240% for commits, +80% for projects and +30% for releases**. These estimates cannot identify which production constraint accounts for the difference. They do not isolate verification.

Those percentages have different baselines. Dividing 30 by 240 would give a ratio of estimated changes. It would tell us nothing about the share of additional commits that reached a release. A release can contain one commit or a thousand. The study estimates aggregate changes and does not trace individual requests through a delivery funnel. A team that deliberately releases once a week could deliver more functionality without changing its release count.

What would evidence for a verification bottleneck actually look like?

## One change, three clocks

Consider a hypothetical service that creates a charge and records the result against a request key. A client loses the response and retries. The service must return the original result without issuing a second charge.

An agent adds a lookup before the charge. The sequential retry test passes. Two concurrent requests can still both observe an empty record before either writes a result.

An engineer adds a test that pauses both requests after the lookup, then lets them proceed together. The test counts calls to the simulated payment provider. Two calls expose the race even if the database ends up with a single row. The simulated provider records each call separately. Whether a real provider would accept both charges depends on its own handling of duplicate requests.

![Two concurrent attempts each read an empty record and call the simulated provider, while one final row is recorded.](figures/fig-one.svg)

*Two provider calls survive a single recorded result.*

Three clocks matter here.

1. **Waiting for a check.** The test exists, but all runners are busy. An additional runner could shorten the wait.
2. **Developing a check.** The suite only examines the final row count. A hundred idle runners would reproduce the same reassuring answer. The team needs an observation at the provider boundary.
3. **Waiting for a decision.** A retry carries the same key and a different amount. The team has yet to decide whether to reject it or return the original result. A test written now could silently turn an agent's guess into product policy.

The concurrency test covers one interleaving. A crash after the provider accepts the charge and before the service records the result remains a separate failure case. An evidence record should say exactly which behavior the test observed.

## The queue can shrink for the wrong reason

Suppose eight distinct changes arrive each hour. A review service can examine six per hour. Starting empty, with steady arrivals, no retries and no discarded work, the backlog grows by two per hour. After four hours, eight changes await review.

The team could double review capacity. It could also skip the concurrency test. Both interventions might clear the queue. Only one preserves the evidence required for acceptance.

![Pending reviews rise by two per hour from zero to eight after four hours, for eight arrivals and six reviews per hour.](figures/fig-backlog.svg)

*Illustrative: eight arrivals and six reviews per hour leave eight pending after four hours.*

A third option is to reduce duplicate work upstream. If eight candidate patches address two requests, counting each patch as a separate unit of delivered work rewards the system for competing with itself. [When Coding Agents Discard Working Patches](https://rmax.ai/notes/the-patch-you-threw-away/) examines how a selector can lose a correct candidate. The proposed measure follows the distinct request through acceptance, including requests for which every candidate fails.

That distinction changes the dashboard. Each request gets an identifier before generation begins. Every candidate, retry, review and reversal points back to it. The team counts the request once when an independent check confirms the required behavior. The cost includes all attempts.

## Review capacity can improve too

The Claude Code team's own review process illustrates how verification capacity can change. In [How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/), Anthropic describes agents checking one another's findings and engineers turning incidents and reverts into a recurring evaluation set.

That process can make future reviews cheaper. Once a team has encoded the double-charge failure, the next candidate can encounter it before a human opens the diff. The economics depend on recurrence. A check that catches a common regression can repay its authoring cost many times. A check tied to an obsolete implementation can keep rejecting correct rewrites.

Agreement among reviewers also has limits. Several reviewers looking at the same final row count can unanimously miss the second charge. An independent observation of the external effect carries more information here than another vote.

## A test that can overturn the diagnosis

A small lab could select 24 historical repair tasks with settled acceptance criteria and replay them from clean snapshots. Each task would have a known failure, a reference repair and a held-out behavioral check. The lab would exclude tasks from the evaluation set if their acceptance criteria remained disputed, recording how many it excluded. That exclusion limits the result to work with settled requirements.

The first run would generate one candidate per task and freeze the artifacts. The lab would replay the same candidates through one review worker and then four, keeping the checks, machine resources per worker and task order fixed. Reversing run order in a second pair would help expose cache effects. The held-out check would score both accepted and rejected candidates after each run. Here, correctness means passing the held-out behavioral check. Defects outside its coverage can survive.

The primary measure would be distinct correctly accepted requests per elapsed hour. Each run would start at the first arrival and end at the last review decision. The lab would count each accepted request that passes the held-out check once. Scoring would happen outside the timed interval. The paced runs would use the same arrival schedule for both worker counts. The report would also show queue time, active review time, incorrect acceptances, correct candidates rejected, and total compute cost per correct acceptance. A run with zero correct acceptances would report the count and total spend separately.

The backlog trial would require 24 generations and 96 candidate reviews, plus scoring and fixture preparation. It would measure capacity with work already waiting. A second trial would reuse the frozen candidates and repeat all four runs at the team's observed arrival rate. That would bring the total to 192 candidate reviews without additional generation.

If extra workers cut waiting time but leave correct delivery unchanged under normal arrivals, the team has little evidence for buying more review capacity. If the reviewers clear the queue while accepting the same defective patches, the next experiment should vary the checks. Comparing acceptance and deployment timestamps would show how long accepted work waits. Release schedules could help establish whether that delay reflects a scheduled release.

## Practical takeaways

- A request identifier keeps retries and competing patches out of the delivery count.
- Separate timestamps show how long work waits, how long checks run and when decisions occur.
- A held-out behavioral check can reveal whether faster review also admits more defects.
- Comparing backlog and paced runs shows whether the gain persists under the arrival pattern tested.

[The Verification Frontier](https://rmax.ai/notes/the-verification-frontier/) asks where a proposed result can be checked. The operational question comes one step later. When the next hour of engineering effort becomes available, would it buy more reliable deliveries by adding a runner, observing a missing effect, or settling a disputed requirement?

## Positioning

This note extends the rmax.ai work on verification engineering to the question of when additional review capacity helps a team accept more distinct requests correctly.

## Status and scope

This personal lab note proposes an experiment. The payment example and queue arithmetic are illustrative. The proposed comparison covers repair tasks with settled acceptance criteria. No pilot results or production performance claims are reported.

## References

- Boris Cherny. [We are entering the software singularity](https://borischerny.com/ai/2026/12/21/software-singularity.html). Boris Cherny’s Blog, 2026.
- Mert Demirer, Leon Musolff and Liyuan Yang. [Writing Code vs. Shipping Code: Productivity Effects Across Generations of AI Coding Tools](https://www.nber.org/papers/w35275). NBER Working Paper 35275, revised September 2026.
- Addy Osmani, Morgan Westlee Lunt and Qing Wang. [How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/). claude.dev, October 15, 2026.
