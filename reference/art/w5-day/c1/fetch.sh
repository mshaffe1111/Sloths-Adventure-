#!/bin/sh
# ART-W5C create 1: fetch both halves from raw GitHub at commit $1. In the sandbox: /sbx/home/w (feast) and /sbx/home/w/sleepy.
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1
mkdir -p refs out sleepy
curl -fsSO $G/reference/art/hf789/gen789.py
for f in spec-feast.json spec-test.json sizes.json peek.py grab.py gamesheet.py gen2.py run.sh; do curl -fsSO $G/reference/art/w5-day/c1/$f; done
for f in beetle-asleep dot ground51 pokey-idle; do curl -fsS -o refs/$f.png $G/reference/art/w5-day/c1/refs/$f.png; done
for f in butler spider; do curl -fsS -o refs/$f.png $G/reference/art/w5-day/c2/refs/$f.png; done
cd sleepy && curl -fsSO $G/reference/art/w5-sleepy/fetch1b.sh && sh fetch1b.sh $1
