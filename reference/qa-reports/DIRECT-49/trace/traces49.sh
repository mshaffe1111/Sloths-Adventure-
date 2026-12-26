#!/bin/bash
# DIRECT-49: the lines trace on 4-9 (DIRECT-48's traces48.sh): a fresh save and lessons off; the beat stills (pagebot49.mjs PB_BEATS).
# Usage: traces49.sh <logdir> <port> [runs: "adult normal upright fresh" ...]
T=$(cd "$(dirname "$0")" && pwd); L=$1; PORT=${2:-5249}; ROOT=$(cd "$T/../../../.." && pwd)
mkdir -p $L; cd $ROOT || exit 2
H=$(git rev-parse --short HEAD)
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 &
VPID=$!
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite.txt && break; sleep 1; done
npx tsx $T/spots49.mts > $L/spots-4-9.json 2>/dev/null
one() { # bot setting orient save(fresh|loff)
  local name="4-9-$1-$2-$3-$4"
  if [ "$4" = loff ]; then export PB_Q="&lessons=off"; else unset PB_Q; fi
  npx tsx $T/beats49.mts $2 > $L/beats-$2.json 2>/dev/null
  PB_BEATS=$L/beats-$2.json node $T/../tools/pagebot49.mjs 4-9 $1 $2 $3 $L/$name $PORT > $L/$name.txt 2>&1
  echo "EXIT $?" >> $L/$name.txt
  { echo "# $name on $H (vite dev, pagebot49.mjs, $4)"; grep -v "^  SAID" $L/$name.txt | head -3; python3 $T/trace.py $L/$name/log.json $L/spots-4-9.json $2; } > $L/trace-$name.txt 2>&1
}
if [ -n "$3" ]; then one $3; else
one adult normal upright loff
one adult normal sideways loff
one kid easy upright loff
one kid easy sideways loff
fi
kill $VPID 2>/dev/null
echo "TRACES DONE on $H" > $L/traces-done.txt
