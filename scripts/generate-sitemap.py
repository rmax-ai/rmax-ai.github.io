"""Compatibility entrypoint. The sitemap and pages always build together."""
from pathlib import Path
import subprocess

subprocess.run(["npm", "run", "build"], cwd=Path(__file__).resolve().parents[1], check=True)
