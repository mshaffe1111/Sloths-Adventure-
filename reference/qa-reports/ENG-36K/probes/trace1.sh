#!/bin/bash
# ENG-36K: ONE lines trace on 3-6 (DIRECT-36's traces36.sh, cut to one run): adult, Normal, upright, a fresh save with lessons off, then
# the two crouch lines looked for in what Dot said. Usage: trace1.sh <root> <logdir> <port>
ROOT=$1; L=$2; PORT=${3:-5233}; T=$ROOT/reference/qa-reports/DIRECT-36/trace
mkdir -p $L; cd $ROOT || exit 2
H=$(git rev-parse HEAD)
npx vite --port $PORT --strictPort --host 127.0.0.1 > $L/vite.txt 2>&1 &
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $L/vite.txt && break; sleep 1; done
npx tsx $T/says36.mts $ROOT > $L/spots-3-6.json 2>/dev/null
name=3-6-adult-normal-upright-loff
export PB_Q="&lessons=off"
node $T/pagebot.mjs 3-6 adult normal upright $L/$name $PORT > $L/$name.txt 2>&1
echo "EXIT $?" >> $L/$name.txt
{ echo "# $name on $H (vite dev, the lead's pagebot.mjs, fresh save, lessons off)"; grep -v "^  SAID" $L/$name.txt | head -3; python3 $T/trace.py $L/$name/log.json $L/spots-3-6.json normal
  echo "# the two crouch lines in what she said (they are not says rows, so the bar above does not list them):"
  python3 -c "
import json,sys
said=json.load(open('$L/$name/log.json'))['said']
for k in ['Nope. That one','See? Rude']:
    hits=[s for s in said if k in s]
    print(('SAID  ' + hits[0]) if hits else 'NOT SAID  ' + k + ' (the bot did not crouch at that fern, or it was not shown)')
"; } > $L/trace-$name.txt 2>&1
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port $PORT " | awk '{print $1}'); do kill $p; done
echo "EXIT 0" >> $L/trace-$name.txt
