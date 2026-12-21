#!/bin/bash
# revert.sh <stage> <bots> <setting> <seeds> <outdir>: those runs on 71d05dbba with ONE reader switched back to base's read at a time
# (scratch tree wt-y; nothing committed). Readers: kick (somethingToKick), heartfall (heartFall), band (tip band), danger (inDanger), behind (thingBehind)
ST=$1; BOTS=$2; SET=$3; SEEDS=$4; OUT=$5; W=/tmp/claude-0/s/060182239571/scratchpad/wt-y; mkdir -p $OUT; cd $W; git checkout -q src
run() {
  { echo "tree $(git rev-parse --short HEAD) with $1 switched back:"; git diff | grep "^[-+] " ; } > $OUT/revert-$ST-$1.txt
  timeout 1500 /home/user/Sloths-Adventure-/node_modules/.bin/tsx tools/inspect/castBots.ts --stage $ST --seeds $SEEDS --bots $BOTS --setting $SET --rows $OUT/revert-$ST-$1.jsonl >> $OUT/revert-$ST-$1.txt 2>&1; echo "EXIT $?" >> $OUT/revert-$ST-$1.txt
  git checkout -q src
}
sed -i 's|    const cx = heroMid(p), cy = heroFeet(p) - p.height / 2;|    const cx = p.x + p.width / 2, cy = p.y - p.height / 2;|' src/game/engine.ts; run kick
sed -i "10304s|    const cx = heroMid(p);|    const cx = p.x + p.width / 2;|" src/game/engine.ts; run heartfall
sed -i 's|      const feet = heroFeet(p);|      const feet = p.y + p.height;|' src/game/engine.ts; run band
sed -i 's|  const cx = viewMid(v);|  const cx = v.px + v.pw / 2;|' src/game/dotGuideWatch.ts; run danger
sed -i "s|  if (v.travel === 'right') return viewLeft(v) > x + BEHIND_PX;|  if (v.travel === 'right') return v.px > x + BEHIND_PX;|; s|  if (v.travel === 'left') return viewRight(v) < x - BEHIND_PX;|  if (v.travel === 'left') return v.px + v.pw < x - BEHIND_PX;|" src/game/dotBehind.ts; run behind
echo ALL-DONE >> $OUT/revert-$ST-behind.txt
