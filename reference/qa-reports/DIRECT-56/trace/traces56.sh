#!/bin/bash
# DIRECT-56: the lines trace on 5-6, four page plays, two at a time, each a new save, or with SAVE=played one that knows the moves (Worlds 1 to 4 done). Usage: traces56.sh <logdir> <port> ["adult normal upright" for one only]
T=$(cd "$(dirname "$0")" && pwd); L=$1; PORT=${2:-5256}; ROOT=$(cd "$T/../../../.." && pwd)
mkdir -p $L; cd $ROOT || exit 2
H=$(git rev-parse --short HEAD)
setsid npx vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 & V=$!
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite.txt && break; sleep 1; done
npx tsx $T/spots56.mts > $L/spots-5-6.json
one() { local name="5-6-$1-$2-$3"
  node $T/../tools/pagebot56.mjs 5-6 $1 $2 $3 $L/$name $PORT > $L/$name.txt 2>&1; echo "EXIT $?" >> $L/$name.txt
  { echo "# $name on $H (vite dev, pagebot56.mjs, save: ${SAVE:-new})"; grep -v "^  SAID" $L/$name.txt | head -3; python3 $T/trace.py $L/$name/log.json $L/spots-5-6.json $2; } > $L/trace-$name.txt 2>&1; }
if [ -n "$3" ]; then one $3; else
one adult normal upright & A=$!; one kid easy sideways & B=$!; wait $A $B
one adult normal sideways & A=$!; one kid easy upright & B=$!; wait $A $B
fi
kill -- -$V 2>/dev/null; pkill -g $V 2>/dev/null
echo "TRACES DONE on $H" > $L/traces-done.txt
