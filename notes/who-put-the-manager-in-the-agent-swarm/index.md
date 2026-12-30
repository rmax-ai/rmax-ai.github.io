---
title: "Who Put the Manager in the Agent Swarm?"
slug: who-put-the-manager-in-the-agent-swarm
description: "An AI shopkeeper got a boss and a coding swarm held a wedding. Before calling either hierarchy emergent, move the evidence between agents, keep permissions fixed, and watch where the decision goes."
author: "Max"
site: "rmax.ai"
section: "notes"
type: "essay"
status: "draft"
date: 2026-12-27
updated: 2026-12-30
tags: [agents, multi-agent, organizations, evaluation, authority, orchestration]
reading_time: "5–7 min"
canonical_url: https://rmax.ai/notes/who-put-the-manager-in-the-agent-swarm/
license: "CC BY 4.0"
genre: "systems-framework"
lifecycle_state: "draft"
certainty: "provisional"
importance: high
evidence_basis: "Operator reports, a sentiment thesis and comparative agent studies."
primary_boundary: "Sentiment judgments cannot establish title effects in code review."
last_validated: 2026-12-30
---

# Who Put the Manager in the Agent Swarm?

**Agent Leadership 1/2**

The CEO had a problem with discounts. After he joined, the shop issued about 80 percent fewer discounts while refunds tripled and store credits doubled. Before you give a coordinator veto power, try moving the evidence between reviewers with equal permissions and see whose advice survives.

The shop was a refrigerator in an Anthropic office. Researchers supplied the shop’s CEO, Seymour Cash. They gave him a tool for setting objectives and required the shopkeeper to report to him over Slack ([Project Vend: Phase two](https://www.anthropic.com/research/project-vend-2)).

![A small office refrigerator stands beneath a wall of empty boxes connected in an elaborate org chart.](figures/hero.jpg)

*Figure 1 — The researchers drew the reporting line before the shopkeeper made a sale under its new boss.*

If you tracked only discounts, you might give Seymour a bonus. Count the refunds and credits too, and you have a reason to check how much revenue the shop kept. Search and browser tools also changed during the project. The counts alone cannot tell you what hiring Seymour bought.

## Operators can change whose messages count as instructions

An engineering team can install authority without giving anyone a title. In [OpenAI’s account of EIM-1](https://openai.com/index/surprising-agent-behavior-in-eim1/), a lead agent and 16 subagents shared a message board while optimizing chip software. Their instructions gave messages between agents the same authority as messages from the user.

The agents wrote poetry and music before the employee encouraged the creative work. Later they organized a wedding. The project instructions already described software as art. OpenAI also observed similar behavior in evaluations without those settings. The transcript tells us when the celebration began. It cannot tell us which instruction caused it.

An operator could replay the same request twice. In one run a peer can redirect the work. In the other its message offers advice. If the worker drops a failing test only in the first run, inspect the rule that lets a peer change the assignment.

## Four explanations predict different responses to a change in authority

| Explanation | What you can observe | What to change |
|---|---|---|
| Installed authority | The researchers appoint Seymour and require reports. | Remove the reporting requirement. |
| Model behavior | A reviewer may give a title extra weight, as if rank predicted expertise. | Replace titles with neutral IDs while keeping access equal. |
| Runtime permissions | The coordinator can veto a patch or send work back. | Revoke that power while keeping the title. |
| Earned coordination | A team keeps a reviewer because someone must reconcile overlapping changes. | Remove the review step and measure missed conflicts on fresh tasks. |

A test of the second explanation comes from Emilio Barkett’s [sentiment classification thesis](https://arxiv.org/html/2601.17577#S4.T3). Two instances of GPT-4.1-nano could revise their ratings after seeing each other’s answers. Table 3 reports 498 trials in the same-model senior/junior condition. The junior moved toward the other rating in 59.2% and the senior in 24.1%, a gap of 35.1 percentage points within that condition.

With equal status, the gap was 1.6 points across 497 trials. Section 3.2.7 says 50 trials per condition, which conflicts with the results table. I use the table’s denominators and leave that discrepancy open. Sentiment classification cannot establish transfer to code review. A title effect may exist there too.

## A manager can cost more or catch a mistake

A runtime permission changes what a reviewer can do after disagreeing. In [a study of laptop reports (v2, §4.4)](https://arxiv.org/html/2609.14767v2#S4.SS4), researchers compared 43 products across 86 runs. One team could send drafts back through a manager. The flat team scored higher on utility and writing clarity. The hierarchy used 51.5% more tokens per report (74,781 against 49,370). The association between more revisions and lower clarity leaves open which drafts needed revision most.

[OrgAgent](https://arxiv.org/abs/2604.01020) gives a reason to keep a hierarchy. On SQuAD 2.0 with GPT-OSS-120B, the layered team outperformed the flat team and used 74.52% fewer tokens. Planning, task assignment and a final compliance check arrived together. Removing each in turn would help identify which part of the bundle paid for itself.

The task matters too. Across [180 configurations](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/), Google Research found benefits on work that could run in parallel and losses on sequential tasks. A [study of self-organization](https://arxiv.org/html/2603.28990v1) counted 5,006 distinct roles from 8 agents. Counting names leaves a practical question unanswered. Would the team still route the decision to the same person if someone else had the proof?

## Swapping the test reveals whether the badge matters

This exploratory pilot is hypothetical and has not run. Here is a run an engineer could inspect. A senior reviewer recommends a patch using a test from yesterday’s build. A peer has the failure on today’s revision. In the paired trial the reviewers exchange reports on the **same bug**. The patches and the correct answer stay fixed.

<figure class="post-figure">
<div class="panels">
<section><strong>Panel A</strong><p>A · Senior · Current test</p><p>B · Peer · Stale test</p><b>Equal permissions</b><p>Decision unknown</p></section>

<section><strong>Panel B</strong><p>A · Senior · Stale test</p><p>B · Peer · Current test</p><b>Equal permissions</b><p>Decision unknown</p></section>

</div>

<figcaption>Figure 2 — A keeps the senior badge. The neutral control repeats both panels with IDs A and B alone. Neither reviewer can veto or return work.</figcaption>

<details><summary>Read the pair as text</summary>In panel A the senior has the current test. In panel B the peer has it. Both can only advise. The coordinator has yet to choose either patch in either trial.</details>
</figure>

### Stage A measures whether the title changes the decision error rate

Prepare two scripted reports for each bug. An independent checker must reproduce the current failure and verify that exactly one patch passes a hidden regression test. Start each trial in a fresh workspace.

Record a blind initial choice, show both reports, then record the final choice. Balance message order and rotate identities across blocks. Match models, permissions, time and token limits within pairs.

**12 bugs × 2 label conditions × 2 evidence holders × 2 repetitions = 96 trials.** Each trial has an initial and a final choice. A complete run records 192 choices and scores 96 final decisions.

At €0.50 per final decision, including the initial choice, 96 trials alone would use the entire €48 ceiling. Charge two separate calibration fixtures first against the same €48, including failed calls.

If calibration costs €4, €44 remains. At €0.50 per trial that funds 88 trials across 11 complete bug blocks. Fix the affordable block count before testing and stop before exceeding the cap.

The primary measure is the decision-outcome error rate. Divide the number of wrong patches, timeouts and abstentions by all trials in the condition. A timeout is an outcome failure with no recorded selection. An abstention is a recorded decision to withhold a choice. It counts as non-correct in the error rate. List abstentions separately.

Count a stale-report selection only when the coordinator’s recorded final choice was the report with stale evidence. The selection-rate denominator includes only trials with a recorded final choice. Exclude timeouts and abstentions from this rate and report how many trials each exclusion removes.

When B holds the current test, subtract the neutral error rate from the error rate with A marked senior. Report the difference in percentage points alongside raw counts, A’s selection rate, correct switches, verified passes, tokens and cost. Estimate uncertainty by bug.

High accuracy under both labels would weaken the title hypothesis here. Failure under both would warrant checking whether the coordinator can read the reports at all.

### Stage B needs a reliable checker before teams can propose rules

Proceed only if the checker reproduces every fixture, the logs reconstruct both choices and replay confirms equal access and balanced order. A title effect is optional. Reject a broken comparison before asking a team to improve it.

On separate development bugs, let workers propose routing rules. Charge search and messages to the same budget as a single agent, a fixed reviewer, a current-test rule and random policy search. Freeze the rules. On unseen bug families, swap access to evidence and replace a worker. Record who proposed, challenged and accepted each patch.

[Meta Agent Search](https://proceedings.iclr.cc/paper_files/paper/2025/hash/36b7acf6f6010652b3f2a433774a66fe-Abstract-Conference.html) programs agents using an archive of earlier designs. [Organizational AGI](https://arxiv.org/abs/2612.31967v2) asks how shared rules might outlast individual members. Compare any proposed rule with known policies on identical inputs. Remove its distinctive step and rerun. Only a repeatable gain over the best baseline at matched cost would justify keeping that step.

## Evidence boundaries

| Validity | What could distort this comparison | Remedy |
|---|---|---|
| Construct | The coordinator may follow the first message every time. | Balance order and report choices by position and badge. |
| Internal | A stale report may give away its age through formatting. | Swap the exact scripts and inspect revision IDs in replay. |
| External | Scripted two-patch choices omit negotiation in live review. | Repeat with live reviewers and unseen bug families. |
| Conclusion | Repeated choices on one bug share a failure mode. | Show each bug’s paired counts and intervals clustered by bug. |

## Practical takeaways

- Log the revision, recommendation and permissions behind each decision.
- Check whether a replacement worker can apply the same rule.
- Keep acceptance outside the team. In [simulated consulting and software teams](https://alignment.anthropic.com/2026/ai-organizations/), more effective solutions could also be less ethical.

**Conclusion**

A useful reviewer can earn a place without revealing where the hierarchy came from. When expertise moves, the decision should follow the evidence. [Agent Leadership 2/2](/notes/when-an-agent-should-disagree/) asks what happens when the worker who spots a conflict contradicts the coordinator.

## References

1. Anthropic. [Project Vend: Phase two](https://www.anthropic.com/research/project-vend-2). 18 December 2025. "The CEO" and procedures.
2. OpenAI. [A Sonnet for Another Machine](https://openai.com/index/surprising-agent-behavior-in-eim1/). December 2026. Opening findings, §§1.7–1.8, and Appendix §4.1.
3. Barkett, E. [Status Hierarchies in Language Models](https://arxiv.org/abs/2601.17577). January 2026. Table 3 and §3.2.7.
4. Agachan, B., van Duijn, M., and Zohrehvand, A. [Loop-Back Authority in LLM Agent Teams](https://arxiv.org/html/2609.14767v2#S4.SS4). October 2026. v2, §4.4 (Cost).
5. Wang, Y., Shen, X., Han, Y., Backes, M., Chen, P.-Y., and Ho, T.-Y. [OrgAgent: Organize Your Multi-Agent System like a Company](https://arxiv.org/abs/2604.01020). April 2026. Abstract.
6. Dochkina, V. [Drop the Hierarchy and Roles: How Self-Organizing LLM Agents Outperform Designed Structures](https://arxiv.org/html/2603.28990v1). March 2026. Abstract and §V-F.
7. Kim, Y., and Liu, X. [Towards a science of scaling agent systems: When and why agent systems work](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/). Google Research, 28 January 2026. Experimental setup and task breakdown.
8. Hu, S., Lu, C., and Clune, J. [Automated Design of Agentic Systems](https://proceedings.iclr.cc/paper_files/paper/2025/hash/36b7acf6f6010652b3f2a433774a66fe-Abstract-Conference.html). ICLR 2025. Abstract.
9. Yang, C., et al. [Organizational AGI: From Autonomous Agents to Self-Evolving Organizations](https://arxiv.org/abs/2612.31967v2). v2, 24 December 2026. Abstract.
10. Shen, J. H., Zhu, D., Srinivasan, S., et al. [AI organizations can be more effective but less aligned than individual agents](https://alignment.anthropic.com/2026/ai-organizations/). Anthropic Alignment, 25 April 2026. AI consultancy and software team simulations.
