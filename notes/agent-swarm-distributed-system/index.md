---
title: "An Agent Swarm Is a Distributed System, Not a Group Chat"
slug: agent-swarm-distributed-system
description: "A lost Codex acknowledgment shows how Swarm reconciles worker turns, SQLite records and Git review refs after a crash."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-15
updated: 2026-12-15
tags: [distributed systems, Codex, recovery, Git, SQLite]
reading_time: "5 min"
canonical_url: https://rmax.ai/notes/agent-swarm-distributed-system/
license: "CC BY 4.0"
---

# An Agent Swarm Is a Distributed System, Not a Group Chat

Swarm’s mock server read the request to start a Codex turn. Then it closed the socket without replying. The coordinator saw the connection fail. It had no turn ID to look up, and a real worker could already have begun editing. Swarm recorded one dispatch and marked the worker unconfirmed. It skipped synthesis, the step that combines worker results. [Lost-acknowledgment experiment](evidence/#dispatch-and-replay)

**Safe recovery depends on preserving what the coordinator, the worker and Git each confirmed.** A journal entry records the intent to dispatch. The worker's receipt identifies the turn. The local review branch names the commit available for review. The [weekend retrospective](/notes/codex-swarm-weekend/) traces how the first experiments raised these questions.

## What the coordinator can know

Swarm writes dispatch intent to a SQLite journal before sending the request. A start reply supplies the turn ID. A later terminal event records how that turn ended. SQLite's write-ahead log keeps committed observations available after a coordinator restart within its storage and synchronization guarantees. If the journal contains only the intent, the coordinator still needs evidence from the worker to determine whether the turn started. [SQLite write-ahead logging](https://www.sqlite.org/wal.html) · [Journal and replay evidence](evidence/#dispatch-and-replay)

A crash regression seeds the journal with a dispatch and no confirmed outcome. It calls recovery twice. On both calls the coordinator refuses to start a replacement worker. [Crash fixture](evidence/#dispatch-and-replay)

A separate probe tested retries at submission. Matching submissions with the same idempotency key returned the same campaign ID. That key lets a caller retry a submission without creating a second campaign. A retry of a turn start can duplicate the turn itself, so the coordinator needs evidence about that specific turn. [Submission probe](evidence/#dispatch-and-replay) · [AWS Builders’ Library on idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

## Ownership ties each edit to an attempt

Workers in an implementation campaign have assigned files and isolated workspaces. The coordinator combines their changes into one candidate and tests the resulting tree before advancing a local review branch. The candidate gives recovery a specific commit to inspect, while unfinished edits stay in worker workspaces. [Review-branch evidence](evidence/#review-branch-publication)

In campaign 1626, the coordinator had a candidate and a confirmed acceptance failure. An explicit recovery request resumed the same thread in the same workspace with a new turn ID. The repaired candidate passed the combined check, and the coordinator recorded one milestone. It refused a second recovery request. [Live recovery records](evidence/#live-recovery)

In campaign 1357, an interrupted socket left a turn unconfirmed. An operator preserved verified work from another worker and left the disconnected turn unresolved. [Live recovery records](evidence/#live-recovery)

## When Git moves before the journal

Publishing the tested candidate on a review branch writes to both Git and SQLite. The coordinator pins the candidate and records the intended update before moving the Git ref. Git can require the ref to match the expected previous value before applying the update. A crash after that update can leave Git pointing to the candidate with the SQLite milestone still missing.

Recovery reads both stores. Under the recovery protocol’s assumptions, a ref that points to the recorded candidate confirms that Git already advanced the local review branch. The coordinator can record the milestone. If the ref holds an unexpected value, the coordinator holds the campaign for reconciliation. [Git ref update documentation](https://git-scm.com/docs/git-update-ref) · [Publication crash fixture](evidence/#review-branch-publication)

```mermaid
flowchart TD
    accTitle: Recovery of a local review branch
    accDescr: Recovery compares the review ref with the recorded publication intent. The intended candidate leads to a milestone record. The expected prior value permits a guarded update if prerequisites hold. An unexpected value holds the campaign.
    I["Read intent and review ref"] --> R{"Where does the ref point?"}
    R -->|Intended candidate| M["Record milestone"]
    R -->|Expected prior value| U["Check prerequisites and update ref"]
    R -->|Unexpected value| H["Hold campaign"]
    U -->|Update confirmed| M
    classDef neutral fill:#1f2937,stroke:#6b7280,color:#e6eef8
    classDef blue fill:#1e3a5f,stroke:#3b82f6,color:#e6eef8
    classDef purple fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8
    classDef red fill:#7f1d1d,stroke:#ef4444,color:#e6eef8
    classDef green fill:#14532d,stroke:#22c55e,color:#e6eef8
    class I blue
    class R purple
    class M green
    class U neutral
    class H red
```

*Figure 1 — Recovery compares the recorded candidate with the local review ref. When they match, recovery records the milestone without advancing the ref again. The expected prior value can also be an absent ref.*

## Practical takeaways

- Journal dispatch intent, the start receipt and the terminal outcome separately.
- Bind edits to an attempt and an isolated workspace. Verify the combined tree before exposing a review ref.
- Reconcile an unknown turn with its original worker before launching a replacement.
- Pin the candidate and compare the journal with the review ref before retrying publication.

## Scope and positioning

This exploratory note documents a personal lab coordinator backed by SQLite and local Git. The crash fixtures isolate selected failure windows. The publication model covers one milestone and assumes atomic Git operations, durable state and a retained candidate. Eventual completion also depends on recovery continuing and competing changes ceasing. Remote pushes, external side effects and loss of either store fall outside the experiments. [Model scope and assumptions](evidence/#review-branch-publication)

**Research question.** Under identical injected disconnects, how would a policy that checks durable worker receipts compare with one that holds the campaign, measured in ambiguous starts resolved and duplicate starts?

## Sources

- [Swarm recovery evidence](evidence/) records the fixtures, live campaign outcomes and publication model assumptions.
- [SQLite write-ahead logging](https://www.sqlite.org/wal.html) describes the local journal and synchronization behavior.
- [Git ref updates](https://git-scm.com/docs/git-update-ref) documents guarded updates using the expected old object ID.
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) describes recording caller intent at the boundary where a retry can repeat an effect.
