---
title: "I Built a Codex Swarm in a Weekend. Here’s What Broke."
slug: codex-swarm-weekend
description: "Two sockets were enough to demonstrate parallel Codex turns. Lost replies and failed checks defined the runner the experiment needed."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-14
updated: 2026-12-14
tags: [Codex, agents, orchestration, ForgeQueue]
reading_time: "5 min"
canonical_url: https://rmax.ai/notes/codex-swarm-weekend/
license: "CC BY 4.0"
---

# I Built a Codex Swarm in a Weekend. Here’s What Broke.

I started on Saturday with two Codex listeners on one host. I wanted to see whether I could steer a turn running under the other account. The first attempt failed when I sent plain JSON. A WebSocket upgrade let me start a turn, ask for one word, then steer it toward another. The corrected word came back. Within hours the question was which work I could safely keep after a worker went silent. [Weekend experiment record](evidence/#monday)

**The weekend exposed three decisions a coordinator must make for parallel coding work to be reliable.** A steering probe showed which reply to count. A failed implementation check showed which changes to withhold. A held campaign showed how much work an operator could save while the outcome of one turn remained unknown.

## Which reply counts

Two replies in the first five-worker batch failed an exact-match check. The original replies are unavailable, so the cause remains unknown. In a second batch, two workers emitted the initial word before producing the corrected answer, and all five final replies matched. An instrumented run returned five correct final replies in 5.30 seconds and reported 209,751 tokens, including 103,680 cached input tokens. The timing describes this one-word workload on the tested setup. [Steering measurements and scope](evidence/#monday)

Five workers reviewed the runner proposal concurrently. Several asked how a coordinator could tell whether a worker had started if the reply went missing. The first runner recorded dispatch intent and withheld synthesis when the outcome was unknown. [Runner and fault-test evidence](evidence/#monday)

## From parallel replies to a review branch

~~~text
Two listeners
    ↓
Five concurrent steers
    ↓
Parallel read-only missions
    ↓
Isolated edits and a combined check
    ↓
ForgeQueue holds the wave
    ↓
Operator verifies recovered work
~~~

*Weekend progression. Each step moved the acceptance boundary from messages toward a tested artifact.*

An early read-only mission tested whether the runner could enforce dependencies. Two workers calculated separate products in parallel. A third waited for both before adding them, and a fresh verifier checked the sum. [Mission 160](evidence/#monday)

The runner then let workers make changes. In one disposable mission, it assigned two different files and accepted both into an isolated review branch after the combined changes passed a check. A second mission deliberately failed its check with exit code 9 and left no review branch. The coordinator could observe completion of a worker turn separately from acceptance of its changes. [Missions 211 and 226](evidence/#monday)

Before ForgeQueue, Swarm also commissioned a regression test for its own queue. An operator reviewed the test and ran the real suite. The system had begun to generate evidence its next version would have to satisfy. [Queue regression and campaign history](evidence/#queue-regression)

ForgeQueue tested whether a disposable Rust and SQLite job queue could retain its existing behavior through two rounds of new requirements. The initial campaign lost contact with a test author. The coordinator held the wave, including two usable sibling candidates. An operator staged those candidates on a separate branch, commissioned independent black-box tests and moved forward without replaying the unknown turn. A later workload run reconciled 10,000 synthetic jobs after restarting the disposable server. That result covers one lab workload. The interrupted wave records where the operator still had to intervene. [ForgeQueue campaign and workload artifacts](evidence/#monday)

OpenAI’s account of building with Codex describes a related shift toward giving agents evidence they can inspect and checks they can run. In this lab, the recurring question was which evidence survived a lost connection, a rejected candidate or an interrupted campaign.

## Practical takeaways

- Capture intermediate replies and terminal outcomes before treating a steering discrepancy as a model failure.
- Make the first implementation demo fail on purpose. Observe what a reviewer can see after a failed check.
- Keep the held campaign record when work is recovered on a different branch. The recovery is part of the measured outcome.

## Scope and positioning

This is an exploratory personal lab retrospective for engineers building their own runners. The reported missions span different tasks and tool settings. The evidence supports the observed transitions and operator interventions. Unattended reliability, general throughput and benefit from additional workers need controlled comparisons.

**Research question.** Across repeated disconnects on the same task set, how often could a coordinator recover independently verified sibling changes without duplicating an uncertain action or calling an operator?

## Sources

- [Experiment evidence](evidence/) has the steering measurements, mission outcomes, and queue tests.
- [WebSocket Protocol, RFC 6455](https://www.rfc-editor.org/rfc/rfc6455) specifies the upgrade and transport protocol.
- [OpenAI’s harness engineering report](https://openai.com/index/harness-engineering/) describes a related approach to making systems inspectable and checks runnable for coding agents.
