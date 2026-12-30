#!/usr/bin/env python3
"""Audit rmax.ai articles against the prose consistency contract.

Deterministic and stdlib-only. Emits WARN findings (contract violations) and
INFO findings (bounded observations not worth a rewrite). Exits 1 on any WARN.

The contract is documented in skills/rmax-prose-contract/references/voice-contract.md.
Calibration bands come from the published corpus (see the contract's "Measured
baseline" section), not from taste.
"""
from __future__ import annotations

import argparse
import re
import statistics
import sys
from pathlib import Path

FM_RE = re.compile(r"\A---\n.*?\n---\n+", re.S)

# --- Tier A: banned lexemes (word -> approved replacement) ------------------
BANNED = {
    "leverage": "use",
    "leverages": "uses",
    "leveraging": "using",
    "leveraged": "used",
    "utilize": "use",
    "utilizes": "uses",
    "utilizing": "using",
    "utilization": "use",
    "paradigm": "model",
    "holistic": "end-to-end",
    "seamless": "state the property",
    "seamlessly": "state the property",
    "empower": "let",
    "empowers": "lets",
    "empowering": "letting",
    "unlock": "enable",
    "unlocks": "enables",
    "game-changer": "state the effect",
    "cutting-edge": "state the version or date",
    "best-in-class": "name the comparison",
    "world-class": "name the comparison",
    "revolutionize": "state what changed",
    "revolutionary": "state what changed",
    "transformative": "state the effect",
    "synergy": "state the interaction",
    "delve": "examine",
    "tapestry": "structure",
    "myriad": "many",
    "cornerstone": "base",
    "testament": "evidence",
    "nuanced": "state the distinction",
}

# --- Tier A: banned phrases (substring, case-insensitive) -------------------
BANNED_PHRASES = {
    "it is important to note": "state the fact",
    "it is worth noting": "state the fact",
    "in today's": "state the date or context",
    "rapidly evolving": "state what changed",
    "at its core": "state the claim",
    "highlights the importance": "state the consequence",
    "with that being said": "delete",
    "needless to say": "delete",
    "it goes without saying": "delete",
    "in the realm of": "in",
    "paradigm shift": "name the change",
    "this highlights": "state the consequence",
    "in conclusion": "delete",
    "in summary": "delete",
}

# --- Tier B: terminology register (variant -> canonical) --------------------
# Pairs only: both spellings counted, the non-canonical side is reported.
TERM_PAIRS = [
    ("agent-native", ["agent native"]),
    ("control plane", ["control-plane"]),
    ("harness engineering", ["harness-engineering"]),
    ("rmax.ai", ["rmax ai"]),
    ("technical note", ["technical-note"]),
]

# --- Thresholds (measured; see voice-contract.md) ---------------------------
SENTENCE_WARN = 30      # WARN above this; p95 of the corpus is 28
SENTENCE_INFO = 25      # INFO above this; p90 of the corpus is 23
DASH_WARN_PER_1K = 8.0  # em dashes per 1k words; corpus median is 1.9
HEAD_MAX_WORDS = 3      # title-case headings up to this length are headings-proper


def strip_frontmatter(text: str) -> str:
    return FM_RE.sub("", text, count=1)


def strip_urls(text: str) -> str:
    """Remove URL targets so a slug in a link is not read as terminology drift.

    The term register compares spellings of a term in prose. A URL path such as
    `harness-engineering` or `/control-plane/` is an address, not a spelling
    choice, so the register does not judge it.
    """
    return re.sub(r"https?://[^\s)\]<>'\"]+", "", text)


def prose_units(text: str):
    """Yield (lineno, line) for prose lines; skip fences, tables, headings."""
    in_fence = False
    for i, line in enumerate(text.splitlines(), 1):
        s = line.strip()
        if s.startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence or s.startswith("|") or s.startswith("#"):
            continue
        if s:
            yield i, line


def split_sentences(text: str):
    """Return list of (lineno, sentence).

    Joins wrapped prose lines into blocks first, protects common abbreviations,
    and keeps list items as separate units so a bullet list is never read as one
    long sentence.
    """
    units = []
    block = []
    start = None
    for lineno, line in prose_lines_for_split(text):
        if line is None:  # separator
            if block:
                units.append((start, " ".join(block)))
                block, start = [], None
            continue
        s = line.strip()
        if s.startswith("#"):
            if block:
                units.append((start, " ".join(block)))
                block, start = [], None
            continue
        if re.match(r"^(?:[-*+]|\d+[.)])\s+", s):
            if block:
                units.append((start, " ".join(block)))
                block, start = [], None
            s = re.sub(r"^(?:[-*+]|\d+[.)])\s+", "", s)
        if start is None:
            start = lineno
        block.append(s)
    if block:
        units.append((start, " ".join(block)))

    sents = []
    for lineno, block_text in units:
        t = block_text
        t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", t)
        t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t)
        t = t.replace("`", "")
        t = re.sub(r"\b(e\.g|i\.e|etc|vs|cf|al)\.", lambda m: m.group(0).replace(".", "\u2024"), t)
        for part in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"'\u201c])", t):
            part = part.strip()
            if len(part.split()) > 2:
                sents.append((lineno, part))
    return sents


def prose_lines_for_split(text: str):
    """Yield (lineno, line-or-None). None marks a block separator."""
    in_fence = False
    for i, line in enumerate(text.splitlines(), 1):
        s = line.strip()
        if s.startswith("```"):
            in_fence = not in_fence
            yield i, None
            continue
        if in_fence or s.startswith("|"):
            yield i, None
            continue
        if not s:
            yield i, None
            continue
        yield i, line


def word_count(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'\u2019-]*", text))


def check_file(path: Path) -> tuple[list[str], list[str], dict]:
    text = path.read_text(errors="replace")
    body = strip_frontmatter(text)
    warns: list[str] = []
    infos: list[str] = []
    stats: dict = {}

    # Normalize the path so an absolute path to notes/<slug>/index.md still
    # trips the frontmatter gate.
    try:
        rel = str(path.resolve().relative_to(Path.cwd().resolve()))
    except ValueError:
        rel = str(path)

    # --- frontmatter gates (notes only) ---
    if rel.startswith("notes/"):
        fm = re.match(r"\A---\n(.*?)\n---", text, re.S)
        if not fm:
            warns.append("FM missing frontmatter block")
        else:
            keys = set(re.findall(r"(?m)^([a-z_]+):", fm.group(1)))
            schema_file = Path("notes/schema.yaml")
            if schema_file.exists():
                schema_text = schema_file.read_text()
                schema = set(re.findall(r"(?m)^([a-z_]+):", schema_text))
                # Fields marked `optional: true` are allowed but not required, so a
                # schema extension stays backward-compatible with the existing corpus.
                # Match only the top-level block of each field: the block stops at the
                # next non-indented line, so one field's `optional` marker can never be
                # attributed to a sibling key above it.
                optional = set()
                for name, block in re.findall(
                    r"(?ms)^([a-z_]+):\n((?:[ \t]+[^\n]*\n|[ \t]*\n)*)", schema_text
                ):
                    if re.search(r"(?m)^[ \t]+optional:\s*true\b", block):
                        optional.add(name)
                missing = schema - keys - optional
                if missing:
                    warns.append(f"FM missing schema fields: {', '.join(sorted(missing))}")
                extra = keys - schema
                if extra:
                    warns.append(f"FM extra fields not in schema: {', '.join(sorted(extra))}")
            rt = re.search(r'reading_time:\s*"(.*?)"', fm.group(1))
            if rt and "-" in rt.group(1) and "\u2013" not in rt.group(1):
                warns.append(f"RT reading_time uses a hyphen, use an en dash: {rt.group(1)!r}")

    # --- banned lexemes and phrases ---
    for lineno, line in prose_units(body):
        low = line.lower()
        for word, fix in BANNED.items():
            if re.search(r"\b" + re.escape(word) + r"\b", low):
                warns.append(f"LEX {word} -> {fix} (line {lineno})")
        for phrase, fix in BANNED_PHRASES.items():
            if phrase in low:
                warns.append(f"PHRASE {phrase!r} -> {fix} (line {lineno})")

    # --- terminology drift ---
    body_low = strip_urls(body).lower()
    for canon, variants in TERM_PAIRS:
        c_canon = body_low.count(canon)
        for v in variants:
            c_var = body_low.count(v)
            if c_var:
                warns.append(f"TERM {v!r} -> {canon!r} ({c_var} uses; canonical form used {c_canon} times)")

    # --- sentence length ---
    sents = split_sentences(body)
    lens = [len(s.split()) for _, s in sents]
    for lineno, s in sents:
        n = len(s.split())
        if n > SENTENCE_WARN:
            warns.append(f"LONG sentence {n} words (line {lineno})")
        elif n > SENTENCE_INFO:
            infos.append(f"long sentence {n} words (line {lineno})")
    stats["sentences"] = len(sents)
    stats["median"] = statistics.median(lens) if lens else 0
    stats["p90"] = sorted(lens)[int(0.9 * len(lens)) - 1] if lens else 0

    # --- em dash density ---
    words = word_count(body)
    em = body.count("\u2014")
    stats["words"] = words
    stats["em_per_1k"] = round(em * 1000 / max(words, 1), 1)
    if stats["em_per_1k"] > DASH_WARN_PER_1K:
        warns.append(f"DASH em dash density {stats['em_per_1k']} per 1k words (max {DASH_WARN_PER_1K})")

    # --- heading style ---
    for i, line in enumerate(body.splitlines(), 1):
        m = re.match(r"^(#{2,4})\s+(.+?)\s*$", line)
        if not m:
            continue
        title = m.group(2)
        if title != title.rstrip(":"):
            warns.append(f"HEAD trailing colon in heading: {title.rstrip(':')!r} (line {i})")
        words_h = [w for w in title.split() if w.isalpha()]
        if len(words_h) > HEAD_MAX_WORDS and all(w[0].isupper() for w in words_h[1:]):
            warns.append(f"HEAD title case heading: {title!r} (line {i})")

    return warns, infos, stats


def resolve(paths: list[str], drafts: bool) -> list[Path]:
    if paths:
        return [Path(p) for p in paths]
    out = sorted(Path("notes").glob("*/index.md"))
    if drafts:
        out += sorted(Path("processed").glob("*.md"))
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("paths", nargs="*", help="note or draft markdown files")
    ap.add_argument("--drafts", action="store_true", help="include processed/*.md in the default target set")
    ap.add_argument("--corpus", action="store_true", help="print a corpus summary")
    ap.add_argument("--quiet", action="store_true", help="suppress INFO lines")
    args = ap.parse_args()

    targets = resolve(args.paths, args.drafts)
    if not targets:
        print("no targets found")
        return 2

    total_warn = 0
    all_stats = []
    for p in targets:
        if "schema.yaml" in str(p) or not p.exists():
            continue
        warns, infos, stats = check_file(p)
        total_warn += len(warns)
        all_stats.append((p, stats))
        for w in warns:
            print(f"{p}: {w}")
        if not args.quiet:
            for i in infos:
                print(f"{p}: INFO {i}")
    print(f"--- {len(targets)} files, {total_warn} WARN ---")
    if args.corpus and all_stats:
        med = statistics.median(s["median"] for _, s in all_stats)
        med_dash = statistics.median(s["em_per_1k"] for _, s in all_stats)
        print(f"corpus: files={len(all_stats)} median_sentence={med} median_em_per_1k={med_dash}")
    return 1 if total_warn else 0


if __name__ == "__main__":
    sys.exit(main())
