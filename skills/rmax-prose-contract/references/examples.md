# Before and after examples

Examples from the published notes and the staged drafts. Each pair shows the
sentence that fails the contract. The second column is the smallest rewrite that
passes. The reason names the rule.

## M1: banned lexeme

| Before | After | Rule |
|---|---|---|
| `"To utilize agents effectively, the pressure to resolve ambiguity must be moved upstream."` | `"To use agents, the pressure to resolve ambiguity must move upstream."` | M1 `utilize` to `use`. The word `effectively` also carries no claim. |
| `"This allows teams to leverage the same harness across both surfaces."` | `"Teams can use the same harness across both surfaces."` | M1 `leverage` to `use`. |
| `"The paradigm is a supervised loop with a human gate."` | `"The model is a supervised loop with a human gate."` | M1 `paradigm` to `model`. |
| `"A holistic view of the pipeline is necessary before you cut scope."` | `"Read the pipeline end-to-end before you cut scope."` | M1 `holistic` to `end-to-end`. The imperative replaces the noun chain. |

## M2: banned phrase

| Before | After | Rule |
|---|---|---|
| `"It is important to note that the sandbox does not cap token spend."` | `"The sandbox does not cap token spend."` | M2. The fact is the sentence. |
| `"At its core, the delegation queue is a file with a lock."` | `"The delegation queue is a file with a lock."` | M2. The phrase `At its core` adds nothing the subject already states. |
| `"In today's agent platforms, the model is the cheapest part."` | `"In current agent platforms, the model is the cheapest part."` | M2. The phrase `in today's` is a date-free claim about the present. |
| `"The pipeline terminates; in conclusion, the operator owns the verdict."` | `"The pipeline terminates. The operator owns the verdict."` | M2. The second sentence is the claim. |

## M3: terminology drift

| Before | After | Rule |
|---|---|---|
| `"The control-plane writes the task card."` | `"The control plane writes the task card."` | M3. The canonical form is `control plane`. |
| `"Harness-engineering is a discipline, not a tool."` | `"Harness engineering is a discipline, not a tool."` | M3. |
| `"The technical-note template lives in the repository."` | `"The technical note template lives in the repository."` | M3. |

## M4: sentence length

The long sentence below carries three facts across 45 words.

| Before | After |
|---|---|
| `"The review runs against the evidence register, applies the claim-caveat replacements one paragraph at a time, verifies each replacement with a string assertion so a silent no-op is impossible, and re-runs the structure audit before the publish step opens."` | `"The review runs against the evidence register. It applies the claim-caveat replacements one paragraph at a time. Each replacement carries a string assertion, so a silent no-op is impossible. The structure audit runs again before the publish step opens."` |

Split, do not cut. The Before sentence is not wrong. It is four facts in one
breath, and a reader loses the last one.

## M5: em dash density

A note at 14 em dashes per 1,000 words reads as breathless. The rewrite below
removes two dashes without deleting either claim.

| Before | After |
|---|---|
| `"The gate fails early — and the failure is the point — because the operator sees the verdict before the money is spent."` | `"The gate fails early. The operator sees the verdict before the money is spent, and that is the point."` |

## M6: reading_time

| Before | After |
|---|---|
| `reading_time: "10-12 min"` | `reading_time: "10–12 min"` |

The en dash is the range marker. A hyphen reads as a compound.

## M7: heading

| Before | After |
|---|---|
| `## Trade-offs & Failure Modes` | `## Trade-offs and failure modes` |
| `## Context & Motivation: The Ambiguity Tax` | `## Context and motivation` |
| `## Conclusion:` | `## Conclusion` |

Sentence case, no colon. If the section has a name inside it, keep the name in
the body text.

## J-rules: judgment items

These need a reviewer, not a script. Each pair shows a claim that would pass
the script and still fail the contract.

### J1: claim type

| Before | After |
|---|---|
| "The harness reduces review time by half." | "The harness reduced review time by half in our two-week trial. A second team could see a different number." |

### J2: caveat placement

| Before | After |
|---|---|
| Abstract states the claim. A limitation paragraph 20 sections later says the sample was three runs. | The limitation is in the same paragraph as the claim: "Across three runs, the harness reduced review time by half." |

### J3: superlative

| Before | After |
|---|---|
| "The queue is the fastest path to a result." | "The queue completed the result in two minutes, against four minutes for the direct lane." |

## The stop condition

Stop when the script reports no WARN and the reviewer has answered each J-rule.
Do not silence a finding by rewording the rule. Record a deliberate keep in the
review verdict with the reason.
