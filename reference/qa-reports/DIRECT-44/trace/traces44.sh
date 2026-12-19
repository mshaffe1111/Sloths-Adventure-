#!/bin/bash
# DIRECT-44: the lines trace on 4-4 (DIRECT-36's traces36.sh with REL-42's pagebot42 copy, pagebot44.mjs): a fresh save and lessons off.
# Usage: traces44.sh <logdir> <port>
T=$(cd "$(dirname "$0")" && pwd); L=$1; PORT=${2:-5231}; ROOT=$(cd "$T/../../../.." && pwd)
mkdir -p $L; cd $ROOT || exit 2
H=$(git rev-parse --short HEAD)
npx vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 &
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite.txt && break; sleep 1; done
npx tsx $T/spots44.mts > $L/spots-4-4.json 2>/dev/null
one() { # bot setting orient save(fresh|loff)
  local name="4-4-$1-$2-$3-$4"
  if [ "$4" = loff ]; then export PB_Q="&lessons=off"; else unset PB_Q; fi
  node $T/../tools/pagebot44.mjs 4-4 $1 $2 $3 $L/$name $PORT > $L/$name.txt 2>&1
  echo "EXIT $?" >> $L/$name.txt
  { echo "# $name on $H (vite dev, pagebot44.mjs, $4)"; grep -v "^  SAID" $L/$name.txt | head -3; python3 $T/trace.py $L/$name/log.json $L/spots-4-4.json $2; } > $L/trace-$name.txt 2>&1
}
one adult normal upright fresh
one adult normal upright loff
one kid easy sideways fresh
one kid easy sideways loff
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port $PORT " | awk '{print $1}'); do kill $p; done
echo "TRACES DONE on $H" > $L/traces-done.txt
