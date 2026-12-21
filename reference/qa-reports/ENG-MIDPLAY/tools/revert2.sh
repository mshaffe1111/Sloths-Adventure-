#!/bin/bash
# revert2.sh <reader> <tree> <stage> <bot> <setting> <seeds> <outdir>: those runs on 71d05dbba with ONE reader switched back (scratch)
R=$1; W=$2; ST=$3; BOT=$4; SET=$5; SEEDS=$6; OUT=$7; mkdir -p $OUT
[ -d $W ] || (cd /home/user/Sloths-Adventure- && git worktree add -f $W 71d05dbba >/dev/null 2>&1; ln -sfn /home/user/Sloths-Adventure-/node_modules $W/node_modules)
cd $W; git checkout -q src
case $R in
  kick) sed -i 's|    const cx = heroMid(p), cy = heroFeet(p) - p.height / 2;|    const cx = p.x + p.width / 2, cy = p.y - p.height / 2;|' src/game/engine.ts ;;
  heartfall) sed -i "10304s|    const cx = heroMid(p);|    const cx = p.x + p.width / 2;|" src/game/engine.ts ;;
  band) sed -i 's|      const feet = heroFeet(p);|      const feet = p.y + p.height;|' src/game/engine.ts ;;
  danger) sed -i 's|  const cx = viewMid(v);|  const cx = v.px + v.pw / 2;|' src/game/dotGuideWatch.ts ;;
  behind) sed -i "s|  if (v.travel === 'right') return viewLeft(v) > x + BEHIND_PX;|  if (v.travel === 'right') return v.px > x + BEHIND_PX;|; s|  if (v.travel === 'left') return viewRight(v) < x - BEHIND_PX;|  if (v.travel === 'left') return v.px + v.pw < x - BEHIND_PX;|" src/game/dotBehind.ts ;;
esac
{ echo "tree $(git rev-parse --short HEAD) with ONLY $R switched back (scratch):"; git diff | grep '^[-+] '; } > $OUT/revert-$ST-$R.txt
timeout 1800 /home/user/Sloths-Adventure-/node_modules/.bin/tsx tools/inspect/castBots.ts --stage $ST --seeds $SEEDS --bots $BOT --setting $SET --rows $OUT/revert-$ST-$R.jsonl >> $OUT/revert-$ST-$R.txt 2>&1; echo "EXIT $?" >> $OUT/revert-$ST-$R.txt
git checkout -q src
