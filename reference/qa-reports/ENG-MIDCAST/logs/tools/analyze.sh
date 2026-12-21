#!/bin/bash
# analyze.sh <stage>: compare rows; for WORSE groups, replay the moved seeds of those bots with each reader switched back alone
S=$1; O=/home/user/runs/out; cd /home/user/runs
node cmp.mjs $O/rows/$S-base.jsonl $O/rows/$S-head.jsonl > $O/cmp-$S.txt
W=$(grep ' WORSE ' $O/cmp-$S.txt || true)
if [ -n "$W" ]; then
  BOTS=$(echo "$W" | awk '{print $1}' | sort -u | paste -sd,)
  SEEDS=$(echo "$W" | sed 's/.*seeds moved [0-9]*: //' | tr ',' '\n' | sort -n -u | paste -sd,)
  echo "replay bots $BOTS seeds $SEEDS" >> $O/cmp-$S.txt
  ./replayall.sh $S $BOTS $SEEDS
  node cmpsub.mjs $O/rows/$S-base.jsonl $O/rows/$S-head.jsonl $(for r in head heartfall kick tipband danger behind; do echo $O/replay/$S-$r-${BOTS//,/_}.jsonl; done) > $O/replay/$S-verdict.txt
fi
echo "ANALYZED $S $(TZ=America/New_York date '+%-I:%M %p')" >> $O/cmp-$S.txt
