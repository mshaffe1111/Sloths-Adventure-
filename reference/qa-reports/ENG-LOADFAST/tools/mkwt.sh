#!/bin/bash
# a light worktree (reference/ left out but its specs and top files): mkwt.sh <name> <commit>
S=/tmp/claude-0/s/436324070814/scratchpad; cd /home/user/Sloths-Adventure-
git worktree add --no-checkout --detach $S/$1 $2 >/dev/null 2>&1 || exit 1
cd $S/$1 && git sparse-checkout set --no-cone '/*' '!/reference/' '/reference/specs/' '/reference/*.md' '/reference/*.json' >/dev/null && git checkout -q --detach $2 && ln -sf /home/user/Sloths-Adventure-/node_modules node_modules && du -sh . | cut -f1
