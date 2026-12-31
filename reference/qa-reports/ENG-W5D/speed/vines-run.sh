# run.sh <checkout> <out base> <u|s> <port>
S=/tmp/claude-0/s/193650173721/scratchpad; export PW=$1/package.json NODE_PATH=$(npm root -g); V=$4; Q=$((V+1))
(cd $1 && exec node node_modules/.bin/vite --port $V --strictPort --host 127.0.0.1) > $2.vite 2>&1 & VP=$!
for i in $(seq 60); do curl -s -o /dev/null 127.0.0.1:$V/ && break; sleep 1; done
node $S/tl/r/script/page.mjs $Q $3 1-4 $V > $2.page 2>&1 & PG=$!
for i in $(seq 120); do grep -q ready $2.page && break; sleep 1; done
python3 $S/vp/${5:-vines.py} $Q $2.json > $2.txt 2>&1; kill -9 $PG $VP 2>/dev/null
