#!/bin/sh
# ART-W5C create 1: fetch both halves from raw GitHub at commit $1. In the sandbox: /sbx/home/w (feast) and /sbx/home/w/sleepy.
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1
mkdir -p refs out sleepy
curl -fsSO $G/reference/art/hf789/gen789.py
for f in spec-feast.json peek.py grab.py run.sh; do curl -fsSO $G/reference/art/w5-day/c1/$f; done
curl -fsS -o refs/beetle-asleep.png $G/reference/art/w5-day/c1/refs/beetle-asleep.png
cd sleepy && curl -fsSO $G/reference/art/w5-sleepy/fetch1b.sh && sh fetch1b.sh $1
