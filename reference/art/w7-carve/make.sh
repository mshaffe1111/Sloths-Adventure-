#!/bin/bash
# every carved piece of 7-3 (terrace.py, farwall.py, chairwall.py) into src/assets/w7/carve.webp and .json; needs ART-W6's w7-paint and w7-court beside it (t-art-w6)
cd "$(dirname "$0")"; P=${PARTS:-$(mktemp -d)}; for f in ${ONLY:-terrace farwall chairwall}; do [ -f $f.py ] || continue; case $f in cross|dig|hall) continue;; esac; mkdir -p $P/$f; PARTS=$P/$f python3 $f.py; done
python3 - $P <<'X'
import json, os, sys, shutil
P = sys.argv[1]; B = {}; os.makedirs(P + '/all', exist_ok=True)
for f in ('terrace', 'farwall', 'chairwall'):
    for n, b in json.load(open(f'{P}/{f}/boxes.json')).items(): B[n] = b; shutil.copy(f'{P}/{f}/{n}.png', f'{P}/all/{n}.png')
json.dump(B, open(P + '/all/boxes.json', 'w'))
X
python3 ../w7-paint/atlas.py $P/all ../../../src/assets/w7/carve; cat ../../../src/assets/w7/carve.json
# the squares of the two carvings (cross.py) into src/assets/w7/cross.webp and .json
mkdir -p $P/cross; [ -n "$ONLY" ] && [ "$ONLY" != cross ] || PARTS=$P/cross python3 cross.py; [ -f $P/cross/boxes.json ] && python3 ../w7-paint/atlas.py $P/cross ../../../src/assets/w7/cross
# the board of 7-6 (dig.py) into src/assets/w7/dig.webp and .json
mkdir -p $P/dig; [ -n "$ONLY" ] && [ "$ONLY" != dig ] || PARTS=$P/dig python3 dig.py; [ -f $P/dig/boxes.json ] && python3 ../w7-paint/atlas.py $P/dig ../../../src/assets/w7/dig
# the hall of 7-6 (hall.py) into src/assets/w7/hall76.webp and .json
mkdir -p $P/hall; [ -n "$ONLY" ] && [ "$ONLY" != hall ] || PARTS=$P/hall python3 hall.py; [ -f $P/hall/boxes.json ] && python3 ../w7-paint/atlas.py $P/hall ../../../src/assets/w7/hall76
