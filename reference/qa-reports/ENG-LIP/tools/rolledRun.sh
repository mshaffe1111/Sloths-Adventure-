#!/bin/bash
# usage: rolledRun.sh <tree> <part 1|2>: half the CI rolled units that can step the engine (all but libstage and registrycheck), its own timeout
S=/tmp/claude-0/s/969138841218/scratchpad; t=$1; part=$2
F=$(tr ' ' '\n' < $S/rolled-list.txt | awk -v p=$part 'NF && (NR % 2 == p % 2)' | tr '\n' ' ')
[ -n "$F" ] || { echo "EMPTY LIST"; exit 1; }
cd $S/wt-$t
echo "# rolled units part $part/2 ($(echo $F | wc -w) files) at $t $(git rev-parse --short HEAD) $(TZ=America/New_York date +'%-I:%M %p ET')"
for f in $F; do echo "# file $f"; done
timeout 1750 npx tsx --test --test-concurrency=3 $F 2>&1 | grep -E "^# (tests|suites|pass|fail|cancelled|skipped|todo|duration)|^not ok|^ok"
echo "EXIT ${PIPESTATUS[0]}"
