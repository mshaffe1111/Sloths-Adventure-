#!/bin/bash
# usage: try.sh <listfile> <tag> : wtx = head, with the listed files taken from 0cf2f2622; prints first divergence vs the 0c trace
S=/tmp/claude-0/-home-user-Sloths-Adventure-/7dabc454-b162-551e-8d9f-f12c4213521b/scratchpad
cd $S/wtx; git checkout -q 9c12962f6 -- . ; git checkout -q 0cf2f2622 -- $(cat $1)
grep -q DOWN_SECS src/game/physics.ts || printf '\nexport const DOWN_SECS = 0.75;\n' >> src/game/physics.ts
P=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-LINE31-i/probe/luretrace.mts
./node_modules/.bin/tsx $P $S/wtx call child normal $S/tr-$2.txt > $S/try-$2.log 2>&1 || { echo "$2 CRASH: $(grep -m1 -i error $S/try-$2.log)"; exit; }
F() { grep -v '^PLATS\|^VINES\|^ZONES\|^KEY' $1; }
echo "$2: $(cmp <(F $S/tr-0c-child.txt) <(F $S/tr-$2.txt) 2>&1 | head -1 | grep -o 'line [0-9]*' || echo SAME) | $(grep JUMP $S/tr-$2.txt | awk '$3>22 && $3<40' | head -2 | awk '{print $3,$5,$7}' | tr '\n' ';')"
