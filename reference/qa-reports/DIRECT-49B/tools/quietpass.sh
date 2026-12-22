#!/bin/bash
# DIRECT-49B: the frame pass on a QUIET box (the lead's 7:00 PM): upright 412x915 only, spireprof SPIREPROF_Q=0 (as 12-19), 30 s walks:
# 4-3 and 4-9 on the head, and 4-9 on DIRECT-49's 12-19 preview head (the control), interleaved, 3 runs each; then the six spots on both.
# One vite per tree (outside the repo), idle while the other runs; one spireprof at a time. Each run's load line logged before it.
#   quietpass.sh <head worktree> <control worktree> <outdir>
H=$1; C=$2; OUT=$3; mkdir -p $OUT/head $OUT/ctl
(cd $H && node_modules/.bin/vite --port 5290 --strictPort --host 127.0.0.1 > $OUT/vite-head.txt 2>&1) & V1=$!
(cd $C && node_modules/.bin/vite --port 5291 --strictPort --host 127.0.0.1 > $OUT/vite-ctl.txt 2>&1) & V2=$!
for i in $(seq 1 120); do grep -q "Local:" $OUT/vite-head.txt && grep -q "Local:" $OUT/vite-ctl.txt && break; sleep 1; done
one() { local tree=$1 port=$2 dir=$3; shift 3; echo "# $(TZ=America/New_York date '+%-I:%M %p') $(cut -d' ' -f1-3 /proc/loadavg) [$(basename $tree)] $*" >> $OUT/pass.txt; (cd $tree && env SPIREPROF_Q=0 "$@" http://127.0.0.1:$port/ >> /dev/null); }
run() { local tree=$1 port=$2 dir=$3 stage=$4 secs=$5 at=$6; echo "# $(TZ=America/New_York date '+%-I:%M %p') load $(cut -d' ' -f1-3 /proc/loadavg) [$dir] $stage ${at:-walk}" >> $OUT/pass.txt; (cd $tree && env SPIREPROF_Q=0 ${at:+SPIREPROF_AT=$at} node tools/perf/spireprof.mjs http://127.0.0.1:$port/ $stage 412x915 1 $secs $OUT/$dir/r$rep >> $OUT/pass.txt 2>&1); }
for rep in 1 2 3; do
  run $H 5290 head 4-3 30
  run $H 5290 head 4-9 30
  run $C 5291 ctl 4-9 30
done
rep=spots
for at in 1100:2400 7500:1860 15000:1590 27500:1050 35200:780 35800:510; do run $H 5290 head 4-9 10 $at; run $C 5291 ctl 4-9 10 $at; done
echo "QUIET PASS DONE $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/pass.txt
kill $V1 $V2 2>/dev/null; pkill -P $V1 2>/dev/null; pkill -P $V2 2>/dev/null
