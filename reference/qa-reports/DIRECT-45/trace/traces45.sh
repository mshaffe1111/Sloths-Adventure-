#!/bin/bash
# DIRECT-45: the lines trace on 4-5 (DIRECT-42's kit) (the lead's LEAD-1209 pagebot.mjs + trace.py, says45.mts from its says.mts), lessons off, a fresh save.
# Usage: traces42.sh <logdir> <port>
T=$(cd "$(dirname "$0")" && pwd); L=$1; PORT=${2:-5241}; ROOT=$(cd "$T/../../../.." && pwd)
mkdir -p $L; cd $ROOT || exit 2
H=$(git rev-parse --short HEAD)
npx vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 &
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite.txt && break; sleep 1; done
npx tsx $T/says45.mts $ROOT > $L/spots-4-5.json 2>/dev/null
one() { # bot setting orient
  local name="4-5-$1-$2-$3-loff"
  export PB_Q="&lessons=off"
  node $T/pagebot.mjs 4-5 $1 $2 $3 $L/$name $PORT > $L/$name.txt 2>&1
  echo "EXIT $?" >> $L/$name.txt
  { echo "# $name on $H (vite dev, the lead's pagebot.mjs, lessons off, fresh save)"; grep -v "^  SAID" $L/$name.txt | head -3; python3 $T/trace.py $L/$name/log.json $L/spots-4-5.json $2; } > $L/trace-$name.txt 2>&1
}
one adult normal upright
one adult normal sideways
one kid easy sideways
one adult easy upright
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port $PORT " | awk '{print $1}'); do kill $p; done
echo "TRACES DONE on $H" > $L/traces-done.txt
