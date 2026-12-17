"""Offline behavior checks. Run tests/accept_pr131.py separately for the pinned PR."""

import hashlib
import json
import runpy
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "scripts/researchctl"
URL = "https://example.org/study"
ROW = f"| A01 | [Study]({URL}) | 2024-02-29 | Trial | Fig 1 | Cohort | Bias | H | Observed |"
CLAIM = "| H1 hypothesized, L | Outcome | A01 | Cohort | Bias |"


def invoke(folder, *args):
    return subprocess.run(
        [sys.executable, str(CLI), *args],
        check=False,
        cwd=folder,
        capture_output=True,
        text=True,
    )


class Workspace(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.folder = self.root / "processed/demo"
        result = invoke(self.root, "init", "demo", "--json")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout)["workspace"], "processed/demo")
        self.register = self.folder / "evidence.md"
        self.template = self.register.read_text()
        self.text = (
            self.template.replace("\n\n## Derived", "\n" + ROW + "\n\n## Derived")
            + CLAIM
            + "\n"
        )
        self.register.write_text(self.text)
        (self.folder / "article.md").write_text(f"[Study]({URL})")

    def test_scaffold_and_no_overwrite(self):
        for slug in ("demo", "../escape", "/absolute"):
            result = invoke(self.root, "init", slug)
            self.assertEqual(result.returncode, 2)
            self.assertFalse(result.stdout)
            self.assertTrue(result.stderr)
        self.assertEqual(self.register.read_text(), self.text)
        self.assertFalse((self.root / "escape").exists())

    def test_empty(self):
        self.register.write_text(self.template)
        result = invoke(self.folder, "sources", "audit")
        self.assertEqual(result.returncode, 1)
        self.assertIn("no sources", result.stderr)

    def test_bad_rows(self):
        for before, after in [
            ("2024-02-29", "2025-02-29"),
            ("Bias", ""),
            ("Observed", "Opinion"),
            (" H ", " ? "),
            (ROW, ROW + "\n" + ROW),
            ("https://", "http://"),
            ("A01 | Cohort", "A88 | Cohort"),
            ("H1 hypothesized", "H1 predicted"),
        ]:
            with self.subTest(after=after):
                self.register.write_text(self.text.replace(before, after))
                result = invoke(self.folder, "claims", "check", "--json")
                self.assertEqual(result.returncode, 1, result)
                self.assertTrue(json.loads(result.stdout)["issues"])
                self.assertFalse(result.stderr)

    def test_missing_and_unregistered(self):
        result = invoke(self.root, "review", "--json")
        self.assertEqual(result.returncode, 2)
        self.assertFalse(result.stdout)
        self.assertIn("evidence.md", result.stderr)
        (self.folder / "article.md").write_text("[Unknown](https://other.example/)")
        result = invoke(self.folder, "claims", "check")
        self.assertEqual(result.returncode, 1)
        self.assertIn("unregistered", result.stderr)

    def test_new_package(self):
        self.assertEqual(invoke(self.folder, "review").returncode, 1)
        for name in ("commission", "review", "README", "backlog"):
            (self.folder / (name + ".md")).write_text("Sample body")
        result = invoke(self.root, "status", "-w", str(self.folder), "--json")
        self.assertEqual(result.returncode, 0, result)
        self.assertFalse(result.stderr)
        self.assertEqual(json.loads(result.stdout)["issues"], [])

    def test_fetch_requires_exact_url(self):
        result = invoke(self.folder, "sources", "fetch", "A01", URL + "/changed")
        self.assertEqual(result.returncode, 2)
        self.assertIn("exact registered", result.stderr)

    def test_fetch_receipt_and_limits(self):
        tool = runpy.run_path(str(CLI))
        with patch("http.client.HTTPSConnection") as factory:
            response = factory.return_value.getresponse.return_value
            response.status = 200
            response.read.return_value = b"content"

            def get():
                return tool["fetch"]({"A01": URL}, "A01", URL)

            self.assertEqual(get()["sha256"], hashlib.sha256(b"content").hexdigest())
            response.read.assert_called_with(tool["LIMIT"] + 1)
            response.status = 302
            self.assertRaises(ValueError, get)
            response.status = 200
            response.read.return_value = b""
            self.assertRaises(ValueError, get)
            factory.return_value.close.assert_called()


if __name__ == "__main__":
    unittest.main()
