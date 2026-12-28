#!/bin/bash
# w9done.sh <words>: commits an open w9tree join with its two parents (both from git)
SP=/tmp/claude-0/s/814435744300/scratchpad; read H R < $SP/w9.parents; X=$(git diff --name-only $H | while read f; do [ -f "$f" ] && grep -lIE '^(<<<<<<<|>>>>>>>|\|\|\|\|\|\|\|)( |$)' "$f"; done); [ -n "$X" ] && { echo "markers left: $X"; exit 1; }
npx tsx --test tools/testlink/build.test.ts tools/testlink/toyblank.test.ts src/game/w5Joined.test.ts > /tmp/w9.toys 2>&1 || { echo "NOT COMMITTED, the toys' list or a piece twice:"; grep '^not ok' /tmp/w9.toys; exit 1; } # (tsc does not read the toys' list: 12-28 it was torn and nobody could build a page)
npx tsc --noEmit -p . > /tmp/w9.tsc 2>&1 || { echo "types:"; head -5 /tmp/w9.tsc; exit 1; }
git add -A src tools reference public .github index.html package.json 2>/dev/null; C=$(printf '%s\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD\n' "$1 ($R) [skip ci]" | git commit-tree $(git write-tree) -p $H -p $R) && git reset -q $C && git status --short | head -5; git log -1 --format='%H %p %s'
