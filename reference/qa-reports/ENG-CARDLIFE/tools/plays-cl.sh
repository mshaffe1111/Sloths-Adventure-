#!/bin/bash
# ENG-CARDLIFE copy: a save with "loff" = lessons off; with "nt" = no Dot card ever tapped (PB_NOTAP=1: the reader who lets cards be, the 3x)
# ENG-DOTQ: real-page plays on a fresh save, every Dot card tapped once read (by game time): pagebot-dotq.mjs = DIRECT-48's pagebot48.mjs
# + a queue spy. Lessons ON = fresh; OFF = loff (?lessons=off). One vite per stream (--force), its own worktree.
# usage: plays-dotq.sh <tree> <label> <port> <outdir> <item>... ; an item is stage:bot:setting:orient:save
W=$1; LBL=$2; PORT=$3; OUT=$4; shift 4; T=$(cd "$(dirname "$0")" && pwd)
mkdir -p $OUT; cd $W || exit 2
H=$(git rev-parse --short HEAD); D=$(git diff --quiet HEAD -- src && echo clean || echo DIRTY)
npx vite --force --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite-$LBL-$PORT.txt 2>&1 &
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $OUT/vite-$LBL-$PORT.txt && break; sleep 1; done
for it in "$@"; do
  IFS=: read st BOT SET ORI save <<< "$it"
  N=$st-$BOT-$SET-$ORI-$save-$LBL
  case $save in *loff*) export PB_Q="&lessons=off";; *) unset PB_Q;; esac; case $save in *nt*) export PB_NOTAP=1;; *) unset PB_NOTAP;; esac
  { echo "# $N on $H $D $(TZ=America/New_York date '+%-I:%M %p')"
    timeout 1500 node $T/pagebot-dotq.mjs $st $BOT $SET $ORI $OUT/$N $PORT; echo "EXIT $?"; } > $OUT/$N.txt 2>&1
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --force --port $PORT " | awk '{print $1}'); do kill $p; done
echo "PLAYS DONE $LBL $PORT $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/done.txt
