# Research commissions

Run from the repository root with Python 3.11 or newer. The CLI uses the standard library. The repository pins 3.14.2. No installation, credentials or network access are needed for offline checks.

```sh
scripts/researchctl init cache-consistency
work=processed/cache-consistency
scripts/researchctl status -w "$work" --json
```

The initial status exits 1 because the templates are empty. Use `--root PATH` on init to choose a different parent. A lowercase slug may contain digits and single internal hyphens. Init refuses an existing directory. For an existing commission skip init. All inspection commands default to the current directory and accept `--workspace PATH` or `-w PATH`.

## Workflow

1. Use [research-commission](../skills/research-commission/SKILL.md) to fill `commission.md`, the dossier and outline in `README.md`, the draft in `article.md`, local `figures/` and proposals in `backlog.md`. A legacy workspace can keep the brief in the dossier.
2. Use [evidence-register](../skills/evidence-register/SKILL.md) for `evidence.md`. Run the source audit while collecting material, then check citations once a draft exists.
3. Use [research-fact-check](../skills/research-fact-check/SKILL.md) to record corrections, competing explanations and editorial findings in `review.md`. Review checks the package offline. Status includes the same checks and a state label.

```sh
scripts/researchctl sources audit -w "$work"
scripts/researchctl claims check -w "$work"
scripts/researchctl review -w "$work" --json
```

The skills live in the repository. Point an agent at the linked SKILL.md if it does not discover repo skills automatically. None of these commands edit a draft or publish anything. Staging in this public repository is visible to others. Keep sensitive records outside Git.

## Evidence format

Use the generated headers and one pipe-delimited row per statement. Escape literal pipes as `\|`. Example data below are illustrative.

| ID | Source | Date | Claim | Exact support and locator | Method and population | Limitations | Confidence | Status |
|---|---|---|---|---|---|---|---|---|
| A01 | [Cache study](https://example.org/study) | 2026-12 | Two stale reads | Table 2, 2 of 50 reads | Replay on one replica | Short run | M | Observed |

| ID and status | Claim and decision boundary | Evidence motivating test | Design and population | Main threat |
|---|---|---|---|---|
| H1 hypothesized, L | Longer lag increases stale reads | A01 | Compare two lag settings | Workload changes |
| P1 predicted | Stale reads exceed 5% next quarter | A01 | Repeat on held-out traces | Traffic mix |

Source audit checks nonempty fields, unique IDs, HTTPS links on the default port, dates, confidence and classification. Use A followed by two or more digits. Dates accept year, year-month, calendar date or `undated`. Revision notes can follow a comma as in `2026-05, revised September`. Use H, M or L and observed, inferred, hypothesized, predicted or predicted by vendor.

Derived rows use numbered IDs with `I1 inferred`, `M1 inferred` (model), `H1 hypothesized` or `P1 predicted`. Optional confidence follows a comma. Claims check requires at least one A ID per derived row and resolves all referenced A IDs. Several statements may cite the same URL. Cite the example as `[Cache study](https://example.org/study)` in article.md. Claims check requires an inline citation and compares distinct HTTP(S) links with exact registered URLs. Prior rmax.ai notes may instead be linked in the overlap review, following PR #131.

Review also checks for non-heading content in the dossier, draft, review, backlog and the optional commission file. Use `![Description](figures/example.svg)` for local figures. Review checks alt text and target existence within the workspace. The parser supports this constrained Markdown format. Avoid reference-style links, raw HTML, nested brackets, link titles and parentheses in URLs. Code examples may count as links. No automated check establishes completeness of claim extraction, truth, successful reading, quotation accuracy, image quality, reviewer independence or publication approval.

## Optional retrieval receipt

After inspecting a public URL, pass both the ID and exact registered URL explicitly. For example, with PR #131 available locally run

```sh
scripts/researchctl sources fetch A00 https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic -w processed/verified-delivery-2027 --json
```

This sends a single HTTPS GET with a 15-second socket timeout and 16 MiB response limit. Redirects and non-200 responses fail. It returns a digest and discards the body. Keep receipts outside Git if needed. Avoid private endpoints and URLs containing secrets. A response may be an access page or include changing markup. Read the underlying source separately.

## Output contract

Exit 0 means success, 1 means structural findings, 2 means invocation, file or retrieval failure. Text summaries go to stdout and findings to stderr. With trailing `--json`, exits 0 and 1 return one object to stdout. Exit 2 writes diagnostics to stderr without a JSON payload.

- Init returns a workspace path string.
- Inspections return integer sources and derived row counts and an issues array of strings, empty on success. A successful fetch adds source ID, URL, UTC retrieved timestamp and sha256 as strings plus integer bytes.
- Claims check adds integer predictions and distinct citations. Review and status also count figure references. Status adds state, either incomplete or structurally complete.

## Verification

```sh
python3 tests/test_researchctl.py
git fetch origin refs/pull/131/head
python3 tests/accept_pr131.py
```

The second suite reads Git objects from [PR #131 at b282cad](https://github.com/rmax-ai/rmax-ai.github.io/pull/131/commits/b282cad0194bd6622a43c0619cec5cf05e9e2fcf). Skip the fetch when that commit is present. If the branch changes, fetch the exact commit from a clone retaining it. Only the test's temporary copy is mutated. It expects 39 source rows, 11 derived rows including seven predictions, 41 distinct citations and six figures. It then requires failures for a dangling evidence reference and a missing figure. No draft material is duplicated in the tool branch.
