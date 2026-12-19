#!/bin/bash
# ENG-DOTQ: real-page plays, fresh saves, lessons ON (fresh) and OFF (loff, ?lessons=off), every Dot card tapped once read
# (pagebot-dotq.mjs = DIRECT-48's pagebot48.mjs + a queue spy). One shape per stream: $SHAPE = "adult normal upright" or "kid easy sideways".
# usage: plays-dotq.sh <tree> <label> <port> <outdir> "<stages>" "<bot> <setting> <orient>"
W=$1; LBL=$2; PORT=$3; OUT=$4; STAGES=$5; SHAPE=$6; T=$(cd "$(dirname "$0")" && pwd)
mkdir -p $OUT; cd $W || exit 2
H=$(git rev-parse --short HEAD); D=$(git diff --quiet HEAD -- src && echo clean || echo DIRTY)
npx vite --force --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite-$LBL-$PORT.txt 2>&1 &
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $OUT/vite-$LBL-$PORT.txt && break; sleep 1; done
set -- $SHAPE; BOT=$1; SET=$2; ORI=$3
for st in $STAGES; do for save in fresh loff; do
  N=$st-$BOT-$SET-$ORI-$save-$LBL
  if [ "$save" = loff ]; then export PB_Q="&lessons=off"; else unset PB_Q; fi
  { echo "# $N on $H $D $(TZ=America/New_York date '+%-I:%M %p')"
    timeout 900 node $T/pagebot-dotq.mjs $st $BOT $SET $ORI $OUT/$N $PORT; echo "EXIT $?"; } > $OUT/$N.txt 2>&1
  rm -f $OUT/$N/*.png
done; done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --force --port $PORT " | awk '{print $1}'); do kill $p; done
echo "PLAYS DONE $LBL $PORT $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/done.txt
