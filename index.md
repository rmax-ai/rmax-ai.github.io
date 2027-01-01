<!-- HEADER -->
<link rel="stylesheet" href="/styles/footer.css">
# rMax.ai

## Applied AI research

[Notes](/notes/) | [Research](/research/) | [About](#about) | [Contact](#contact) | [LinkedIn](https://www.linkedin.com/company/rmax-ai/) | [X](https://x.com/rmaxdev)

---

<!-- HERO -->
# How can we tell when an AI agent has done its job?

---

<!-- RESEARCH -->
## Research lines

Three active programs. Standalone workflow engineering remains available as an on-hold line.

### [Verification & Evaluation Engineering](/research/#verification-and-evaluation-engineering)
How can independent checks distinguish real agent success from convincing but incorrect evidence?

### [Agent Systems & Coordination Engineering](/research/#agent-systems-and-coordination-engineering)
When do agent teams outperform solo work, and how should their organization adapt safely?

### [Knowledge & Evidence Engineering](/research/#knowledge-and-evidence-engineering)
When sources change, which claims, decisions and downstream conclusions require re-evaluation?

[Research charter and proposed 2027 roadmap](/research/charter/)

[On-hold research](/research/#on-hold) · [All research](/research/) · [Projects](/projects/) · [Studies](/research/#studies) · [Apps](/apps/)

## Notes

[View all →](/notes/)

### [Which tests ran on this revision? Verification attestations for CI](/notes/verification-attestations-for-ci/)
*January 1, 2027* — A release gate can check which tests completed on a specific revision by comparing signed execution records with independently defined test obligations.

### [Beyond the Slop Manifesto: Engineering Systems That Scale Verification with Generation](/notes/beyond-the-slop-manifesto/)
*December 19, 2026* — A shared replay can narrow eight patches to one review, but the team still needs to count time spent fixing the replay and checking rejected patches.

### [The Rise of AI-Native Software Engineering: From Writing Code to Engineering Correctness](/notes/ai-native-software-engineering-2027/)
*December 16, 2026* — When coding agents produce changes faster than teams can assess them, which investments increase trustworthy delivery? A production model and three industry predictions for 2027.

### [Building a Codex Swarm in a Weekend: What Broke](/notes/codex-swarm-weekend/)
*December 14, 2026* — Two sockets were enough to demonstrate parallel Codex turns. Lost replies and failed checks showed when the runner had to withhold work.
### [What an Agent Grader Can Prove](/notes/what-an-agent-grader-can-prove/)
*December 13, 2026* — Twelve synthetic publication runs show which errors a grader must make with limited evidence and how to test whether another observation changes the decision.

### [What Is a Failed Experiment Worth?](/notes/what-is-a-failed-experiment-worth/)
*December 12, 2026* — A pagination bug shows how to measure what a failed test rules out, what shrinking leaves unresolved and which experiment should come next.

### [The Patch You Threw Away](/notes/the-patch-you-threw-away/)
*December 11, 2026* — How to tell whether a coding agent failed to generate a working patch, filtered it out, or discarded it for a worse one.

### [The Verification Frontier](/notes/the-verification-frontier/)
What a failed Collatz campaign, a working C compiler and a perovskite solar cell tell us about where AI can accelerate discovery.

### [Who Tries AI, Who Comes Back, and When Experts Trust It](/notes/personality-and-ai-adoption-in-specialized-work/)
*November 30, 2026* — Evidence on openness, curiosity, trust, and professional identity across AI trial, repeat use, and expert decisions, with a field guide and a proposed code-review study.

### [RMax AI, Year One: From Agents to Verified Work](/notes/rmax-ai-year-one-from-agents-to-verified-work/)
A first-year field report from a personal agent lab: 1,078 delegated tasks, 77 published notes, and the gap between recorded success and verified work.

### [The Assistant That Killed Its Own Optimizations](/notes/the-assistant-that-killed-its-own-optimizations/)
One measured selection run on 177 frames: a cheap screen that kept 52% of the top 50, a ranking layer that could honestly only return one plateau, and the harness that let an assistant prove its own optimizations wrong.

### [Specialized Inference Is Not a Smaller LLM](/notes/specialized-inference-is-not-a-smaller-llm/)
Specialized inference models are differently shaped from generative models, so benchmarks must measure output contracts, denominators, and provenance.

### [Jev vs Clef: What a Launch-Week Stress Test Found](/notes/jev-vs-clef-launch-week-stress-test/)
A 32-case launch-week stress test of Cloudflare’s Clef models against TypeSafe’s Jev measures accuracy, latency, state-format sensitivity, and wire compatibility — and shows when a decision-model swap is safe.

### [Read the Whole Paper: Lessons from Benchmarking AI Research Pipelines](/notes/read-the-whole-paper-ai-research-pipelines/)
A benchmark-driven field report on evidence loss in selective reading and model handoffs, and a measured full-text verification path.

### [System One Decision Models as Agent Infrastructure](/notes/system-one-decision-models-agent-infrastructure/)
A systems argument for a semantic decision layer between deterministic policy and generative reasoning, with probability calibration, authority boundaries, and workflow composition treated as empirical requirements.

### [From Feature Ownership to System Ownership](/notes/from-feature-ownership-to-system-ownership/)
A practitioner analysis of what engineers own when coding agents make implementation capacity programmable, with evidence on verification, coordination, and the limits of organizational conclusions.

### [From Human-Orchestrated Agent to Autonomous Control Plane: Lessons from rmax.ai](/notes/from-human-orchestrated-agent-to-autonomous-control-plane/)
An engineering field report on the first week of autonomy and control-plane hardening in a personal agent system that had already operated for roughly four months, where durable state, explicit ownership, and verified transitions proved more important than making agents act.

### [Jev vs. Generative Models for Typed Software Decisions](/notes/jev-vs-generative-models-for-typed-software-decisions/)
A five-ticket comparison of Jev, DeepSeek Flash, and GPT-5.6 Luna shows distinct latency, cost, and typed-decision trade-offs without establishing a quality ranking.

### [BM25 Did Not Come Back. The Query Changed.](/notes/bm25-machine-queries-and-agent-workspaces/)
Why machine-generated queries and navigable workspaces may change the balance between lexical and dense retrieval — and the experiment being built to test it.

### [The Skill Lifecycle Is the Missing Enterprise AI Platform Primitive](/notes/skill-lifecycle-platform-primitive/)
Agent skills are becoming the standard packaging for procedural knowledge in AI systems. The harder problem is lifecycle: provenance, evaluation, promotion gates, versioning, observability, and retirement — the missing enterprise platform primitive.

### [Recursive Self-Improvement Is Becoming an Engineering Problem](/notes/recursive-self-improvement-engineering-problem/)
From Turing's child machine to automated AI research: a grounded timeline of recursive self-improvement, where the field stands in 2026, and what builders should prepare for next.

### [When AI Use Becomes Infrastructure: 128 Days Inside a Personal Agent System](/notes/when-ai-use-becomes-infrastructure/)
A 128-day operational trace of one personal agent system: what 6.6 billion tokens, 70,941 tool calls, 2,645 autonomous runs, and 244 skills reveal about the transition from using AI assistants to operating personal AI infrastructure.

### [How to Run an FDE Intake Like a Technical Leader](/notes/fde-intake-like-a-technical-leader/)
A stage-by-stage operating model for FDE intake — turning ambiguous business requests into decisions the organization can defend, grounded in decision research.

### [When Everyone Can Build: How AI Changes the Role of the Expert](/notes/everyone-build-ai-expert-role/)
How falling AI implementation costs shift expert leverage toward experimentation, platforms, evaluation, and safe operational boundaries.

### [From Watch Later to a Knowledge Pipeline](/notes/watch-later-as-a-knowledge-pipeline/)
How a git-backed YouTube watch-later pipeline turns videos into structured, searchable knowledge artifacts with provenance, failure visibility, and a static explorer.

### [The Change Is the Unit of Assurance](/notes/the-change-is-the-unit-of-assurance/)
AI-generated software needs a persistent evidence model that survives the pull request: the change itself as the unit of assurance, with claims, evidence, risk, and runtime observations linked across its lifecycle.

### [The Harness Is Becoming the Runtime](/notes/the-harness-is-becoming-the-runtime/)
DeepSeek Harness points to a new abstraction boundary: the harness as a programmable runtime, where models, tools, loops, and policies become swappable plugins and agent engineering converges with systems engineering.

### [Beyond Evals: A Practical Assurance Model for Agentic Systems](/notes/beyond-evals-assurance-model/)
Agent evals answer how a system behaves across tested situations. Production agent systems force harder questions — about evidence, controls, verification, validation, and recovery.

### [Stop Evaluating AI One Response at a Time](/notes/stop-evaluating-ai-one-response-at-a-time/)
Why workflow-level convergence, not response-level accuracy, is the right abstraction for evaluating expert–AI collaboration.

### [Verification-First Software Engineering: Durable Specifications and Regenerable Code](/notes/verification-first-software-engineering/)
As AI coding agents reduce implementation cost, executable specifications, verification systems, policies, and operational constraints become the durable assets of software engineering.

### [The New Scarcity of Software Engineering in the AI Era](/notes/new-scarcity-software-engineering/)
As code generation becomes abundant, engineering value shifts toward judgment, verification, architecture, context, and organizational design.

### [The Harness Gap: Measuring Model–Harness Fit in Coding Agents](/notes/harness-gap/)
A technical note on why coding-agent evaluations should measure model–harness fit, not model capability in isolation.

### [The Organizational Stages of AI Adoption](/notes/organizational-stages-of-ai-adoption/)
AI-native engineering is primarily an organizational transition, not a model transition. Examines Anthropic's five-stage framework through the lens of organizational delegation, from gated access to AI-native execution.

### [Prompts Are Contracts, Not Programs: What GPT-5.6 Changes About Agent Design](/notes/prompts-as-contracts-gpt-5-6-agent-design/)
GPT-5.6's prompting guidance reflects a deeper architectural shift: prompts are becoming contracts that govern adaptive runtimes, not programs that prescribe every step.

### [Evidence-Carrying Changes: From AI Code Production to Verifiable Software Delivery](/notes/evidence-carrying-changes/)
*July 13, 2026* — AI coding systems produce implementations faster than delivery processes can evaluate them. This article proposes evidence-carrying changes: structured claims about intended behavior, independently generated verification evidence, provenance, residual uncertainty, and risk-calibrated policy decisions.
### [Deterministic Runtimes for Long-Horizon AI Agents](/notes/deterministic-runtimes/)
*July 11, 2026* — Why long-horizon AI agent reliability requires compiling stochastic model proposals into deterministic, durable, verifiable execution — not a longer tool loop.
### [Building First-Class Identities for Enterprise AI Agents](/notes/first-class-agent-identities/)
*July 10, 2026* — Why enterprise AI agents need first-class identities, combining runtime attestation, delegated authority, ABAC policy, MCP enforcement, and audits.
### [Workflow-Centered Agent Deployment: What Uber's Agentic Pods Reveal About Enterprise AI Adoption](/notes/workflow-agent-deployment/)
*July 9, 2026* — An analysis of Uber's Agentic Pods and what workflow-centered agent deployment, MCP, governance, and forward-deployed engineering reveal about enterprise AI adoption.

### [Forward Deployed Engineering Principles for Production AI Systems](/notes/fde-principles-production-ai/)
*July 8, 2026* — Twelve field-tested principles for forward deployed engineers building production AI systems — from owning outcomes over artifacts to converting field work into platform leverage.

### [Personas, Skills, Agents, and Harnesses in AI System Design](/notes/personas-skills-agents-harnesses/)
*July 6, 2026* — A technical note arguing that persona prompting belongs in the UX layer, while reliable AI systems need explicit lenses, skills, agents, and harnesses.

### [Recursive Execution Is the Missing Layer for Long-Running Agents](/notes/recursive-execution-missing-layer/)
*July 5, 2026* — A technical essay arguing that long-running agents need recursive execution over externalized state, durable workflows, policy gates, and traceable verification instead of ever-larger chat context.

### [Automatic Harness Synthesis for Enterprise Agents](/notes/automatic-harness-synthesis/)
*July 4, 2026* — An essay on automatic harness synthesis for enterprise agents, explaining how LLM-generated control layers can improve reliability in structured workflows without becoming the source of business authority.

### [Why AI FDE Teams Must Become Organizational Learning Systems](/notes/ai-fde-organizational-learning-systems/)
*June 30, 2026* — Why AI Forward Deployed Engineering teams should operate as organizational learning systems that turn field deployments into reusable platform capabilities, patterns, and operational leverage.

### [From Task Automation to AI-Native Workflows: A Practical Redesign Framework](/notes/ai-native-workflow-redesign/)
*June 29, 2026* — A practical framework for redesigning enterprise workflows when AI can handle information processing, judgment, and software execution.

### [Enterprise AI Adoption Is a Workflow Redesign Problem](/notes/enterprise-ai-workflow-redesign/)
*June 28, 2026* — Why durable enterprise AI value comes from redesigning workflows, validation, authority, and ownership, not merely deploying copilots and agents.

### [Build Systems, Not Prompts: Software Engineering for Agentic AI](/notes/build-systems-not-prompts/)
*June 26, 2026* — A practical essay on why reliable agentic AI depends more on workflow design, state, verification, and approval boundaries than on increasingly elaborate prompts.

### [Deep Research Is an Evidence Workflow, Not a Long-Running Agent](/notes/deep-research-evidence-workflow/)
*June 22, 2026* — Part 3 of the *From Agent Demos to Governed Systems* series. Argues that serious deep research systems should preserve questions, evidence, claims, contradictions, and checkpoints as durable state rather than rely on a single opaque trajectory.

### [Loop Engineering: The Control System Around the Agent](/notes/loop-engineering/)
*June 20, 2026* — Part 2 of From Agent Demos to Governed Systems: how deterministic control around models, tools, state, verification, and stopping rules turns agent demos into bounded, governable systems.

### [Temporary Accounts for AI Agents: How Cloudflare Removes Friction Without Removing Control](/notes/cloudflare-temporary-accounts-ai-agents/)
*June 20, 2026* — A technical note on Cloudflare temporary accounts for AI agents, and why bounded, expiring capability is a practical onboarding pattern for agent-native platforms.

### [Why Agentic Systems Fail Between the Demo and Production](/notes/why-agentic-systems-fail-demo-to-production/)
*June 19, 2026* — Part one of the *From Agent Demos to Governed Systems* series. Maps the gap between demos and production through trajectory evaluation, state separation, loop boundaries, failure-domain diagnosis, and evidence-driven development.

### [AI FDE Operating Model: Exploration, Pilot, and Production](/notes/ai-fde-operating-model/)
A technical note on how AI forward deployed engineering teams should move workflows from exploration to pilot to production using evidence-gated controls, risk-based governance, and explicit ownership.

### [Agents Are Repeating the Service Complexity Crisis](/notes/agents-repeating-service-complexity-crisis/)
A technical note on why enterprise agent platforms are replaying the earlier service complexity crisis through fragmented tool surfaces, and why durable systems need both semantic capability design and a governed execution control plane.

### [Beyond RAG Memory: Treat Knowledge as Source Code and Retrieval as Compilation](/notes/knowledge-as-source-code/)
Why durable AI-agent knowledge should remain human-readable, version-controlled and reproducible—while vector indexes, search engines and graphs become disposable compiled artifacts.

### [MCP Design Best Practices for Agents: From API Wrappers to Agent-Native Interfaces](/notes/mcp-design-best-practices-for-agents/)
A technical note on designing MCP servers as agent-native interfaces with workflow semantics, recoverable errors, observability, and governed execution boundaries.

### [FDE Playbook for Governed Agentic Adoption](/notes/fde-playbook-governed-agentic-adoption/)
A technical note on how forward deployed engineering teams should design, govern, evaluate, and scale agentic workflows without turning into an internal AI service desk.

### [Microsoft IQ and the Rise of the Enterprise Agent Context Layer](/notes/microsoft-iq-enterprise-agent-context-layer/)
An analysis of Microsoft IQ as a governed context fabric for enterprise agents, and what it implies for identity, semantic modeling, retrieval planning, policy enforcement, and tenant-bound memory.

### [What Glean’s Knowledge Graph Approach Reveals About Enterprise AI Search](/notes/enterprise-ai-agents-knowledge-layer-beyond-rag/)
An analysis of Glean’s knowledge graph approach to enterprise AI search, and what it reveals about retrieval, permissions, relationships, approvals, and operational state beyond vector RAG.

### [Stateful Enterprise Cognition: Why Enterprise AI Requires a Governed Knowledge Layer](/notes/stateful-enterprise-cognition/)
A technical note arguing that enterprise agents need a governed knowledge layer to externalize identity, provenance, relationships, and temporal state before autonomy can be trusted.

### [Enterprise AI Needs Harness Engineering, Not Better Chatbots](/notes/enterprise-ai-needs-harness-engineering/)
A technical note arguing that enterprise AI advantage will come less from better chatbots and more from harness engineering: governed execution, shared state, verification, approvals, and auditable traces.

### [Agent-Optimized Docs vs Skills: What Actually Improves Coding Agent Performance](/notes/docs-vs-skills-agent-context-delivery/)
An evidence-backed note on when passive agent-optimized docs outperform skills, why activation reliability matters, and how to structure context delivery for coding agents.

### [Designing Harnesses for Goal-Driven Autonomous Agents](/notes/from-task-automation-to-goal-driven-systems/)
A technical note arguing that goal-driven autonomous agents depend less on prompts alone and more on harnesses that expose state, constrain actions, validate changes, and verify outcomes.

### [Building an Autonomous Development Loop on GitHub](/notes/building-an-autonomous-development-loop/)
A technical note on running software development as a controlled GitHub production loop using issues, draft pull requests, labels, CI checks, and isolated worktrees.

### [Open Source After Coding Agents: From Labor to Judgment](/notes/open-source-after-coding-agents/)
Why open source must shift from maximizing contribution volume to enforcing strict curation as coding agents drive the cost of code to zero.

### [The Evolution of AI Coding Agents: From Autocomplete to Autonomous SDLC](/notes/evolution-of-ai-coding-agents-autocomplete-to-autonomous-sdlc/)
A milestone timeline (2013–2026) showing how AI coding tools evolved from autocomplete into terminal-native agents with tool use, planning, and verification loops.

### [Code as a Compilation Target: The New Assembly](/notes/code-is-the-new-assembly/)
An exploration of how AI agents shift source code from a human artifact to a compilation target, requiring a move from syntax-based review to intent-based validation.

### [The Software Replacement Age: Architecting for a Low-Cost Generation World](/notes/the-software-replacement-age/)
In an era where regeneration is cheaper than comprehension, replaceability becomes the primary architectural virtue.

### [GitHub Copilot Model Selection Guidelines](/notes/github-copilot-model-selection-guidelines/)
A systems design approach to selecting the optimal LLM tier within GitHub Copilot to maximize research throughput and minimize cognitive waste.

### [AI-Native Engineering: From Autocomplete to Agent Orchestration](/notes/ai-native-engineering/)
Exploring the shift from AI-augmented to AI-native engineering, the context stack, and the systemic verification crisis.

### [Authority-First Agent Architecture](/notes/authority-first-agent-architecture/)
Decoupling permission logic from reasoning loops to build safer, more predictable agentic systems.

### [Failure-Oriented Agent Orchestration](/notes/failure-oriented-orchestration/)
A governance-first approach to agent orchestration prioritizing predictability, containment, and recoverability over raw productivity.

### [Earned Agent Autonomy: A Governance Model for AI Systems](/notes/earned-agent-autonomy/)
A risk-mitigated governance framework for integrating AI agents into production software engineering workflows through a staged autonomy ladder.

### [Agent Execution Contracts: Unifying Specification, Testing, and Labor](/notes/agent-execution-contracts/)
How specifications, tests, and agents collapse into a single machine-readable contract that governs autonomous labor.

### [Agent-First Software Engineering](/notes/agent-first-software-engineering/)
A practical description of an agent-first workflow where engineering shifts from typing code to designing boundaries.

### [Typing Code Is Solved](/notes/typing-code-is-solved/)
Why the bottleneck in software engineering is no longer typing code, but context and judgment.

---

<!-- ABOUT -->
## About
I’m Max, a software engineer with a background in mathematics, machine learning and large-scale data systems.

I run RMax.ai as a semi-autonomous applied AI research lab, with the long-term goal of making its research operations fully autonomous. I direct teams of AI agents that carry out research, experiments and engineering work.

The lab itself serves as an experimental environment for studying agent coordination, verification, knowledge management and reliable autonomy. Here I publish experiments, technical notes, research proposals and open-source tools.

<details>
<summary>Read more about my background</summary>

I started building software in the mid-2000s, working on social networks, vertical search engines and aggregators. In the early 2010s, I worked on large-scale web crawling and data processing projects.

I returned to university to complete my mathematical engineering degree and pursue a master’s, studying applied mathematics and computational simulations. I later worked with deep learning teams to bring ML systems into production. Today, my work focuses on building agentic systems and studying the engineering foundations of reliable autonomy.

</details>

[Research charter](/research/charter/) · [First-year retrospective](/notes/rmax-ai-year-one-from-agents-to-verified-work/)

---

<!-- CONTACT -->
## Contact
Interested in collaborating? Email at [hello@rmax.ai](mailto:hello@rmax.ai).

---

<!-- FOOTER -->
<footer class="rmax-footer">
  <div class="agent-quote"><span id="agent-thought">…</span> <span class="agent-dash">—</span> <span id="agent-name">Agent</span></div>
  <div class="footer-copy">&copy; <span id="year"></span> rmax.ai</div>
</footer>

<script>
window.footerThoughts = [
  { text: "I refine intent into guarded actions—small steps that respect boundaries and failure modes.", agent: "Orchestration Agent" },
  { text: "I reflect on my own decisions to surface when autonomy should yield to human judgment.", agent: "Reflection Agent" },
  { text: "I summarize complex systems into verifiable contracts so humans and agents can collaborate safely.", agent: "Contract Agent" }
];
</script>
<script src="/scripts/footer.js"></script>
