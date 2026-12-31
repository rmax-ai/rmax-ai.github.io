#!/bin/sh
# GitHub Pages serves the checked-in output. Run this only when Orbit changes.
set -eu
cd "$(dirname "$0")"
npm ci --ignore-scripts --no-audit --no-fund
bun build companion.js --format=esm --minify --external=/orbit/model.js --outfile=../orbit/app.js
bun build-model.mjs
