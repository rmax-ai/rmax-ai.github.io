# rmax.ai voice contract

Normative prose specification for rmax.ai notes. Each rule is a mechanical
rule in `scripts/audit_prose_consistency.py` or a judgment item in the reviewer
list at the end. The contract replaces the adjective list in
`.agent/prompts/write-technical-note.prompt.md` ("precise, calm, non-promotional")
with strings and structures a script can examine.

Two registers:

- **Mechanical (M-rules).** Checked by the script. A WARN is a stop.
- **Judgment (J-rules).** Checked by the reviewer. Record the answer in the
  review verdict, do not guess.

The contract does not cover: code blocks, fenced output, frontmatter values
other than `reading_time`, quoted source text, or proper names that collide with
a banned lexeme (for example a cited product name).

## Measured baseline

The thresholds are set from the published corpus, which has 74 notes,
149,831 words, and 11,732 sentences. The measurement date is 2026-12-17.

| Signal | Corpus value | Rule |
|---|---|---|
| Sentence length median | 11 words | no rule |
| Sentence length p90 | 23 words | INFO above 25 |
| Sentence length p95 | 28 words | WARN above 30 |
| Sentence length p99 | 37 words | — |
| em dash per 1k words, median | 1.9 | WARN above 8.0 |
| Notes with a hyphen in `reading_time` | 16 of 64 | WARN |
| Notes with `leverage` | 48 occurrences in notes, 32 in drafts | WARN |

Result of the first full run on the corpus: 487 WARN in 74 notes. 358 are
over-30-word sentences, 39 are `leverage`, 8 are em dash density, 18 are hyphen
`reading_time`, and the rest are `paradigm`, `holistic`, terminology drift, and
title-case headings. The drift baseline is the number to beat, not a target of
zero.

With the 36 staged drafts included, the run reports 904 WARN across 110 files.
The median sentence length is 11 words in the notes and in the drafts.

Update 2026-12-18: the M3 term scan skips URL targets, because a link path is an
address and not a spelling choice. The full corpus run is now 542 WARN in 86
notes. The 13 removed findings were term drift that lived only in a URL, mostly
`harness-engineering` in the OpenAI report link. The remaining term findings are
prose uses.

## M-rules: mechanical

### M1. Banned lexemes

One word, one meaning. Each banned word has an approved replacement in the
script's `BANNED` table. The replacements are instructions to the writer, not
automatic edits.

| Banned | Use instead |
|---|---|
| leverage, leverages, leveraging, leveraged | `use`, `uses`, `using`, `used` |
| `utilize`, `utilizes`, `utilizing`, `utilization` | use |
| paradigm | model |
| holistic | end-to-end |
| `seamless`, `seamlessly` | state the property that makes something look seamless |
| empower, empowers, empowering | let, lets, letting |
| unlock, unlocks | let, lets |
| game-changer, cutting-edge, best-in-class, world-class | name the effect, version, date, or comparison |
| revolutionize, revolutionary, transformative | state what changed |
| synergy | state the interaction |
| delve | examine |
| tapestry, myriad, cornerstone, testament, nuanced | structure, many, base, evidence, state the distinction |

### M2. Banned phrases

| Banned | Use instead |
|---|---|
| it is important to note, it is worth noting | state the fact |
| in today's | state the date or the context |
| rapidly evolving | state what changed |
| at its core | state the claim |
| highlights the importance, this highlights | state the consequence |
| with that being said, needless to say, it goes without saying, in conclusion, in summary | delete |
| in the realm of | in |
| paradigm shift | name the change |

### M3. Terminology register

One term, one spelling. The canonical form is the left column. The script counts
the two forms, so drift shows as a mix. A URL target does not count: a path such
as `harness-engineering` or `/control-plane/` is an address, not a spelling choice.

| Canonical | Not canonical |
|---|---|
| agent-native | agent native |
| control plane | control-plane |
| harness engineering | harness-engineering |
| rmax.ai | rmax ai |
| technical note | technical-note |

Add a pair only after the canonical form appears in at least three published
notes. A term that appears only in a draft is not yet a term.

### M4. Sentence length

A sentence over 30 words is a WARN. A sentence over 25 words is an INFO and
needs a reviewer decision, for example a deliberate list or a definition.

The script joins wrapped lines into blocks and splits list items into separate
units before counting. A list of twelve items is twelve sentences, not one.
Abbreviations such as `e.g.` and `etc.` do not split a sentence.

When a sentence is long, usually it carries two facts. Split it. Do not delete
either fact to make the count pass.

### M5. em dash density

Eight em dashes per 1,000 words is the ceiling. The corpus median is 1.9, and
seven notes exceed 12. A note above the ceiling reads as breathless. Rewrite the
clauses. Do not delete the dash and leave an error behind.

### M6. reading_time

The value is a range with an en dash (for example `"10–12 min"`), never a
hyphen. A single number is correct for a short note.

### M7. Headings

Sentence case, no trailing colon. A heading of more than three words in title
case is a WARN. The three house headings are exempt from the case rule:
`Practical Takeaways`, `Positioning Note`, `Status & Scope Disclaimer`.

### M8. Frontmatter

Every note has exactly the fields in `notes/schema.yaml`. No extra field. No
missing field.

## J-rules: judgment

These cannot be linted, and they are where the contract earns its keep.

### J1. Claim type is visible

A sentence states a fact, an inference, a hypothesis, a recommendation, or an
opinion. Do not let a recommendation read as a fact. Add the qualifying word
when the claim type is not obvious from the evidence.

### J2. Caveat next to the claim

A limitation sits in the same paragraph as the claim it limits. A caveat in a
separate section is not a caveat.

### J3. No unsupported superlative

`the first`, `the only`, `best`, `most important`, `always`, `never`. Keep one
only when the note gives the comparison it rests on.

### J4. Abstract states problem, claim, and consequence

The abstract names the problem, states the claim, and states why it matters
operationally. It does not list the sections.

### J5. No rhetorical-question heading

A section heading is a phrase, not a question. An H2 that asks the reader to
answer loses the claim.

### J6. One topic per paragraph

A paragraph develops one controlling idea and leads with it. If a paragraph
needs two topic sentences, split it.

### J7. Evidence proximity

The sentence that names a number, a file, or a table is next to the sentence
that interprets it. A note that reads the evidence aloud and then reorders it is
hard to examine.

## Command

Run the checker in the repository root.

```bash
python3 scripts/audit_prose_consistency.py                       # notes/**/index.md
python3 scripts/audit_prose_consistency.py --drafts --corpus     # notes + drafts + summary
python3 scripts/audit_prose_consistency.py notes/<slug>/index.md # one note
python3 scripts/audit_prose_consistency.py --quiet               # WARN only
```

Exit 0 means no WARN. Exit 1 means at least one WARN. Exit 2 means no target
file was found.

## How to fix a finding

1. Read the line in context. The line number is the start of the block, not the
   sentence.
2. For an M1 or M2 finding, apply the replacement hint. If the swap damages the
   sentence, rewrite the clause. The rule is one meaning per word, not a find
   and replace.
3. For an M4 finding, find the second fact in the sentence and split there.
4. For an M3 finding, fix the spelling, then grep for the other spelling in the
   same file so the note stays internally consistent.
5. Do not silence a finding by rewording the check. Fix the text or record why
   the finding is a deliberate keep.

## Calibration

Run the checker on a new draft and on the corpus. When the corpus drifts by more
than 10 percent on any band, change the band deliberately in the script and
record the new count here, with the date.
