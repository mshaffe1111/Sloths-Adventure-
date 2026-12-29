#!/bin/bash
# w9lost.sh: in an open w9tree join: every line of code either side has beyond main and the result lacks; the lines only the result has; files gone
SP=/tmp/claude-0/s/814435744300/scratchpad; read H R < $SP/w9.parents; M=origin/main
for f in $( { git diff --name-only $M $H -- src tools; git diff --name-only $M $R -- src tools; } | sort -u | grep -E '\.(ts|tsx|mjs|json|css|py)$'); do [ -f $f ] || { for x in $H $R; do git cat-file -e $x:$f 2>/dev/null && ! { git cat-file -e $M:$f 2>/dev/null && ! { git cat-file -e $H:$f && git cat-file -e $R:$f; } 2>/dev/null; } && echo "GONE $f"; done; continue; }
git cat-file -e $H:$f 2>/dev/null && git cat-file -e $R:$f 2>/dev/null || continue; git show $M:$f > $SP/l.m 2>/dev/null || :> $SP/l.m; git show $H:$f > $SP/l.h; git show $R:$f > $SP/l.r; cmp -s $SP/l.h $SP/l.r && cmp -s $SP/l.h $f && continue
for w in h r; do awk 'length>14' $SP/l.$w | grep -vxFf $SP/l.m | grep -vxFf $f | cut -c1-${1:-230} | sed "s|^|$([ $w = h ] && echo TREE || echo LANE) $f / |"; done; awk 'length>14' $f | grep -vxFf $SP/l.h | grep -vxFf $SP/l.r | cut -c1-${1:-230} | sed "s|^|NEW  $f / |"; done
