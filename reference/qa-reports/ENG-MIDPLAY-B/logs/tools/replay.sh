#!/bin/bash
# replay.sh <reader> <stage> <bots> <setting> <seeds>: in the scratch tree (16d9d4f9d), switch back ONE reader to base 2b2428a60's read,
# run castBots for those runs, restore. Readers left after ruling B: kick, heartfall, tipband, behind, camera; `head` = untouched control.
set -e
R=$1; ST=$2; B=$3; SET=$4; SEEDS=$5; T=/tmp/claude-0/s/245656564734/scratchpad/wt/rep; OUT=/tmp/claude-0/s/245656564734/scratchpad/out/replay; mkdir -p $OUT
cd $T; git checkout -q -- src
case $R in
  head) ;;
  heartfall) sed -i '10305s|const cx = heroMid(p);|const cx = p.x + p.width / 2;|' src/game/engine.ts ;;
  kick) sed -i '5074s|const cx = heroMid(p), cy = heroFeet(p) - p.height / 2;|const cx = p.x + p.width / 2, cy = p.y - p.height / 2;|' src/game/engine.ts ;;
  tipband) sed -i '3762s|const feet = heroFeet(p);|const feet = p.y + p.height;|' src/game/engine.ts ;;
  behind) sed -i -e '18s|viewLeft(v) > x + BEHIND_PX|v.px > x + BEHIND_PX|' -e '19s|viewRight(v) < x - BEHIND_PX|v.px + v.pw < x - BEHIND_PX|' src/game/dotBehind.ts ;;
  camera) sed -i -e '7784s|const mid = heroMid(p);|const mid = p.x + p.width / 2;|' -e '7790s|mid - chaseBack(vw, span.ahead) + p.vx / RUN.follow|mid - chaseBack(vw, span.ahead)|' src/game/engine.ts ;;
  *) echo bad reader; exit 2 ;;
esac
L=$OUT/$ST-$R-${B//,/_}-$SET.txt
{ echo "tree $(git rev-parse --short HEAD) with ONLY $R switched back (scratch); changed lines: $(git diff -U0 -- src | grep -c '^[-+][^-+]')"; git diff -U0 -- src | grep '^[-+][^-+]' || true; } > $L
timeout 1800 npx tsx tools/inspect/castBots.ts --stage $ST --seeds $SEEDS --setting $SET --bots $B --par 1 --rows $OUT/$ST-$R-${B//,/_}-$SET.jsonl >> $L 2>&1; echo "EXIT $?" >> $L
git checkout -q -- src
