---
title: "What Is a Failed Experiment Worth?"
slug: what-is-a-failed-experiment-worth
description: "A pagination bug shows how to measure what a failed test rules out, what shrinking leaves unresolved and which experiment should come next."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-12
updated: 2026-12-12
tags:
  - verification engineering
  - automated program repair
  - experimental design
  - agent evaluation
reading_time: "7–9 min"
canonical_url: "https://rmax.ai/notes/what-is-a-failed-experiment-worth/"
license: "CC BY 4.0"
---

# What Is a Failed Experiment Worth?

A coding agent can reproduce a pagination bug with a single record. It takes a slightly larger example to tell whether the repair needs one change or two. Over eight possible implementations, observing B C on page two rules out six of them. A first-page request can resolve the remaining bit. On its own, a first page returning A B leaves four possibilities. A repair system can use the same principle to decide which evidence to return after a failure and when another test earns its cost.

## I. The record that came back

A service has three records in a fixed order, A, B and C. A client requests two records per page.

| Request | Expected | Returned |
|---|---|---|
| Page 1 | A B | Unknown |
| Page 2 | C | B C |

Only the second request ran. An engineer reading the failure might picture a perfectly ordinary first page followed by a second page that starts one record too early. The test established the second half of that story. It said nothing about the first.

<figure class="post-figure" style="margin:36px 0;padding:0">
  <picture>
    <source media="(max-width: 700px)" srcset="fig1.svg">
    <img src="fig1-desk.svg" alt="The width 2 window covers B C. The width 3 window starts at the same B and extends past C. Both widths return B C because the collection ends at C." width="720" height="132" loading="lazy" style="display:block;width:100%;height:auto" />
  </picture>
  <figcaption style="margin-top:10px;font-size:14px;color:#94a3b8"><em>Figure 1 — Both widths return B C because the collection ends at C.</em></figcaption>
</figure>

The contract is simple. Page numbers start at one. The page size is a positive integer. Each request returns the next block of that size, in order, or whatever remains. A request past the end returns an empty list. The data stays fixed between requests.

Two defects could be present. The service might advance too few positions between pages. It might also ask for too many records each time. The end of the list hides that second defect. A slice starting at B returns B C whether the service asks for two records or three.

[The Patch You Threw Away](https://rmax.ai/notes/the-patch-you-threw-away/) asked how a repair pipeline can lose a working patch. One step earlier, the pipeline has a different decision. Should it spend the next attempt generating a patch, or should it ask what the first page contains?

## II. What a red light rules out

Suppose the service is a black box. The investigating agent knows the contract and the failing request. It cannot inspect the implementation. For this exercise, the service uses one of eight possible rules.

Each rule has two settings. The **stride** is the number of positions the start moves between pages. The **width** is the number of records the service asks for at that position. At page size two, the possible strides are one through four and the possible widths are two and three.

The table gives every prediction for the second page of A B C.

| Stride | Width 2 | Width 3 |
|---|---|---|
| 1 | B C | B C |
| 2 | C | C |
| 3 | Empty | Empty |
| 4 | Empty | Empty |

<figure class="post-figure" style="margin:36px 0;padding:0">
  <picture>
    <source media="(max-width: 700px)" srcset="fig2.svg">
    <img src="fig2-desk.svg" alt="Both width columns read B C, C, Empty, Empty down the four stride rows. Failure leaves six rules. The observed B C leaves two." width="720" height="312" loading="lazy" style="display:block;width:100%;height:auto" />
  </picture>
  <figcaption style="margin-top:10px;font-size:14px;color:#94a3b8"><em>Figure 2 — Failure leaves six rules. The observed B C leaves two.</em></figcaption>
</figure>

A test runner that returns only `FAIL` rules out both cells containing C. Six explanations survive. A runner that includes the actual result, B C, leaves two.

The two cells that passed deserve a closer look. One of them asks for three records. That implementation violates the contract, yet the test accepts it. The same boundary that conceals a defect from the investigator also conceals it from the test.

With eight equally likely rules and deterministic observations, uncertainty starts at log₂(8) = 3 bits. If an observation leaves *k* equally likely rules, the reduction is log₂(8/*k*).

| Evidence available | Rules left | Total reduction |
|---|---:|---:|
| Request alone | 8 | 0 bits |
| The request failed | 6 | 0.415 bits |
| The result was B C | 2 | 2 bits |

Returning B C adds about 1.585 bits beyond the failure verdict. Counting the verdict again would overstate what the runner supplied.

The calculation concerns uncertainty about **which program is running**. The contract already specifies which behavior is correct. If the agent can read the two lines that calculate the slice, those observations may add very little. If the service can also reorder records or serve a stale cache, all eight explanations could be wrong.

## III. The smallest failure leaves a question open

One record reproduces the failure. With one record, A, a page size of one and a request for page two, the correct answer is empty. The faulty service returns A.

The example is minimal by record count. An empty collection cannot expose this particular error. The one-record case also tests whether pagination advances. A service that fails to advance at page size one can keep handing a client the same record.

Both surviving rules predict A. Each advances by one less than the requested size, which now means zero. Either width exhausts the collection. After the original observation, this smaller failure contributes zero additional bits about the two rules. Here the smaller failure preserves the same two explanations and leaves the width unresolved.

[Zeller and Hildebrandt’s work on delta debugging](https://www.st.cs.uni-saarland.de/publications/files/zeller-tse-2002.pdf) describes how to simplify an input while preserving a failure. The choice of what to preserve matters here. A reducer that keeps only the failing input can keep the failure while losing evidence about which rule produced it.

Adding a single record to the original collection has a different effect.

<figure class="post-figure" style="margin:36px 0;padding:0">
  <picture>
    <source media="(max-width: 700px)" srcset="fig3.svg">
    <img src="fig3-desk.svg" alt="The single record reproduces the failure because both rules return A when Empty is expected. Page one distinguishes the widths by predicting A B for short stride alone and A B C for short stride with excess width." width="720" height="156" loading="lazy" style="display:block;width:100%;height:auto" />
  </picture>
  <figcaption style="margin-top:10px;font-size:14px;color:#94a3b8"><em>Figure 3 — The single record reproduces the failure. Page one distinguishes the widths.</em></figcaption>
</figure>

| Next request | Short stride only | Short stride and excess width |
|---|---|---|
| Page 2 of A, size 1 | A | A |
| Page 2 of A B C D, size 2 | B C | B C D |
| Page 1 of A B C, size 2 | A B | A B C |

The last request needs no new data. It also removes stride from the calculation. Every first page starts at position zero.

Suppose the first page returns A B. The engineer can repair the stride alone. If it returns A B C, the engineer also has to repair the width. A passing first-page test confirms that the stride fix suffices. The longer request above resolves the same bit, so the first page is one way to settle the question rather than the only one. After the failing page returns B C, either follow-up resolves the remaining bit. The longer request can also identify either faulty rule on its own. Asked in isolation, before anything is known about page two, a first page that returns A B leaves four of the eight rules and removes a single bit.

### A runnable check

The following Python program represents records as characters. Each pair adjusts the requested size to obtain the stride and width. The pair `(-1, 0)` advances one position too few and reads the correct number of records. The two follow-up requests are alternatives, each starting from the same two surviving explanations.

```python
from itertools import product
from math import log2

# Each pair gives the adjustment to stride and width.
models = list(product((-1, 0, 1, 2), (0, 1)))

def page(model, rows, number, size):
    stride, width = model
    start = (number - 1) * (size + stride)
    return rows[start:start + size + width]

def matches(pool, case, observed):
    return [m for m in pool if page(m, *case) == observed]

case = ("ABC", 2, 2)
failed = [m for m in models if page(m, *case) != "C"]
overlap = matches(failed, case, "BC")
small = matches(overlap, ("A", 2, 1), "A")
longer = matches(overlap, ("ABCD", 2, 2), "BC")
first = matches(overlap, ("ABC", 1, 2), "AB")

assert len(failed) == 6
assert small == overlap == [(-1, 0), (-1, 1)]
assert first == longer == [(-1, 0)]
for pool in (failed, overlap, small, longer):
    print(len(pool), round(log2(len(models) / len(pool)), 3))
```

The program prints the number of surviving rules and the cumulative reduction in bits.

```text
6 0.415
2 2.0
2 2.0
1 3.0
```

The assertions also check that the longer input and the first-page request identify the same rule for the stipulated observations. Neither check establishes that a deployed service belongs to this family.

## IV. What that last bit buys

Before a test runs, its outcome is unknown. [Lindley’s measure of experimental information](https://doi.org/10.1214/aoms/1177728069) gives a way to compare proposed experiments. The expected information gain is the current uncertainty minus the average uncertainty remaining after the possible outcomes, weighted by their probabilities.

For the two equally likely explanations above, the first-page request resolves the question either way. Its expected gain is one bit. Under determinism, repeating the tiny failure gains zero bits. Repeating it a thousand times changes nothing.

A bit has no fixed price. Suppose a team can apply a narrow stride fix immediately. If the width is also wrong, a second repair cycle will cost €20. For this illustration, the first-page check costs €1, the engineer can include either change in the initial patch at the same cost, and the check always identifies the right scope.

With a one-half chance of needing the second cycle, the expected avoidable cost is €10. The check saves €9 in expectation. If the check costs €12 in total, including fixture setup, its expected net cost is €2. It breaks even at €10.

<figure class="post-figure" style="margin:36px 0;padding:0">
  <picture>
    <source media="(max-width: 700px)" srcset="fig4.svg">
    <img src="fig4-desk.svg" alt="At a 50% chance of €20 rework, a €10 check breaks even. Against the narrow stride fix, a €1 check saves €9 and a €12 check costs €2 extra in expectation." width="720" height="336" loading="lazy" style="display:block;width:100%;height:auto" />
  </picture>
  <figcaption style="margin-top:10px;font-size:14px;color:#94a3b8"><em>Figure 4 — At a 50% chance of €20 rework, a €10 check breaks even.</em></figcaption>
</figure>

There is a third option. If a safe replacement fixes both rules at the cost of the narrow fix, the team can submit it without the check. Both outcomes lead to the same patch. The diagnostic still delivers one bit. Its value for choosing that patch falls to zero.

That is the decision the arithmetic governs. The same bit is worth €9 when the first page decides between a one-line stride fix and a two-change repair, and worth nothing when both outcomes end in the same patch. What a failed experiment is worth is not a property of the information. It is a property of the decision the information is meant to change.

That last case is also a useful objection to any dashboard that rewards an agent for maximizing information per euro. An agent could spend its entire budget resolving genuine uncertainties that have no bearing on the work.

## V. Can a coding agent use the evidence?

The Python example assumes an investigator who updates the set of explanations exactly. A language model can read B C, blame the width, and change the wrong line. It can also infer the stride bug from the source before the runner says anything.

[Chen and colleagues](https://arxiv.org/html/2304.05128v2) compared feedback formats in self-debugging. Their results generally favored richer feedback, especially when it included execution information. On Spider, simple feedback alone offered little improvement. On TransCoder and MBPP, the evaluator ran the code and the model received the verdict. The phrase "simple feedback" hides an important experimental detail about what the model already knows.

A repair team could test the narrower economic claim using the twelve Python tasks proposed in the previous article. The tasks cover intervals, pagination and record deduplication. Two separate practice tasks would let the team debug the runner before freezing the study.

For each task and seed, the runner would generate one initial patch and fork the same state into four conditions. Each branch would have the same model, source access, public contract, tools and spending limit. The only difference would be the report returned by the controlled test runner.

| Condition | Report after failure |
|---|---|
| Verdict | Pass or fail for the suite |
| Assertion | Failing input, expected result and actual result |
| Reduced example | A smaller reproducer and the violated property |
| Full log | The public test run’s complete output |

The runner would keep its fixtures and raw logs outside the agent’s workspace. Agents could write their own probes in every condition. The budget would cover those probes, reduction runs, model calls and the initial generation charged equally to each branch. The study would record elapsed time separately.

Each branch submits one final patch. A separate suite, frozen before the first run, evaluates that patch once. Its failures stay hidden throughout repair. The primary measure is the number of submitted patches passing the independent suite per euro spent. A paired breakdown by task would show whether a single unusually expensive bug drives the result.

The reduced example bundles two changes, shrinking and a property label. If that condition wins, a follow-up would separate them. If a plain assertion buys as many independently accepted repairs per euro, the team has a reason to leave the reducer out of the default loop.

## Practical Takeaways

- A failure report earns its space when it separates explanations that call for different repairs.
- A runner can retain the original observation alongside a reduced reproducer. Each may answer a different question.
- A passing boundary case can settle the scope of a patch before another generation attempt.
- The cost of a diagnostic includes the work required to produce it and the work it displaces.

## Positioning

This note sits between two neighbours. [When Coding Agents Discard Working Patches](https://rmax.ai/notes/the-patch-you-threw-away/) follows a working patch that the repair pipeline can discard. [The Verification Frontier](https://rmax.ai/notes/the-verification-frontier/) examines which claims a system can check affordably. This note looks inside a single repair attempt. Evidence that guides the repair becomes visible to the agent. How much independent assurance can that same evidence provide when the patch comes back for approval?

## Status & Scope

This is a personal rmax.ai lab note. The eight-rule example is an executable calculation under stated assumptions. The euro amounts are illustrative. The twelve-task study is a proposal. No agent performance or production savings were measured.

## References

1. D. V. Lindley. [On a Measure of the Information Provided by an Experiment](https://doi.org/10.1214/aoms/1177728069). *The Annals of Mathematical Statistics*, 27(4), 986–1005, 1956.
2. Andreas Zeller and Ralf Hildebrandt. [Simplifying and Isolating Failure-Inducing Input](https://www.st.cs.uni-saarland.de/publications/files/zeller-tse-2002.pdf). *IEEE Transactions on Software Engineering*, 28(2), 2002.
3. Xinyun Chen, Maxwell Lin, Nathanael Schärli and Denny Zhou. [Teaching Large Language Models to Self-Debug](https://arxiv.org/abs/2304.05128). arXiv:2304.05128, version 2, 2023.
