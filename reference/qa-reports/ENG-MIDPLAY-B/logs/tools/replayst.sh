#!/bin/bash
# replayst.sh <stage> <setting> <bot:seeds> ...: for each reader (head control, then each one switched back ALONE to base 2b2428a60's
# read) run those bots' seeds on the scratch tree at 16d9d4f9d; bots in parallel; logs and rows in out/replay/
S=/tmp/claude-0/s/245656564734/scratchpad; T=$S/wt/rep; O=$S/out/replay; mkdir -p $O; ST=$1; SET=$2; shift 2
cd $T
for R in head heartfall kick behind tipband; do
  git checkout -q -- src
  case $R in
    head) ;;
    heartfall) sed -i '10305s|const cx = heroMid(p);|const cx = p.x + p.width / 2;|' src/game/engine.ts ;;
    kick) sed -i '5074s|const cx = heroMid(p), cy = heroFeet(p) - p.height / 2;|const cx = p.x + p.width / 2, cy = p.y - p.height / 2;|' src/game/engine.ts ;;
    tipband) sed -i '3762s|const feet = heroFeet(p);|const feet = p.y + p.height;|' src/game/engine.ts ;;
    behind) sed -i -e '18s|viewLeft(v) > x + BEHIND_PX|v.px > x + BEHIND_PX|' -e '19s|viewRight(v) < x - BEHIND_PX|v.px + v.pw < x - BEHIND_PX|' src/game/dotBehind.ts ;;
  esac
  D=$O/$ST-$R-diff.txt; { echo "tree $(git rev-parse --short HEAD) with ONLY $R switched back (scratch); changed lines: $(git diff -U0 -- src | grep -c '^[-+][^-+]')"; git diff -U0 -- src | grep '^[-+][^-+]' || true; } > $D
  pids=""
  for bs in "$@"; do b=${bs%%:*}; seeds=${bs#*:}
    ( timeout 1800 npx tsx tools/inspect/castBots.ts --stage $ST --seeds $seeds --setting $SET --bots $b --par 1 --rows $O/$ST-$R-$b-$SET.jsonl > $O/$ST-$R-$b-$SET.txt 2>&1; echo "EXIT $?" >> $O/$ST-$R-$b-$SET.txt ) & pids="$pids $!"
  done
  wait $pids
  echo "$R done $(TZ=America/New_York date '+%-I:%M %p')" >> $O/$ST-progress.txt
done
git checkout -q -- src
echo "ALL DONE $(TZ=America/New_York date '+%-I:%M %p')" >> $O/$ST-progress.txt
