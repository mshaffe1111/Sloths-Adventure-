#!/bin/bash
# lines.sh <base ref> <lane hash>: in the working tree: what the lane's file has beyond the shared base (rc3) and the result lacks; and what the base's file has beyond rc3 and the result lacks
SP=/tmp/claude-0/s/814435744300/scratchpad; B=$1; H=$2; M=$(git merge-base $B $H | head -1)
for f in $(git diff --name-only $M $H -- src tools | grep -E "\.(ts|tsx|mjs|css)$"); do [ -f $f ] || { git cat-file -e $H:$f 2>/dev/null && echo "GONE $f"; continue; }; git show $H:$f > $SP/l.h; git show $M:$f > $SP/l.m 2>/dev/null || :> $SP/l.m; git show $B:$f > $SP/l.b 2>/dev/null || :> $SP/l.b
awk 'length>14' $SP/l.h | grep -vxFf $SP/l.m | grep -vxFf $f | cut -c1-200 | sed "s|^|LANE $f / |"; awk 'length>14' $SP/l.b | grep -vxFf $SP/l.m | grep -vxFf $f | cut -c1-200 | sed "s|^|BASE $f / |"
awk 'length>14' $f | grep -vxFf $SP/l.h | grep -vxFf $SP/l.b | cut -c1-160 | sed "s|^|ONLY IN RESULT $f / |"; done
