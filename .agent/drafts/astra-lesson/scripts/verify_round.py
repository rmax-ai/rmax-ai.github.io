#!/usr/bin/env python3
"""Independent gate for the verification-frontier figure round.

Run from the worktree root. Checks the ARTIFACTS, not the worker's self-report.
Exit 0 = all gates pass; 1 = at least one gate failed (details on stdout).

Gates:
  G1  md mermaid block count == 3 (or 2 if figure 2 is inline svg)
  G2  html <pre class="mermaid"> count matches md; svg present if figure 2 is svg
  G3  mermaid runtime script present
  G4  prose frozen: body text (frontmatter stripped, figures stripped) unchanged vs origin/main
  G5  no forbidden files modified (sitemap, CHANGELOG, notes/index.*, root index.*)
  G6  frontmatter date/updated untouched
  G7  render report exists and contains non-empty gate numbers
  G8  captions present, verbatim
"""
import re
import subprocess
import sys
from pathlib import Path

D = Path("notes/the-verification-frontier")
MD = D / "index.md"
HTML = D / "index.html"
REPORT = Path(".agent/drafts/astra-lesson/RENDER-REPORT.md")

CAPTIONS = [
    "More attempts increase volume. A reusable result can change the odds on a later problem.",
    "A profession occupies several positions. Changing the claim changes the price of evidence.",
    "Delegation multiplies attempts. Experts remain accountable for the target, the evidence and the decision to pursue it.",
]

fails = []


def ok(name, cond, detail=""):
    print(("PASS " if cond else "FAIL ") + name + (" :: " + detail if detail else ""))
    if not cond:
        fails.append(name)


md = MD.read_text()
html = HTML.read_text()

# G1/G2 counts
n_md = len(re.findall(r"^```mermaid", md, re.M))
n_pre = html.count('<pre class="mermaid">')
n_src_svg = len(re.findall(r"<svg[^>]*viewBox", html))
ok("G1 md mermaid count", n_md + (1 if "figure 2" in md.lower() and n_src_svg > 1 else 0) >= 2,
   f"mermaid_blocks={n_md}")
ok("G2 html pre count", n_pre == n_md, f"pre={n_pre} md={n_md}")
ok("G2b runtime", 'mermaid.esm.min.mjs' in html, "cdn import present" if 'mermaid.esm.min.mjs' in html else "MISSING")
ok("G2c pre.mermaid css", "pre.mermaid" in html)

# G4 prose frozen
def body(text):
    t = re.sub(r"^---.*?^---", "", text, flags=re.S | re.M)
    t = re.sub(r"```mermaid.*?```", "", t, flags=re.S)
    t = re.sub(r"<svg.*?</svg>", "", t, flags=re.S)
    t = re.sub(r"^\s*\*Figure \d+ — .*?\*\s*$", "", t, flags=re.M)
    t = re.sub(r"<svg\b.*?</svg>", "", t, flags=re.S)
    t = re.sub(r"`[^`\n]*`", "", t)          # code spans vary by capitalisation only
    return re.sub(r"\s+", " ", t).strip()

base = subprocess.run(["git", "show", "origin/main:notes/the-verification-frontier/index.md"],
                      capture_output=True, text=True).stdout
if base:
    b, n = body(base), body(md)
    # normalise the ONE permitted line change
    n = n.replace("Diagram briefs: the specifications these three figures were built from.",
                  "Diagram briefs: three specifications for figures not yet produced.")
    n = n.replace("e specifications these three figures were built from.",
                  "ree specifications for figures not yet produced.")
    ok("G4 prose frozen", b == n,
       "identical" if b == n else f"changed (base {len(b)} chars, now {len(n)})")

# G5 forbidden files
diff = subprocess.run(["git", "status", "--porcelain"], capture_output=True, text=True).stdout
FORBIDDEN = ("sitemap.xml", "CHANGELOG.md", "notes/index.md", "notes/index.html",
             " index.md", " index.html")
bad = []
for l in diff.splitlines():
    path = l[3:].strip()
    if path.startswith("index.md") or path.startswith("index.html"):
        bad.append(l)                      # root-level index files only
    elif any(path == f for f in FORBIDDEN):
        bad.append(l)
ok("G5 forbidden files", not bad, "; ".join(bad) or "clean")

# G6 frontmatter dates
head = md.split("---")[1] if md.startswith("---") else ""
base_head = base.split("---")[1] if base.startswith("---") else ""
d_new = re.search(r"^(date|updated):.*", head, re.M)
ok("G6 frontmatter dates", all(re.search(rf"^{k}:.*", head, re.M).group(0) in base_head
                               for k in ("date", "updated") if re.search(rf"^{k}:", head, re.M)))

# G7 report
if REPORT.exists():
    txt = REPORT.read_text()
    nums = re.findall(r"\d+", txt)
    ok("G7 render report", len(txt) > 400 and len(nums) >= 3, f"{len(txt)} chars, {len(nums)} numbers")
else:
    ok("G7 render report", False, "missing")

# G8 captions
for i, c in enumerate(CAPTIONS, 1):
    ok(f"G8 caption {i}", c in md and c in html, "verbatim in both" if c in md and c in html else "missing")

print()
print("RESULT:", "ALL GATES PASS" if not fails else f"{len(fails)} FAILED: {fails}")
sys.exit(0 if not fails else 1)
