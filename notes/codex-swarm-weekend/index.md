---
title: "Building a Codex Swarm in a Weekend: What Broke"
slug: codex-swarm-weekend
description: "Two sockets were enough to demonstrate parallel Codex turns. Lost replies and failed checks showed when the runner had to withhold work."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-14
updated: 2026-12-14
tags: [Codex, agents, orchestration, ForgeQueue]
reading_time: "5–7 min"
canonical_url: https://rmax.ai/notes/codex-swarm-weekend/
license: "CC BY 4.0"
---

# Building a Codex Swarm in a Weekend: What Broke

On Saturday, the author started two Codex listeners on one host to see whether one account could steer a turn running under the other. The first attempt failed because the author sent plain JSON. After a WebSocket upgrade ([RFC 6455](https://www.rfc-editor.org/rfc/rfc6455)), the author started a turn, asked for one word, then steered the turn toward another. The corrected word came back.

Within hours, the experiment had raised a harder question. Which work could the coordinator safely keep after a worker went silent? [Weekend experiment record](evidence/#monday)

**The weekend exposed three decisions a coordinator must make when workers code in parallel.** Which reply counts when a worker changes its answer? Which changes should the coordinator withhold after a failed check? How much work can an operator recover while the outcome of one turn remains unknown?

![Editorial illustration: five dark conduits approach a violet-lit inspection gate where one channel breaks into darkness while two solid machined blocks sit verified on the far side](figures/hero.jpg)

*Figure 1 — Parallel work pauses at the acceptance boundary until verified artifacts can move forward.*

## Which reply counts

Two replies in the first five-worker batch failed an exact-match check. The original replies are unavailable, so the cause remains unknown.

In a second batch, two workers emitted the initial word before producing the corrected answer. All five final replies matched.

An instrumented run returned five correct final replies in 5.30 seconds and reported 209,751 tokens, including 103,680 cached input tokens. The timing describes this one-word workload on the tested setup. [Steering measurements and scope](evidence/#monday)

Five workers then reviewed the runner proposal concurrently. Several raised the same question. If a reply went missing, how could the coordinator tell whether the worker had started?

The first runner recorded its intent to dispatch each turn. If the outcome remained unknown, the runner skipped synthesis. [Runner and fault-test evidence](evidence/#monday)

A WebSocket carries frames, not commitments. The protocol defines the upgrade handshake and message framing; delivery, correlation and retry semantics have to be built above it. The batch data raises the question the protocol cannot answer: which reply counts as the work. Distributed systems have a standard answer. Exactly-once delivery does not exist at the transport layer: Kafka’s design notes observe that a producer which loses a response cannot know whether its write committed, so retries yield at-least-once unless idempotency is added. [Kafka design: message delivery semantics](https://kafka.apache.org/44/design/design/) AWS’s idempotency guidance recommends a caller-supplied request identifier recorded atomically with the work. [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-apis/) Recording dispatch intent is that identifier. Withholding synthesis is the acknowledgement.

A timeout cannot distinguish a crashed worker from a slow one, which is why failure detection is modeled as unreliable rather than definitive. [Chandra and Toueg, 1996](https://doi.org/10.1145/226643.226647); [Fischer, Lynch and Paterson, 1985](https://doi.org/10.1145/3149.214121) A missing reply is a suspicion, not a failure verdict. The outcome stays unknown until something better arrives.

The pattern is orchestrator-workers with parallel sampling in place of a single reply. [Schluntz and Zhang, 2024](https://www.anthropic.com/engineering/building-effective-agents); [Wang et al., 2022](https://arxiv.org/abs/2203.11171) Two findings argue against letting a worker certify its own answer. A multi-agent failure taxonomy built from 1,600+ annotated traces names inadequate task verification as one of its three failure categories, and its authors note that verification failures appear frequently even in successful runs. [Cemri et al., 2025](https://arxiv.org/abs/2503.13657) And LLMs asked to check their own reasoning without external feedback tend not to improve it. [Huang et al., 2023](https://arxiv.org/abs/2310.01798) The design response is a fresh verifier rather than a self-report.

```mermaid
flowchart TD
    D["Record dispatch intent"] --> R{"Reply arrives?"}
    R -->|No| U["Outcome unknown"]
    U --> W["Withhold synthesis"]
    W --> C["Reconcile later"]
    R -->|Yes| M{"Exact match?"}
    M -->|Yes| A["Accept reply"]
    M -->|No| X["Reject reply"]
    A --> S["Synthesize"]
    X --> S
    classDef neutral fill:#1f2937,stroke:#6b7280,color:#e6eef8
    classDef blue fill:#1e3a5f,stroke:#3b82f6,color:#e6eef8
    classDef purple fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8
    classDef red fill:#7f1d1d,stroke:#ef4444,color:#e6eef8
    classDef green fill:#14532d,stroke:#22c55e,color:#e6eef8
    class D blue
    class R,M purple
    class U,W neutral
    class C blue
    class A green
    class X red
    class S neutral
```

*Figure 2 — Which reply counts. A missing reply leaves the outcome unknown, so synthesis waits and reconciliation follows later. A rejected reply is a separate state from a missing one.*

## From parallel replies to a review branch

```mermaid
flowchart TD
    A["Two listeners"] --> B["Five concurrent steers"]
    B --> C["Parallel read-only missions"]
    C -->|Boundary| D["Isolated edits and a combined check"]
    D --> E["ForgeQueue holds the wave"]
    E --> F["Operator verifies recovered work"]
    classDef neutral fill:#1f2937,stroke:#6b7280,color:#e6eef8
    classDef blue fill:#1e3a5f,stroke:#3b82f6,color:#e6eef8
    classDef purple fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8
    classDef red fill:#7f1d1d,stroke:#ef4444,color:#e6eef8
    classDef green fill:#14532d,stroke:#22c55e,color:#e6eef8
    class A,B neutral
    class C blue
    class D,E purple
    class F green
```

*Figure 3 — Weekend progression. The coordinator first checked replies, then checked whether it could accept changes into a review branch.*

An early read-only mission tested whether the runner could enforce dependencies. Two workers calculated separate products in parallel. A third waited for both results before adding them. A fresh verifier checked the sum. [Mission 160](evidence/#monday)

```mermaid
flowchart TD
    A["Worker 1 edits file A"] --> C["Combined check"]
    B["Worker 2 edits file B"] --> C
    C -->|Pass| D["Create review branch"]
    C -->|Exit 9| E["No branch created"]
    classDef neutral fill:#1f2937,stroke:#6b7280,color:#e6eef8
    classDef blue fill:#1e3a5f,stroke:#3b82f6,color:#e6eef8
    classDef purple fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8
    classDef red fill:#7f1d1d,stroke:#ef4444,color:#e6eef8
    classDef green fill:#14532d,stroke:#22c55e,color:#e6eef8
    class A,B blue
    class C purple
    class D green
    class E red
```

*Figure 4 — Isolated edits are judged together. Only a passing combined check produces a review branch; a deliberate failure at exit code 9 leaves none.*

The runner then let workers edit files. In one disposable mission, it assigned two different files to separate workers. After the combined changes passed a check, the runner accepted both files into an isolated review branch.

A second mission deliberately failed its check with exit code 9. The runner left no review branch. The coordinator could now distinguish a completed worker turn from a change it could accept. [Missions 211 and 226](evidence/#monday)

Before ForgeQueue, Swarm also commissioned a regression test for its own queue. An operator reviewed the test and ran the real suite. Swarm had written a test that future versions of its own queue would have to pass. [Queue regression and campaign history](evidence/#queue-regression)

ForgeQueue tested whether a disposable Rust and SQLite job queue could preserve its existing behavior through two rounds of new requirements.

During the initial campaign, the coordinator lost contact with a test author. It held the entire wave, including two usable candidates from other workers. An operator staged those candidates on a separate branch and commissioned independent black-box tests. The campaign continued without replaying the turn whose outcome remained unknown.

In a separate workload run, the disposable server restarted and consumers finished all 10,000 synthetic jobs. The run reconciled the job records after the restart. That result covers one lab workload. Recovering the two candidates from the interrupted wave still required an operator. [ForgeQueue campaign and workload artifacts](evidence/#monday)

OpenAI's account of building with Codex describes a related approach to giving agents evidence they can inspect and checks they can run. In this lab, the recurring question was which evidence remained available after a lost connection, a rejected candidate or an interrupted campaign.

## Practical takeaways

- Record intermediate replies and terminal outcomes before attributing a steering discrepancy to model failure.
- Make the first implementation demo fail on purpose. Check what a reviewer can still see after the failure.
- When an operator recovers work on a separate branch, keep the record of the held campaign. The recovery is part of the measured outcome.

## Scope and positioning

This exploratory retrospective describes a personal lab experiment for engineers building their own runners. The missions used different tasks and tool settings. The evidence documents how the coordinator handled each case and where an operator intervened. Assessing unattended reliability, general throughput or the benefit of additional workers requires controlled comparisons.

**Research question.** Across repeated disconnects on the same task set, how often could a coordinator recover independently verified sibling changes without duplicating an uncertain action or calling an operator?

## Sources

- [Experiment evidence](evidence/) records the steering measurements, mission outcomes and queue tests.
- [WebSocket Protocol, RFC 6455](https://www.rfc-editor.org/rfc/rfc6455) specifies the upgrade and transport protocol.
- [OpenAI's harness engineering report](https://openai.com/index/harness-engineering/) describes a related approach to giving coding agents systems they can inspect and checks they can run.
- [Kafka design: message delivery semantics](https://kafka.apache.org/44/design/design/) distinguishes at-most-once, at-least-once and exactly-once around ambiguous acknowledgements.
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-apis/) recommends a caller-supplied request identifier recorded atomically with the work.
- [Chandra and Toueg (1996), Unreliable Failure Detectors for Reliable Distributed Systems](https://doi.org/10.1145/226643.226647) formalises failure detection as fallible in asynchronous systems.
- [Fischer, Lynch and Paterson (1985), Impossibility of Distributed Consensus with One Faulty Process](https://doi.org/10.1145/3149.214121) shows that a crashed process is indistinguishable from a slow one.
- [Schluntz and Zhang (2024), Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) catalogs the orchestrator-workers and evaluator-optimizer patterns used here.
- [Cemri et al. (2025), Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657) builds a 14-mode failure taxonomy from 1,600+ annotated traces across seven multi-agent frameworks.
- [Huang et al. (2023), Large Language Models Cannot Self-Correct Reasoning Yet](https://arxiv.org/abs/2310.01798) shows that intrinsic self-correction without external feedback does not reliably improve reasoning.
- [Wang et al. (2022), Self-Consistency Improves Chain of Thought Reasoning in Language Models](https://arxiv.org/abs/2203.11171) samples multiple reasoning paths and selects the most consistent answer.
