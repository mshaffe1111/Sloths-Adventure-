#!/bin/bash
# w9tree.sh <ref> [base]: joins a lane into HEAD against a PLAIN common ground (main unless said), not git's own: the lanes have merged each other's shared parts crosswise, and git's own ground then holds conflict marks.
# Settles word by word; the merge's two parents are kept for w9done.sh. Commits nothing.
SP=/tmp/claude-0/s/814435744300/scratchpad; B=${2:-origin/main}; H=$(git rev-parse HEAD); R=$(git rev-parse $1); echo "$H $R" > $SP/w9.parents
git -c merge.conflictStyle=diff3 merge-tree --write-tree --messages --merge-base=$B $H $R > $SP/w9.mt; T=$(head -1 $SP/w9.mt); sed -n '/^$/,$p' $SP/w9.mt | grep -E "^CONFLICT" | cut -c1-200
git read-tree -u --reset $T; U=$(awk '/^[0-9]{6} [0-9a-f]+ [123]\t/{print}' $SP/w9.mt | cut -f2 | sort -u); echo "$U" > $SP/w9.u
st(){ awk -v s=$1 -v f="$2" -F'\t' '$2==f{split($1,a," "); if(a[3]==s) print a[2]}' $SP/w9.mt; }
for f in $U; do case $f in src/game/stripInkData.ts) git show $R:$f > $f;; src/game/stageFiles.json) for s in 1 2 3; do git cat-file blob $(st $s $f) > $SP/sf.$s; done; python3 $SP/tools/sfmerge.py $SP/sf.1 $SP/sf.2 $SP/sf.3 $SP/sf.out && cp $SP/sf.out $f;; esac; done
G=$(for f in $U; do case $f in src/game/stripInkData.ts|src/game/stageFiles.json) ;; *) git cat-file -e $H:$f 2>/dev/null && git cat-file -e $R:$f 2>/dev/null && echo $f;; esac; done); python3 $SP/tools/ground.py $H $R $B $G
F=$(for f in $U; do [ "$f" != src/game/stripInkData.ts ] && [ -f "$f" ] && grep -lI "^<<<<<<<" "$f"; done); [ -n "$F" ] && python3 $SP/tools/wordmerge.py $F
node tools/perf/stripink.mjs | tail -1
python3 $SP/tools/duimp.py $(git diff --name-only $H -- src tools | grep -E '\.tsx?$' | while read f; do [ -f $f ] && echo $f; done)
