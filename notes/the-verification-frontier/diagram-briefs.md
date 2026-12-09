# The Verification Frontier — three editorial diagrams

## 1. When a verified result changes the next search

**Placement:** Part III, beside the throughput heuristic. Use a two-row landscape figure. The top row follows candidate generation, queued evaluation, and a three-way decision. Route a diagnostic failure back to the search policy, an uninformative rejection into a failure log, and acceptance through independent validation. The lower row follows a validated result into a versioned library and then back to the next problem’s search policy. Draw that last arrow dashed. Label it “only if retrievable and relevant”.

Use an Erdős proof importing an existing Mathlib lemma as the concrete example of the return path. Beside the rejection branch show two different messages, “false” and “counterexample at input x”. Use line style as well as color to distinguish these paths. Caption: “More attempts increase volume. A reusable result can change the odds on a later problem.” Alt text should explain that a failed attempt can also improve future searches when its diagnostic is informative.

## 2. A frontier map of claims across disciplines

**Placement:** Part IV, following the table. Use a qualitative scatterplot with horizontal bands for local execution, compute-intensive evaluation, and instrument or longitudinal follow-up. The vertical axis is the gap between what the evaluator establishes and the intended claim, from small at the bottom to large at the top. Do not assign numerical distances. Encode logical, statistical and experimental checks with distinct shapes.

Plot pairs of claims connected by a fine line: software “passes regression” / “reliable after rollout”; mathematics “proof inhabits type” / “formalization captures conjecture”; chips “logic equivalent” / “chip meets physical targets”; materials “small-cell efficiency” / “durable module”; biology “predicted structure” / “improved patient outcome”; physics “stable in simulator” / “tracks target on TCV”. Mark the solar-cell stability measurement as a slow observation with a precise but protocol-specific endpoint. This prevents the picture from equating slow with unreliable. Caption: “A profession occupies several positions. Changing the claim changes the price of evidence.”

## 3. Where expert time goes in an agent-supervised research group

**Placement:** Part V. Use two stacked swimlane panels with identical left-to-right phases: formulate, explore, evaluate, interpret. In the first panel the researcher selects a problem, pursues a route, inspects the argument or sample and revises. Show computers or instruments assisting at evaluation in both panels, so the baseline reflects actual research practice.

In the second panel the researcher specifies the objective and controls. A scheduler assigns distinct routes to agents. An evaluator supplies diagnostics; an independent reviewer or instrument checks finalists. Draw two explicit return paths to the researcher: clustered failures trigger reformulation, and disagreement at independent review triggers a specification or calibration audit. End at “decide what the result means”, owned by the domain expert. Use label widths, not simulated staffing counts, to convey the change in responsibilities. Caption: “Delegation multiplies attempts. Experts remain accountable for the target, the evidence and the decision to pursue it.”
