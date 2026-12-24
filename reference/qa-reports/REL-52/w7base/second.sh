#!/bin/bash
# second.sh <from> <to>: reads every merge between them a second time: the lines each side's OWN commits added (not what it had merged from elsewhere) that stand in that side's last state and not in the merge; then over the whole stretch: tests deleted or skipped, known lists grown
SP=/tmp/claude-0/s/814435744300/scratchpad; F=$1; T=$2; cd $SP/pack
own(){ # <only in> <not in> <merge> <name>
 for f in $(git log --no-merges --name-only --format= $2..$1 -- src tools public | sort -u | grep -E "\.(ts|tsx|mjs|css|json)$" | grep -v inventory/); do git show $1:$f > $SP/s.s 2>/dev/null || continue; git show $3:$f > $SP/s.m 2>/dev/null || { echo "  $4 GONE $f"; continue; }; cmp -s $SP/s.s $SP/s.m && continue
  for c in $(git rev-list --no-merges $2..$1 -- $f); do git show $c -- $f | grep '^+' | grep -v '^+++' | cut -c2-; done | awk 'length>14' | sort -u | grep -xFf $SP/s.s | grep -vxFf $SP/s.m | cut -c1-200 | sed "s|^|  $4 $f / |"; done; }
for m in $(git rev-list --first-parent --merges --reverse $F..$T); do A=$(git rev-parse $m^1); B=$(git rev-parse $m^2); echo "== $(git log -1 --format='%h %s' $m | cut -c1-120)"; own $B $A $m LANE; own $A $B $m TREE; done
echo "== over the whole stretch"; git diff --name-status --diff-filter=D -M $F $T -- '*.test.ts' | sed 's/^/  test file deleted: /'; git diff $F $T -- '*.test.ts' | grep -E "^\+.*(test\.skip|\{ *skip|test\.todo|describe\.skip)" | cut -c1-160; git diff $F $T -- '*known*.json' tools/perf/limits.json | grep '^+' | grep -v '^+++' | cut -c1-200 | head
