#!/bin/bash
# vjoin.sh <hash>: joins a lane that has merged others both ways: builds the common middle by hand (all merge bases, one after another), then lays only what the lane added on HEAD.
# Leaves the result uncommitted with MERGE_HEAD set; commit with jc.sh. Prints what is still open, in the middle (MIDDLE) and in the result.
SP=/tmp/claude-0/s/814435744300/scratchpad; H=$(git rev-parse "$1^{commit}") || exit 1; B=($(git merge-base --all HEAD $H)); M=${B[0]}; D=$(mktemp -d)
for b in "${B[@]:1}"; do
  git -c merge.conflictStyle=diff3 merge-tree --write-tree --merge-base=$(git merge-base $M $b | head -1) $M $b > $D/mt 2>&1; T=$(head -1 $D/mt); F=$(grep -oP "Merge conflict in \K.*" $D/mt | sort -u)
  export GIT_INDEX_FILE=$D/idx; git read-tree $T
  for f in $F; do mkdir -p $D/w/$(dirname "$f"); git show $T:"$f" > "$D/w/$f" 2>/dev/null || continue; (cd $D/w && python3 $SP/tools/wordmerge.py "$f" > $D/log 2>&1); grep -q "left: 0" $D/log || { echo "MIDDLE: $f"; grep -A3 LEFT $D/log | cut -c1-240; }; git update-index --cacheinfo 100644,$(git hash-object -w "$D/w/$f"),"$f"; done
  T=$(git write-tree); unset GIT_INDEX_FILE; M=$(git commit-tree $T -p $M -p $b -m middle)
done
echo "middle $M"; TC=$(git commit-tree $H^{tree} -p $M -m theirs); echo $TC > $SP/tc
git -c merge.conflictStyle=diff3 cherry-pick -n $TC 2>&1 | grep -E "CONFLICT|error: (your|could not apply)"; U=$(git diff --name-only --diff-filter=U); [ -n "$U" ] && python3 $SP/tools/wordmerge.py $(for f in $U; do grep -lI "<<<<<<<" "$f"; done)
echo $H > "$(git rev-parse --git-path MERGE_HEAD)"; rm -rf $D; echo "lines of theirs not in the result:"
for f in $(git diff --name-only $M $TC -- src tools); do [ -f "$f" ] || { git cat-file -e $TC:"$f" 2>/dev/null && echo "FILE NOT HERE $f"; continue; }; git diff $M $TC -- "$f" | grep "^+" | grep -v "^+++" | cut -c2- | while IFS= read -r l; do t="${l#"${l%%[![:space:]]*}"}"; [ ${#t} -lt 12 ] && continue; grep -qF -- "$t" "$f" || echo "  $f | ${t:0:200}"; done; done
