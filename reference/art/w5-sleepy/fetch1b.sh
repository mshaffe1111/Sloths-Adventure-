#!/bin/sh
# Fetch step 1B's files from raw GitHub at commit $1 into the current dir (ART-W5SLEEPY). In the sandbox: /sbx/home/w.
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1/reference/art/w5-sleepy
for f in gens.py sheets.py spec-s1b.json run-s1b.sh w5-backdrop.jpg; do curl -fsSO $G/$f; done
ls -la .
