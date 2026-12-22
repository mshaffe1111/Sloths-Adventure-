#!/bin/bash
# DIRECT-49B: find 4-9's heavy layer by taking it away (the lead's 7:28 PM). A throwaway worktree of 9b8f32205 (never committed);
# each variant: the tree reset, one layer off (layer49.py), its diff saved, a FRESH vite, the same 30 s upright walk (spireprof,
# SPIREPROF_Q=0) twice. Untouched runs at the start, the middle and the end. Then the call counts at x 7500 (4-9, 4-3), untouched.
#   layers.sh <worktree> <outdir>
LW=$1; OUT=$2; mkdir -p $OUT; T=$(cd "$(dirname "$0")" && pwd); PORT=5300
variant() {
  local v=$1; cd $LW && git checkout -q -- .
  [ "$v" != U ] && python3 $T/layer49.py $LW $v > /dev/null
  [ "$v" != U ] && git diff > $OUT/patch-$v.txt
  PORT=$((PORT+1)); node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite-$v-$PORT.txt 2>&1 & local VP=$!
  for i in $(seq 1 90); do grep -q "Local:" $OUT/vite-$v-$PORT.txt && break; sleep 1; done
  for r in 1 2; do
    echo "# $(TZ=America/New_York date '+%-I:%M %p') load $(cut -d' ' -f1-3 /proc/loadavg) [$v] run $r" >> $OUT/layers.txt
    SPIREPROF_Q=0 node tools/perf/spireprof.mjs http://127.0.0.1:$PORT/ 4-9 412x915 1 30 $OUT/$v-r$r >> $OUT/layers.txt 2>&1
  done
  kill $VP 2>/dev/null; wait $VP 2>/dev/null
}
for v in U a b c U d e f U; do variant $v; done
# the counts at x 7500, untouched
cd $LW && git checkout -q -- .
PORT=$((PORT+1)); node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite-count.txt 2>&1 & VP=$!
for i in $(seq 1 90); do grep -q "Local:" $OUT/vite-count.txt && break; sleep 1; done
for st in 4-9 4-3; do SPIREPROF_Q=0 SPIREPROF_AT=7500:1860 node $T/spirecount.mjs http://127.0.0.1:$PORT/ $st 412x915 1 8 $OUT/count >> $OUT/counts.txt 2>&1; done
SPIREPROF_Q=0 node $T/spirecount.mjs http://127.0.0.1:$PORT/ 4-3 412x915 1 8 $OUT/count >> $OUT/counts.txt 2>&1
kill $VP 2>/dev/null
echo "LAYERS DONE $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/layers.txt
