#!/bin/bash
# ENG-QUEUE4: lessons-ON page plays, adult Normal sideways, fresh save, on the tree $1 (labelled $2), stages $3, port $4, logs to $5.
# UNTAPPED: ENG-QUEUE3's spy bot (pagebot-queue.mjs: only the "I'll wait" card is tapped). TAPPED: DIRECT-48's bot (pagebot-tapped.mjs:
# every card tapped once read). Each log ends with every LAID line of the level (ENG-QUEUE3's laidcheck.py). One vite at a time (--force).
W=$1; LBL=$2; STAGES=$3; PORT=$4; OUT=$5; Q=$(cd "$(dirname "$0")" && pwd); Q3=$(cd "$Q/../../ENG-QUEUE3/tools" && pwd)
mkdir -p $OUT; cd $W || exit 2
mkdir -p reference/qa-reports/ENG-QUEUE4/tools; cp $Q/pagebot-tapped.mjs reference/qa-reports/ENG-QUEUE4/tools/
npx vite --force --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite-$LBL.txt 2>&1 &
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $OUT/vite-$LBL.txt && break; sleep 1; done
for st in $STAGES; do for mode in untapped tapped; do
  N=$st-adult-normal-sideways-lon-$mode-$LBL
  BOTF=$([ $mode = untapped ] && echo $Q3/pagebot-queue.mjs || echo reference/qa-reports/ENG-QUEUE4/tools/pagebot-tapped.mjs)
  { echo "# $N on $(git rev-parse --short HEAD) $(git diff --quiet HEAD -- src && echo clean || echo DIRTY) $(TZ=America/New_York date +%H:%M)"
    timeout 900 node $BOTF $st adult normal sideways $OUT/$N $PORT; echo "EXIT $?"; } > $OUT/$N.txt 2>&1
  python3 $Q3/laidcheck.py $OUT/$N.txt $Q3/laid-$st.json >> $OUT/$N.txt 2>&1
  rm -f $OUT/$N/*.png
done; done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --force --port $PORT " | awk '{print $1}'); do kill $p; done
