#!/bin/bash
# run1.sh <tree> <stage> <port> <outdir>: the lead's pagebot on one stage, adult Normal upright, a fresh save; its own dev server, killed by pid
TREE=$1; ST=$2; PORT=$3; OUT=$4; T=$(dirname "$0")
mkdir -p $OUT; cd $TREE || exit 2
setsid npx vite --port $PORT --strictPort --host 127.0.0.1 > $OUT/vite.txt 2>&1 &
VP=$!
for i in $(seq 1 120); do grep -q -E "Local:|ready in" $OUT/vite.txt && break; sleep 1; done
node $T/warm.mjs $PORT > $OUT/warm.txt 2>&1
echo "# $ST on $(git rev-parse --short HEAD) (the lead's pagebot.mjs, adult normal upright, fresh save)" > $OUT/run.txt
timeout 660 node $T/pagebot.mjs $ST adult normal upright $OUT/bot $PORT >> $OUT/run.txt 2>&1
echo "EXIT $?" >> $OUT/run.txt
kill -- -$VP 2>/dev/null
