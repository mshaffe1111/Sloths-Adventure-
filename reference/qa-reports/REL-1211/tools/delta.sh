#!/bin/bash
# REL-1211 after the freeze (the lead's (A)): the full delta from the trial T3b to the frozen head (touched2.mts, two-dot) + the D168
# text-readers (engine.ts changed), conc 3, beside CI. A red: re-run alone, then tell the lead that minute with the failing line.
cd /home/user/Sloths-Adventure-
R=reference/qa-reports/REL-1211; L=$R/logs; F2=$R/final; mkdir -p $F2; H=$(git rev-parse HEAD); h=${H:0:9}
LIST=$F2/delta-list-$h.txt
{ npx tsx $R/tools/touched2.mts 4b5b2081db22caf2a6033a0d723ef97216a903da $H | grep -v '^#'; git grep -l -E "readFileSync[(][^)]*(gen2|engine[.]ts|verdicts|pipeline|tower[.]ts|floor)" -- 'src/**/*.test.ts'; echo src/game/gen2/hurtFloor.test.ts; } | sort -u > $LIST
F=$(cat $LIST); [ -n "$F" ] || { echo "EMPTY LIST"; exit 1; }
for f in $F; do git cat-file -e HEAD:$f || echo "MISSING $f"; done
{ echo "head $H (FROZEN) the delta T3b..frozen (touched2) + text-readers: $(echo $F | wc -w) files, --test-concurrency=3, beside CI"; TZ=America/New_York date; npx tsx --test --test-concurrency=3 $F 2>&1; echo "EXIT $?"; TZ=America/New_York date; } > $F2/delta-$h.txt 2>&1
grep -E "^\s*not ok" $F2/delta-$h.txt > $F2/delta-notok-$h.txt
