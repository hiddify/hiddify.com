#!/bin/sh
# Rebuild src/vendor/three.bundle.js from the vendored npm package (three 0.187).
cd "$(dirname "$0")"
P=../../npm/package
./node_modules/.bin/esbuild entry.js --bundle --format=esm --minify --target=es2020 \
  --alias:three=$P/build/three.module.js --alias:three/addons=$P/examples/jsm \
  --legal-comments=none --outfile=../../src/vendor/three.bundle.js
