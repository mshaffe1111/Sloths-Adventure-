#!/bin/bash
# REL-41 M1: squash t-direct-41 at the lead's hash, one commit naming it; the brief's diff check; the size scan; tsc. usage: m1.sh <full hash>
H=$1; BASE=d0d425734efbf3cc346c3a031dcd0acef5b8f7d6
cd /home/user/Sloths-Adventure- || exit 2
[ "$(git branch --show-current)" = release-0.10.12 ] || { echo "not on release-0.10.12"; exit 2; }
git diff --quiet && git diff --cached --quiet || { echo "tree not clean"; exit 2; }
git cat-file -e $H^{commit} || { echo "no commit $H"; exit 2; }
B=$(git rev-parse HEAD); echo "# M1 on pre-M1 head $B; M1 hash $H; merge-base $(git merge-base $B $H) ($(TZ=America/New_York date))"
[ "$B" = "$BASE" ] || { echo "pre-M1 head is not freeze 3"; exit 2; }
git merge --squash $H; e=$?
echo "merge --squash EXIT $e"; git status --short | grep -E '^(UU|AA|DU|UD|AU|UA|DD) ' && { echo "CONFLICTS: STOP"; exit 3; }
[ $e -eq 0 ] || exit 3
git commit -q -F - <<MSG
REL-41 M1: squash t-direct-41 at $H (4-1 "Out of the Gorge"; World 4 base t-eng-w4base ae51d398c; ENG-FALL; ENG-CAM39 jobs 12-14, 14b) [skip ci]

Squashed (git merge --squash $H) onto release-0.10.11 FREEZE 3 d0d425734: its history carries about 200 MiB of report
pictures over 1 MiB each (ENG-39B, ENG-41A, ENG-FALL, ENG-W4 pics) that must never reach main; only its tree comes in.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYLwFoFiM2gX3qnyKJR
MSG
M=$(git rev-parse HEAD); echo "M1 commit $M"
echo "== M1 commit parents: $(git rev-list --parents -n1 $M | wc -w) words (2 = one parent)"
echo "== the brief's diff check: git diff --name-only $H HEAD -- . ':!reference' (expect exactly job 16's six files)"
git diff --name-only $H $M -- . ':!reference' | tee /tmp/claude-0/s/545029026025/scratchpad/rel/m1-diffnames.txt
n=$(wc -l < /tmp/claude-0/s/545029026025/scratchpad/rel/m1-diffnames.txt); echo "  ($n files)"
printf '%s\n' src/game/edgeMarker.ts src/game/engine.ts src/game/pangolinArt.ts src/game/puzzlePlay.ts src/game/w39Art.ts src/game/wantThing.test.ts > /tmp/claude-0/s/545029026025/scratchpad/rel/job16.txt
if diff -q <(sort /tmp/claude-0/s/545029026025/scratchpad/rel/m1-diffnames.txt) <(sort /tmp/claude-0/s/545029026025/scratchpad/rel/job16.txt) >/dev/null; then echo "  EXACTLY job 16's six files: YES"; else echo "  EXACTLY job 16's six files: NO"; fi
echo "== and those six equal freeze 3's own job-16 change: git diff $H $M -- <six> vs git diff e0b7ba89a 97199bd24 -- <six>"
if diff -q <(git diff $H $M -- $(cat /tmp/claude-0/s/545029026025/scratchpad/rel/job16.txt)) <(git diff e0b7ba89a9dbdeaa596d97c8ff69077885fc23f2 97199bd240420c8bef3921ca536fd4a3769ac0af -- $(cat /tmp/claude-0/s/545029026025/scratchpad/rel/job16.txt)) >/dev/null; then echo "  IDENTICAL"; else echo "  DIFFERENT"; fi
echo "== reference/ files that differ between $H and M1 (freeze 3's REL-1213 + ENG-CAM39 job16 reports expected):"
git diff --name-only $H $M -- reference | sed 's|/[^/]*$||' | sort | uniq -c
echo "== size scan: files ADDED vs $BASE, blob over 1 MiB"
git diff --name-only --diff-filter=A $BASE $M | while read f; do s=$(git cat-file -s $M:"$f"); [ $s -gt 1048576 ] && echo "  $s $f"; done; echo "  (end)"
echo "== same, outside public/:"; git diff --name-only --diff-filter=A $BASE $M | grep -v '^public/' | while read f; do s=$(git cat-file -s $M:"$f"); [ $s -gt 1048576 ] && echo "  OVER $s $f"; done; echo "  (end)"
echo "== files MODIFIED vs $BASE over 1 MiB:"; git diff --name-only --diff-filter=M $BASE $M | while read f; do s=$(git cat-file -s $M:"$f"); [ $s -gt 1048576 ] && echo "  $s $f (was $(git cat-file -s $BASE:"$f"))"; done; echo "  (end)"
echo "== largest 8 added/changed blobs:"; git diff --name-only --diff-filter=AM $BASE $M | while read f; do echo "$(git cat-file -s $M:"$f") $f"; done | sort -rn | head -8
echo "== diff --stat $BASE..$M (tail)"; git diff --stat $BASE $M | tail -1
echo "== tsc on $M"; npx tsc --noEmit -p .; echo "tsc EXIT $?"
echo "EXIT 0 ($(TZ=America/New_York date))"
