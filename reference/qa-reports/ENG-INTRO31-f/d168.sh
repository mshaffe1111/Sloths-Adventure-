#!/bin/bash
# D168 text-readers (gates.md D168): hurtFloor FIRST, then the gates.md grep set, each alone. usage: d168.sh <out.txt>
cd "$(git rev-parse --show-toplevel)"
OUT=$1
LIST="src/game/gen2/hurtFloor.test.ts $(git grep -l -E "readFileSync[(][^)]*(gen2|engine[.]ts|verdicts|pipeline|tower[.]ts|floor)" -- 'src/**/*.test.ts' | grep -v '^src/game/gen2/hurtFloor.test.ts$' | grep -v cameraWall) src/game/cameraWall.test.ts"
{ echo "# tree: $(git rev-parse --short=12 HEAD) (+ working tree: $(git status --porcelain -- src | wc -l) src changes)"; echo "# start: $(TZ=America/New_York date)"
for f in $LIST; do git cat-file -e HEAD:$f 2>/dev/null || [ -f $f ] || echo MISSING $f; done
T=0; P=0; F=0; X=0
for f in $LIST; do
  o=$(npx tsx --test $f 2>&1); e=$?
  t=$(echo "$o" | grep -E '^# tests' | awk '{print $3}'); p=$(echo "$o" | grep -E '^# pass' | awk '{print $3}'); fl=$(echo "$o" | grep -E '^# fail' | awk '{print $3}')
  echo "$f tests=$t pass=$p fail=$fl EXIT $e"; [ "$e" != 0 ] && { X=1; echo "$o" | grep -E '^not ok|error:' | head -8; }
  T=$((T+t)); P=$((P+p)); F=$((F+fl))
done
echo "TOTAL tests=$T pass=$P fail=$F (expected 224, base reference/qa-reports/LAND-1202-a/logs/p03-d168-text-readers.txt on origin/t-batch-1202)"
echo "EXIT $X"; } > $OUT 2>&1
