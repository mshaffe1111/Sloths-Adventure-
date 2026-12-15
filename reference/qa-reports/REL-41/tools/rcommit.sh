#!/bin/bash
# REL-41: commit the REL-41 folder (and any extra paths given after the subject) with THIS session's trailer. usage: rcommit.sh "<subject>" [paths...]
cd /home/user/Sloths-Adventure- || exit 2
exec 9>/tmp/claude-0/s/545029026025/scratchpad/rel/git.lock; flock -w 120 9 || { echo "git lock busy"; exit 3; }   # one commit/push at a time (the batch commits too)
S="$1"; shift
git add reference/qa-reports/REL-41 "$@" && git commit -q -F - <<MSG
$S

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYLwFoFiM2gX3qnyKJR
MSG
git log -1 --format='%h %s' | cut -c1-140
