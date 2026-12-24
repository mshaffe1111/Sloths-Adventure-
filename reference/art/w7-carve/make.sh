#!/bin/bash
# every carved piece of 7-3 (terrace.py, farwall.py) into src/assets/w7/carve.webp and .json; needs ART-W6's w7-paint and w7-court beside it (t-art-w6)
cd "$(dirname "$0")"; P=${PARTS:-$(mktemp -d)}; for f in ${ONLY:-terrace farwall}; do mkdir -p $P/$f; PARTS=$P/$f python3 $f.py; done
python3 - $P <<'X'
import json, os, sys, shutil
P = sys.argv[1]; B = {}; os.makedirs(P + '/all', exist_ok=True)
for f in ('terrace', 'farwall'):
    for n, b in json.load(open(f'{P}/{f}/boxes.json')).items(): B[n] = b; shutil.copy(f'{P}/{f}/{n}.png', f'{P}/all/{n}.png')
json.dump(B, open(P + '/all/boxes.json', 'w'))
X
python3 ../w7-paint/atlas.py $P/all ../../../src/assets/w7/carve; cat ../../../src/assets/w7/carve.json
