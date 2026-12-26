#!/bin/bash
# DIRECT-51: the lines trace on 5-1, four page plays, two at a time, each a fresh save. Usage: traces51.sh <logdir> <port> [first|second]
T=$(cd "$(dirname "$0")" && pwd); L=$1; PORT=${2:-5251}; ROOT=$(cd "$T/../../../.." && pwd)
mkdir -p $L; cd $ROOT || exit 2
H=$(git rev-parse --short HEAD)
node node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 & V=$!
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite.txt && break; kill -0 $V 2>/dev/null || { echo "vite did not start"; tail -n 3 $L/vite.txt; exit 3; }; sleep 1; done
npx tsx $T/spots51.mts > $L/spots-5-1.json
one() { local name="5-1-$1-$2-$3"
  node $T/../tools/pagebot51.mjs 5-1 $1 $2 $3 $L/$name $PORT > $L/$name.txt 2>&1; echo "EXIT $?" >> $L/$name.txt
  { echo "# $name on $H (vite dev, pagebot51.mjs, fresh save)"; grep -v "^  SAID" $L/$name.txt | head -3; python3 $T/trace.py $L/$name/log.json $L/spots-5-1.json $2; } > $L/trace-$name.txt 2>&1; }
[ "$3" = second ] || { one adult normal upright & A=$!; one kid easy sideways & B=$!; wait $A $B; }
[ "$3" = first ] || { one adult normal sideways & A=$!; one kid easy upright & B=$!; wait $A $B; }
kill $V 2>/dev/null
echo "TRACES DONE on $H" > $L/traces-done.txt
