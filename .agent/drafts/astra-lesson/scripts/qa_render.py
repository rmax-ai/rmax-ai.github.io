#!/usr/bin/env python3
"""Authoritative render + QA for a note page. Measures the REAL page, not mmdc.

Usage (from worktree root):
    TMPDIR=/tmp PLAYWRIGHT_BROWSERS_PATH=$HOME/.cache/ms-playwright \
      ~/.hermes/.venv/bin/python3 .agent/drafts/astra-lesson/scripts/qa_render.py \
        [--slug the-verification-frontier] [--outdir .agent/drafts/astra-lesson/shots]

Runs OUTSIDE the gateway cgroup (call it via systemd-run --user) so chromium has memory.

Prints a JSON report to stdout:
  {desktop:{svgs,unrendered,widths,overflow},mobile:{...},errors:[...],shots:[...]}
Exit 0 all gates pass, 1 a gate failed, 2 the harness itself could not run.
"""
import argparse
import json
import subprocess
import sys
import time
import http.server
import socketserver
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--slug", default="the-verification-frontier")
ap.add_argument("--outdir", default=".agent/drafts/astra-lesson/shots")
ap.add_argument("--port", type=int, default=8391)
a = ap.parse_args()

root = Path.cwd()
outdir = Path(a.outdir)
outdir.mkdir(parents=True, exist_ok=True)
url = f"http://127.0.0.1:{a.port}/notes/{a.slug}/"

handler = lambda *args, **kw: http.server.SimpleHTTPRequestHandler(*args, directory=str(root), **kw)
httpd = socketserver.TCPServer(("127.0.0.1", a.port), handler)
httpd.allow_reuse_address = True
threading.Thread(target=httpd.serve_forever, daemon=True).start()

errors = []
shots = []


def measure(page, label):
    page.wait_for_timeout(4000)  # let the mermaid ESM import + layout settle
    return page.evaluate("""() => {
      const svgs = [...document.querySelectorAll('pre.mermaid svg')];
      const pres = [...document.querySelectorAll('pre.mermaid')];
      return {
        svgs: svgs.length,
        unrendered: pres.filter(p => !p.querySelector('svg')).length,
        widths: svgs.map(s => Math.round(s.getBoundingClientRect().width)),
        overallWidths: [...document.querySelectorAll('pre.mermaid svg, .post-content > svg, article > svg')]
                          .map(s => Math.round(s.getBoundingClientRect().width)),
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
      };
    }""")


try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        for label, w in (("desktop", 1280), ("mobile", 390)):
            page = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=2)
            page.on("console", lambda m, l=label: errors.append(f"[{l}:console:{m.type}] {m.text}")
                    if m.type in ("error", "warning") else None)
            page.on("pageerror", lambda e, l=label: errors.append(f"[{l}:pageerror] {e}"))
            page.goto(url, wait_until="load", timeout=60000)
            m = measure(page, label)
            # per-figure shots
            figs = page.query_selector_all("pre.mermaid, .post-content > svg, article > svg")
            for i, f in enumerate(figs, 1):
                f.scroll_into_view_if_needed()
                page.wait_for_timeout(600)
                path = outdir / f"{label}-figure-{i}.png"
                f.screenshot(path=str(path))
                shots.append(str(path))
            page.screenshot(path=str(outdir / f"{label}-full.png"), full_page=True)
            shots.append(str(outdir / f"{label}-full.png"))
            if label == "desktop":
                desktop = m
            else:
                mobile = m
            page.close()
        b.close()
finally:
    httpd.shutdown()

report = {"desktop": desktop, "mobile": mobile, "errors": errors, "shots": shots}
print(json.dumps(report, indent=2))

fail = []
if mobile["unrendered"] or desktop["unrendered"]:
    fail.append(f"unrendered pre.mermaid blocks: {mobile['unrendered']}")
if any(w > 389 for w in mobile["widths"]):
    fail.append(f"mobile svg width > 389: {mobile['widths']}")
if any(w > 760 for w in desktop["widths"]):
    fail.append(f"desktop svg width > 760 (column overflow): {desktop['widths']}")
if mobile["overflowX"] or desktop["overflowX"]:
    fail.append(f"horizontal overflow: d={desktop['scrollW']}/{desktop['clientW']} m={mobile['scrollW']}/{mobile['clientW']}")
merr = [e for e in errors if "mermaid" in e.lower() or "pageerror" in e]
if merr:
    fail.append(f"js errors: {merr[:3]}")

print("\nGATES:", "PASS" if not fail else "FAIL")
for f in fail:
    print(" -", f)
sys.exit(0 if not fail else 1)
