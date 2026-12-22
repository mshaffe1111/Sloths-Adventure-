#!/bin/bash
# DIRECT-49B: one page tool run with its OWN fresh vite (run from a worktree outside the repo), then the vite stopped.
#   node1.sh <worktree> <port> <log> <script.mjs> [args... ; the literal PORT is replaced by the port]
W=$1; PORT=$2; LOG=$3; S=$4; shift 4
cd $W || exit 2
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $LOG.vite.txt 2>&1 &
VPID=$!
for i in $(seq 1 120); do grep -q -E "Local:" $LOG.vite.txt && break; kill -0 $VPID 2>/dev/null || { echo "VITE DIED" > $LOG; cat $LOG.vite.txt >> $LOG; exit 3; }; sleep 1; done
A=(); for a in "$@"; do A+=("${a//PORT/$PORT}"); done
node $S "${A[@]}" > $LOG 2>&1
echo "EXIT $?" >> $LOG
kill $VPID 2>/dev/null; wait $VPID 2>/dev/null
