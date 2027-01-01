---
title: "Which tests ran on this revision? Verification attestations for CI"
slug: verification-attestations-for-ci
description: "A release gate can check which tests completed on a specific revision by comparing signed execution records with independently defined test obligations."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2027-01-01
updated: 2027-01-01
tags: [verification, software engineering, continuous integration, coding agents]
reading_time: "8–10 min"
canonical_url: "https://rmax.ai/notes/verification-attestations-for-ci/"
license: "CC BY 4.0"
---

# Which tests ran on this revision? Verification attestations for CI

A scheduler runs the same test shard twice. Both jobs pass, the total test count matches expectations, and two regression tests never run. In this hypothetical incident, even authentic signatures on both reports would leave the defect invisible to a gate that checks totals. A release gate can detect the omission by comparing an independently approved list of required cases with evidence of completion on the exact candidate. That comparison also tells the scheduler which work remains.

![Both workers exercised enqueue and dequeue, leaving renew and recover empty.](figures/hero.svg)

*Four passes cover two cases.*

## Two green jobs, two missing cases

A queue service promises to recover work after a worker loses its lease. The team protects four regression tests. A small CI change accidentally gives both workers the first shard's selection filter.

| Worker | Assigned cases | Observed passes |
| --- | --- | --- |
| A | enqueue, dequeue | enqueue, dequeue |
| B | renew, recover | enqueue, dequeue |

Four passes, zero failures, two workers. The dashboard looks exactly as it did yesterday. The release engineer has a precise question after an outage. Did the recovery case run against the binary now in production?

The answer requires two records. The first describes what the team required before the jobs started. The second describes what each worker actually completed. If both come from the same faulty discovery step, they can agree perfectly.

[Verification-First Software Engineering](/notes/verification-first-software-engineering/) argues that specifications and verification systems can outlive individual implementations. This note takes up a narrower operational problem. When a coding agent hands a revision to a merge coordinator, which parts of the agent's verification work can the coordinator safely accept?

![Worker B repeats A's work instead of running renew and recover.](figures/fig-assignment.svg)

*The assignment exposes the duplicate.*

## What a signature establishes

An attestation is a statement by an issuer about a subject. A verifier checks the signature and decides whether the issuer has authority to make that particular claim. A build service might have authority to identify the binary it produced. A test service might have authority to report what happened when it exercised that binary. Neither role automatically carries release authority.

The [in-toto Test Result predicate](https://github.com/in-toto/attestation/blob/main/spec/predicates/test-result.md) makes the distinction concrete. Version 0.1 requires a result and configuration. The lists of passed, warned and failed tests are optional. Producers and consumers also have to agree on the meaning of a test name.

A valid statement can therefore report a suite pass without naming a single case. That can be sufficient for a consumer that already trusts the suite runner to enforce completeness. Another consumer may need to establish that a particular recovery case completed on Linux with PostgreSQL. The latter needs more evidence.

There is a second problem even when every name appears. Who supplied the names? The [Konflux trust model](https://konflux-ci.dev/docs/trust-model/) describes a related issue in build provenance. A task can report an existing image as its output. A separate service can faithfully sign the resulting provenance. Konflux also checks which tasks the pipeline used. The analogous mistake in testing is to give a separate signer a JUnit file written by the candidate and treat the signature as independent observation.

## A small contract for a release gate

The proposed design starts with a protected set of release-critical cases. The team keeps ordinary development tests in the repository and accepts changes to them through normal review. A smaller set of checks governs promotion. Changes to that set require a review independent of the candidate's author.

For the queue service, an obligation could look like this.

~~~yaml
case: queue.recover_expired_lease
suite: queue-contracts@7
platform: linux-amd64
database: postgres-16
attempt_policy: first-valid-attempt-must-pass
~~~

The label helps a human find the case. Before dispatch, the controller resolves the suite, runner image and fixtures to immutable digests. It records the effective policy and assignment for each worker. A stable label alone would allow a weaker assertion to inherit the history of its predecessor.

**The controller selects the subject.** A source check identifies the repository and exact checked-out revision, including the synthetic merge candidate where applicable. An artifact check identifies the actual package or image by digest. Build provenance links that artifact to source. Rebuilding after the test creates a new verification obligation whenever the output digest changes.

**The runner observes execution.** For the queue example, a harness outside the candidate process starts the identified service. It submits a job, terminates the worker, waits for lease expiry, and checks that another worker receives the job. The harness controls the clock or records the timing assumptions. It records case start, terminal outcome, worker identity and attempt. It can report a timeout even when the service exits cleanly.

An in-process unit test has a different trust boundary. Candidate code may share memory and privileges with the test framework. Moving the signing key outside that process protects the key. The resulting record should still describe the observation accurately, such as “the framework reported a pass.”

**The verifier reconciles the records.** It first checks the issuer, subject, run, configuration and assignment. It rejects ambiguous attempts and applies the retry policy. For the remaining records, the core calculation is small.

~~~text
required  = {enqueue, dequeue, renew, recover}
passed    = {enqueue, dequeue}
missing   = required − passed
          = {renew, recover}
~~~

The example abbreviates each case and configuration pair to a name. A set difference alone would hide conflicting outcomes. A failed case followed by a pass remains a failed first attempt under the example policy. An infrastructure interruption can qualify for a replacement attempt only under an explicit rule.

The verifier therefore keeps completion evidence separate from acceptable passes. A failed assertion is evidence that the case ran, so it must not be reported as missing work.

~~~text
required     = {enqueue, dequeue, renew, recover}
completed    = {enqueue, dequeue}
passed       = {enqueue, dequeue}

missing      = required − completed
             = {renew, recover}
unsuccessful = (required ∩ completed) − passed
             = {}
~~~

Each terminal outcome is retained with its classification, so a failure and an absent record stay distinguishable.

The gate reports insufficient evidence for the missing cases. A failed recovery assertion produces a different decision. The scheduler can repair the first condition by dispatching the missing work. The second calls for investigation of the service, the test or both.

![The verifier compares obligations with completed cases and routes each outcome.](figures/fig-verifier.svg)

*Each decision has a different operational consequence.*

## The release decision has its own lifetime

Suppose the team adds a PostgreSQL 17 requirement tomorrow. Yesterday's PostgreSQL 16 execution remains a useful historical fact. The release decision changes because the new policy asks a different question.

A verifier can record the subject digest, policy digest, input attestation digests, decision time and verdict together. The [SLSA Verification Summary Attestation](https://slsa.dev/spec/v1.2/verification_summary) provides a model for communicating a verifier's policy assessment. A team with its own test acceptance rules can publish a separate predicate for that decision. Passing the queue tests confers no SLSA level.

For a single CI system, protected run records and a required check may already answer the question at lower cost. A portable signed statement becomes worth considering when a second system has to make the decision later, perhaps after the original job logs expire. Even then, a digest cannot recover a deleted report. The team needs a retention period for the underlying evidence and a way to retrieve it.

## A complete run can still miss the bug

A harder failure survives every check above. The replacement worker receives the job twice. The recovery test asserts only that it received the job at least once. Every required test ran and every reported pass was genuine.

[Liu and colleagues](https://proceedings.neurips.cc/paper_files/paper/2023/hash/43e9d647ccd3e4b7b5baab53f0368686-Abstract.html) expanded HumanEval's test cases roughly eightyfold for HumanEval+. Across 26 language models, the expanded suite exposed incorrect programs that had passed the original tests. The study concerns code generation benchmarks. It illustrates why a verdict depends on the suite and leaves the value of signed records in production an open question.

A separate question arises when a team evaluates an agent's ability to solve a task independently. [Luo and colleagues](https://arxiv.org/abs/2609.34262) audited 3,810 passing trajectories across 29 model–benchmark cohorts in a 2026 preprint. Their framework separates evidence of rule violations from weaknesses in the evaluator. A completed test run cannot establish which information the agent used to produce its solution. That claim requires evidence about the work process. Production release policies may have no reason to make it.

## An experiment that could rule out extra infrastructure

A small pilot could replay the same queue-service runs through three gates. The first checks job status and counts. The second reconciles protected CI records against the required cases. The third performs the same reconciliation from signed statements in a separate release service.

A proposed one-day experiment would cap execution at 100 runner-minutes. Twenty clean runs and twenty runs each with a duplicated shard, a skipped recovery case, a stale report or an interrupted worker would yield 100 trials. Each trial would feed all three gates. The operator would record incorrect approvals by fault type, clean runs blocked, decision latency and bytes retained. A second pass would remove access to the CI API and test which decisions remain reproducible from retained evidence.

The important comparison is between the last two gates. Both should catch the same omissions given equivalent trustworthy inputs. If the protected CI records remain available to every consumer and reproduce every required decision, the experiment offers little reason to operate a separate signing service. If all three gates accept a weakened recovery assertion, that result identifies the next experiment in test adequacy.

## Practical Takeaways

- A release team can start with the few regression cases whose absence would change a deployment decision.
- The controller should preserve expected assignments before dispatch. The runner should record completed cases independently.
- A merge coordinator needs separate outcomes for failed checks and missing evidence. Each calls for a different next action.
- A deployment gate should compare the digest of the artifact about to ship with the subject of the relevant execution record.

The useful question during an incident is specific. Which observation justified shipping this binary, and would the team still accept that observation today?

## Positioning note

This note is not a specification, a standard, or vendor documentation. It proposes a release-gate design, an unrun experiment and a reading of published specifications for one engineering decision: what a merge coordinator may accept from an agent's verification work. The queue incident is hypothetical.

## Status and scope

This exploratory rmax.ai personal lab note proposes a release-gate design and an unrun experiment. It interprets published research and specifications for an engineering decision. It carries no vendor endorsement or standards authority. The queue incident is hypothetical.

## References

- in-toto. [Predicate type: Test Result](https://github.com/in-toto/attestation/blob/main/spec/predicates/test-result.md). Attestation Framework, v0.1.
- Konflux. [Trust and security model](https://konflux-ci.dev/docs/trust-model/). Project documentation.
- OpenSSF. [Verification Summary Attestation (VSA)](https://slsa.dev/spec/v1.2/verification_summary). SLSA v1.2.
- Jiawei Liu, Chunqiu Steven Xia, Yuyao Wang and Lingming Zhang. [Is Your Code Generated by ChatGPT Really Correct? Rigorous Evaluation of Large Language Models for Code Generation](https://proceedings.neurips.cc/paper_files/paper/2023/hash/43e9d647ccd3e4b7b5baab53f0368686-Abstract.html). NeurIPS, 2023.
- Weijun Luo et al. [Maintaining Benchmarks Against Increasingly Capable Agents: Detection and Remediation of Unearned Passes](https://arxiv.org/abs/2609.34262). arXiv preprint, 2026.
