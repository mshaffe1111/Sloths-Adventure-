#!/bin/bash
# shardproof.sh: do CI's test parts run every test file exactly once? (REL-52, 12-24, when six parts became twelve; 12-30: the parts are dealt by measured time, tools/engine/testshards.ts. Two to seven minutes, a process a file; nothing of the game runs.)
# It takes the very line out of deploy.yml and lets it run, part by part, over a mirror of the tree in which each test file only writes down its own name.
#   bash tools/team/shardproof.sh        PASS: every file the line names ran in one part, once; and candidate.yml has the same line
# Run it whenever the number of parts, the line's globs, testshards.ts or node's version changes.
set -u; R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R"; LINE() { grep -E -- '^ *- run: npx tsx tools/engine/testshards\.ts --run ' ".github/workflows/$1.yml" | sed 's/^ *- run: npx tsx [^ ]* --run //'; }
N=$(LINE deploy | sed 's/.*}}\/\([0-9]*\) .*/\1/'); W=$(grep -m1 'shard: \[' .github/workflows/deploy.yml | grep -oE '[0-9]+' | wc -l)
M=$(mktemp -d); trap 'rm -rf "$M"' EXIT; bad=0
[ -n "$(LINE deploy)" ] && [ "$(LINE deploy)" = "$(LINE candidate)" ] || { echo "FAIL: deploy.yml and candidate.yml run different lines"; bad=1; }
[ "$N" = "$W" ] || { echo "FAIL: the line cuts in $N, the matrix has $W"; bad=1; }
find src tools -name '*.test.ts' -not -path '*/node_modules/*' | while read -r f; do mkdir -p "$M/$(dirname "$f")"; echo "require('node:test').test('here', () => require('fs').appendFileSync(process.env.OUT, '$f\n'));" > "$M/$f"; done
echo '{"type":"commonjs"}' > "$M/package.json"; G=$(LINE deploy | sed 's/.*}}\/[0-9]* //'); cd "$M"
# (four parts at a time, and in each as many files as the tool takes: each file is a process of its own)
for k in $(seq 1 "$N"); do echo "$k"; done | xargs -P 4 -I{} bash -c 'export OUT=$PWD/ran.{}; : > "$OUT"; node "$0/node_modules/tsx/dist/cli.mjs" "$0/tools/engine/testshards.ts" --run {}/'"$N"' '"$G"' > log.{} 2>&1 || echo {} >> broke' "$R"
[ -f broke ] && { echo "FAIL: parts that did not run: $(sort -n broke | paste -sd' ')"; tail -3 "log.$(head -1 broke)"; bad=1; }
eval "ls $G" | sort -u > want; cat ran.* | sort > ran
echo "$(wc -l < want) test files asked for, $(wc -l < ran) runs, in $N parts of $(wc -l ran.* | sort -n | tail -2 | head -1 | awk '{print $1}') at the most"; diff want ran > differ && [ $bad = 0 ] && echo PASS || { head -20 differ; echo FAIL; exit 1; }
