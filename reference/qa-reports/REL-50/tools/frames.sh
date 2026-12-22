#!/bin/bash
# frames.sh <worktree> <outdir> <port> <reps>: 4-9 beside 4-3 on ONE build, ENG-SPIREFOOT's strict timer (spireprof-flushed.mjs: a 1 px readback closes
# each timed render), its 30 s walk, one run after another, the order swapped each rep, upright then sideways; the load written before each. Alone on the box.
W=$1; O=$2; PORT=$3; R=$4; mkdir -p $O; cd $W || exit 2; : > $O/pass.txt; echo "HEAD $(git rev-parse HEAD)" >> $O/pass.txt
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $O/vite.txt 2>&1 & V=$!; for i in $(seq 60); do grep -q Local: $O/vite.txt && break; sleep 1; done
one(){ echo "# $(TZ=America/New_York date '+%-I:%M:%S %p') load $(cut -d' ' -f1-3 /proc/loadavg) | $1 $2 r$3" >> $O/pass.txt; mkdir -p $O/$1-$2-r$3; SPIREPROF_Q=0 timeout 150 node reference/qa-reports/ENG-SPIREFOOT/tools/spireprof-flushed.mjs http://127.0.0.1:$PORT/ $1 $2 1 25 $O/$1-$2-r$3 >> $O/pass.txt 2>&1; echo "EXIT $?" >> $O/pass.txt; }
for z in 412x915 915x412; do for r in $(seq $R); do if [ $((r%2)) = 1 ]; then one 4-3 $z $r; one 4-9 $z $r; else one 4-9 $z $r; one 4-3 $z $r; fi; done; done
kill $V; echo "PASS DONE" >> $O/pass.txt
