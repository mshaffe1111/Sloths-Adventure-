#!/bin/bash
# REL-48: page plays through 4-8's floor V veils (the horn lookout's stretch), stills every 0.3 s while his x is in 14600-18000, the bots and
# seeds castBots rescued there on f58aa94ad; REL-48's pagebot48r.mjs (REL-44 pagebot44 + taps); vite dev in the worktree at its head
# usage: veils48.sh <worktree> <outdir> <port> <bot:setting:orient:seed>...
W=$1; O=$2; P=$3; shift 3
mkdir -p $O; cd $W || exit 2; h=$(git rev-parse --short=9 HEAD)
npx vite --port=$P --strictPort --host=127.0.0.1 > $O/vite-$h.txt 2>&1 &
for i in $(seq 1 120); do sed 's/\x1b\[[0-9;]*m//g' $O/vite-$h.txt | grep -q "Local:\|ready in" && break; sleep 1; done
for it in "$@"; do IFS=: read BOT SET ORI SEED <<< "$it"; n=veils48-4-8-$BOT-$SET-$ORI-s$SEED; D=$O/$n-$h; mkdir -p $D
  { echo "# $n on $(git rev-parse HEAD) (vite dev in $W; pagebot48r.mjs; fresh save; stills every 0.3 s at x 14600-18000)"; TZ=America/New_York date
    PB_SHOT_X=14600-18000 PB_SHOT_MS=300 timeout 2400 node /tmp/claude-0/s/672022429593/scratchpad/tools48/pagebot48r.mjs 4-8 $BOT $SET $ORI $D $P 1 $SEED; echo "EXIT $?"; TZ=America/New_York date; } > $O/$n-$h.txt 2>&1
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P --strictPort" | awk '{print $1}'); do kill $p; done
echo "VEILS DONE $(TZ=America/New_York date)" >> $O/veils-done-$h.txt
