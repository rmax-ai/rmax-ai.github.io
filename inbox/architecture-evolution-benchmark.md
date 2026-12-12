---
title: "What Can a Coding Agent Still Change After 100 Tickets?"
slug: architecture-evolution-benchmark
description: "A proposed benchmark compares five software architectures by tracking which changes agents can still deliver after months of accumulated edits."
author: Max
site: rmax.ai
section: notes
type: essay
status: draft
date: 2026-12-12
updated: 2026-12-12
tags:
  - software architecture
  - coding agents
  - longitudinal evaluation
  - vertical slices
reading_time: "6–8 min"
canonical_url: "https://rmax.ai/notes/architecture-evolution-benchmark/"
license: "CC BY 4.0"
---

# What Can a Coding Agent Still Change After 100 Tickets?

A coding agent can pass every test for a new feature and leave the next change harder to make. A proposed longitudinal benchmark measures that cost by carrying each accepted patch into the next task. The hypothesis is that software organized around independently changing capabilities will preserve more of an agent’s ability to deliver working changes as the repository evolves. A practical test is whether a fresh agent can replace one capability without editing its consumers.

## The second copy of the price

Consider a hypothetical equipment rental service. A customer returns a camera late. The rental agreement caps the late fee at the deposit. An agent adds the cap to the return handler, writes a test and submits a working patch.

Three weeks later another agent adds a fee preview to the booking screen. The return handler loads a rental, calculates the fee, closes the agreement and writes a ledger entry. Calling it from the preview would close an active rental. The agent copies the calculation.

Both tickets pass. Both calculations are correct.

The next policy change exempts the first hour of delay on weekends. An agent finds the original calculation and updates it. The preview still charges for the hour. The customer now sees a different amount from the one recorded at settlement.

Which patch caused the defect?

The third patch exposed the discrepancy. The second created two independent places where a single policy could change. The first made using that policy inseparable from closing a rental. A benchmark starting from a fresh repository for every ticket can miss the entire sequence.

[When Coding Agents Discard Working Patches](https://rmax.ai/notes/the-patch-you-threw-away/) examines what happens to candidate patches within one task. The next question concerns the candidate that survived. What work did it leave behind?

## Where a feature ends

[Jimmy Bogard’s description of vertical slices](https://www.jimmybogard.com/vertical-slice-architecture/) groups the code for a request around the use case it implements. For the rental application, the return feature can keep its input validation, persistence, business decision and examples together. An agent investigating a rejected return has a plausible place to start.

The price example exposes a weakness in a literal reading of that advice. Preview and settlement are separate requests. The amount owed belongs to one agreement. Splitting the software at every endpoint would give the same rule two owners.

One possible design gives pricing a small operation that accepts an agreement, a return instant and the applicable policy version. It produces an amount and an explanation. Preview can display the result. Settlement can record it. Neither caller needs to know whether the grace period lives in a table, a formula or a versioned policy file.

The important design choice is which facts must change together. Two customers may see different explanatory wording in an email and in the product. The two displays can evolve independently. Two calculations of the same contractual charge have a much stronger obligation to agree.

This distinction also changes how duplication should be evaluated. Counting repeated lines would penalize both cases. A change to the weekend rule reveals the cost of duplicating an authoritative decision. A change to the email wording reveals the cost of forcing unrelated displays through one abstraction.

## A serious alternative to vertical slices

A predictable layered system can be easy for an agent to navigate. The validation code always lives in one place. Every operation crosses the same set of boundaries. A change to error reporting may require a single edit shared by the entire product. In an application with dozens of independently implemented features, the same change could require dozens of edits.

[OpenAI’s account of harness engineering](https://openai.com/index/harness-engineering/) describes fixed layers inside business domains and automated checks on dependency direction. That combination matters. A team can choose a business boundary and still impose substantial regularity inside it. The account documents an engineering practice. It does not isolate the effect of any single architectural decision.

There is also a difference between making a repository cheaper to read and making an agent more likely to finish a task. In [a controlled preprint by Priyansh Trivedi and Olivier Schmitt](https://arxiv.org/abs/2605.20049), cleaner variants reduced token use and file revisits without changing the pass rate across 660 Claude Code trials. The study held architecture and dependencies constant. Its result leaves the architecture question open and gives a good reason to score cost and correctness separately.

A system that saves context on every request but occasionally miscalculates a refund has a trade-off that a token chart cannot resolve.

## Five versions of one product

The proposed experiment starts with five implementations of the same rental service. All five must pass a common suite covering the public interface, historical records, errors and side effects. An independent reviewer checks that each is a credible example of its style. A deliberately awkward baseline would make the comparison worthless.

| Version | Organization | Question |
|---|---|---|
| A | Global controllers, services and persistence | How far does a familiar layered design carry the agent? |
| B | Global use cases with ports and adapters | Does reversing dependency direction help? |
| C | Capability packages with colocated tests | Does grouping code by change help? |
| D | The same starting code as C with enforced boundaries | What does mechanical enforcement add? |
| E | Standalone applications with owned stores and consumer contracts | What does stronger independence cost? |

Each version runs on one host. A separate network service for every capability would introduce another experiment about latency, deployment and partial failure. Version E already changes several properties at once. If it wins, follow-up trials have to separate the effects of executable contracts, independent startup and data ownership.

The main comparison is C against A. The comparison between C and D asks a different question. A convention can help the first agent find a feature. A check can prevent the fiftieth agent from quietly routing around it.

## The repository remembers

Each trajectory contains 100 scheduled changes. Every ten-ticket block mixes local features, repairs, migrations, integrations, cross-cutting rules and a performance or dependency change. Matched runs receive the same sequence and budgets. Each ticket starts a fresh conversation so that knowledge must survive in the repository and its approved documentation.

A separate evaluator checks the submitted patch against the requested behavior, the active requirements from earlier tickets and the relevant architectural rules. A passing change advances the code and data together. A failed change restores both. A ticket that intentionally changes a prior requirement also changes the evaluator’s ledger of active requirements.

That last detail prevents an old test from freezing the product forever. If an agreement originally charged for the first late hour, a new grace period should retire the conflicting expectation for eligible agreements. Historical agreements may still require the original rule.

Rollback introduces a subtler measurement problem. Suppose one version fails to implement deposits. It may now face a simpler codebase than a version that implemented deposits correctly. A later ticket asking for a deposit refund could be impossible in the first version.

The proposed score counts that blocked refund as undelivered work. A second view reports success among eligible tasks, and matched probes compare equivalent states. If the two views disagree, the report can show how much of the gap came from an early failure.

The primary outcome is the share of the final twenty scheduled changes delivered successfully. Each complete history contributes one observation. Twenty late tickets that inherit the same earlier mistake are related observations. Treating them as independent would overstate the precision of the result.

## The replacement test

At fixed checkpoints, a disposable copy of each repository loses its pricing implementation. The replacement agent receives the public contract, historical examples, compatibility obligations and a fixed budget. The consumers remain frozen.

A candidate can return the right number and still fail. It may round differently for older agreements, emit a second credit on retry or require a caller to provide information that the previous implementation derived internally. The evaluator compares responses, persisted state and recorded effects. It also checks that the original implementation can be restored with its data intact.

The time spent preparing the exercise belongs in the report. If an engineer needs two days to work out which files can be removed safely, the application already revealed something about its replacement cost.

A particularly informative result would be a system that handles everyday changes cheaply but proves expensive to replace. That would separate two properties often treated as equivalent. A feature can be easy to find while its behavior remains scattered across consumers.

## What would change the recommendation?

If a layered implementation delivers as many late changes at lower total cost, the case for reorganizing that workload around vertical slices weakens. If C and A perform similarly while D pulls ahead, automated enforcement becomes the next intervention to test. If E wins only after excluding migration labor, a team needs a credible estimate of how often replacement will occur before paying for that independence.

The first pilot is deliberately small. Five versions, ten tickets and two orders produce 100 attempts for one model. At the proposed cap of 60,000 input and output tokens combined per attempt, the ceiling is six million model tokens before separate probes. The pilot checks the grader, recovery path and task difficulty. It cannot establish how the software ages over 100 changes.

## Practical takeaways

- Trace a business rule through every caller that must agree when it changes.
- Keep a record of accepted requirements and the conditions under which they expire.
- Measure blocked work alongside passing patches and model cost.
- Rehearse replacement on a disposable snapshot and count the preparation time.

## Research status

This is an exploratory personal-lab proposal from rmax.ai. It reports no benchmark results and establishes no general ranking of architectures. The experiment is designed to test a specific engineering decision under fixed workloads and budgets.

The next time an agent delivers a correct fee calculation, the consequential question is where the next agent will have to look when that fee changes.

## References

- Jimmy Bogard. [Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/). 2018. Engineering essay.
- Ryan Lopopolo. [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/). 2026. OpenAI engineering report.
- Priyansh Trivedi and Olivier Schmitt. [Does Code Cleanliness Affect Coding Agents? A Controlled Minimal-Pair Study](https://arxiv.org/abs/2605.20049). 2026. arXiv preprint.
- Max. [When Coding Agents Discard Working Patches](https://rmax.ai/notes/the-patch-you-threw-away/). 2026. rmax.ai.
