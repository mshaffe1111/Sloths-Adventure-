#!/bin/bash
# ENG-QUEUE4: 4-8 kid Easy sideways, FRESH save, lessons ON, on a scratch tree $1 (never pushed), labelled $2, port $3, logs to $4.
# DIRECT-48's own bot and trace (reference/qa-reports/DIRECT-48/tools/pagebot48.mjs, trace/trace.py, spots48.mts): every card tapped
# once read, as in DIRECT-48's trace. One vite at a time.
W=$1; LBL=$2; PORT=$3; L=$4; mkdir -p $L; cd $W || exit 2
T=reference/qa-reports/DIRECT-48/trace
npx vite --force --port $PORT --strictPort --host 127.0.0.1 > $L/vite-$LBL.txt 2>&1 &
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite-$LBL.txt && break; sleep 1; done
npx tsx $T/spots48.mts > $L/spots-4-8-$LBL.json 2>/dev/null
N=4-8-kid-easy-sideways-fresh-$LBL
unset PB_Q
{ echo "# $N on $(git rev-parse --short HEAD) (parents $(git rev-parse --short HEAD^1) $(git rev-parse --short HEAD^2)) $(TZ=America/New_York date +%H:%M)"; node $T/../tools/pagebot48.mjs 4-8 kid easy sideways $L/$N $PORT; echo "EXIT $?"; } > $L/$N.txt 2>&1
{ echo "# $N"; grep -v "^  SAID" $L/$N.txt | head -3; python3 $T/trace.py $L/$N/log.json $L/spots-4-8-$LBL.json easy; } > $L/trace-$N.txt 2>&1
rm -f $L/$N/*.png
for p in $(ps -eo pid,args | grep -v grep | grep "vite --force --port $PORT " | awk '{print $1}'); do kill $p; done
