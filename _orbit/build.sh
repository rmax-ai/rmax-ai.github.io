#!/bin/sh
# GitHub Pages serves the checked-in output. Run this only when Orbit changes.
set -eu
cd "$(dirname "$0")"
npm ci --ignore-scripts --no-audit --no-fund
bun build companion.js --format=esm --minify --external=/orbit/model.js --outfile=../orbit/app.js
# Use Web Crypto for Three.js object IDs. Scope this to the model bundle
# so the host page retains the standard Math object.
bun build solid.js --format=esm --minify --outfile=../orbit/model.js \
  --define Math.random:orbitRandom \
  --banner='function orbitRandom(){return crypto.getRandomValues(new Uint32Array(1))[0]/4294967296}'
printf '\n/*!\n' >> ../orbit/model.js
cat node_modules/three/LICENSE >> ../orbit/model.js
printf '\n*/\n' >> ../orbit/model.js
