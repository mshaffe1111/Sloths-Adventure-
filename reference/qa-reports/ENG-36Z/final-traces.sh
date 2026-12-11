#!/bin/bash
# ENG-36Z: bar e, the page traces on the final head (the lead's LEAD-1209 pagebot.mjs + says/says34.mts + trace.py), a fresh save
# (lessons on; pagebot's own World 3 story flag). Usage: final-traces.sh <worktree> <logdir> <port>
WT=$1; L=$2; PORT=${3:-5231}; T=/tmp/claude-0/s/729013339709/scratchpad/tools-lead
mkdir -p $L; cd $WT || exit 2
H=$(git rev-parse --short HEAD)
npx vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 &
VP=$!
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite.txt && break; sleep 1; done
npx tsx $T/says34.mts $WT > $L/spots-3-4.json 2>/dev/null
npx tsx $T/says.mts $WT > $L/spots-3-5.json 2>/dev/null
one() { # stage bot setting orient spots
  local name="$1-$2-$3-$4-fresh"
  node $T/pagebot.mjs $1 $2 $3 $4 $L/$name $PORT > $L/$name.txt 2>&1
  echo "EXIT $?" >> $L/$name.txt
  { echo "# $name on $H (vite dev, the lead's pagebot.mjs, fresh save: lessons on)"; grep -v "^  SAID" $L/$name.txt | head -3; python3 $T/trace.py $L/$name/log.json $5 $3; } > $L/trace-$name.txt 2>&1
}
one 3-4 adult normal upright $L/spots-3-4.json
one 3-5 kid easy sideways $L/spots-3-5.json
kill $VP
# (npx leaves the server itself: stop it by its PID, found by its port)
for p in $(ps -eo pid,args | grep -v grep | grep "node_modules/.bin/vite --port $PORT " | awk '{print $1}'); do kill $p; done
echo "TRACES DONE on $H" > $L/traces-done.txt
