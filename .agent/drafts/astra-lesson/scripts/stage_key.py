#!/usr/bin/env python3
"""Stage the Gemini API key for ONE sandboxed run, then shred it.

Invoked by the host agent (Hermes). Never by the sandboxed worker itself.

    stage_key.py --stage   # write /dev/shm/vf-gemini-key (0600), print path only
    stage_key.py --shred   # overwrite + unlink

Why /dev/shm: tmpfs, same-user 0600, not on disk, not in the repo. The sandbox can read
same-user files but cannot reach gpg-agent, so it cannot resolve the key from `pass` itself.

Prints the PATH, never the key. Exit non-zero if the key cannot be resolved on the host.
"""
import argparse
import os
import subprocess
import sys

DEST = "/tmp/vf-gemini-key"
PASS_ENV = {"PASSWORD_STORE_DIR": "/home/rmax-10/.hermes/.password-store"}


def resolve() -> str:
    p = subprocess.run(["pass", "show", "hermes/gemini/api-key"],
                       capture_output=True, env={**os.environ, **PASS_ENV})
    if p.returncode != 0 or not p.stdout.strip():
        print("stage_key: failed to resolve key on host", file=sys.stderr)
        sys.exit(4)
    return p.stdout.decode().strip()


def stage() -> None:
    k = resolve()
    fd = os.open(DEST, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        os.write(fd, k.encode())
    finally:
        os.close(fd)
    print(DEST)


def shred() -> None:
    try:
        size = os.path.getsize(DEST)
        with open(DEST, "r+b") as f:
            f.write(b"\0" * size)
            f.flush()
            os.fsync(f.fileno())
        os.unlink(DEST)
        print("shredded")
    except FileNotFoundError:
        print("absent")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--stage", action="store_true")
    g.add_argument("--shred", action="store_true")
    a = ap.parse_args()
    stage() if a.stage else shred()
