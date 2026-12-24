#!/bin/sh
# ART-W6: fetch a painting run from raw GitHub at commit $1. In the sandbox, in /sbx/home/w.
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1/reference/art/w6/day
mkdir -p refs out
for f in gen789.py turns.py peek.py grab.py sheets.py run.sh walk8.py spec-1.json spec-1b.json spec-1c.json spec-1d.json spec-2.json spec-3.json spec-8.json spec-8a.json spec-8b.json; do curl -fsSO $G/$f; done
for f in dot-perch dot-face caiman-calm turtle otter-watch otter-sit sentry golem pokey-walk pokey-hang pokey-climb; do curl -fsS -o refs/$f.png $G/refs/$f.png; done
ls -la refs
