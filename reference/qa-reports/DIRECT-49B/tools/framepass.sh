#!/bin/bash
# DIRECT-49B: the frame pass (tools/perf/spireprof.mjs, SPIREPROF_Q=0), 4-9 and 4-3 in the same minutes, both shapes: per shape
# 4-3's 30 s walk, 4-9's 30 s walk, 4-9's six spots (DIRECT-49's REPORT), then 4-3 and 4-9 walked again (bracketed). One vite from a
# worktree outside the repo for the whole pass.   framepass.sh <worktree> <port> <outdir>
W=$1; PORT=$2; OUT=$3; mkdir -p $OUT; cd $W || exit 2
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite.txt 2>&1 &
VPID=$!
for i in $(seq 1 120); do grep -q "Local:" $OUT/vite.txt && break; sleep 1; done
U=http://127.0.0.1:$PORT/
one() { echo "# $(TZ=America/New_York date '+%-I:%M %p') $*" >> $OUT/pass.txt; env SPIREPROF_Q=0 "$@" >> $OUT/pass.txt 2>&1; }
for S in 412x915 915x412; do
  one node tools/perf/spireprof.mjs $U 4-3 $S 1 30 $OUT
  one node tools/perf/spireprof.mjs $U 4-9 $S 1 30 $OUT
  for at in 1100:2400 7500:1860 15000:1590 27500:1050 35200:780 35800:510; do one SPIREPROF_AT=$at node tools/perf/spireprof.mjs $U 4-9 $S 1 10 $OUT; done
  mkdir -p $OUT/again; one node tools/perf/spireprof.mjs $U 4-3 $S 1 30 $OUT/again
  one node tools/perf/spireprof.mjs $U 4-9 $S 1 30 $OUT/again
done
echo "PASS DONE $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/pass.txt
kill $VPID 2>/dev/null
