#!/usr/bin/env python3
"""Prove nanobanana is callable from a sandboxed process WITHOUT an inline API key.

Resolution chain: pass store -> env GEMINI_API_KEY -> nanobanana CLI -> output file exists + manifest.
Never prints the key. Exits 0 on a real generated image, non-zero otherwise.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

PASS = ["pass", "show", "hermes/gemini/api-key"]
PASS_ENV = {"PASSWORD_STORE_DIR": "/home/rmax-10/.hermes/.password-store"}
NANO = "/home/rmax-10/src/nanobanana"
OUT = Path("/tmp/nanobanana-probe.jpg")

def key():
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"]
    p = subprocess.run(PASS, capture_output=True, env={**os.environ, **PASS_ENV})
    if p.returncode != 0 or not p.stdout.strip():
        print("PROBE: no key from pass store or env", file=sys.stderr)
        return None
    return p.stdout.decode().strip()

k = key()
if not k:
    sys.exit(4)

r = subprocess.run(
    ["uv", "run", "nanobanana", "--format", "jpeg", "--model", "flash",
     "generate", "a plain cream background with a single small black circle",
     "--aspect", "16:9", "--size", "1K", "--output", str(OUT)],
    capture_output=True, text=True, timeout=180, cwd=NANO,
    env={**os.environ, "GEMINI_API_KEY": k},
)
print("rc:", r.returncode)
print((r.stdout or "")[-600:])
print((r.stderr or "")[-600:], file=sys.stderr)

if r.returncode != 0 or not OUT.exists():
    print("PROBE: FAIL")
    sys.exit(r.returncode or 5)

man = OUT.with_suffix(OUT.suffix + ".manifest.json")
info = {"bytes": OUT.stat().st_size, "manifest": man.exists()}
if man.exists():
    m = json.loads(man.read_text())
    info["model"] = m.get("model") or m.get("model_decision", {}).get("model")
print("PROBE: OK", json.dumps(info))
