#!/bin/bash
# the CI rolled units that can step the engine (all but libstage and registrycheck), on one tree; first line names the tree and the count
S=/tmp/claude-0/s/969138841218/scratchpad; t=$1; F=$(cat $S/rolled-list.txt)
[ -n "$F" ] || { echo "EMPTY LIST"; exit 1; }
cd $S/wt-$t
echo "# rolled units ($(echo $F | wc -w) files) at $t $(git rev-parse --short HEAD) $(TZ=America/New_York date +'%-I:%M %p ET')"
timeout 1750 npx tsx --test --test-concurrency=3 $F 2>&1 | grep -E "^# |^not ok|^ok"
echo "EXIT ${PIPESTATUS[0]}"
