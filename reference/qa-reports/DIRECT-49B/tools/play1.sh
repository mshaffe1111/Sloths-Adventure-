#!/bin/bash
# DIRECT-49B: one page play with its OWN fresh vite (outside the repo: run from a worktree), then the vite stopped.
#   play1.sh <worktree> <port> <outdir> <bot> <setting> <orient> <seed> [env...]   (env: PB_WIN=.. PB_STOP_X=.. PB_SEEN=..)
W=$1; PORT=$2; OUT=$3; BOT=$4; SET=$5; OR=$6; SEED=$7; shift 7
mkdir -p $OUT; cd $W || exit 2
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $OUT.vite.txt 2>&1 &
VPID=$!
for i in $(seq 1 120); do grep -q -E "Local:" $OUT.vite.txt && break; kill -0 $VPID 2>/dev/null || { echo "VITE DIED"; cat $OUT.vite.txt; exit 3; }; sleep 1; done
env "$@" node /home/user/Sloths-Adventure-/reference/qa-reports/DIRECT-49B/tools/pagebot49win.mjs 4-9 $BOT $SET $OR $OUT $PORT 1 $SEED > $OUT.txt 2>&1
echo "EXIT $?" >> $OUT.txt
kill $VPID 2>/dev/null; wait $VPID 2>/dev/null
