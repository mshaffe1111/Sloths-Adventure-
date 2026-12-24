#!/bin/bash
# replay.sh <hash>: every own commit of a lane (no merges), oldest first, laid on the working tree one by one without committing; stops at the first that does not settle by words.
SP=/tmp/claude-0/s/814435744300/scratchpad; H=$(git rev-parse "$1^{commit}") || exit 1; L=$SP/replay.list; [ -f $L ] || git rev-list --reverse --topo-order --no-merges HEAD..$H > $L; echo "$(wc -l < $L) to do"
while [ -s $L ]; do c=$(head -1 $L); git -c merge.conflictStyle=diff3 cherry-pick -n $c > $SP/rp.out 2>&1; U=$(git diff --name-only --diff-filter=U)
  HAD=$U
  # (a lane's own files, OWN=<regex>: their last version, not merged)
  # (files whose standing version stays, KEEP=<regex>)
  for f in $U; do [ -n "$KEEP" ] && [[ "$f" =~ $KEEP ]] && { git checkout -q --ours -- "$f" 2>/dev/null; git add "$f"; echo "kept: $f ($(git log -1 --format=%h $c))"; }; done; U=$(git diff --name-only --diff-filter=U)
  for f in $U; do [ -n "$OWN" ] && [[ "$f" =~ $OWN ]] && { git checkout -q $H -- "$f" 2>/dev/null || git rm -qf "$f"; }; done; U=$(git diff --name-only --diff-filter=U)
  if [ -n "$U" ]; then W=$(for f in $U; do [ -f "$f" ] && grep -lIE "^<<<<<<<" "$f"; done); [ -n "$W" ] && python3 $SP/tools/wordmerge.py $W > $SP/rp.wm; X=$(for f in $W; do grep -lE "^<<<<<<< " $f; done); R=$(grep -A2 "READ" $SP/rp.wm 2>/dev/null | cut -c1-200)
    [ -n "$R" ] && echo "$(git log -1 --format='%h %s' $c | cut -c1-80)" && echo "$R"
    sed -i 1d $L; if [ -n "$X" ]; then echo "STOP at $(git log -1 --format='%h %s' $c | cut -c1-100): $X"; exit 2; fi
    for f in $U; do case $f in *.ts|*.tsx|*.mjs|*.py|*.json|*.md|*.txt) git add "$f";; *) git checkout --theirs -- "$f" 2>/dev/null; git add "$f"; echo "theirs: $f";; esac; done
  elif [ -n "$HAD" ]; then sed -i 1d $L
  else sed -i 1d $L; grep -q "^error\|^fatal" $SP/rp.out && { echo "ERROR at $c"; cat $SP/rp.out | head -5; exit 3; }; fi
done; echo "all laid"
