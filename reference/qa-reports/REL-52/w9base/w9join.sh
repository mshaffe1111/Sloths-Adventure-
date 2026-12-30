#!/bin/bash
# w9join.sh <ref>: merges a lane into the one World 9 tree (HEAD), word by word; the strips' data written anew; the file lists joined by name; double imports dropped. Commits nothing.
SP=/tmp/claude-0/s/814435744300/scratchpad
git -c merge.conflictStyle=diff3 merge --no-commit --no-ff $1 2>&1 | grep -E "CONFLICT|error|fatal"
U=$(git diff --name-only --diff-filter=U)
echo "$U" | grep -q stripInkData && git checkout --theirs src/game/stripInkData.ts
echo "$U" | grep -q stageFiles.json && { for s in 1 2 3; do git show :$s:src/game/stageFiles.json > $SP/sf.$s; done; python3 $SP/tools/sfmerge.py $SP/sf.1 $SP/sf.2 $SP/sf.3 $SP/sf.out && cp $SP/sf.out src/game/stageFiles.json; }
F=$(for f in $U; do [ "$f" != src/game/stripInkData.ts ] && [ -f "$f" ] && grep -lI "<<<<<<<" "$f"; done); [ -n "$F" ] && python3 $SP/tools/wordmerge.py $F
node tools/perf/stripink.mjs | tail -1
python3 $SP/tools/duimp.py $(git diff --name-only HEAD -- src tools | grep -E '\.tsx?$' | while read f; do [ -f $f ] && echo $f; done)
