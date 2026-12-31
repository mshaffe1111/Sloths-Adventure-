# many.sh <checkout> <name> <port> "<level>:<u|s> ..." : one dev server, a page for each level and shape, three at a time
S=/tmp/claude-0/s/193650173721/scratchpad; export PW=$1/package.json NODE_PATH=$(npm root -g); V=$3; n=0
(cd $1 && exec node node_modules/.bin/vite --port $V --strictPort --host 127.0.0.1) > $S/vp/$2.vite 2>&1 & VP=$!
for i in $(seq 60); do curl -s -o /dev/null 127.0.0.1:$V/ && break; sleep 1; done
one() { node $S/tl/r/script/page.mjs $3 $2 $1 $V > $S/vp/$4-$1-$2.page 2>&1 & local pg=$!; for i in $(seq 150); do grep -q ready $S/vp/$4-$1-$2.page && break; sleep 1; done; python3 $S/vp/lone.py $3 $S/vp/$4-$1-$2.json > $S/vp/$4-$1-$2.txt 2>&1; kill -9 $pg 2>/dev/null; }
for x in $4; do n=$((n+1)); while [ $(jobs -rp | grep -vx $VP | wc -l) -ge 3 ]; do sleep 1; done; one ${x%:*} ${x#*:} $((V+n)) $2 & sleep 2; done
for j in $(jobs -rp | grep -vx $VP); do wait $j; done; kill -9 $VP 2>/dev/null; echo done $2
