#!/bin/bash
# revert1.sh <reader> <tree>: 8-6's four moved runs (child 9,29; expert 24; middle 8) on 71d05dbba with ONE reader switched back (scratch)
R=$1; W=$2; OUT=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/trace86
[ -d $W ] || (cd /home/user/Sloths-Adventure- && git worktree add -f $W 71d05dbba >/dev/null 2>&1; ln -sfn /home/user/Sloths-Adventure-/node_modules $W/node_modules)
cd $W; git checkout -q src
case $R in
  band) sed -i 's|      const feet = heroFeet(p);|      const feet = p.y + p.height;|' src/game/engine.ts ;;
  danger) sed -i 's|  const cx = viewMid(v);|  const cx = v.px + v.pw / 2;|' src/game/dotGuideWatch.ts ;;
  behind) sed -i "s|  if (v.travel === 'right') return viewLeft(v) > x + BEHIND_PX;|  if (v.travel === 'right') return v.px > x + BEHIND_PX;|; s|  if (v.travel === 'left') return viewRight(v) < x - BEHIND_PX;|  if (v.travel === 'left') return v.px + v.pw < x - BEHIND_PX;|" src/game/dotBehind.ts ;;
esac
{ echo "tree $(git rev-parse --short HEAD) with ONLY $R switched back (scratch):"; git diff | grep '^[-+] '; } > $OUT/revert-8-6-$R.txt
: > $OUT/revert-8-6-$R.jsonl
for bs in child:9,29 expert:24 middle:8; do
  timeout 1500 /home/user/Sloths-Adventure-/node_modules/.bin/tsx tools/inspect/castBots.ts --stage 8-6 --seeds ${bs#*:} --bots ${bs%%:*} --setting normal --rows $OUT/tmp-$R.jsonl >> $OUT/revert-8-6-$R.txt 2>&1; echo "EXIT $? ${bs}" >> $OUT/revert-8-6-$R.txt
  cat $OUT/tmp-$R.jsonl >> $OUT/revert-8-6-$R.jsonl
done
rm -f $OUT/tmp-$R.jsonl; git checkout -q src; echo ALL-DONE >> $OUT/revert-8-6-$R.txt
