#!/bin/bash
# seed 5 of 8-2, child Normal, on 71d05dbba with ONE reader switched back to base's read (scratch tree; nothing committed)
S=/tmp/claude-0/s/060182239571/scratchpad; W=$S/wt-y; OUT=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/trace82
[ -d $W ] || (cd /home/user/Sloths-Adventure- && git worktree add -f $W 71d05dbba >/dev/null 2>&1; ln -sfn /home/user/Sloths-Adventure-/node_modules $W/node_modules)
cd $W
run() { # $1 name; the sed already applied
  git diff --stat | tail -1 > $OUT/revert-$1.txt
  timeout 900 /home/user/Sloths-Adventure-/node_modules/.bin/tsx tools/inspect/castBots.ts --stage 8-2 --seeds 5 --bots child --setting normal --rows $OUT/revert-$1.jsonl >> $OUT/revert-$1.txt 2>&1; echo "EXIT $? (tree 71d05dbba with $1 switched back)" >> $OUT/revert-$1.txt
  git checkout -q src
}
sed -i 's|    const cx = heroMid(p), cy = heroFeet(p) - p.height / 2;|    const cx = p.x + p.width / 2, cy = p.y - p.height / 2;|' src/game/engine.ts; run kick
sed -i "10304s|    const cx = heroMid(p);|    const cx = p.x + p.width / 2;|" src/game/engine.ts; sed -n 10304p src/game/engine.ts >> $OUT/revert-heartfall-count.txt; run heartfall
sed -i 's|      const feet = heroFeet(p);|      const feet = p.y + p.height;|' src/game/engine.ts; run band
sed -i 's|  const cx = viewMid(v);|  const cx = v.px + v.pw / 2;|' src/game/dotGuideWatch.ts; run danger
echo ALL-DONE >> $OUT/revert-danger.txt
