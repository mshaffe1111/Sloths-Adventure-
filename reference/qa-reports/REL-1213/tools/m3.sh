#!/bin/bash
# REL-1213 M3: squash t-direct-39 at the lead's hash, one commit naming it; tsc; the size scan. usage: m3.sh <full hash>
H=$1; S=/tmp/claude-0/s/045477364771/scratchpad/rel
cd /home/user/Sloths-Adventure- || exit 2
[ "$(git branch --show-current)" = release-0.10.11 ] || { echo "not on release-0.10.11"; exit 2; }
git diff --quiet && git diff --cached --quiet || { echo "tree not clean"; exit 2; }
git cat-file -e $H^{commit} || { echo "no commit $H"; exit 2; }
B=$(git rev-parse HEAD); echo "pre-M3 head $B; M3 hash $H; merge-base $(git merge-base db2b3351a66747d12f98b99d6ea5dae50279aa42 $H) ($(TZ=America/New_York date))"
git merge-base --is-ancestor db2b3351a66747d12f98b99d6ea5dae50279aa42 $H || { echo "main is not an ancestor of $H"; exit 2; }
git merge --squash $H; e=$?
echo "merge --squash EXIT $e"; git status --short | grep -E '^(UU|AA|DU|UD|AU|UA|DD) ' && { echo "CONFLICTS: STOP"; exit 3; }
[ $e -eq 0 ] || exit 3
git commit -q -F - <<MSG
REL-1213 M3: squash t-direct-39 at $H (3-9 "Everyone Who Hurried", ENG-39A/B/C, ENG-LIP, ENG-BAT, ENG-CAM39) [skip ci]

Squashed (git merge --squash $H): its history carries PNG from t-eng-39b that must never reach main; only its tree comes in.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYKGMhEiSFyTNh8tAy5
MSG
M=$(git rev-parse HEAD); echo "M3 commit $M"
echo "tree check: M3 tree vs $H's tree outside what M1+M2 added:"; git diff --stat $H $M | tail -3
echo "== diff --stat $B..$M (tail)"; git diff --stat $B $M | tail -3
echo "== size scan: every file in the M3 diff (A or M), blob over 1 MiB"
git diff --name-only --diff-filter=AM $B $M | while read f; do s=$(git cat-file -s $M:"$f"); [ $s -gt 1048576 ] && echo "  $s $f"; done
echo "== same, outside public/:"; git diff --name-only --diff-filter=AM $B $M | grep -v '^public/' | while read f; do s=$(git cat-file -s $M:"$f"); [ $s -gt 1048576 ] && echo "  OVER $s $f"; done; echo "  (end)"
echo "== largest 8 added/changed blobs:"; git diff --name-only --diff-filter=AM $B $M | while read f; do echo "$(git cat-file -s $M:"$f") $f"; done | sort -rn | head -8
echo "== M3 commit is ONE parent: $(git rev-list --parents -n1 $M | wc -w) words (2 = one parent)"
echo "== tsc on $M"; npx tsc --noEmit -p .; echo "tsc EXIT $?"
echo "EXIT 0 ($(TZ=America/New_York date))"
