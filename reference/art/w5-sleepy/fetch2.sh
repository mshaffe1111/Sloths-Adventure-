#!/bin/sh
# Fetch step 2 files from raw GitHub at commit $1 into the current dir (ART-W5SLEEPY, 12-21). In the sandbox: /sbx/home/w.
set -e
G=https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/$1/reference/art/w5-sleepy
for f in gens.py sheets.py spec-s2.json run-s2.sh; do curl -fsSO $G/$f; done
ls -la .
