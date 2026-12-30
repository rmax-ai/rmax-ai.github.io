#!/usr/bin/env python3
"""Tests for scripts/audit_prose_consistency.py.

Run from the repository root: python3 scripts/test_audit_prose_consistency.py
"""
import subprocess
import sys
import tempfile
import textwrap
from pathlib import Path

SCRIPT = Path(__file__).with_name("audit_prose_consistency.py")


def run(path: Path, cwd: Path | None = None):
    p = subprocess.run([sys.executable, str(SCRIPT), str(path), "--quiet"],
                       capture_output=True, text=True, cwd=str(cwd) if cwd else None)
    return p.returncode, p.stdout


def write(tmp: Path, text: str) -> Path:
    f = tmp / "note.md"
    f.write_text(textwrap.dedent(text))
    return f


def test_clean_prose_passes(tmp):
    f = write(tmp, """\
        # A clean note

        The gate fails early. The operator sees the verdict before the money is
        spent.

        ## Practical takeaways

        Four short sentences. None of them carries a banned word. Each one states
        a fact.
        """
    )
    code, out = run(f)
    assert code == 0, f"clean note should pass: {out}"


def test_banned_lexeme_and_phrase(tmp):
    f = write(tmp, """\
        We leverage the harness at its core.

        ## Takeaways

        It is important to note that we utilize the queue.
        """
    )
    code, out = run(f)
    assert code == 1
    assert "LEX leverage" in out
    assert "LEX utilize" in out
    assert "PHRASE" in out
    assert "at its core" in out


def test_long_sentence_split_is_detected(tmp):
    long_sentence = "The review runs against the evidence register and applies the claim-caveat replacements one paragraph at a time and verifies each replacement with a string assertion so that a silent no-op is impossible and re-runs the structure audit before the publish step opens."
    f = write(tmp, f"{long_sentence}\n")
    code, out = run(f)
    assert code == 1
    assert "LONG sentence" in out


def test_bullet_list_is_not_one_sentence(tmp):
    items = "\n".join(f"- item {i} states one fact." for i in range(1, 21))
    f = write(tmp, "The list reads as twenty units.\n\n" + items + "\n")
    code, out = run(f)
    assert "LONG sentence" not in out, f"list items merged into a sentence: {out}"


def test_abbreviation_does_not_split(tmp):
    f = write(tmp, "Use a ranged read, e.g. 10-20 rows, and keep the output small.\n")
    code, out = run(f)
    assert "LONG sentence" not in out


def test_term_drift(tmp):
    f = write(tmp, "The control-plane writes the card. The control plane also caps spend.\n")
    code, out = run(f)
    assert code == 1
    assert "TERM" in out and "control plane" in out


def test_term_in_url_is_not_drift(tmp):
    # A URL path is an address, not a wording choice. Linking to
    # https://openai.com/index/harness-engineering/ must not trip the register.
    f = write(tmp, "See the [harness engineering account](https://openai.com/index/harness-engineering/).\n")
    code, out = run(f)
    assert "TERM" not in out, out


def test_em_dash_density(tmp):
    body = " ".join(["Fact and claim — evidence." for _ in range(1)]) * 1
    words = " ".join(["word"] * 40)
    text = ("A claim — with a dash. " * 30) + "\n\n" + words + "\n"
    f = write(tmp, text)
    code, out = run(f)
    assert "DASH" in out, out


def test_heading_case_and_colon(tmp):
    f = write(tmp, "## Context & Motivation: The Ambiguity Tax\n\nA claim.\n")
    code, out = run(f)
    assert code == 1
    assert "HEAD" in out


def test_reading_time_hyphen(tmp):
    # The frontmatter gate only fires for notes/ paths, so mirror that shape.
    f = tmp / "notes" / "slug" / "index.md"
    f.parent.mkdir(parents=True)
    f.write_text(
        '---\ntitle: "T"\nreading_time: "10-12 min"\n---\n\nBody text.\n'
    )
    code, out = run(f, cwd=tmp)
    assert "RT reading_time" in out, out


def test_optional_schema_fields_not_required(tmp):
    # A field marked `optional: true` in notes/schema.yaml may be absent from an
    # older note without a "FM missing schema fields" warning; a field without the
    # marker is still required.
    (tmp / "notes").mkdir(parents=True, exist_ok=True)
    (tmp / "notes" / "schema.yaml").write_text(
        "title:\n  type: string\n  description: Title.\n"
        "newfield:\n  type: string\n  description: New.\n  optional: true\n"
        "requiredfield:\n  type: string\n  description: Required.\n"
    )
    f = tmp / "notes" / "slug.md"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text('---\ntitle: "T"\nrequiredfield: "x"\n---\n\nBody text.\n')
    code, out = run(f, cwd=tmp)
    assert "newfield" not in out, out
    assert "missing schema fields" not in out, out


def test_required_schema_field_still_required(tmp):
    # The compatibility fix must not soften the existing required-field gate: a
    # field with no `optional: true` marker still warns when it is absent.
    (tmp / "notes").mkdir(parents=True, exist_ok=True)
    (tmp / "notes" / "schema.yaml").write_text(
        "title:\n  type: string\n  description: Title.\n"
        "requiredfield:\n  type: string\n  description: Required.\n"
    )
    f = tmp / "notes" / "slug.md"
    f.write_text('---\ntitle: "T"\n---\n\nBody text.\n')
    code, out = run(f, cwd=tmp)
    assert code == 1, out
    assert "missing schema fields" in out and "requiredfield" in out, out


def test_unknown_key_still_rejected(tmp):
    # The fix only relaxes *missing* optional fields; a key outside the schema
    # must still be reported as an extra field.
    (tmp / "notes").mkdir(parents=True, exist_ok=True)
    (tmp / "notes" / "schema.yaml").write_text(
        "title:\n  type: string\n  description: Title.\n"
        "newfield:\n  type: string\n  description: New.\n  optional: true\n"
    )
    f = tmp / "notes" / "slug.md"
    f.write_text('---\ntitle: "T"\nrogue: "x"\n---\n\nBody text.\n')
    code, out = run(f, cwd=tmp)
    assert code == 1, out
    assert "extra fields not in schema" in out and "rogue" in out, out


def test_optional_marker_scoped_to_its_field(tmp):
    # `optional: true` belongs to the field whose block it sits in. A sibling key
    # above it must not inherit the marker and become silently non-required.
    (tmp / "notes").mkdir(parents=True, exist_ok=True)
    (tmp / "notes" / "schema.yaml").write_text(
        "title:\n  type: string\n  description: Title.\n"
        "needsvalue:\n  type: string\n  description: Required.\n"
        "optflag:\n  optional: true\n  type: string\n  description: Optional.\n"
    )
    f = tmp / "notes" / "slug.md"
    f.write_text('---\ntitle: "T"\noptflag: "y"\n---\n\nBody text.\n')
    code, out = run(f, cwd=tmp)
    assert code == 1, out
    assert "needsvalue" in out, out


def test_no_target_exits_2(tmp):
    p = subprocess.run([sys.executable, str(SCRIPT)], capture_output=True,
                       text=True, cwd=str(tmp))
    assert p.returncode == 2 or "no targets" in p.stdout


def main():
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    failed = 0
    for t in tests:
        with tempfile.TemporaryDirectory() as d:
            try:
                if t.__code__.co_argcount == 0:
                    t()
                else:
                    t(Path(d))
                print(f"PASS {t.__name__}")
            except AssertionError as e:
                failed += 1
                print(f"FAIL {t.__name__}: {e}")
    print(f"{len(tests) - failed}/{len(tests)} passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
