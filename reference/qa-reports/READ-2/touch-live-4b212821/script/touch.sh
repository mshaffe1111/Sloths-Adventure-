#!/bin/bash
# touch.sh <checkout> <out dir> [places] : the whole-game touch on that checkout: its dev server, one page for each place, every stroke, and all of it off again.
# Four places at a time (AT=n), upright (SHAPE=s: sideways). PORT: the first port it uses. The checkout needs node_modules.
HERE=$(cd "$(dirname "$0")" && pwd); T=$(cd "$1" && pwd); mkdir -p "$2"; O=$(cd "$2" && pwd); PL=${3:-vine,boss,ground,rope,cloth,head,gap,water,root}; V=${PORT:-5390}; AT=${AT:-4}; SH=${SHAPE:-u}; export PW=${PW:-$T/package.json}
git -C "$T" log -1 --format='%H' > "$O/hash.txt"; git -C "$T" status --short -- src >> "$O/hash.txt"
(cd "$T" && exec node node_modules/.bin/vite --port $V --strictPort --host 127.0.0.1) > "$O/vite.txt" 2>&1 & VP=$!
for i in $(seq 1 60); do curl -s -o /dev/null 127.0.0.1:$V/ && break; sleep 1; done
one() { local pl=$1 port=$2 lv; lv=$(cd "$HERE" && python3 -c "from rows import PLACES; print(PLACES['$pl'][0])"); node "$HERE/page.mjs" $port $SH $lv $V > "$O/$pl.page.txt" 2>&1 & local pg=$!
  for i in $(seq 1 90); do grep -q ready "$O/$pl.page.txt" && break; sleep 1; done; (cd "$HERE" && python3 run.py $port $pl "$O/$pl.json") > "$O/$pl.txt" 2>&1; kill -9 $pg 2>/dev/null; echo "$(date +%T) $pl $(grep -c "^$pl .*\[" "$O/$pl.txt") rows"; }
n=0; for pl in ${PL//,/ }; do n=$((n+1)); while [ $(jobs -rp | grep -vx $VP | wc -l) -ge $AT ]; do sleep 1; done; one $pl $((V+n)) & sleep 2; done
for j in $(jobs -rp | grep -vx $VP); do wait $j; done; kill -9 $VP 2>/dev/null; rm -f "$O"/*.page.txt "$O/vite.txt"; echo done
