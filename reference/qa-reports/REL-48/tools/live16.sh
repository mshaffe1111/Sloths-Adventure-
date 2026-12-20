#!/bin/bash
# REL-48: castBots s1-12 both settings, every tier, for each live stage, on the worktree's head; rows per stage
W=$1; O=$2; shift 2
cd $W || exit 2
h=$(git rev-parse --short=9 HEAD)
for s in "$@"; do
  { echo "head $(git rev-parse HEAD) castBots $s s1-12 both; start $(TZ=America/New_York date '+%-I:%M %p')"
    npx tsx tools/inspect/castBots.ts --stage $s --seeds 1-12 --setting both --par 2 --rows $O/live-$s-$h-rows.jsonl; echo "EXIT $?"
    echo "end $(TZ=America/New_York date '+%-I:%M %p')"; } > $O/live-$s-$h.txt 2>&1
done
echo "LIVE DONE $(TZ=America/New_York date '+%-I:%M %p')" >> $O/live-done-$h.txt
