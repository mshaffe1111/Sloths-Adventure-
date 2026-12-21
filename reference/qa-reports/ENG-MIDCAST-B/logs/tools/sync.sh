#!/bin/bash
# sync.sh: copy logs (not full rows) into the branch tree; trace rows only for WORSE tiers
O=/home/user/runs/out; D=/home/user/wt-rep/reference/qa-reports/ENG-MIDCAST-B/logs; mkdir -p $D/cast $D/replay $D/trace $D/tools
cp $O/progress.txt $D/; cp $O/castBots-*.txt $O/cmp-*.txt $D/cast/ 2>/dev/null
cp $O/replay/*.txt $D/replay/ 2>/dev/null
for f in $O/replay/*-verdict.txt; do [ -f "$f" ] || continue; s=$(basename $f -verdict.txt)
  for g in $(grep ' WORSE ' $O/cmp-$s.txt | awk '{print $1"_"$2}'); do b=${g%_*}; st=${g#*_}
    for t in base head; do grep "\"bot\":\"$b\",\"setting\":\"$st\"" $O/rows/$s-$t.jsonl > $D/trace/$s-$b-$st-$t.jsonl; done; done
  cp $O/replay/$s-*.jsonl $D/replay/ 2>/dev/null; done
cp /home/user/runs/*.sh /home/user/runs/*.mjs $D/tools/
