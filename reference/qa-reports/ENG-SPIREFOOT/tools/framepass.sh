#!/bin/bash
# ENG-SPIREFOOT's frame pass: tools/perf/spireprof.mjs (SPIREPROF_Q=0), its 30 s walk, one run after another, never two at once:
# 4-3, then 4-9 on the base, on jobs 1-2's head and on job 3's, REPS times round, upright then sideways. The load is written before each.
S=/tmp/claude-0/s/233374068272/scratchpad; OUT=$1; REPS=${2:-3}; SIZES=${3:-"412x915 915x412"}; mkdir -p $OUT; : > $OUT/pass.txt; P=()
n=0; for t in basev headv j3v; do n=$((n+1)); (cd $S/$t/w && exec node_modules/.bin/vite --port 532$n --strictPort --host 127.0.0.1 > $OUT/vite-$t.txt 2>&1) & P+=($!); done
sleep 6
one() { echo "# $(TZ=America/New_York date '+%-I:%M:%S %p') load $(cut -d' ' -f1-3 /proc/loadavg) | $1 $2 $3 r$4" >> $OUT/pass.txt; mkdir -p $OUT/$1-r$4; (cd $S/basev/w && SPIREPROF_Q=0 timeout 120 node tools/perf/spireprof.mjs http://127.0.0.1:$5/ $2 $3 1 30 $OUT/$1-r$4) >> $OUT/pass.txt 2>&1; }
for Z in $SIZES; do for r in $(seq 1 $REPS); do one w43 4-3 $Z $r 5321; one base 4-9 $Z $r 5321; one jobs12 4-9 $Z $r 5322; one job3 4-9 $Z $r 5323; done; done
echo "PASS DONE $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/pass.txt; for p in ${P[@]}; do pkill -P $p; kill $p; done
