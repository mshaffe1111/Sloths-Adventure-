#!/bin/bash
# join.sh <hash> <name>: merge, settle word by word, say what is left; does not commit
SP=/tmp/claude-0/s/814435744300/scratchpad
git -c merge.conflictStyle=diff3 merge --no-commit --no-ff $1 2>&1 | grep -E "CONFLICT|error|fatal|Resolved"
U=$(git diff --name-only --diff-filter=U); [ -z "$U" ] && { echo "no clash"; exit 0; }; python3 $SP/tools/wordmerge.py $(for f in $U; do grep -lI "<<<<<<<" "$f"; done)
grep -lE "^(<<<<<<<|>>>>>>>)" $U 2>/dev/null && echo "STILL OPEN" || echo "all settled"
