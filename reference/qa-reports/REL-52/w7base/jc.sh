#!/bin/bash
# jc.sh <hash> <who> <what>: commits a settled join; the hash in the message comes from git (MERGE_HEAD), never from my fingers
M=$(git rev-parse MERGE_HEAD) || exit 1; [ "$M" = "$(git rev-parse "$1")" ] || { echo "MERGE_HEAD is $M, not $1"; exit 1; }
L=$(git diff --name-only --diff-filter=d HEAD; git diff --name-only --diff-filter=U); X=$(for f in $L; do [ -f "$f" ] && grep -lIE '^(<<<<<<<|>>>>>>>|\|\|\|\|\|\|\|)( |$)' "$f"; done | sort -u); [ -n "$X" ] && { echo "NOT COMMITTED, markers left: $X"; exit 1; }
[ -n "$(git diff --name-only --diff-filter=U | grep -vE '\.(ts|tsx|mjs|py|json|md|csv|txt)$')" ] && { echo "NOT COMMITTED, a picture or other file still open: $(git diff --name-only --diff-filter=U | grep -vE '\.(ts|tsx|mjs|py|json|md|csv|txt)$')"; exit 1; }
grep -q . <<< "$(/tmp/claude-0/s/814435744300/scratchpad/tools/twice.sh HEAD 2>/dev/null | grep TWICE)" && echo "LOOK: something stands twice"; npx tsc --noEmit -p . > /tmp/jc.tsc 2>&1 || { echo "NOT COMMITTED, types:"; head -5 /tmp/jc.tsc; exit 1; }
git add -A src tools reference; git commit -qm "World 7's base joins $2's $M: $3 [skip ci]

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD" && git log -1 --format='%H %s' | cut -c1-140
