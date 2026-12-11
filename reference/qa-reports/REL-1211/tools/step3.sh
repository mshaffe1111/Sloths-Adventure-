#!/bin/bash
# REL-1211 step 3/4: on the merged head, the whole test files the merge can reach (tools/team/touched.ts vs the base, plus the D168
# text-readers), concurrency 3; then castBots for the named stages, seeds 1-12, both settings, rows read. Usage: step3.sh <base> <tag> "<stages>" <code-hash>
cd /home/user/Sloths-Adventure-
BASE=$1; TAG=$2; STAGES=$3
R=reference/qa-reports/REL-1211; L=$R/logs; T=$R/tools; H=$(git rev-parse HEAD); CODE=$4; h=${CODE:0:9}
git diff --quiet $CODE HEAD -- . ":!$R" || { echo "HEAD $H differs from $CODE outside $R: stop"; exit 1; }
H="$H (= merge $CODE outside $R, git diff --quiet)"
LIST=$L/$TAG-touched-list-$h.txt
{ npx tsx tools/team/touched.ts $BASE | grep -v '^#'; git grep -l -E "readFileSync[(][^)]*(gen2|engine[.]ts|verdicts|pipeline|tower[.]ts|floor)" -- 'src/**/*.test.ts'; echo src/game/gen2/hurtFloor.test.ts; } | sort -u > $LIST
F=$(cat $LIST); [ -n "$F" ] || { echo "EMPTY LIST"; exit 1; }
for f in $F; do git cat-file -e HEAD:$f || echo "MISSING $f"; done
for st in $STAGES; do
  C=$L/$TAG-castBots-$st-s1-12-$h.txt; J=$L/$TAG-castBots-$st-s1-12-rows-$h.jsonl; rm -f $J
  { echo "head $H castBots $st seeds 1-12 both settings --par 4"; TZ=America/New_York date
    npx tsx tools/inspect/castBots.ts --stage $st --seeds 1-12 --setting both --par 4 --rows $J; echo "EXIT $?"; TZ=America/New_York date; } > $C 2>&1
  { echo "head $H rows of castBots $st s1-12"; python3 $T/rows.py $J; echo "EXIT $?"; } > $L/$TAG-castBots-$st-s1-12-rowsread-$h.txt 2>&1
done
O=$L/$TAG-touched-$h.txt
{ echo "head $H $TAG touched (vs $BASE) + text-readers: $(wc -l < $LIST) files, --test-concurrency=3"; TZ=America/New_York date
  npx tsx --test --test-concurrency=3 $F 2>&1; echo "EXIT $?"; TZ=America/New_York date; } > $O 2>&1
grep -E "^\s*not ok" $O > $L/$TAG-touched-notok-$h.txt
echo "step3 done $(TZ=America/New_York date)" > $L/$TAG-step3-done-$h.txt
