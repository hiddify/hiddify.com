#!/bin/sh
# Build, then copy the output to a private snapshot (home-cinematic-audit) that the audit tools load,
# so a long audit run is not disturbed by later builds (mine or the other forks').
set -e
cd "$(dirname "$0")/../.."
python3 -I src/build.py | tail -1
P=$HOME/hiddify.com/docs/assets/preview
mkdir -p "$P/home-cinematic-audit"
cp -r "$P/home-cinematic/." "$P/home-cinematic-audit/"
echo "snapshot -> $P/home-cinematic-audit"
