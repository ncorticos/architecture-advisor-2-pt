#!/bin/sh
# sh regress.sh <pt|pl>: every saved study in studies/ opened in ../index.html and compared with the
# committed baseline-<app>.json — every page built, every score, every opening on every wall. Exit 1 on any change.
# After an intended change: node check.js "$PWD/../index.html" <app> baseline-<app>.json, and commit it.
set -e
cd "$(dirname "$0")"
APP="${1:-pt}"; NOW="${TMPDIR:-/tmp}/aa2-now-$APP.json"
node check.js "$PWD/../index.html" "$APP" "$NOW"
python3 diff.py "baseline-$APP.json" "$NOW" > "$NOW.diff"
if grep -v '^##' "$NOW.diff" | grep -q .; then cat "$NOW.diff"; echo "regression: the studies changed"; exit 1; fi
echo "regression: every study identical"
