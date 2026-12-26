#!/bin/bash
# plays49.sh <worktree> <outdir> <port> <parallel> "<bot> <setting> <orient>"...: DIRECT-49's traces49.sh `one`, on ONE vite, fresh saves, lessons off
W=$1; L=$2; PORT=$3; P=$4; shift 4; mkdir -p $L; cd $W || exit 2; T=reference/qa-reports/DIRECT-49
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 & VPID=$!
for i in $(seq 1 120); do grep -q "Local:" $L/vite.txt && break; kill -0 $VPID 2>/dev/null || { cat $L/vite.txt; exit 3; }; sleep 1; done
npx tsx $T/trace/spots49.mts > $L/spots-4-9.json 2>/dev/null
for s in normal easy; do npx tsx $T/trace/beats49.mts $s > $L/beats-$s.json 2>/dev/null; done
export PB_Q="&lessons=off" W L PORT T H=$(git rev-parse --short HEAD)
one() { set -- $1; local n="4-9-$1-$2-$3-loff"
  PB_BEATS=$L/beats-$2.json node $T/tools/pagebot49.mjs 4-9 $1 $2 $3 $L/$n $PORT > $L/$n.txt 2>&1; echo "EXIT $?" >> $L/$n.txt
  { echo "# $n on $H (vite dev, pagebot49.mjs)"; grep -v "^  SAID" $L/$n.txt | head -3; python3 $T/trace/trace.py $L/$n/log.json $L/spots-4-9.json $2; } > $L/trace-$n.txt 2>&1; }
export -f one; printf '%s\0' "$@" | xargs -0 -P $P -I{} bash -c 'one "{}"'
kill $VPID 2>/dev/null; for f in $L/trace-*.txt; do echo "== $f"; head -4 $f | cut -c1-400; tail -1 $f; done
