#!/bin/sh
# ART-W5C create 2: fetch its files from raw GitHub at commit $1 into /sbx/home/w.
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1/reference/art
mkdir -p refs out
curl -fsSO $G/hf789/gen789.py
for f in peek.py grab.py gamesheet.py gen2.py; do curl -fsSO $G/w5-day/c1/$f; done
for f in spec-web.json sizes.json run.sh; do curl -fsSO $G/w5-day/c2/$f; done
for f in butler soldier armchair dot spider; do curl -fsS -o refs/$f.png $G/w5-day/c2/refs/$f.png; done
for f in ground51 pokey-idle; do curl -fsS -o refs/$f.png $G/w5-day/c1/refs/$f.png; done
for f in strips.py spec-strips.json spec-striptest.json; do curl -fsSO $G/w5-day/c3/$f; done
curl -fsSO https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1/tools/art/hfbatch/striphdgpu.py
curl -fsSO $G/w5-day/c2/spec-swim.json
for f in idle back level surf dive dive2 kick; do curl -fsS -o refs/swim-$f.png $G/w5-day/swim/refs/$f.png; done
