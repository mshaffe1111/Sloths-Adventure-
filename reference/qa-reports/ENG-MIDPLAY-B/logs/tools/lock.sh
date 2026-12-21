#!/bin/bash
# lock.sh: lockall record on base 2b2428a60, then --check on head 16d9d4f9d; logs ending EXIT n
S=/tmp/claude-0/s/245656564734/scratchpad
( cd $S/wt/base && git rev-parse HEAD && nice -n 5 npx tsx tools/engine/lockall.ts --layouts 16 --out $S/out/lockall-base-2b2428a60.json 2>&1; echo "EXIT $?" ) > $S/out/lockall-out-base-2b2428a60.txt
( cd $S/wt/head && git rev-parse HEAD && nice -n 5 npx tsx tools/engine/lockall.ts --layouts 16 --check $S/out/lockall-base-2b2428a60.json 2>&1; echo "EXIT $?" ) > $S/out/lockall-check-head-16d9d4f9d-vs-base-2b2428a60.txt
