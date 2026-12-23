#!/bin/bash
# jc.sh <hash> <who> <what>: commits a settled join; the hash in the message comes from git (MERGE_HEAD), never from my fingers
M=$(git rev-parse MERGE_HEAD) || exit 1; [ "$M" = "$(git rev-parse "$1")" ] || { echo "MERGE_HEAD is $M, not $1"; exit 1; }
grep -rlE '^(<<<<<<<|>>>>>>>)' $(git diff --name-only HEAD -- src tools) 2>/dev/null && { echo "markers left"; exit 1; }
git add -A src tools reference; git commit -qm "World 7's base joins $2's $M: $3 [skip ci]

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD" && git log -1 --format='%H %s' | cut -c1-140
