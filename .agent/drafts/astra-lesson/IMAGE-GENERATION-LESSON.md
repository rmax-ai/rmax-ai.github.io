# Using this box's image generation from a sandboxed agent (measured, not assumed)

Every claim below was verified on 2026-12-09 on this host, from inside `codex exec` on model
`gpt-6.2-sol`. Where a probe failed, the failure and the working shape are both recorded, because
the failures are the part that wastes hours.

## Verdict up front

| Question | Answer |
|---|---|
| Can a codex worker generate images at all? | **Yes, but only under `-s danger-full-access`.** |
| Under `-s workspace-write`? | **No — the sandbox has no network** (`Temporary failure in name resolution`). |
| Can the worker resolve the API key itself with `pass`? | **No** — gpg needs a writable `~/.gnupg` + agent socket, both unavailable in the sandbox. |
| Is `systemd-run` available inside the sandbox? | **No** — `Failed to connect to user scope bus … Operation not permitted`. |
| Is `/dev/shm` shared with the sandbox? | **No** — the sandbox gets a private, empty `/dev/shm`. |
| Is `/tmp` shared? | **Yes.** |
| Does the model actually render shapes/colours faithfully? | **Yes** — a "navy square with one violet line" came back pixel-faithful (1365×768). |

## The working recipe (three processes, three roles)

The orchestrator (host agent) holds the credential. The worker never sees a secret-management system;
it sees one already-usable key file, for the duration of one run.

**Step 1 — host stages the key (not the worker):**

```bash
python3 .agent/drafts/astra-lesson/scripts/stage_key.py --stage   # prints /tmp/vf-gemini-key
```

`stage_key.py` resolves `pass hermes/gemini/api-key` **on the host** and writes a `0600` file to
`/tmp/vf-gemini-key`. It prints the path, never the key.

**Step 2 — worker generates, with network:**

```bash
codex exec -m gpt-6.2-astra -c model_reasoning_effort=medium \
  -s danger-full-access -C <worktree> < brief.md
```

and inside the worker's shell:

```bash
export GEMINI_API_KEY="$(cat /tmp/vf-gemini-key)"
cd /home/rmax-10/src/nanobanana
TMPDIR=/tmp uv run nanobanana --format jpeg --model flash \
  generate "<prompt>" --aspect 16:9 --size 1K --output <absolute-path>.jpg
```

**Step 3 — host shreds:**

```bash
python3 .agent/drafts/astra-lesson/scripts/stage_key.py --shred
```

Shred is not optional. A `test -f /tmp/vf-gemini-key` check at closeout is the acceptance gate.

## Absolute rules

1. **Never echo the key.** `export GEMINI_API_KEY="$(cat /tmp/vf-gemini-key)"` redirects into a
   variable; `echo`, `set -x`, and `--verbose` logs are forbidden around it. The probe scripts here
   print byte counts, not values.
2. **Never put the key on a command line** (`--api-key <literal>` is visible in `ps` to every
   process on the box). Use the env var only.
3. **Never commit or copy the key file into the repo.** It lives in `/tmp`, outside the worktree.
4. Do NOT use `$(PASSWORD_STORE_DIR=... pass show ...)` inline in a command: the terminal
   credential redactor mangles the subshell. That is why staging exists as a separate process.

## CLI surface you actually need (verified)

```bash
uv run nanobanana --model flash --format jpeg generate "<prompt>" \
   --aspect 16:9 --size 1K --output /abs/out.jpg
uv run nanobanana --model pro   --format jpeg generate "<prompt>" \
   --aspect 16:9 --size 2K --output /abs/out.jpg
uv run nanobanana --model flash --format jpeg edit <input.jpg> "<instruction>" \
   --aspect 16:9 --size 1K --output /abs/out.jpg
uv run nanobanana diagram --type flowchart "<description>" --labels-file <file> --size 2K
uv run nanobanana models            # capabilities + cost table, authoritative
uv run nanobanana ... --dry-run     # shows the resolved model + selection reason, no API call
```

### Sizes: use `1K`/`2K`/`4K`/`8K` — NOT `0.5K`

Measured failure: `--size 0.5K` returns
`400 The value '0.5K' is not supported for 'response_format.image_size'. Supported values: '512', '1K', '2K', '4K', '8K'.`
The local CLI's help lists `0.5K` but the served endpoint has renamed the bucket to `512`. Pass `1K`
for drafts; it is the cheapest *working* size on the current endpoint. Run `nanobanana models`
before quoting a price — the `SKILL.md` cost table predates the endpoint change.

### Cost (measured rate card, `flash` @1K ≈ $0.067/image)

Budget explicitly. A figure round of 3 images with one retry each is ~6 images ≈ $0.40. Report the
count you actually spent, not the count you planned.

## Which model for which job

| Job | Model | Why |
|---|---|---|
| Editorial illustration, low text | `flash` | 20–35 s, good quality, cheapest working tier |
| Figure with in-image labels | `pro` | Higher fidelity on rendered text |
| Any in-image text at all | **reconsider** | Diffusion models misspell. Prefer an SVG/Mermaid figure, or generate the art text-free and set the labels in HTML on top. |

This is the single most important design rule for a technical note: **generated raster art for
atmosphere, vector/Mermaid for information.** A diagram with wrong words in it is worse than no
diagram.

## Prompt hygiene for a dark technical site

- State the palette literally: `"dark navy #0b1220 background, violet #7c3aed accent, thin grey
  #94a3b8 linework, no text, flat vector illustration style, generous negative space"`.
- `--aspect 16:9` matches the article column; use `4:3` only for a dense diagram-like composition.
- Always say `no text, no lettering, no watermark` unless text is the point.
- Check every returned image with vision before it goes near the repo: colours on-brand, no
  gibberish glyphs, no unintended figures. Then verify the file is a real JPEG of the expected size.
- Generated figures get a manifest JSON beside them (SHA-256, model, run id). Keep it; it is the
  provenance record for a published asset.
