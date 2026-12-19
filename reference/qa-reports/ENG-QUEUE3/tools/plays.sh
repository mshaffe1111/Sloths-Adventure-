#!/bin/bash
# ENG-QUEUE3: lessons-ON page plays (pagebot-queue.mjs = DIRECT-46's spy bot: cards not tapped, a fresh save), adult Normal sideways,
# on the tree $1 (labelled $2), stages $3, port $4; one vite at a time (--force). Logs to $5.
W=$1; LBL=$2; STAGES=$3; PORT=$4; OUT=$5; Q=$(cd "$(dirname "$0")" && pwd)
mkdir -p $OUT; cd $W || exit 2
npx vite --force --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite-$LBL.txt 2>&1 &
for i in $(seq 1 90); do grep -q "ready in" $OUT/vite-$LBL.txt && break; sleep 1; done
for st in $STAGES; do
  N=$st-${BOT:-adult}-normal-sideways-lon-$LBL
  { echo "# $N on $(git rev-parse --short HEAD) $(git diff --quiet HEAD && echo clean || echo DIRTY) $(TZ=America/New_York date)"
    timeout 900 node $Q/pagebot-queue.mjs $st ${BOT:-adult} normal sideways $OUT/$N $PORT; echo "EXIT $?"; } > $OUT/$N.txt 2>&1
  python3 $Q/laidcheck.py $OUT/$N.txt $Q/laid-$st.json >> $OUT/$N.txt 2>&1
  rm -f $OUT/$N/*.png
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --force --port $PORT " | awk '{print $1}'); do kill $p; done
