#!/bin/sh
# Fetch step 1's files from raw GitHub at commit $1 into the current dir (ART-W5PROPS, 12-21).
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1
mkdir -p refs out sheets
curl -fsSO $G/reference/art/hf789/gen789.py
for f in spec-w5p1.json spec-w5p2.json keysheet.py pack.py crops.py run.sh run2.sh; do curl -fsSO $G/reference/art/w5-props2/step1/$f; done
for f in ground51.png pokey-idle.png armchair-rose.png bark-tile.png; do curl -fsS -o refs/$f $G/reference/art/w5-props2/step1/refs/$f; done
ls -la . refs
