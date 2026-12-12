---
title: "When Coding Agents Discard Working Patches"
slug: the-patch-you-threw-away
description: "How to tell whether a coding agent failed to generate a working patch, filtered it out, or discarded it for a worse one."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-11
updated: 2026-12-12
tags:
  - AI engineering
  - automated program repair
  - software testing
  - agent evaluation
reading_time: "8–10 min"
canonical_url: "https://rmax.ai/notes/the-patch-you-threw-away/"
license: "CC BY 4.0"
---

# When Coding Agents Discard Working Patches

A coding agent can generate a working patch and still submit a regression. When a pipeline ranks passing patches by edit size, extra attempts can make a correct repair easier to find and less likely to reach review. A paired audit of accepted and discarded candidates shows where the repair was lost.

## A booking conflict

In a hypothetical booking service, a reservation ends at 10:00. Another starts at 10:00. Can they use the same room?

The booking service says no. The contract says yes. Reservations are nonempty, half-open intervals. A room becomes available at the instant a booking ends. The example assumes a common clock, no setup time and a valid start and end for each booking.

A coding agent receives the ticket. Both comparisons in the overlap check include equality.

```python
def overlaps(a, b):
    return a.start <= b.end and b.start <= a.end
```

The agent changes both comparisons to `<`. The tests pass.

The pipeline has budget for another attempt. It requests a smaller edit.

```python
def overlaps(a, b):
    return a.start <= b.end and b.start < a.end
```

The tests still pass. The regression test constructs the earlier booking first. The other tests cover a gap and an ordinary overlap. The selector prefers the passing patch with fewer changed operators. It opens a pull request.

Reversing the arguments brings the bug back.

**The agent had already generated a working patch. What evidence justified replacing it?**

[The Verification Frontier](/notes/the-verification-frontier/) examines when automated checks make discovery practical. A repair pipeline faces a further constraint. Several candidates can pass the same checks while the reviewer has time for only one.

The relevant question is how often a working repair disappears between generation and review.

## I. What another attempt buys

Repeated attempts against weak tests give an agent more chances to produce a superficially plausible patch.

That explains why the smaller patch might appear. It leaves out the decision that put it in the pull request.

In this model, the prompt, generator and tests stay fixed. Each independent attempt produces one of four equally likely outcomes.

| Patch | Change | Visible tests | Contract |
| --- | --- | --- | --- |
| A | Fix both comparisons | Pass | Pass |
| B | Fix only the second | Pass | Fail |
| C | Fix only the first | Fail | Fail |
| D | Leave both unchanged | Fail | Fail |

The probabilities are invented. The behavior of the four programs follows from the inequalities. For A, two nonempty intervals overlap exactly when each starts before the other ends. For B, a later interval supplied first can start exactly when the second ends and still satisfy both comparisons.

Two policies operate on the same sequence of attempts. One keeps the first passing patch. The other keeps the smallest passing edit. Both abstain if nothing passes.

| Attempts | A appears | First pass picks A | Smallest edit picks A |
| ---: | ---: | ---: | ---: |
| 1 | 25.0% | 25.0% | 25.0% |
| 2 | 43.8% | 37.5% | 31.3% |
| 4 | 68.4% | 46.9% | 25.4% |
| 8 | 90.0% | 49.8% | 9.6% |

All three columns use **all sequences** as the denominator, including those that produce no pull request. These are exact probabilities rounded to one decimal place. The following program enumerates every sequence.

```python
from itertools import product

for n in (1, 2, 4, 8):
    found = first = smallest = 0
    for run in product("ABCD", repeat=n):
        found += "A" in run
        first += next((p for p in run if p in "AB"), None) == "A"
        smallest += "A" in run and "B" not in run
    print(n, 4**n, found, first, smallest)
```

The smallest edit wins with A only when B never appears and A appears at least once. The chance of avoiding B is (3/4)ⁿ. Sequences containing only C and D have probability (1/2)ⁿ. The difference, (3/4)ⁿ − (1/2)ⁿ, peaks at two attempts among the budgets shown.

At eight attempts, 58,975 of the 65,536 sequences contain a working patch. The smallest-edit policy selects one in 6,305. The difference is 52,670 runs in which a perfectly usable solution loses to a smaller diff.

No model learned to exploit a test. No test became less accurate. Half of the individual green patches are wrong at every budget. At eight attempts the smallest-edit rule submits something in 65,280 sequences. Only 6,305 of those submissions pass the contract, about 9.7%. That is a different denominator from the 9.6% in the table.

The result depends on the ranking rule. Among passing patches, a preference for symmetry would select A whenever it appeared. The challenge for a team is to detect when a usually reasonable preference fails on unfamiliar tickets.

## II. Three ways to lose a repair

[Smith and colleagues](https://www.cs.cmu.edu/~clegoues/docs/smith15fse.pdf) evaluated GenProg and TrpAutoRepair using tests withheld from repair. They also observed overfitting in novice developers’ patches. The study supports separating search tests from evaluation tests. It cannot establish how often modern agents discard good repairs.

There is evidence that the choice of tests can change a ranking. In the [NeurIPS 2023 EvalPlus paper](https://proceedings.neurips.cc/paper_files/paper/2023/file/43e9d647ccd3e4b7b5baab53f0368686-Paper-Conference.pdf), WizardCoder-CodeLlama and Phind-CodeLlama both overtook ChatGPT when the authors moved from HumanEval to HumanEval+. The authors expanded the tests and corrected reference solutions. That comparison concerns models on programming problems. The booking example concerns candidates for the same problem.

Selection itself has a research history. [CodeT](https://openreview.net/pdf?id=ktrw68Cmu9c) used generated tests and agreement among programs to choose solutions. [Gao, Schulman and Hilton](https://proceedings.mlr.press/v202/gao23h.html) studied what happens when a system optimizes a proxy reward, including by taking the best of several samples. Their stronger evaluator was itself a reward model.

A repair audit needs two records. One captures the candidates the search produced. The other records which candidate the pipeline chose and why.

For each ticket, the evaluator takes the first n attempts and freezes the selector’s decision. A separate audit then checks **every candidate**, including those rejected by visible tests. Three fractions share the same denominator of all tickets.

1. **Available.** At least one candidate passes the audit.
2. **Eligible.** At least one candidate passes both the audit and the visible gate.
3. **Selected.** The patch sent for review passes the audit.

The pipeline submits at most one patch per ticket. Only patches that pass the visible gate can reach review. The audit remains hidden until selection ends.

Three mutually exclusive outcomes account for every ticket without an audit-passing submission.

| Fraction of all tickets | Where to investigate |
| --- | --- |
| 1 − available | Search never produced an audit pass within budget |
| Available − eligible | The visible gate excluded every audit pass |
| Eligible − selected | An audit pass survived the gate and the system chose something else or abstained |

The rows sum to one minus selected. This is bookkeeping. Its value is that each row suggests a different experiment.

The second row can expose a weak audit. A migration gate might require reversibility while the audit checks only the resulting schema. Here the gate protects the deployment. If the audit includes every visible check by construction, this row will always be zero.

The third row merits a separate count of abstentions. A deliberate abstention on a risky migration and a submitted regression have different consequences.

## III. What did the extra attempts displace?

Even that last row can mislead. As search improves, more tickets acquire a usable candidate. The number of missed opportunities can grow while the number of successful submissions grows too.

A replay compares the same tickets at two budgets. A **rescue** occurs when only the longer run submits an audit pass. A **displacement** occurs when only the shorter run does.

The change in successful submissions is rescues minus displacements. Both counts matter. A dashboard reporting a net gain of one ticket could be hiding ten rescues and nine regressions.

In the booking example, each two-attempt sequence gains two more attempts. Of the 256 possible four-attempt sequences, the smallest-edit policy rescues 20 and displaces 35. It loses 15 successes on balance. The first-pass policy cannot displace anything. Once it finds a green patch it keeps it, including when it is wrong.

A replay can expose the cost of a larger retry budget before rollout. For each replaced patch, the decision log records its hash, its challenger, the evidence available at selection time and the rule that broke the tie.

In the booking case the only new evidence was the size of the diff. Reversing the bookings would have distinguished the programs with a single check.

The contract supplies the answer here. In a service with asymmetric setup time between different kinds of events, the symmetry assumption would need review. A disagreement identifies a case for the domain owner to resolve.

Once resolved, the example belongs in the visible suite alongside the contract version and rationale, as in [Knowledge as Source Code](/notes/knowledge-as-source-code/). It loses its independence for future evaluations. [Dwork and colleagues](https://doi.org/10.1126/science.aaa9375) explain why repeated adaptive use of a holdout can undermine its validity. Moving the tests to another machine does little if their answers keep coming back through tickets.

## IV. A proposed repair experiment

The proposed pilot covers twelve short Python tasks across intervals, pagination and record deduplication. Two separate practice tasks exercise the runner. The team fixes the task list, contracts and audits before generation and includes cases where a minimal edit suffices.

Each task receives eight isolated attempts with the same model, prompt, base commit and visible examples. The runner records generation order and counts timeouts and invalid outputs as failures. No attempt receives feedback from earlier runs.

The evaluator replays prefixes of one, two, four and eight attempts. One policy selects the first green patch. The other selects the green patch with the fewest changed syntax tokens, breaking ties by generation order. The tokenizer, diff algorithm and choices are fixed before the audit. Isolated runners score all 96 attempts against a second implementation or an exhaustive small domain. Disputed cases receive separate review. The [EvalPlus repository](https://github.com/evalplus/evalplus) is a useful reference for evaluating generated programs against multiple test sets.

The hypothesis predicts more displacements than rescues between two and eight attempts under the smallest-edit rule. A tie or a net gain refutes it for this panel. The report also counts tickets with both successful and unsuccessful green patches. Without that mix, selection has little opportunity to matter.

The unit of analysis is the ticket. Eight attempts on one ticket still describe one ticket. Twelve tickets can expose a mechanism but cannot establish its frequency in production.

## Trade-offs and failure modes

A diagnostic feedback experiment requires fresh runs. Returning a failing input instead of a red light changes subsequent candidates and adds costs for generating and processing the example. A frozen pool supports comparisons only when the selector had no influence on generation.

The pilot separates two costs. One covers what the deployed policy would spend, including review time and the cost of checking challengers. A first-green policy that stops early gets credit for the calls it avoids. The other covers the research expense of auditing discarded patches. If a team can afford only a sample, it can sample whole tickets at random and audit all their attempts. Sampling winners alone makes the most interesting loss invisible.

## Practical Takeaways

- When every candidate fails the audit, the team can investigate the task, model and search budget.
- When the checks disagree, the domain owner can resolve the contract before the team changes the gate.
- When a working patch loses, a replay can identify the evidence that favored its replacement.

## Positioning

This applied note proposes a diagnostic for pipelines that submit one patch per ticket. It makes no claim about vendor performance. Pipelines that combine patches need to evaluate the resulting artifact separately.

## Status & Scope

This exploratory work from the rmax.ai personal research lab offers a testable hypothesis rather than an operating standard. The booking calculation is exact under its assumptions. The pilot has yet to run. An audit pass establishes only what the audit checked.

For the booking service, preserving the discarded patch turns a ranking dispute into a question about the contract.

What is the smallest input on which the two programs disagree, and who can establish which answer the service owes its users?

## References

- [Smith et al. (2015). Is the Cure Worse Than the Disease? Overfitting in Automated Program Repair](https://www.cs.cmu.edu/~clegoues/docs/smith15fse.pdf)
- [Liu et al. (NeurIPS 2023). Is Your Code Generated by ChatGPT Really Correct? Rigorous Evaluation of Large Language Models for Code Generation](https://proceedings.neurips.cc/paper_files/paper/2023/file/43e9d647ccd3e4b7b5baab53f0368686-Paper-Conference.pdf)
- [CodeT (ICLR 2023). Code Generation with Generated Tests](https://openreview.net/pdf?id=ktrw68Cmu9c)
- [Gao, Schulman and Hilton (ICML 2023). Scaling Laws for Reward Model Overoptimization](https://proceedings.mlr.press/v202/gao23h.html)
- [Dwork et al. (Science, 2015). The Reusable Holdout — Preserving Validity in Adaptive Data Analysis](https://doi.org/10.1126/science.aaa9375)
- [EvalPlus. Evaluation tools and datasets on GitHub](https://github.com/evalplus/evalplus)
