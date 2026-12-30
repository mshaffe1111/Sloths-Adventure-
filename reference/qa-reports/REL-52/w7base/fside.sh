#!/bin/bash
# fside.sh <lane hash>: after `git merge --no-commit` left files open: a file only one side has changed (non-merge commits the other lacks) takes that side whole;
# a file both changed starts from OURS and gets the lane's own commits for it laid on, oldest first. Stops in a file at what will not lie; settle that by hand and run it again: it goes on from there.
H=$(git rev-parse "$1^{commit}") || exit 1; B=$(git rev-parse HEAD); SP=/tmp/claude-0/s/814435744300/scratchpad; S=$SP/fs-$(git rev-parse --short $H); 
if [ ! -d $S ]; then mkdir -p $S; for f in $(git diff --name-only --diff-filter=U); do b=$(git rev-list --no-merges --count $H..$B -- "$f"); l=$(git rev-list --no-merges --count $B..$H -- "$f")
  if [ "$l" = 0 ]; then git checkout -q $B -- "$f" && echo "BASE  $f ($b)"; elif [ "$b" = 0 ]; then git checkout -q $H -- "$f" && echo "LANE  $f ($l)"
  else git checkout -q $B -- "$f"; echo "BOTH  $f (base $b, lane $l)"; { echo "$f"; git rev-list --reverse --topo-order --no-merges $B..$H -- "$f"; } > $S/$(echo "$f" | tr / +); fi; done; fi
for L in $S/*; do [ -f "$L" ] || continue; f=$(head -1 $L); grep -qE '^(<<<<<<<|>>>>>>>)( |$)' "$f" && { echo "STILL OPEN $f"; continue; }; [ $(wc -l < $L) -gt 1 ] && echo "-- $f"
  while [ $(wc -l < $L) -gt 1 ]; do c=$(sed -n 2p $L); sed -i 2d $L; git add "$f"; git diff $c^ $c -- "$f" > $SP/fs.patch; n=$(git log -1 --format='%h %s' $c | cut -c1-80)
    if git -c merge.conflictStyle=diff3 apply --3way $SP/fs.patch > $SP/fs.out 2>&1; then echo "   laid $n"
    else grep -qE '^<<<<<<<' "$f" || { echo "   NOT LAID AT ALL $n"; cat $SP/fs.out | head -3; break; }; python3 $SP/tools/wordmerge.py "$f" > $SP/fs.wm 2>&1; if grep -qE '^<<<<<<<' "$f"; then echo "   OPEN at $n"; grep -A3 LEFT $SP/fs.wm | cut -c1-300; break; else echo "   by words $n"; grep -A1 READ $SP/fs.wm | cut -c1-160; git add "$f"; fi; fi; done; done
