#!/bin/bash
# replay.sh <reader> <stage> <bots> <seeds>: in the scratch tree (16d9d4f9d), switch back ONE reader to base, run castBots, restore.
set -e
R=$1; S=$2; B=$3; SEEDS=$4; T=/home/user/wt-replay; OUT=/home/user/runs/out/replay; mkdir -p $OUT
cd $T; git checkout -q -- src
case $R in
  head) ;;
  heartfall) sed -i '10305s|const cx = heroMid(p);|const cx = p.x + p.width / 2;|' src/game/engine.ts ;;
  kick) sed -i '5074s|const cx = heroMid(p), cy = heroFeet(p) - p.height / 2;|const cx = p.x + p.width / 2, cy = p.y - p.height / 2;|' src/game/engine.ts ;;
  tipband) sed -i '3762s|const feet = heroFeet(p);|const feet = p.y + p.height;|' src/game/engine.ts ;;
  danger) sed -i '95s|const cx = viewMid(v);|const cx = v.px + v.pw / 2;|' src/game/dotGuideWatch.ts ;;
  behind) sed -i -e '18s|viewLeft(v) > x + BEHIND_PX|v.px > x + BEHIND_PX|' -e '19s|viewRight(v) < x - BEHIND_PX|v.px + v.pw < x - BEHIND_PX|' src/game/dotBehind.ts ;;
  camera) sed -i -e '7784s|const mid = heroMid(p);|const mid = p.x + p.width / 2;|' -e '7790s|mid - chaseBack(vw, span.ahead) + p.vx / RUN.follow|mid - chaseBack(vw, span.ahead)|' src/game/engine.ts ;;
  *) echo bad reader; exit 2 ;;
esac
echo "reverted: $R; diff lines vs 16d9d4f9d: $(git diff -U0 -- src | grep -c '^[-+][^-+]')"
git diff -U0 -- src | grep '^[-+][^-+]' || true
L=$OUT/$S-$R-${B//,/_}.txt
npx tsx tools/inspect/castBots.ts --stage $S --seeds $SEEDS --setting both --bots $B --par 1 --rows $OUT/$S-$R-${B//,/_}.jsonl > $L 2>&1; echo "EXIT $? (tree 16d9d4f9d with $R switched back)" >> $L
git checkout -q -- src
