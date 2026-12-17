"""Exercise the actual draft in a temporary directory, never checking out the PR."""

import json
import subprocess
import tempfile
import unittest
from pathlib import Path

from test_researchctl import ROOT, invoke

OID = "b282cad0194bd6622a43c0619cec5cf05e9e2fcf"
PREFIX = "processed/verified-delivery-2027/"


class Acceptance(unittest.TestCase):
    def test_pr131(self):
        with tempfile.TemporaryDirectory() as tmp:
            workspace = Path(tmp)
            files = subprocess.run(
                ["git", "ls-tree", "-r", "--name-only", OID, PREFIX],
                check=False,
                cwd=ROOT,
                capture_output=True,
                text=True,
            )
            self.assertEqual(
                files.returncode,
                0,
                "Fetch fixture with git fetch origin refs/pull/131/head (see docs/researchctl.md)",
            )
            for name in files.stdout.splitlines():
                path = workspace / name.removeprefix(PREFIX)
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(
                    subprocess.check_output(["git", "show", f"{OID}:{name}"], cwd=ROOT)
                )
            for args in (
                ["sources", "audit"],
                ["claims", "check"],
                ["status"],
                ["review"],
            ):
                result = invoke(workspace, *args, "--json")
                self.assertEqual(result.returncode, 0, result)
                self.assertFalse(result.stderr)
                data = json.loads(result.stdout)
                self.assertEqual(data["issues"], [])
            self.assertEqual(
                data,
                {
                    "sources": 39,
                    "derived": 11,
                    "predictions": 7,
                    "citations": 41,
                    "figures": 6,
                    "issues": [],
                },
            )
            evidence = workspace / "evidence.md"
            evidence.write_text(evidence.read_text().replace("A03, A08", "A99, A08"))
            (workspace / "figures/stack.svg").unlink()
            result = invoke(workspace, "review", "--json")
            self.assertEqual(result.returncode, 1)
            issues = json.loads(result.stdout)["issues"]
            self.assertEqual(len(issues), 2)
            self.assertIn("unknown A99", issues[0])
            self.assertIn("stack.svg", issues[1])


if __name__ == "__main__":
    unittest.main()
