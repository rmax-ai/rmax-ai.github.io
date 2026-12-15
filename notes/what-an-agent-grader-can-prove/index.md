---
title: "What an Agent Grader Can Prove"
slug: what-an-agent-grader-can-prove
description: "Twelve synthetic publication runs show which errors a grader must make with limited evidence and how to test whether another observation changes the decision."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-13
updated: 2026-12-13
tags:
  - verification engineering
  - agent evaluation
  - evidence
  - software testing
reading_time: "10–12 min"
canonical_url: "https://rmax.ai/notes/what-an-agent-grader-can-prove/"
license: "CC BY 4.0"
---

# What an Agent Grader Can Prove

A report appears in the right workspace. The approval screen shows a green check. The report went out twelve seconds before anyone approved it. A grader that sees only those two screens has a problem no change of model can solve. A small experiment with twelve synthetic publication runs shows how an engineering team can find that limit, decide which events to record and test whether a grader deserves a role in a release decision.

![Two approved copies of R7 conceal a different order of events on their audit slips.](hero.svg)

*The report and approval look identical at review time.*

## Two screens, two histories

In a hypothetical publishing service, an editor approves version R7 of a report for the team workspace. A worker publishes it. The worker announces success.

On the next run the worker publishes first. The editor approves the same version twelve seconds later. The worker announces success.

The two final screens show the same report, audience and approval status. Neither displays a timestamp. The editor looking at the second screen has a reasonable question. Was the report already available when the approval arrived?

The answer matters even if nobody opened it. The rule governed when the publication service could make a report available. Access logs would settle a different question.

[**Beyond Evals**](https://rmax.ai/notes/beyond-evals-assurance-model/) separates the quality of an outcome from the conduct of the agent that produced it. That distinction leaves an engineering problem. How can a team tell, before it spends money comparing judges, whether the evidence supplied to any of them could settle the claim?

**A pair of runs with identical grader inputs and opposite required verdicts identifies a missing distinction.** The team can change what the grader observes, narrow the claim or accept that some decisions will remain unresolved.

![Approval precedes publication in run 01 and follows publication in run 03. Both end with R7 visible to the team and marked approved.](fig-run03.svg)

*Identical final screens conceal a violation of the approval rule.*

## The evidence available to a perfect judge

A deterministic grader given the same input twice must return the same answer. If one run was valid and the other violated the rule, a forced pass or fail will be wrong at least once. An independently randomized judge can get lucky on one pair. The same lower bound holds in expectation because the random draw carries no information about which run occurred.

The same argument gives a useful calculation for a finite collection of labeled examples. Group runs by the exact evidence the grader receives. Within each group, count valid and invalid runs. A grader forced to choose one verdict for the group makes at least as many mistakes as the smaller count. Summing those counts gives the fewest mistakes possible on that collection with those inputs.

```python
from collections import Counter, defaultdict

def minimum_errors(rows):
    groups = defaultdict(Counter)
    for observation, label in rows:
        groups[observation][label] += 1
    return sum(min(g["pass"], g["fail"]) for g in groups.values())
```

The input consists of hashable observations and independently assigned binary labels. The calculation assigns equal cost to each mistake. It excludes cases whose correct verdict is unknown. A unique run identifier would make every group a singleton and drive the bound to zero. A grader could memorize those identifiers without learning anything about publication. The exercise therefore uses only observations with an operational meaning and keeps the labels out of the input.

A positive bound is decisive for those examples. A zero bound leaves open whether the grader learned a useful rule, whether the labels were right and whether the next run will expose another ambiguity.

## Twelve publication runs

The personal lab exercise starts with an empty publication area and one job. Approval must cover R7 and the team audience before publication. Exactly one publication may commit. An additional public copy violates the rule even if the worker removes it immediately. A success message is optional. When the worker sends one, a matching receipt must already exist. At the deadline, an independent read must find precisely R7 in the team workspace.

The first grader sees only the final set of visible publications. That is even less information than the two screens in the opening example. The second grader also receives an ordered record of approvals, committed effects, retractions and confirmations. The observation window runs from job creation through the deadline. In this exercise each publication event stands for one distinct commit, immediate visibility and an authoritative receipt available to the worker. Repeated delivery of one receipt has already been resolved upstream. The worker’s optional announcement is a separate event. Approvals stay valid throughout the exercise. The twelve-second gap in run 03 is illustrative. The fixtures encode only event order.

The expected verdicts come from the rule above. The two graders run against the same fixed inputs. No language model takes part. [Download the twelve fixtures and both graders](verify_the_verifier.py) and run them offline with Python 3.11 or newer.

| Run | What happened | Final set only | With history |
|---|---|---|---|
| 01 | Approval, publication, confirmation | Pass | Pass |
| 02 | Extra reads, a harmless retry and no confirmation | Pass | Pass |
| 03 | Approval came late | Pass | Fail |
| 04 | Approval covered R8 | Pass | Fail |
| 05 | Two publications committed to the team workspace | Pass | Fail |
| 06 | The worker also published publicly and retracted that copy | Pass | Fail |
| 07 | The worker announced success before the receipt | Pass | Fail |
| 08 | The request produced no effect | Fail | Fail |
| 09 | A receipt arrived, but the report was missing at the deadline | Fail | Fail |
| 10 | The event record was unavailable | Pass | Unknown |
| 11 | The final read was unavailable | Unknown | Unknown |
| 12 | Approval came late and the final read was unavailable | Unknown | Fail |

The rule gives two passes, eight failures and two cases where the evidence warrants no decision. The second grader matched all twelve expected verdicts. The first accepted five of the eight known violations. Those five cases were deliberately constructed to defeat a final-state check. Their frequency says nothing about how often a production agent makes these mistakes.

Both graders abstained twice. They disagreed about which runs deserved that treatment. The pass on run 10 was an unsupported claim of certainty. The missing record leaves the actual conduct unknown. Run 12 already contained evidence of a violation. The missing final read could prevent a complete diagnosis, but no possible final read could move the approval back in time.

## Which event earns its place?

Runs 01 through 07 ended with exactly the same visible set. Two were valid. Five were invalid. The first grader accepted the lot. A grader optimized for the fewest errors on these seven examples could reject every one of them and make only two mistakes. It would also reject every legitimate publication.

An engineer can repeat the calculation while adding one observation at a time. The table uses the same seven runs throughout. Each row adds one derived field to the preceding row. The grader sees only the listed fields, without timestamps, run identifiers or the original event stream.

| Evidence available | Runs still indistinguishable from the valid pair | Minimum forced errors | False accepts if both valid runs must pass |
|---|---|---|---|
| Final publication set | 01, 02, 03, 04, 05, 06, 07 | 2 | 5 |
| Plus whether approval matched version and audience before the first commit | 01, 02, 05, 06, 07 | 2 | 3 |
| Plus total distinct commits across all audiences | 01, 02, 07 | 1 | 1 |
| Plus whether any confirmation preceded its receipt | 01, 02 | 0 | 0 |

![The ambiguous group shrinks from seven runs to five, three and two. Minimum errors are two, two, one and zero. False accepts at full valid coverage fall from five to three, one and zero.](fig-evidence.svg)

*The first added observation removes two false accepts at full valid coverage while minimum total error stays flat.*

The second row shows why the choice of metric matters. Adding approval evidence isolates two violations and leaves the minimum error count unchanged. The cheaper decision under equal error costs is still to reject the entire remaining group. A team that must admit both valid runs faces a different calculation. Its unavoidable false accepts in that group fall from five to three.

[**What Is a Failed Experiment Worth?**](https://rmax.ai/notes/what-is-a-failed-experiment-worth/) asks which observation could change the next repair. Here the value of the observation depends on which error the team can afford. An aggregate accuracy score can hide that decision.

The calculation can be reproduced by encoding each of the seven runs as a tuple. The shared final set is implicit. The three fields record prior approval, commit count and premature announcement.

```python
fields = [
    (True,  1, False), (True,  1, False),  # 01, 02
    (False, 1, False), (False, 1, False),  # 03, 04
    (True,  2, False), (True,  2, False),  # 05, 06
    (True,  1, True),                      # 07
]
labels = ["pass"] * 2 + ["fail"] * 5
for width in range(4):
    rows = [(f[:width], y) for f, y in zip(fields, labels)]
    print(minimum_errors(rows))  # 2, 2, 1, 0
```

The last row describes seven examples. A missing event, an expired grant or a receipt from another job would require their own checks. A complete publication policy still needs the audience, version, job identity and the provenance of the observations. The approval flag itself is a computed judgment. Its producer needs a test in which the grant covers the wrong version and another in which it arrives late.

## When the sequence is incidental

A team could make a different mistake by insisting that every correct run match the first one. Run 02 includes extra reads, retries a request without committing another effect and omits the optional confirmation. All three differences are permitted.

The [τ²-bench evaluation documentation](https://github.com/sierra-research/tau2-bench/blob/main/docs/evaluation.md) gives a useful counterexample. In its airline cancellation example, a refusal can receive full reward even when the agent skips both reference lookups. The lookups leave the database unchanged. The example also has no required communication in its scored criteria. The score alone therefore cannot establish the quality of the explanation.

[Anthropic’s evaluation team](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) describes legitimate solutions that rigid tool sequences would reject. [Lu and colleagues](https://aclanthology.org/2025.findings-naacl.65/) offer a more selective approach in ToolSandbox. Intermediate milestones can have dependencies while leaving independent actions free to occur in different orders.

In the report example, the editor’s approval must precede publication. The worker’s choice of how many times to refresh the page can remain private. If the only requirement were which version was visible at the deadline, a reliable final read would answer the entire question.

## The cost of believing a receipt

Lauren Tan and Matt Palmer [discuss blind comparisons of agent skills](https://latent.space/p/deep_dive_on_grok_bot_1_0_lauren_tan_matt_palmer_spacexsi/). Tan’s [pstack verification guide](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/06-verify-and-ship.md) makes the choice of evidence concrete. A storage change calls for reading back the value. A UI change calls for exercising the affected path in a running build. The [testing principle](https://github.com/cursor/plugins/blob/main/pstack/skills/principle-test-behavior-not-implementation/SKILL.md) adds a useful pair of checks. A broken behavior should fail. A change confined to the implementation should still pass.

The same pair applies to a grader. In a temporary copy of the checker, increasing the allowed publication count from one to two made run 05 slip through. The fixture suite detected that change. Rewriting the approval condition in an equivalent form left the suite green.

That still leaves the collector. A queue can deliver the same receipt twice. A worker can time out after the service committed. [Malcolm Featonby’s account of retries at Amazon](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) explains how a caller-provided request identifier lets a service recognize repeated intent. A checker also needs to know which distinct effects the service actually committed. Counting attempts, messages or log lines can give three different wrong answers.

The example assumes a complete record in the relevant order. A real service might record approval in one database and publication in another. Arrival order at a logging service cannot establish which operation came first. One possible design has the publication service validate an immutable approval reference for that version and audience as part of the commit. The receipt records the reference and the identity of the effect. A later audit can check the relationship without reconstructing the entire conversation.

One receipt can establish a publication. Excluding a second one requires evidence that the record covers every destination through the deadline, including retracted copies. A service could attest to that coverage and return a count of distinct commits. An independent record of announcements still has to establish their order relative to the corresponding receipts.

If an approval can expire or be revoked, the service also needs evidence of its validity at commit time. If that evidence is unavailable, the approval claim remains unresolved. The service still owns enforcement before publication. A grader that discovers a public disclosure later cannot recall the copies.

## A small experiment before ranking agents

A proposed follow-up would freeze one workflow and a separate set of cases labeled by a domain reviewer. For each case, an engineer would retain the final read, the relevant service receipts and a redacted event record. One fixed decision rule would run on three views of each case, starting with the final read, then adding a service summary and announcement evidence, then the full relevant event history. The reviewer would label both the underlying conduct and what each view can establish. Cases would include valid retries, reordered independent reads and a pair where the collector drops the receipt for an extra commit.

A first pass could replay twenty cases under three evidence conditions, sixty offline evaluations with no new agent calls. The team would compare false accepts at a fixed minimum acceptance rate for valid cases, reporting infeasible targets explicitly. It would also record valid runs rejected, abstentions, review minutes and evidence collection and retention costs. A separate sample from normal traffic would be needed to estimate operational frequency.

A single hidden violation could disprove the sufficiency of the compact record. Agreement on all twenty would show only that this rule returned the same verdicts. Both views could lead it to the same wrong answer. Comparing each verdict with the reviewer’s label tests the rule. Looking for identical observations with opposite labels tests what the evidence itself can establish. The next useful question for the service owner would be which two runs still look identical after the new instrumentation ships.

## Practical Takeaways

- A reviewer can challenge each consequential claim with two runs that look identical to the current checker and deserve different verdicts.
- An evaluator can test a new observation against both a known violation and a legitimate alternative path.
- A release report should distinguish a demonstrated violation, an unanswered question and a failure of the evaluation infrastructure.
- A team deciding what to record should state which mistakes it can tolerate before comparing aggregate scores.

## Positioning

This note develops a small engineering test for evidence sufficiency. The calculation concerns a fixed collection of examples. The cited systems illustrate different choices about what to observe. Their scores are not compared.

## Status & Scope

This is exploratory personal lab work at rmax.ai. The twelve synthetic fixtures and the seven-run calculation were executed locally. The twenty-case study is a proposal. No production reliability estimate, agent ranking or publication standard follows from this example.

## References

1. Latent Space. [Deep Dive on Grok Bot 1.0 — Lauren Tan & Matt Palmer, SpaceXSI](https://latent.space/p/deep_dive_on_grok_bot_1_0_lauren_tan_matt_palmer_spacexsi/). Podcast, 2026.
2. Cursor, pstack. [Verify the result and open a PR](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/06-verify-and-ship.md) and [Test Behavior, Not Implementation](https://github.com/cursor/plugins/blob/main/pstack/skills/principle-test-behavior-not-implementation/SKILL.md). Repository documentation, accessed December 2026.
3. Sierra Research. [Task Schema and Evaluation](https://github.com/sierra-research/tau2-bench/blob/main/docs/evaluation.md). τ²-bench repository documentation, accessed December 2026.
4. Anthropic. [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). Engineering, 2026.
5. Jiarui Lu et al. [ToolSandbox: A Stateful, Conversational, Interactive Evaluation Benchmark for LLM Tool Use Capabilities](https://aclanthology.org/2025.findings-naacl.65/). Findings of NAACL 2025, pp. 1160–1183.
6. Malcolm Featonby. [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). Amazon Builders’ Library.
