#!/bin/bash
# lc.sh <short name>: commits "a lane's head and World 7's base as one" from a settled join in a detached tree; both hashes come from git; same guards as jc.sh; names it onbase-<short name>
M=$(git rev-parse MERGE_HEAD) || exit 1; B=$(git rev-parse HEAD)
L=$(git diff --name-only --diff-filter=d HEAD; git diff --name-only --diff-filter=U); X=$(for f in $L; do [ -f "$f" ] && grep -lIE '^(<<<<<<<|>>>>>>>|\|\|\|\|\|\|\|)( |$)' "$f"; done | sort -u); [ -n "$X" ] && { echo "NOT COMMITTED, markers left: $X"; exit 1; }
P=$(git diff --name-only --diff-filter=U | grep -vE '\.(ts|tsx|mjs|py|json|md|csv|txt)$'); [ -n "$P" ] && { echo "NOT COMMITTED, still open: $P"; exit 1; }
npx tsc --noEmit -p . > /tmp/lc.tsc 2>&1 || { echo "NOT COMMITTED, types:"; head -8 /tmp/lc.tsc; exit 1; }
git add -A src tools reference; git commit -qm "$1: the lane's $M on World 7's base $B (main e5ffee51b in it) [skip ci]

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD" && git branch -f onbase-$1 HEAD && git log -1 --format='%H %s' | cut -c1-150
