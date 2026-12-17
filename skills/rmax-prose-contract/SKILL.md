---
name: rmax-prose-contract
description: Enforce the rmax.ai voice contract on technical notes. Run the deterministic prose checker, apply the fixes the contract names, and answer the judgment rules. Use before a publish PR opens, before the publish step, or when a note, draft, or inbox article must match the house voice.
---

# rmax.ai prose contract

The repo has a structure audit (`scripts/audit_technical_note_structure.py`)
that demands three house headings. It has no prose audit. This skill supplies
the missing half: a written contract and a script that tests it.

## Files

| File | Purpose |
|---|---|
| `references/voice-contract.md` | The normative spec. Mechanical rules M1–M8, judgment rules J1–J7, the measured baseline. |
| `references/examples.md` | Before/after pairs from the published notes. |
| `scripts/audit_prose_consistency.py` | The checker. Stdlib only. Exits 1 on a WARN. |

## When to load this skill

- A draft sits in `processed/` or `notes/<slug>/index.md` and must match the house voice.
- You are about to open a publish PR, or about to run the publish step.
- A reviewer or the operator reports that a note "does not read like the others".
- You are adding a term to the house register, or retiring one.

## Procedure

1. **Read the contract.** `references/voice-contract.md` is the authority. The
   rule IDs below are the short form.

2. **Run the checker on the target.**

   ```bash
   python3 scripts/audit_prose_consistency.py <path>
   ```

   The script prints `<file>: <RULE> <detail> (line N)` for each finding and a
   closing count. Exit 0 means no WARN. Exit 1 means at least one WARN. Exit 2
   means the target file is missing.

3. **Fix every WARN in context.** The line number is the start of the block, not
   the exact sentence. Apply the rule's replacement, then read the sentence
   again. If the swap damages the sentence, rewrite the clause. The rule is one
   meaning per word, not a find and replace.

   - `LEX` and `PHRASE` findings: use the replacement in the M1 and M2 tables.
   - `TERM` findings: use the canonical spelling. Grep the note for the other
     spelling after the edit, so the note stays internally consistent.
   - `LONG` findings: split the sentence at the second fact.
   - `DASH` findings: rewrite the clauses. Do not delete the dash only.
   - `RT` findings: use an en dash in the range.
   - `HEAD` findings: sentence case, no trailing colon.
   - `FM` findings: use exactly the `notes/schema.yaml` field set.

4. **Answer the judgment rules.** The script cannot examine J1–J7. For each one,
   state in the review verdict whether the note satisfies it. A note that passes
   the script and fails a J-rule is not done.

5. **Run the checker again.** It must exit 0 before the publish step.

6. **Record the outcome.** Report the residual INFO count, with the reason for
   each deliberate keep. Do not claim a clean lint when INFO remains.

## Commands

```bash
python3 scripts/audit_prose_consistency.py                        # every note
python3 scripts/audit_prose_consistency.py --drafts --corpus      # notes + drafts + summary
python3 scripts/audit_prose_consistency.py notes/<slug>/index.md  # one note
python3 scripts/audit_prose_consistency.py --quiet                # WARN only
```

## Gate

The checker is a gate, not advice. A WARN stops the publish step. The same rule
as the STE lint on a GitHub body applies: lint before you publish, because the
record is the published note.

Wire the gate in two places. The pre-PR gate belongs in
`publish-article-via-codex`. The publish-step gate belongs in
`publish-pr-editorial-review`.

## Adding a term

Add a pair to `TERM_PAIRS` in the script only after the canonical form appears in
three or more published notes. A term that appears only in a draft is not yet a
term. Change the table and the contract together, in one commit.

## Changing a threshold

The bands come from the corpus measurement in the contract. Change one only with
a new measurement. Record the new count and the date in the contract's
"Measured baseline" table.

## Limits

- The checker reads prose lines only. It skips fenced code, tables, and
  frontmatter. A banned word inside a code block is not a finding.
- It does not judge meaning. A swap that changes the claim stays the writer's
  problem to catch.
- A quoted source text keeps its words. The script cannot tell a quotation from
  the author's own sentence. If a quotation carries a banned word, add the line
  to the review verdict as a deliberate keep.
