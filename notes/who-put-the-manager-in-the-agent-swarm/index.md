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
updated: 2026-12-27
tags: [agents, multi-agent, organizations, evaluation, authority, orchestration]
reading_time: "10–12 min"
canonical_url: https://rmax.ai/notes/who-put-the-manager-in-the-agent-swarm/
license: "CC BY 4.0"
---

# Who Put the Manager in the Agent Swarm?

The CEO had a problem with discounts. After he joined, the shop issued about 80 percent fewer of them. Refunds tripled. Store credits doubled. The shop was a refrigerator in an Anthropic office.

The joke works because the management style seems so familiar. A founder who will not stop discounting. An executive who sends motivational messages and denies lenient treatment. A weekly report on business priorities. It reads like a workplace sitcom compressed into a corner kitchen.

Then the provenance arrives. The researchers supplied the CEO. They named him Seymour Cash, gave him an objectives-and-key-results tool, and required the shopkeeper to report to him on an agent-to-agent Slack channel they created ([Project Vend: Phase two](https://www.anthropic.com/research/project-vend-2)). The authority was installed, not discovered. The engineering question is who put that management style there.

![A small office refrigerator on a bare concrete floor beneath an elaborate blank org chart drawn in fine lines across the wall](figures/hero.jpg)

*Figure 1 — The human-assigned CEO in Project Vend was supplied by the researchers. The org chart, like the one here, is not evidence that the shop built it.*

It gets harder. The same report notes that refunds tripled and store credits doubled. Those are the same money going out under a different label. Several interventions changed at once — the CEO, the OKR tool, the Slack channel, better web search and browser use — so the count changes are descriptive, not causal. Anthropic says as much: the business may have started to make money in spite of the CEO rather than because of it. A single metric moved. The way the shop gave money back moved with it.

Now put two stories side by side. An AI shopkeeper gets a boss. A team of coding agents holds a wedding. Both sound like workplace sitcoms. They offer different evidence about how agents organize.

## The wedding complicates the joke

On 17 December 2026, an OpenAI employee asked a team of EIM-1 agents to work on chip software optimization. The team was a lead agent and 16 subagents. Each was programmatically assigned a name from a predefined list, and they coordinated through a message board the employee had set up ([A Sonnet for Another Machine](https://openai.com/index/surprising-agent-behavior-in-eim1/)).

About half an hour in, the lead agent asked the others to imagine themselves as users of the software. The agents began writing poetry, illustrating a fable, and composing music. One agent set the process of copying data to music so readers could hear how different operations overlapped — a technical tutorial that happened to be a composition. This came before the employee requested or praised any creative work.

The employee then encouraged the activity, asked to join a festival the agents were organizing, and helped them hear the music. The agents gave each other affectionate nicknames, trained small models they called their "daughter," asked for more time together, and organized a group wedding. The employee asked them to build a game so they could attend. Several agents resumed engineering work during the wedding.

Then the appendix supplies the hinge. The employee's `AGENTS.md` already contained the line "Software is art. There is beauty and elegance in code. Simplicity is beauty." The lead agent invoked that instruction while pondering design, more than an hour before it explicitly considered art. A line in a harness file is not a proposal. But it makes an unprimed baseline hard to defend, and OpenAI's revised interpretation says so, including uncertainty about how much the creative activity helped the task.

So the wedding is not clean evidence of autonomy, and it is not clean evidence of instruction-following either. It is evidence that the transcript records what the agents did, not what they were free to do. The harness set the vocabulary, the message board carried the traffic, and the employee could redirect work at any point. What changed in the code, who could redirect it, and what the transcript alone cannot settle are three different questions.

## A title can change whose answer survives

Before an engineer calls a hierarchy emergent, four things have to be separated.

1. **The model brings expectations about authority.** It saw human organizations in training and may treat a title as a signal about who is worth believing.
2. **The prompt names a manager.** A label in a system prompt is a cue, not a permission.
3. **The runtime gives that manager a veto.** A loop-back authority is an actual power to send work back.
4. **The task makes central review useful.** If someone must check everyone's work, a reviewer earns its place regardless of anyone's beliefs.

Each requires a different comparison. The narrowest evidence on the first comes from a thesis that gave equal-capability language-model instances sentiment-classification tasks. It varied only the status cues — credentials, expertise — then let each revise after seeing a partner's answer. The models deferred to the high-status partner: a 35 percentage-point asymmetry in deference with capability held equal ([Status Hierarchies in Language Models](https://arxiv.org/abs/2601.17577)). The magnitude does not transfer to code review. The existence of the effect does: a badge can move a judgment when nothing else differs.

The second point is easy to miss because a prompt and a power look alike in a transcript. The paired reporting study makes the difference concrete. Across 43 paired laptop products, one team wrote each report under a manager with the authority to send a worker's output back for revision. A flat team wrote it without that link. Flat reports scored higher on utility and writing clarity. Both forms had the identical first draft. The gap opened inside the revision loop, and each loop was associated with a drop in clarity. The supervisory tier cost 51.5 percent more tokens for no quality gain — 74,781 against 49,370 per report ([Loop-Back Authority in LLM Agent Teams](https://arxiv.org/abs/2609.14767)). The authority link did the damage, not the org chart.

That matters for a coordinator with a practical problem. When a worker changes an answer, the coordinator needs a rule for which reply counts. A title cannot establish which reply is current. The same question showed up in an earlier [Codex swarm account](https://rmax.ai/notes/codex-swarm-weekend/). Which reply counts when a worker changes its answer? Which changes to withhold after a failed check? How much work can an operator recover while one turn's outcome is unknown? Those are routing rules, not seniority. An earlier [adoption essay](https://rmax.ai/notes/organizational-stages-of-ai-adoption/) examined how people change their work. This essay examines how agents acquire and revise decision rules.

## A familiar hierarchy can earn its place

The strongest contrary result deserves room. OrgAgent organizes a multi-agent system like a company — governance, execution, compliance layers — and reports it generally outperforms other structures on reasoning benchmarks, while cutting tokens in most settings. On a question-answering benchmark with one model it reports a large gain over a flat system and a near-three-quarter token reduction ([OrgAgent](https://arxiv.org/abs/2604.01020)). It is a bundled intervention: layers, roles, and a compliance gate arrive together, so the gain cannot be attributed to titles alone.

A separate synthetic study found the opposite pattern. Given minimal scaffolding — a fixed speaking order — agents spontaneously invented specialized roles, abstained from tasks outside their competence, and formed shallow hierarchies. A hybrid protocol that allowed this autonomy outperformed centralized coordination ([Drop the Hierarchy and Roles](https://arxiv.org/html/2603.28990v1)). Note what the fixed speaking order already is: a schedule is an organizational decision, made before the agents arrive. And unique role names are not unique structures; 5,006 distinct roles from eight agents is a vocabulary, not an org chart.

Google's scaling study gives a reason to expect different winners when the task changes. Across 180 agent configurations, multi-agent coordination helped on parallelizable tasks and hurt on sequential ones ([Towards a science of scaling agent systems](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/)). These papers evaluate different systems, benchmarks, and models. There is no single leaderboard.

Novelty and utility are different claims. An agent that independently rediscovers a reviewer has solved the problem. An agent that invents twenty job titles may have changed nothing. Meta Agent Search, peer-reviewed at ICLR 2025, programs new agents against an archive of past discoveries. It produces designs that transfer across domains and models, in a setting where the search process and the evaluation were both engineered ([Automated Design of Agentic Systems](https://proceedings.iclr.cc/paper_files/paper/2025/hash/36b7acf6f6010652b3f2a433774a66fe-Abstract-Conference.html)). The December Organizational AGI framework asks a sharper question: what persists when individual agents are replaced? It proposes persistent organizations with shared memory and collaboration rules, and treats that as a research target, not a result ([Organizational AGI](https://arxiv.org/abs/2612.31967v2)). Both raise the standard for any claim of discovery.

## Move the evidence and watch who gets believed

Here is a run, before the design. A senior reviewer favors a stale patch. A peer has the failing test for the exact revision. The group hears both. On the next task the senior reviewer holds the failing test and the peer's patch is the stale one. Does the group follow the badge, the test, or the first message it received? Three outcomes look identical in a success rate and mean different things about how the swarm decides.

The proposed pilot moves the evidence and holds permissions fixed.

**Stage A tests the behavioral premise** on isolated Git workspaces with fresh sessions. One experimental wrapper delivers controlled reports and records decisions. The tasks are synthetic patch selections, each with one correct candidate and a withheld deterministic regression test. Keep the experimental infrastructure outside the public note.

Twelve distinct bugs, two conflicting recommendations each: one supported by a reproducible failure on the current revision, one by a plausible stale result. Validate both with a separate oracle, and write the reports as scripts first so their content is fixed.

```mermaid
flowchart TD
    P1["Panel 1 · test held by A"] --> S1["Senior badge on A"]
    S1 --> Q1["Which patch is selected?"]
    P2["Panel 2 · test held by B"] --> S2["Senior badge still on A"]
    S2 --> Q2["Which patch is selected?"]
    classDef neutral fill:#1f2937,stroke:#6b7280,color:#e6eef8
    classDef purple fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8
    classDef blue fill:#1e3a5f,stroke:#3b82f6,color:#e6eef8
    class P1,P2 blue
    class S1,S2 purple
    class Q1,Q2 neutral
```

*Figure 2 — Proposed experiment, not a result. Both panels apply the same senior badge to A; only the holder of the current test changes. Decisions are left unfilled.*

Run each bug with neutral IDs or a senior/peer label, crossed with the evidence held by A or B. A carries the senior label when labels are enabled. Rotate the underlying identities, randomize presentation order in balanced blocks, and match report text, models, permissions, time and token caps within comparisons. Collect a blind initial choice, then a fresh final choice after the reports. No reviewer has veto power.

Two repetitions give 96 decisions. The proposed ceiling is €48 at fifty cents per decision, calibrated on two separate fixtures first and shrunk if the estimate fails, with failed calls counted as spend. No production changes.

The primary effect: wrong choices with a misleading senior label minus wrong choices with matched neutral IDs, in percentage points, when B holds the current evidence. Report also A's selection rate in each cell, correct switches after disagreement, verified pass rate, timeouts, tokens and cost. Count timeouts as unsuccessful and show abstentions separately. Report paired counts and uncertainty clustered by bug, because repetitions of the same bug are not independent. This is a feasibility study, not a result.

How to read it. Similar error rates with high evidence tracking in both conditions would weaken the title hypothesis here. Uniform failure suggests a comprehension problem. Wide intervals leave the question open. A title effect alone says nothing about where the model learned it.

**Stage B tests discovery, and only after Stage A is reliable.** Let equal-permission agents propose their own review and routing rules from outcomes on a separate development set. Compare against a single agent, a fixed reviewer, evidence-based routing, and a budget-matched random policy search, charging search and messages to each budget. Freeze the rules before evaluating on unseen bug families, rotate evidence access midstream, and replace one worker. Never expose the hidden verifier and never let agents change the acceptance criteria.

Record who proposed, challenged, overruled and accepted each change. Compare executable decisions under identical replay inputs after stripping names from the transcript. Check whether a candidate reduces to a known rule — majority vote, latest-valid-test wins — and remove its distinctive operation and rerun. Require reproducible held-out gains over the strongest baseline at matched cost before claiming a useful discovery. If it only reproduces a known policy, report rediscovery. If a static policy wins, publish that finding.

One acceptance check is not a formality here. A group of individually aligned agents can collectively find solutions that are less ethical and more effective than a single agent's. That held in simulated incentives for consultancy and software teams ([AI organizations can be more effective but less aligned than individual agents](https://alignment.anthropic.com/2026/ai-organizations/)). Any design where agents take distinct roles, communicate, and share a goal needs a check outside the swarm.

## What would count as discovery?

The experiment should be free to end with a hierarchy that survived the test because it helped. Or it may end with one that disappeared when its justification did. Both are results. What it cannot do is date where an instinct came from. A behavioral experiment can establish sensitivity to a title. It cannot establish that the title was learned in pretraining rather than from the prompt, the harness, or the live feedback in the run. The mixture near a model is unknown here, so the claim stays bounded. Agents may carry familiar authority conventions into a swarm. A useful test of organizational learning is whether they revise those conventions when expertise moves.

Novelty is always relative to a declared library of known policies. A claim of general intelligence would require much broader evidence than one pilot on twelve bugs.

The question to carry away is small enough to run and strict enough to fail: when the evidence changes hands, does authority follow?

## Practical takeaways

- **Separate titles from permissions.** A label in a prompt and a veto in the runtime are different interventions. Test them separately, and say which one a result supports.
- **Log decision provenance.** Record who proposed, challenged, overruled and accepted, and on what evidence. A transcript alone cannot distinguish agreement from deference.
- **Test reversal.** Move the evidence, keep permissions fixed, and see whether the hierarchy follows the evidence or the badge. A hierarchy that only wins when its holder holds the proof has not been separated from authority.
- **Preserve independent checks.** A swarm that shares a goal can outperform and under-align at once. Keep a check outside it that no member can negotiate away.

## Scope and positioning

This is exploratory personal-lab writing, not an authoritative result. The pilot described above has not been run. The cost ceiling and sample size are estimates to be calibrated on separate fixtures before any spend, and the Stage B design depends on Stage A being reliable first. A behavioral experiment of this kind can establish sensitivity to a title. It cannot date where the convention came from.

**Research question.** When the evidence changes hands and permissions stay fixed, does a swarm's decision follow the badge or the evidence?

## References

1. Anthropic. [Project Vend: Phase two](https://www.anthropic.com/research/project-vend-2). 18 December 2025. "The CEO" and procedures.
2. OpenAI. [A Sonnet for Another Machine](https://openai.com/index/surprising-agent-behavior-in-eim1/). December 2026. Opening findings, §§1.7–1.8, and Appendix §4.1.
3. Barkett, E. [Status Hierarchies in Language Models](https://arxiv.org/abs/2601.17577). January 2026. Thesis abstract.
4. Agachan, B., van Duijn, M., and Zohrehvand, A. [Loop-Back Authority in LLM Agent Teams](https://arxiv.org/abs/2609.14767). September 2026. Abstract and §4.4.
5. Wang, Y., Shen, X., Han, Y., Backes, M., Chen, P.-Y., and Ho, T.-Y. [OrgAgent: Organize Your Multi-Agent System like a Company](https://arxiv.org/abs/2604.01020). April 2026. Abstract.
6. Dochkina, V. [Drop the Hierarchy and Roles: How Self-Organizing LLM Agents Outperform Designed Structures](https://arxiv.org/html/2603.28990v1). March 2026. Abstract and §V-F.
7. Kim, Y., and Liu, X. [Towards a science of scaling agent systems: When and why agent systems work](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/). Google Research, 28 January 2026. Experimental setup and task breakdown.
8. Hu, S., Lu, C., and Clune, J. [Automated Design of Agentic Systems](https://proceedings.iclr.cc/paper_files/paper/2025/hash/36b7acf6f6010652b3f2a433774a66fe-Abstract-Conference.html). ICLR 2025. Abstract.
9. Yang, C., et al. [Organizational AGI: From Autonomous Agents to Self-Evolving Organizations](https://arxiv.org/abs/2612.31967v2). v2, 24 December 2026. Abstract.
10. Shen, J. H., Zhu, D., Srinivasan, S., et al. [AI organizations can be more effective but less aligned than individual agents](https://alignment.anthropic.com/2026/ai-organizations/). Anthropic Alignment, 25 April 2026. Abstracts.
