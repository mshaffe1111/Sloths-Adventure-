#!/bin/bash
# plays19.sh <worktree> <outdir> <port> <parallel>: the four levels played on the real page by their own page bots, both shapes and both settings, and the snail on an old save
W=$1; export O=$2 PORT=$3; mkdir -p $O; cd $W || exit 2; export S=/tmp/claude-0/s/948420356233/scratchpad W
node_modules/.bin/vite --port $PORT --strictPort --host 127.0.0.1 > $O/vite.txt 2>&1 & V=$!; for i in $(seq 90); do grep -q Local: $O/vite.txt && break; sleep 1; done
one(){ set -- $1; n=$1-$2-$3-$4; d=${1/-/}; f=$(ls $W/reference/qa-reports/DIRECT-$d/*/pagebot$d.mjs | head -1); timeout 900 node $f $1 $2 $3 $4 $O/$n $PORT > $O/$n.txt 2>&1; echo "EXIT $?" >> $O/$n.txt; }; export -f one
printf '%s\n' "5-1 adult normal upright" "5-2 adult normal sideways" "5-3 adult normal upright" "5-4 adult normal sideways" "5-1 kid easy sideways" "5-2 kid easy upright" "5-3 kid easy sideways" "5-4 kid easy upright" | xargs -P $4 -d '\n' -I{} bash -c 'one "{}"'
timeout 300 node $S/tools/snail.mjs $PORT $O/snail > $O/snail.txt 2>&1; echo "EXIT $?" >> $O/snail.txt; kill $V
for f in $O/5-*.txt $O/snail.txt; do echo "== $(basename $f .txt): $(grep -v '^  SAID' $f | tail -3 | cut -c1-420 | tr '\n' ' ')"; done
