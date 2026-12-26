#!/bin/bash
# shardproof.sh [parts]: do CI's test parts run every test file exactly once? (REL-52, 12-24, when six parts became twelve; seconds to a minute, nothing of the game runs.)
# It takes the very line out of deploy.yml and gives it to node over a mirror of the tree in which each test file only writes down its own name.
#   bash tools/team/shardproof.sh        PASS: every file the line names ran in one part, once; and candidate.yml has the same line
# Run it whenever the number of parts, the line's globs or node's version changes.
set -u; R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R"; LINE() { grep -- '--test-shard' ".github/workflows/$1.yml" | sed 's/^ *- run: npx tsx //'; }
N=${1:-$(LINE deploy | sed 's/.*}}\/\([0-9]*\) .*/\1/')}; W=$(grep -m1 'shard: \[' .github/workflows/deploy.yml | grep -oE '[0-9]+' | wc -l)
M=$(mktemp -d); trap 'rm -rf "$M"' EXIT; bad=0
[ "$(LINE deploy)" = "$(LINE candidate)" ] || { echo "FAIL: deploy.yml and candidate.yml run different lines"; bad=1; }
[ "$N" = "$W" ] || { echo "FAIL: the line cuts in $N, the matrix has $W"; bad=1; }
find src tools -name '*.test.ts' -not -path '*/node_modules/*' | while read -r f; do mkdir -p "$M/$(dirname "$f")"; echo "require('fs').appendFileSync(process.env.OUT, '$f\n');" > "$M/$f"; done
echo '{"type":"commonjs"}' > "$M/package.json"; G=$(LINE deploy | sed 's/.*}}\/[0-9]* //'); cd "$M"
for k in $(seq 1 "$N"); do export OUT=$M/ran.$k; : > "$OUT"; eval "node --experimental-strip-types --test --test-shard=$k/$N $G" > log 2>&1 || { echo "FAIL: part $k did not run"; bad=1; }; done
eval "ls $G" | sort -u > want; cat ran.* | sort > ran
echo "$(wc -l < want) test files asked for, $(wc -l < ran) runs, in $N parts of $(wc -l < ran.1) at the most"; diff want ran > differ && [ $bad = 0 ] && echo PASS || { head -20 differ; echo FAIL; exit 1; }
