---
title: "The Verification Frontier"
slug: the-verification-frontier
description: "What a failed Collatz campaign, a working C compiler and a perovskite solar cell tell us about where AI can accelerate discovery."
author: Max
site: rmax.ai
section: notes
type: essay
status: published
date: 2026-12-09
updated: 2026-12-09
tags:
  - AI engineering
  - formal verification
  - mathematics
  - autonomous agents
  - scientific discovery
reading_time: "12–14 min"
canonical_url: "https://rmax.ai/notes/the-verification-frontier/"
license: "CC BY 4.0"
---

# The Verification Frontier

In May 2026, a team studying open mathematical problems described an unusual division of labor. Researchers chose conjectures. Several AI agents tried to prove them. After each edit, Lean, a proof assistant, returned either an accepted step or a precise account of what still needed proving. In one version, the agents searched independently. In another, an evolutionary algorithm coordinated their attempts. The more elaborate system resolved nine of 353 open Erdős problems in the study. The simpler system reproduced those successes, though some were more expensive to find. Both the nine and the 353 matter. [Tsoukalas et al., May 21](https://arxiv.org/abs/2605.22763)

Software engineers will recognize the working arrangement. Someone who can state a requirement and run a reliable test can delegate many attempts at satisfying it. A mathematician with a formal conjecture can now do something similar, with an unusually strong guarantee about the answer and almost no guarantee about how to find it.

I call the boundary between those situations and the rest of expert work the **verification frontier**. My hypothesis is that its location helps predict where agents will change work fastest. Cheap checks are only one condition. The check must cover something people care about, failures must help direct the next attempt, and successes must survive reuse. A compiler, a proof kernel and a solar-cell test rig each satisfy a different part of that bargain.

## I. Why software engineering moved first

Software had an unusual head start. Long before language models, programmers had arranged for a machine to tell them what a proposed change did. A compiler locates an ill-typed expression. A regression test preserves an example of a previous mistake. Continuous integration runs those checks in a reproducible environment. Static analysis can rule out classes of errors, a benchmark can expose a slower implementation, and production traces can reveal a sequence of events nobody thought to test. These instruments answer different questions. Their combination gives an agent somewhere productive to go after its first guess fails.

Consider Nicholas Carlini’s experiment at Anthropic. A team of Claude instances built a C compiler capable of compiling the Linux kernel. When agents working on the same failing build converged on the same bug, adding workers bought little. GCC, an existing compiler, supplied the missing instrument. By mixing object files produced by the two compilers, the harness could isolate failures to smaller portions of Linux. That made distinct pieces of the problem available to different workers. A change in *diagnosis* unlocked parallelism. A successful kernel build still left questions about generated-code quality and the rest of the C ecosystem. [Engineering report and repository, February 2026](https://www.anthropic.com/research/building-c-compiler)

At OpenAI, a small engineering team reported shipping an internal beta product with Codex writing application code, tests and tooling. Engineers made the running application, logs and metrics accessible to agents and encoded architectural constraints in repository checks. The team reported roughly 1,500 merged pull requests in five months. That documents an organizational change. Estimating its productivity effect would require a comparable team, comparable requirements and evidence about maintenance and incidents. Pull requests supply none of those denominators. [OpenAI’s account](https://openai.com/index/harness-engineering/)

The counterevidence deserves equal billing. METR’s randomized early-2025 study found experienced contributors took 19% longer with AI on tasks in familiar repositories. Its February 2026 follow-up found that developers’ willingness to participate and their choice of tasks had changed, making the new effect difficult to estimate. Even the test itself can age badly. SWE-bench turned real GitHub issues into executable repair tasks. OpenAI later retired its Verified subset from its own evaluations, citing flawed tests and exposure of benchmark material during training. A professional team needs separate evidence that the program runs, that it satisfies an independently chosen specification and that it behaves acceptably after release. [METR study](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf) · [Follow-up](https://metr.org/blog/2026-02-24-uplift-update/) · [SWE-bench](https://arxiv.org/abs/2310.06770) · [Benchmark audit](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)

## II. Mathematics is acquiring a discovery engine

A Lean theorem has a statement and a proof. Software called an elaborator translates the mathematician’s notation and proof instructions into a simpler language. A small kernel checks the resulting proof object against the statement, definitions and assumptions. Mathlib supplies reusable formal mathematics. An agent can invoke a library theorem, inspect the goals left over and try a different lemma. The kernel can settle whether the pieces fit. Deciding whether the theorem captures the original question requires reading the statement, including its quantifiers and hypotheses. [Lean reference](https://lean-lang.org/doc/reference/latest/Elaboration-and-Compilation/) · [Mathlib](https://github.com/leanprover-community/mathlib4)

The distinction was easier to miss at the Olympiad. DeepMind’s AlphaProof and its specialized geometry system AlphaGeometry 2 jointly reached silver-medal standard on the 2024 competition, with people translating problems into formal language. The AlphaProof research appeared in *Nature* in November 2025. Olympiad setters already know that an elegant solution exists. Open problems offer no such service. In October 2026, OpenAI published a batch of mathematical results with Lean formalizations for many and provision for revisions. The release itself distinguished the papers from the subset with formal artifacts. [Competition report](https://deepmind.google/blog/ai-solves-imo-problems-at-silver-medal-level/) · [Publication record](https://www.natureasia.com/en/info/press-releases/detail/9147) · [October release](https://openai.com/index/sharing-ai-progress-in-mathematics/)

Erdős problem 728 illustrates what reuse looks like. Kevin Barreto operated GPT-5.2 Pro and Harmonic’s Aristotle on a question about divisibility of factorials. The human-readable write-up maps steps to named Lean lemmas. One invokes an existing Mathlib result expressing a divisibility calculation in terms of carries in arithmetic. A later researcher can follow precisely where the imported mathematics ends and the new argument begins. The problem catalogue also records how literal readings admit trivial cases. Choosing a strengthened statement that addresses the intended question was itself mathematical work. [Proof and lemma map](https://arxiv.org/abs/2601.07421) · [Problem 728](https://www.erdosproblems.com/728)

Collatz supplies the instructive failure. Repeatedly halve an even positive integer or triple an odd one and add one. Does every starting value reach one? (Formally: for all positive integers n, the orbit reaches 1. That restriction matters in the appendix.) Anton Shakov’s Principia campaign recorded verdicts for 97 approaches in July and August. Its round 50 reports an implication from two open hypotheses. One excludes infinite sequences whose sufficiently long prefixes all occupy a specified small region. The other excludes a divisibility condition required for nontrivial cycles; as literally worded in the notes it admits a one-word counterexample, so its domain must be restricted (references). The archived Lean skeletons contain `sorry`, a placeholder that admits a missing proof. On December 5, an independent account reported Shakov describing continuing Collatz work. I could verify neither a distinct December theorem stating fewer obligations nor an independent check discharging them. The exact summer statements are transcribed in the accompanying references. Collatz remains open. [Research notes](https://github.com/PrincipiaMathOrg/collatz/blob/main/RESEARCH_NOTES.md) · [Artifact inventory](https://github.com/PrincipiaMathOrg/collatz) · [December account](https://vibemathlab.com/news/subconscious-cusps-dense-primes-lean-2026-12)

## III. The economics of verification

A first approximation is **useful discovery throughput ≈ candidate generation rate × probability a candidate is genuinely useful × probability a useful candidate is successfully validated**. The units are useful validations per unit time. This heuristic assumes enough checking capacity to keep up. If a lab can generate a thousand designs per day and assay ten, the relevant rate is the ten it selects. Ranking determines their hit rate. False positives consume follow-up capacity, and an assay that answers the wrong question can have excellent repeatability.

```mermaid
    flowchart TD
        subgraph g_attempt["Attempts"]
            direction LR
            g_gen["Generate"] --> g_eval["Evaluate"] --> g_out{"Verdict"}
            g_out -->|"accepted"| g_ok(["Validated"])
            g_out -.->|"diagnostic"| g_diag["counterexample"]
            g_out -.->|"dead end"| g_false["false"]
            g_false -.-> g_log[("log")]
            g_diag -.-> g_gen
        end
        subgraph g_reuse["Reuse"]
            direction LR
            g_lib[("Library")] -.->|"if retrievable"| g_next["Next search"] -.-> g_example["Erdos 728 reuses Mathlib"]
        end
        g_ok ~~~ g_lib
        g_log ~~~ g_lib
        linkStyle 4 stroke:#ef4444,stroke-dasharray:6 3
        class g_gen,g_eval,g_false,g_log neutral
        class g_out,g_ok evaluation
        class g_diag diagnostic
        class g_lib,g_next,g_example positive
        classDef neutral fill:#1f2937,stroke:#6b7280,color:#e6eef8
        classDef evaluation fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8
        classDef diagnostic fill:#7f1d1d,stroke:#ef4444,color:#e6eef8
        classDef positive fill:#14532d,stroke:#22c55e,color:#e6eef8
```

*Figure 1 — More attempts increase volume. A reusable result can change the odds on a later problem.*

Latency matters independently of cost. One hundred simultaneous measurements can reveal which candidate leads. Ten successive batches can use early failures to decide which region deserves the remaining measurements. A one-bit rejection may suffice when mutations of a good design often improve it. On a hard conjecture, a million rejections can leave the million-and-first attempt exactly where the first began. A counterexample or a precise unsolved subgoal is valuable because it changes the distribution of subsequent guesses.

The strongest case for compounding comes from results that shorten later searches. In the Equational Theories Project, researchers mapped implications among 4,694 algebraic laws. If law A implies B and B implies C, the team can infer A implies C without launching another search. A single finite counterexample can also rule out multiple proposed implications. Here the structure of the question explains how verified knowledge accumulates. Contrast a library swollen with highly specific lemmas that a search engine cannot retrieve. To measure compounding, freeze the model and compute budget, vary access to earlier results, and compare performance on *new* problems. Counting yesterday’s proofs again would manufacture the effect. [Equational Theories Project](https://arxiv.org/abs/2512.07087)

## IV. Which sciences come next?

The unit of comparison is the claim. Two claims about the same molecule can sit on opposite sides of the frontier. The time bands below indicate the relevant engineering scale, not measured field averages.

| Field | Candidate and evaluator | Cost, latency and character | Human decision or broken link |
|---|---|---|---|
| Software | Patch → types, tests, traces | Cheap local checks in seconds to minutes. Live evidence accumulates over time. | Owners choose invariants and interpret incidents. Tests sample behavior. |
| Mathematics | Proof → kernel and axiom audit | Usually inexpensive deterministic replay. Search can consume days. | Mathematicians check intended meaning, novelty and significance. |
| Semiconductors | Circuit rewrite → equivalence checker, simulation, timing models | Digital checks range from short runs to costly sign-off. Fabrication is slower still. | Designers choose constraints. Logical equivalence leaves physical performance open. |
| Chemistry and materials | Composition or process → simulation, robotic fabrication, measured performance | Compute screens precede experimental batches. Aging can take weeks. | Chemists interpret drift, scale effects and transfer between instruments. |
| Biology and medicine | Molecular design → structure prediction, automated assay, independent biological study | Inference is relatively cheap. Assays consume samples and time. Clinical outcomes take longer. | Scientists select controls and endpoints. An assay hit has limited reach into human physiology. |
| Physics and engineering | Control policy → numerical simulator, constrained apparatus trial | Simulations parallelize. Instrument access limits experimental validation. | Physicists define operating limits and assess model discrepancy. |

<svg viewBox="0 0 720 512" width="100%" role="img" aria-labelledby="fig2-title fig2-desc"
     xmlns="http://www.w3.org/2000/svg" font-family="Inter, system-ui, sans-serif" fill="#e6eef8">
  <title id="fig2-title">A frontier map of claims across disciplines</title>
  <desc id="fig2-desc">In software, mathematics, chips, materials, biology and physics, a hollow mark shows what a check establishes and a filled mark shows the intended claim, while the clock beside the materials pair marks a slow solar-cell stability measurement whose precise endpoint applies to its protocol.</desc>
  <defs>
    <circle id="vf-logical" r="5"/>
    <rect id="vf-statistical" x="-5" y="-5" width="10" height="10"/>
    <path id="vf-experimental" d="M0 -7 7 0 0 7 -7 0Z"/>
    <g id="vf-clock" fill="none" stroke="#ef4444" stroke-width="1.5">
      <circle r="10" stroke-dasharray="3 2"/>
      <path d="M0 -6V0L4 3"/>
    </g>
  </defs>
  <g stroke="#334155">
    <rect x="90" y="40" width="600" height="106" fill="#0f1724"/>
    <rect x="90" y="146" width="600" height="107" fill="#111c2e"/>
    <rect x="90" y="253" width="600" height="107" fill="#0f1724"/>
  </g>
  <g fill="#94a3b8" font-size="12" text-anchor="end">
    <text x="680" y="58">instrument or longitudinal</text>
    <text x="680" y="164">compute-intensive</text>
    <text x="680" y="272">local execution</text>
  </g>
  <path d="M86 46 90 40 94 46 M90 40V360H696 M690 356 696 360 690 364" stroke="#94a3b8"
        fill="none" vector-effect="non-scaling-stroke"/>
  <g font-size="14" text-anchor="middle">
    <text transform="translate(43 201) rotate(-90)">gap: what the check proves vs. what the claim needs</text>
    <text x="390" y="382">evaluation timescale →</text>
  </g>
  <g aria-label="SW">
    <path d="M125 330V210" fill="none" stroke="#94a3b8"/>
    <use href="#vf-logical" x="125" y="330" stroke="#3b82f6" stroke-width="2" fill="#0f1724"/>
    <use href="#vf-statistical" x="125" y="210" stroke="#22c55e" stroke-width="2" fill="#22c55e"/>
    <text x="125" y="349" text-anchor="middle" font-size="13" font-weight="600">SW</text>
  </g>
  <g aria-label="MAT">
    <path d="M205 334V185" fill="none" stroke="#94a3b8"/>
    <use href="#vf-logical" x="205" y="334" stroke="#3b82f6" stroke-width="2" fill="#0f1724"/>
    <use href="#vf-logical" x="205" y="185" stroke="#3b82f6" stroke-width="2" fill="#3b82f6"/>
    <text x="205" y="353" text-anchor="middle" font-size="13" font-weight="600">MAT</text>
  </g>
  <g aria-label="CHIP">
    <path d="M287 318V132" fill="none" stroke="#94a3b8"/>
    <use href="#vf-logical" x="287" y="318" stroke="#3b82f6" stroke-width="2" fill="#0f1724"/>
    <use href="#vf-experimental" x="287" y="132" stroke="#7c3aed" stroke-width="2" fill="#7c3aed"/>
    <text x="287" y="337" text-anchor="middle" font-size="13" font-weight="600">CHIP</text>
  </g>
  <g aria-label="CHEM">
    <path d="M388 230V97" fill="none" stroke="#94a3b8"/>
    <use href="#vf-experimental" x="388" y="230" stroke="#7c3aed" stroke-width="2" fill="#0f1724"/>
    <use href="#vf-experimental" x="388" y="97" stroke="#7c3aed" stroke-width="2" fill="#7c3aed"/>
    <text x="388" y="249" text-anchor="middle" font-size="13" font-weight="600">CHEM</text>
  </g>
  <g aria-label="BIO">
    <path d="M477 237V73" fill="none" stroke="#94a3b8"/>
    <use href="#vf-statistical" x="477" y="237" stroke="#22c55e" stroke-width="2" fill="#0f1724"/>
    <use href="#vf-experimental" x="477" y="73" stroke="#7c3aed" stroke-width="2" fill="#7c3aed"/>
    <text x="477" y="256" text-anchor="middle" font-size="13" font-weight="600">BIO</text>
  </g>
  <g aria-label="PHY">
    <path d="M553 224V113" fill="none" stroke="#94a3b8"/>
    <use href="#vf-statistical" x="553" y="224" stroke="#22c55e" stroke-width="2" fill="#0f1724"/>
    <use href="#vf-experimental" x="553" y="113" stroke="#7c3aed" stroke-width="2" fill="#7c3aed"/>
    <text x="553" y="243" text-anchor="middle" font-size="13" font-weight="600">PHY</text>
  </g>
  <use href="#vf-clock" x="408" y="97"/>
  <g font-size="12">
    <use href="#vf-logical" x="19" y="405" stroke="#3b82f6" stroke-width="2" fill="#3b82f6"/>
    <text x="31" y="409">logical</text>
    <use href="#vf-statistical" x="106" y="405" stroke="#22c55e" stroke-width="2" fill="#22c55e"/>
    <text x="118" y="409">statistical</text>
    <use href="#vf-experimental" x="210" y="405" stroke="#7c3aed" stroke-width="2" fill="#7c3aed"/>
    <text x="222" y="409">experimental</text>
    <circle cx="383" cy="405" r="5" stroke="#e6eef8" fill="none"/>
    <text x="395" y="409">established</text>
    <circle cx="500" cy="405" r="5" stroke="#e6eef8" fill="#e6eef8"/>
    <text x="512" y="409">intended</text>
    <text x="12" y="431"><tspan font-weight="700">SW</tspan><tspan dx="7">passes regression → reliable after rollout</tspan></text>
    <text x="12" y="449"><tspan font-weight="700">MAT</tspan><tspan dx="7">proof inhabits type → conjectures captured</tspan></text>
    <text x="12" y="467"><tspan font-weight="700">CHIP</tspan><tspan dx="7">logic equivalent → chip meets physical targets</tspan></text>
    <text x="402" y="431"><tspan font-weight="700">CHEM</tspan><tspan dx="7">small-cell efficiency → durable module</tspan></text>
    <text x="402" y="449"><tspan font-weight="700">BIO</tspan><tspan dx="7">predicted structure → improved patient outcome</tspan></text>
    <text x="402" y="467"><tspan font-weight="700">PHY</tspan><tspan dx="7">stable in simulator → tracks target on TCV</tspan></text>
    <use href="#vf-clock" x="22" y="491"/>
    <text x="40" y="495">Solar-cell stability: slow observation, precise but protocol-specific endpoint.</text>
  </g>
</svg>

*Figure 2 — A profession occupies several positions. Changing the claim changes the price of evidence.*

Three experiments locate that boundary more precisely. DeepMind’s AlphaEvolve proposed removing unnecessary bits in a TPU arithmetic circuit. Designers validated the rewrite. The paper names the downstream synthesis toolchain that independently caught the same optimization. Earlier discovery at the design-description stage was real. An incremental gain in manufactured silicon cannot be inferred. [AlphaEvolve technical report](https://arxiv.org/abs/2506.13131)

In perovskite photovoltaics, a team coupled molecular selection to automated device fabrication and measurement. Its April 2026 paper reports certified maximum-power-point efficiency of 27.18% for a small cell, and a separate 1,200-hour stability measurement. A robot can improve consistency across samples. It still takes 1,200 hours to observe what happens over 1,200 hours under that protocol. In plasma physics, researchers tested simulation-trained magnetic controllers on the TCV tokamak. That final experiment answered whether a policy transferred to a particular machine. Symbolic constraints and numerical simulation can eliminate candidates before anyone spends a discharge on them. [Solar-cell experiment](https://pubmed.ncbi.nlm.nih.gov/41981326/) · [TCV experiments](https://deepmind.google/research/publications/30578/)

Biology also challenges the thesis. AlphaFold 3 improved prediction of molecular complexes using accumulated experimental structures, although obtaining a fresh structure remains costly. Historical observations can amortize the price of validation across future predictions. Conversely, automated cell-culture measurements can close a loop around a narrow growth endpoint while leaving a proposed mechanism untested. Prediction, optimization and causal explanation have different evidentiary prices. [AlphaFold 3](https://www.nature.com/articles/s41586-024-07487-w) · [Documented limitations](https://www.ebi.ac.uk/training/online/courses/alphafold/alphafold-3-and-alphafold-server/introducing-alphafold-3/what-alphafold-3-struggles-with/) · [Automated laboratory study](https://doi.org/10.1038/s41598-025-89069-y)

## V. The changing role of experts

Imagine giving a mathematician another hundred agents. The scarce hour may now be the one spent deciding whether to strengthen a conjecture, split off a lemma or abandon a technically correct result already implicit in the literature. Give a device physicist another hundred candidate materials and the corresponding decision is which ten deserve instrument time, including the control that might invalidate the apparent winner.

```mermaid
    flowchart TD
        subgraph e_base["Baseline"]
            direction LR
            e_problem["Formulate"] --> e_route["Explore"] --> e_sample(["Evaluate"]) --> e_revise["Interpret"]
        end
        subgraph e_agents["Agent-supervised"]
            direction LR
            e_objective["Formulate"] --> e_assign["Explore"] --> e_eval(["Evaluate"]) --> e_review(["Review"]) --> e_decide{"Interpret"}
            e_eval -.->|"cluster"| e_objective
            e_review -.->|"disagreement"| e_objective
        end
        e_revise ~~~ e_objective
        class e_problem,e_route,e_sample,e_revise neutral
        class e_objective,e_assign search
        class e_eval,e_review evaluation
        class e_decide expert
        classDef neutral fill:#1f2937,stroke:#6b7280,color:#e6eef8
        classDef search fill:#1e3a5f,stroke:#3b82f6,color:#e6eef8
        classDef evaluation fill:#3b1f6e,stroke:#7c3aed,color:#e6eef8
        classDef expert fill:#7f1d1d,stroke:#ef4444,color:#e6eef8
```

*Figure 3 — Delegation multiplies attempts. Experts remain accountable for the target, the evidence and the decision to pursue it.*

That is a plausible occupation for a research harness engineer. The work includes representing the question, distributing genuinely different searches, preserving failed attempts, exposing instruments to software and arranging independent acceptance tests. It also includes knowing when to interrupt the machinery. A scientist who notices every successful candidate exploits the same calibration artifact has made a more valuable contribution than another week of unattended search.

## VI. Five tests for 2027

These forecasts concern new public evidence dated January–December 2027. Each misses if its threshold is absent by year-end.

1. **Mathematics, by June — high.** Two independent teams will each publish a multi-agent proof of a previously open question with a replayable Lean artifact and outside confirmation of the statement’s meaning. Shared libraries make entry cheaper. Two wrappers around the same proof count once.
2. **Software, by September — medium.** Two maintained open-source projects will each merge at least three agent-authored changes under a required, machine-checked formal property. Narrow specifications make adoption economical. Optional demonstrations or tests over examples alone miss.
3. **Scientific platforms, by September — medium.** One public shared evaluation platform outside mathematics and software will publish independent reruns by two outside teams, each using identifiable versions of the candidates, inputs and scoring rules. Reusing instrumentation should lower setup costs. Internal reruns alone miss.
4. **Laboratories, by December — medium.** Two independent sites will prospectively run one shared automated experiment-selection protocol and publicly report every attempted batch against a baseline declared before the run. Transfer is the economic prize. Retrospective simulations or winner-only reports miss.
5. **Expert work, by December — low.** Three independent scientific employers will advertise roles explicitly combining agent search, evaluator ownership and domain validation. Split accountability creates demand for that combination. Generic AI-scientist vacancies miss.

## VII. What could prevent this revolution?

Goodhart’s law becomes operational when an agent can spend all night finding the easiest way to satisfy a metric. Hidden tests, independent instruments, held-out samples and replication can reduce that vulnerability. They cost money, and a hidden test eventually becomes another training signal if queried often enough. Logging discarded hypotheses and publishing denominators help distinguish productive exploration from selection of a lucky result.

Other obstacles are fundamental to the claim being made. Logical consistency cannot establish clinical benefit. Repeated measurements on one instrument cannot establish reproducibility elsewhere. A fast proof checker offers no lower bound on the chance that the next search finds a useful idea. As the easy cases disappear, correlated agents can burn increasing compute on increasingly similar failures. Better decomposition may rescue a particular search. No architecture promises a supply of fruitful decompositions.

## The next infrastructure for intelligence

Which disciplines can build machines capable of evaluating AI-generated work at scale? Look first within each profession, at the narrow claims for which someone can already specify a decisive observation. Then ask what happens to the *next* investigation after that observation comes in. A rejected candidate can expose a new constraint. A proved lemma can eliminate a whole family of searches. A measured material can calibrate the next experiment.

That second use is where cumulative scientific progress becomes plausible. It offers no warrant for an exponential forecast. My bet for 2027 is more concrete: the most consequential instrument in some research groups will be the one that tells a hundred agents they are all making the same mistake.

## Practical Takeaways

- State the claim precisely enough to say which observation would settle it.
- Keep failed attempts and their diagnostics so the next search can rule out a route that already failed.
- Reserve instrument time for controls as well as promising candidates.
- Record how many candidates were tried so readers can judge what a successful result means.

## Positioning

This personal-lab hypothesis asks where automated verification changes the work of domain experts. It is for researchers and engineers deciding which parts of an investigation to automate. It offers neither a benchmark nor a productivity estimate or a survey.

## Status & Scope

This exploratory note uses evidence available through December 9, 2026. The five 2027 forecasts are pre-registered predictions to be scored in the companion scorecard. Citations were checked at source on December 9, 2026, and those checks will age as the sources change.

## Companions

- [Research references](/notes/the-verification-frontier/references/) — source dates, limitations and the Collatz appendix.
- [2027 prediction scorecard](/notes/the-verification-frontier/scorecard/) — thresholds, deadlines and rules for scoring the five forecasts.
- [Diagram briefs](/notes/the-verification-frontier/diagram-briefs/): the specifications these three figures were built from.
