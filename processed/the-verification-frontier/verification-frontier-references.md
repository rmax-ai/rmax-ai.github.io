# The Verification Frontier — research references

Evidence cutoff: December 9, 2026. A date denotes publication or public release unless the record explicitly gives a campaign period. Living resources were consulted for this edition.

| Source | Date | Evidence and limitation |
|---|---|---|
| [Tsoukalas et al., May 21](https://arxiv.org/abs/2605.22763) | 2026-05-21 | Author-reported yields across the attempted problems. The study compares independent and coordinated searches. |
| [Engineering report and repository, February 2026](https://www.anthropic.com/research/building-c-compiler) | 2026-02-05 | Author experiment with a Linux build and a GCC reference. No controlled productivity estimate. |
| [OpenAI’s account](https://openai.com/index/harness-engineering/) | 2026-02-11 | Deployment account from the team itself. Pull requests measure activity. |
| [METR study](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf) | 2025-07-10 | Randomized study in mature projects with experienced contributors. Scope is early-2025 tools. |
| [Follow-up](https://metr.org/blog/2026-02-24-uplift-update/) | 2026-02-24 | Follow-up documents selection bias and weak identification of the new effect size. |
| [SWE-bench](https://arxiv.org/abs/2310.06770) | 2023-10 (preprint) | Executable repair tasks from historical repositories. Tests only cover specified behavior. |
| [Benchmark audit](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/) | 2026-02-23 | Benchmark maintainer documents defective tests and contamination risks. |
| [Lean reference](https://lean-lang.org/doc/reference/latest/Elaboration-and-Compilation/) | Living manual | Kernel trust boundary and elaboration. The meaning of an encoded statement needs separate review. |
| [Mathlib](https://github.com/leanprover-community/mathlib4) | Living repository | Reusable library of definitions and theorems. Live repository dates are access dates only. |
| [Competition report](https://deepmind.google/blog/ai-solves-imo-problems-at-silver-medal-level/) | 2024-07-25 | Contemporaneous report on the 2024 competition. Human formalization contributed. |
| [Publication record](https://www.natureasia.com/en/info/press-releases/detail/9147) | 2025-11-12 | Publication date of later AlphaProof research, distinct from the competition. |
| [October release](https://openai.com/index/sharing-ai-progress-in-mathematics/) | 2026-10-06, updated October 15 | Research release links papers and formalizations. Coverage varies by result. |
| [Proof and lemma map](https://arxiv.org/abs/2601.07421) | 2026-01-12 | Human exposition cross-references the actual Lean names for problem 728. |
| [Problem 728](https://www.erdosproblems.com/728) | Living catalogue | Catalogue commentary explains ambiguity in the original problem. The original catalogue page was indexed but direct retrieval was blocked; the technical write-up was read directly. |
| [Research notes](https://github.com/PrincipiaMathOrg/collatz/blob/main/RESEARCH_NOTES.md) | July–August 2026 campaign | Authors’ record separates conditional, computational and claimed proved results. |
| [Artifact inventory](https://github.com/PrincipiaMathOrg/collatz) | July–August 2026 campaign | Repository describes the status of the archived proof files. No local build performed. |
| [December account](https://vibemathlab.com/news/subconscious-cusps-dense-primes-lean-2026-12) | 2026-12-05 | Secondary report of a public comment about ongoing work. No authentication of a December reduction. |
| [Equational Theories Project](https://arxiv.org/abs/2512.07087) | 2025-12 (preprint) | Human and automated collaboration on an implication graph. Structural reuse does not establish a general growth rate. |
| [AlphaEvolve technical report](https://arxiv.org/abs/2506.13131) | 2025-06 (preprint; announced May) | Author-reported hardware design change. Downstream synthesis independently captured it. |
| [Solar-cell experiment](https://pubmed.ncbi.nlm.nih.gov/41981326/) | 2026-04-14 online; May issue | Primary device measurements. Efficiency, stability and device area have distinct denominators. |
| [TCV experiments](https://deepmind.google/research/publications/30578/) | 2024-03-01 | Physical demonstration on TCV. Transfer to another machine requires evidence. |
| [AlphaFold 3](https://www.nature.com/articles/s41586-024-07487-w) | 2024-05-08 | Experimental-structure benchmark. Prediction quality does not measure clinical utility. |
| [Documented limitations](https://www.ebi.ac.uk/training/online/courses/alphafold/alphafold-3-and-alphafold-server/introducing-alphafold-3/what-alphafold-3-struggles-with/) | Living training resource | EMBL-EBI technical guidance on known failure modes. |
| [Automated laboratory study](https://doi.org/10.1038/s41598-025-89069-y) | 2025-02-24 | Primary study of bounded laboratory automation. Narrow culture endpoints. |

### Additional research consulted

- [QED, April 27, 2026](https://arxiv.org/abs/2604.24021). Multi-agent decomposition with project-level case studies. Its reports of mathematical progress require case-specific review.
- [FrontierMath Erdős, August 2026 problem-selection baseline](https://epoch.ai/benchmarks/frontiermath-erdos). The catalogue separates a problem’s status at selection from subsequent published solutions. The live leaderboard is not a frozen December snapshot.

## What the public Collatz reduction actually says

The July–August notes describe round 50. For an odd positive integer, one accelerated step maps it to the odd part of three times the integer plus one. A word of length $k$ lists the positive exponents $a_i$ of 2 removed by those steps. Write $A_0=0$, $A_i=\\sum_{h=1}^i a_h$, $A=A_k$, and $C_w=\\sum_{i=0}^{k-1}3^{k-1-i}2^{A_i}$. The start and end of an orbit segment satisfy $2^A n_{\\rm end}=3^k n_{\\rm start}+C_w$.

The notes define $r_3$ as the unique odd representative (existence follows because $2^A$ is invertible mod $3^k$) in $[1,2\\cdot3^k)$ satisfying $2^A r_3\\equiv C_w\\pmod{3^k}$, and $r_2=(2^A r_3-C_w)/3^k$. For $\\beta=\\log_2 3$, let $S_k(\\eta)$ be the set of length-$k$ words satisfying all three bounds $A\\le(\\beta+\\eta)k$, $r_2\\le e^{\\eta k}$ and $r_3\\le(3/2)^k e^{\\eta k}$.

1. **AC (small-corner extinction).** There exists $\\eta>0$ such that no infinite valuation sequence has its length-$k$ prefix in $S_k(\\eta)$ for every sufficiently large $k$.
2. **CYC (cycle divisibility).** In the authors’ stated condition, $2^{A(w)}-3^{|w|}$ does not divide $C_w$ except for repetitions of the one-letter word $(2)$. A cycle additionally requires a positive seed $n_{\rm start}=C_w/(2^A-3^k)$ with positive denominator, i.e. $2^{A(w)}>3^{|w|}$. The positive-cycle application requires $2^{A(w)}>3^{|w|}$: setting the segment start and end equal in $2^A n_{\rm end}=3^k n_{\rm start}+C_w$ gives $n=C_w/(2^A-3^k)$, which is a positive seed only with a positive denominator. Taken literally without that restriction the notes’ compressed wording admits counterexamples: the word $(1)$ has denominator $-1$ dividing the carry $1$, and $(1,1)$ has denominator $-5$ dividing $C=5$; the same test catches $(1,2)$, $(2,1)$ and other short words. Every such word has $A/k<\beta$, so none is a positive cycle. A formal statement must specify the domain.

The team reports that AC and CYC together imply Collatz and labels both hypotheses open. No number of outstanding hypotheses measures their difficulty. The [archived Lean skeletons](https://github.com/PrincipiaMathOrg/collatz/tree/main/archive/collatz_lean_skeletons) are described by their authors as containing placeholders throughout. I found no dated December statement, pinned proof object or independent mathematical assessment establishing a *new* reduction by Shakov. The December 5 account substantiates a report of activity. It does not evaluate these hypotheses. No proof replay is claimed here.

Citations checked at source (December 9, 2026): arXiv 2605.22763, 2601.07421, 2512.07087, 2506.13131, 2604.24021 and 2310.06770 were opened at their abstract pages and their dates read from the arXiv API; the METR study states a 19% slowdown; the doi.org resolver returns *Development of the autonomous lab system to support biotechnology research* (Scientific Reports, 2025-02-24); the digital object for the TCV work is Tracey et al., *Towards practical reinforcement learning for tokamak magnetic control*, Fusion Engineering and Design, dated 2024-03-01 on DeepMind's page; PubMed 41981326 reports 27.18% certified MPPT for a 0.05 cm² cell and 98.7% retention after 1,200 h under ISOS-L-1I.
