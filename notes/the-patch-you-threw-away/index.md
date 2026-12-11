---
title: "The Patch You Threw Away"
slug: the-patch-you-threw-away
description: "How to tell whether a coding agent failed to generate a working patch, filtered it out, or discarded it for a worse one."
author: Max
site: rmax.ai
section: notes
type: essay
status: draft
date: 2026-12-11
updated: 2026-12-11
tags:
  - AI engineering
  - automated program repair
  - software testing
  - agent evaluation
reading_time: "8–10 min"
canonical_url: "https://rmax.ai/notes/the-patch-you-threw-away/"
license: "CC BY 4.0"
---

# The Patch You Threw Away

A reservation ends at 10:00. Another starts at 10:00. Can they use the same room?

The booking service says no. The contract says yes. Reservations are nonempty, half-open intervals. A room becomes available at the instant a booking ends. Assume a common clock, no setup time and a valid start and end for each booking.

Suppose a coding agent gets the ticket. The existing overlap check is symmetrical, with a small bug on each side.

```python
def overlaps(a, b):
    return a.start <= b.end and b.start <= a.end
```

The agent changes both comparisons to `<`. The tests pass.

You have budget left. You ask for a smaller patch. The agent obliges.

```python
def overlaps(a, b):
    return a.start <= b.end and b.start < a.end
```

The tests still pass. The regression test constructs the earlier booking first. The other tests cover a gap and an ordinary overlap. Your automation prefers the passing patch with fewer changed operators. It opens a pull request.

Reverse the two arguments and the bug comes back.

Here is the part of this hypothetical incident I would like to see in the postmortem. **The system had already generated a working patch. What did it learn between the first attempt and the second that justified discarding it?**

In [The Verification Frontier](/notes/the-verification-frontier/) I asked where the ability to check a result makes automated discovery practical. That question gets more interesting once the check is good enough to produce several plausible answers and you can afford to investigate only one.

I want to know how often an agent throws away the answer I paid it to find.

## I. What another attempt buys

There is a tempting explanation for the booking bug. Give an agent enough attempts against a weak test suite and eventually it will find a way through.

That explains why the smaller patch might appear. It leaves out the decision that put it in the pull request.

Imagine freezing the model, prompt and tests. Each independent attempt produces one of four outcomes with equal probability.

| Patch | Change | Visible tests | Contract |
| --- | --- | --- | --- |
| A | Fix both comparisons | Pass | Pass |
| B | Fix only the second | Pass | Fail |
| C | Fix only the first | Fail | Fail |
| D | Leave both unchanged | Fail | Fail |

The probabilities are invented. The behavior of the four programs follows from the inequalities. For A, two nonempty intervals overlap exactly when each starts before the other ends. For B, a later interval supplied first can start exactly when the second ends and still satisfy both comparisons.

Run two policies on the same sequence of attempts. One keeps the first passing patch. The other keeps the smallest passing edit. Both abstain if nothing passes.

| Attempts | A appears | First pass picks A | Smallest edit picks A |
| ---: | ---: | ---: | ---: |
| 1 | 25.0% | 25.0% | 25.0% |
| 2 | 43.8% | 37.5% | 31.3% |
| 4 | 68.4% | 46.9% | 25.4% |
| 8 | 90.0% | 49.8% | 9.6% |

All three columns use **all sequences** as the denominator, including those that produce no pull request. These are exact probabilities rounded to one decimal place. You can reproduce the counts by enumerating the sequences.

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

The smallest edit wins with A only when B never appears and A appears at least once. The chance of avoiding B is (3/4)ⁿ. Subtract the sequences containing only C and D, with probability (1/2)ⁿ. What remains peaks at two attempts among the budgets shown.

At eight attempts, 58,975 of the 65,536 sequences contain a working patch. The smallest-edit policy selects one in 6,305. The difference is 52,670 runs in which a perfectly usable solution loses to a smaller diff.

No model learned to exploit a test. No test became less accurate. Half of the individual green patches are wrong at every budget. At eight attempts the smallest-edit rule submits something in 65,280 sequences. Only 6,305 of those submissions pass the contract, about 9.7%. That is a different denominator from the 9.6% in the table.

I deliberately chose a preference that gets this case backwards. Prefer the symmetric implementation and the last column becomes identical to the first. Once you see the bug, that is an easy rule to write. The engineering question is how to notice that an otherwise reasonable preference has stopped working across tickets you haven't read yet.

## II. Three ways to lose a repair

[Smith and colleagues](https://www.cs.cmu.edu/~clegoues/docs/smith15fse.pdf) evaluated GenProg and TrpAutoRepair using tests withheld from repair. They also observed overfitting in novice developers’ patches. Their 2015 study gives us a reason to separate the tests used to find a patch from the tests used to judge it. It gives us little basis for estimating how often a contemporary coding agent discards a good repair.

There is evidence that the choice of tests can change a ranking. In the [NeurIPS 2023 EvalPlus paper](https://proceedings.neurips.cc/paper_files/paper/2023/file/43e9d647ccd3e4b7b5baab53f0368686-Paper-Conference.pdf), WizardCoder-CodeLlama and Phind-CodeLlama both overtook ChatGPT when the authors moved from HumanEval to HumanEval+. The authors expanded the tests and corrected reference solutions. That comparison concerns models on programming problems. Our question concerns candidates for the same problem.

Selection itself has a research history. [CodeT](https://openreview.net/pdf?id=ktrw68Cmu9c) used generated tests and agreement among programs to choose solutions. [Gao, Schulman and Hilton](https://proceedings.mlr.press/v202/gao23h.html) studied what happens when you optimize a proxy reward, including by taking the best of several samples. Their stronger evaluator was itself a reward model.

What I would borrow from this work is a habit of keeping two records. Keep what the search produced. Keep what the system decided to do with it.

For a fixed set of tickets, take the first n attempts on each. Freeze the choices. Then run a separate audit on **every candidate**, including the ones that failed the visible checks. Compute three fractions over the same tickets.

1. **Available.** At least one candidate passes the audit.
2. **Eligible.** At least one candidate passes both the audit and the visible gate.
3. **Selected.** The patch sent for review passes the audit.

Assume the system can send at most one patch and can choose only from patches that passed the visible gate. The audit remains hidden until the choice is final.

Now account for every ticket without an audit-passing submission.

| Fraction of all tickets | Where to investigate |
| --- | --- |
| 1 − available | Search never produced an audit pass within budget |
| Available − eligible | The visible gate excluded every audit pass |
| Eligible − selected | An audit pass survived the gate and the system chose something else or abstained |

The rows sum to one minus selected. This is bookkeeping. Its value is that each row suggests a different experiment.

The second row deserves some suspicion. Suppose the gate requires a migration to be reversible and the audit checks only the resulting schema. The gate may have saved you. Inspect the disagreement before loosening a requirement. If the audit includes every visible check by construction, this row will always be zero.

The third row is the one I would instrument first. Split it again by whether a patch was submitted. A deliberate abstention on a risky migration and a confidently submitted regression have different consequences.

## III. What did the extra attempts displace?

Even that last row can mislead. As search improves, more tickets acquire a usable candidate. The number of missed opportunities can grow while the number of successful submissions grows too.

Replay the same tickets at two budgets. Count a **rescue** when the short run had no audit-passing submission and the longer one does. Count a **displacement** when the short run selected an audit pass and the longer one loses it.

The change in successful submissions is rescues minus displacements. Count both. A dashboard reporting a net gain of one ticket could be hiding ten rescues and nine regressions.

In the booking example, freeze the first two attempts and append two more. Of the 256 possible four-attempt sequences, the smallest-edit policy rescues 20 and displaces 35. It loses 15 successes on balance. The first-pass policy cannot displace anything. Once it finds a green patch it keeps it, including when it is wrong.

This gives me a narrow operational rule. **Before increasing a retry budget, replay the replacement decision.** For every passing incumbent that lost, retain its hash, its challenger, the evidence available at the time and the rule that broke the tie.

In our example, the only new evidence was the size of the diff. I would spend the next check on a case where the programs disagree. Swap the bookings. Ask whether the answer should change.

The contract supplies the answer here. In a service with asymmetric setup time between different kinds of events, the symmetry assumption would need review. A disagreement tells you where to look. Someone still owns the semantics.

Once resolved, keep the example with the contract version and the reason it matters, as in [Knowledge as Source Code](/notes/knowledge-as-source-code/). Promote it into the visible suite. Retire it as independent evidence for the next evaluation. [Dwork and colleagues](https://doi.org/10.1126/science.aaa9375) explain why repeated adaptive use of a holdout can undermine its validity. Moving the tests to another machine does little if their answers keep coming back through tickets.

## IV. A small experiment worth running

I would start with twelve short Python repair tasks across intervals, pagination and record deduplication. Use two separate practice tasks to debug the runner. Write the contract and the audit before generating patches. Include tasks where the smallest change really is sufficient. Register the task list before looking at which ones produce interesting disagreements.

Generate eight isolated attempts per task with the same model, prompt and visible examples. Retain timeouts and invalid outputs as failed attempts. Fix the base commit and record the actual generation order. Keep all eight slots even if an early patch passes. Do not feed previous failures into the next attempt in this first experiment.

Replay prefixes of one, two, four and eight. Compare first green with the fewest changed syntax tokens among green patches, breaking ties by attempt order. Freeze the tokenizer, diff algorithm and all decisions before opening the audit. Score the 96 attempts in isolated runners against a second implementation or an exhaustive small domain, with separate review of disputed cases. The [EvalPlus repository](https://github.com/evalplus/evalplus) is a useful reference for evaluating generated programs against multiple test sets.

My prediction is that moving from two to eight attempts will produce more displacements than rescues under the smallest-edit rule on this panel. A tie or a net gain defeats that prediction. If the pool rarely contains both a passing and a failing green candidate, report that too. The selector had little opportunity to matter.

Publish the ticket-level transitions. Twelve tasks can expose a mechanism. They cannot establish its frequency in production. Eight attempts on one ticket are still evidence about one ticket.

For the next experiment, change one thing. Give the agent a failing input instead of a red light. Keep the model fixed and charge for generating the counterexample, reading it and rerunning the tests. This changes subsequent candidates, so it requires fresh runs. Replaying a frozen pool can compare selectors only when the selector had no influence on generation.

I would keep two cost accounts. One covers what the deployed policy would spend, including review time and the cost of checking challengers. A first-green policy that stops early gets credit for the calls it avoids. The other covers the research expense of auditing discarded patches. If a team can afford only a sample, draw whole tickets at random and audit all their attempts. Sampling winners alone makes the most interesting loss invisible.

## Practical Takeaways

- If no candidate survives an independent audit, investigate the task, model and search budget.
- If the checks disagree, inspect the contract before changing the gate.
- If a good candidate loses, replay the choice before buying more attempts.

## Positioning

This is a proposal for evaluating a repair pipeline that submits one patch per ticket. A team that reviews several alternatives or combines patches needs to measure the set it reviews and the artifact it eventually ships.

## Status & Scope

The booking example is an exact calculation under stipulated assumptions. The twelve-task study is proposed. An audit pass establishes only what that audit checked.

Keep the first patch. When the second arrives, you can turn a ranking problem into a question about the contract.

What is the smallest example on which these two programs disagree, and who can tell us which answer we owe the user?
