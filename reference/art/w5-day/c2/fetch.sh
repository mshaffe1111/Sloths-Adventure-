#!/bin/sh
# ART-W5C create 2: fetch its files from raw GitHub at commit $1 into /sbx/home/w.
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1/reference/art
mkdir -p refs out
curl -fsSO $G/hf789/gen789.py
for f in peek.py grab.py gamesheet.py; do curl -fsSO $G/w5-day/c1/$f; done
for f in spec-web.json sizes.json gen2.py run.sh; do curl -fsSO $G/w5-day/c2/$f; done
for f in butler soldier armchair dot; do curl -fsS -o refs/$f.png $G/w5-day/c2/refs/$f.png; done
for f in ground51 pokey-idle; do curl -fsS -o refs/$f.png $G/w5-day/c1/refs/$f.png; done
