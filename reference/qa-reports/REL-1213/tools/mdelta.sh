#!/bin/bash
# REL-1213 fix merge (the lead's ruling A kept): the candidate already holds M3 = 7d034fe98's tree (less the 30 ruled-out stills), so a
# fix branch's CHANGE since 7d034fe98 is applied (git diff --binary 7d034fe98 <hash> | git apply --index --3way): its history (and the
# PNGs in it) never comes in; one commit naming the hash; a size scan; tsc. usage: mdelta.sh <full hash> <label> [noskip]
H=$1; LBL=$2; S=/tmp/claude-0/s/045477364771/scratchpad/rel; M3=7d034fe98aa29d41d24843c39c31c084015432a3
cd /home/user/Sloths-Adventure- || exit 2
[ "$(git branch --show-current)" = release-0.10.11 ] || { echo "not on release-0.10.11"; exit 2; }
git diff --quiet && git diff --cached --quiet || { echo "tree not clean"; exit 2; }
git cat-file -e $H^{commit} || { echo "no commit $H"; exit 2; }
git merge-base --is-ancestor $M3 $H || { echo "$H does not hold M3 $M3: STOP"; exit 2; }
B=$(git rev-parse HEAD); echo "pre head $B; apply $M3..$H ($LBL) $(TZ=America/New_York date)"
echo "== the change: $(git diff --shortstat $M3 $H)"; git diff --name-status $M3 $H | grep -v $'\treference/'
git diff --binary $M3 $H > $S/delta-${H:0:9}.patch
git apply --index --3way $S/delta-${H:0:9}.patch; e=$?; echo "git apply EXIT $e"
git status --short | grep -E '^(UU|AA|DU|UD|AU|UA|DD) ' && { echo "CONFLICTS: STOP"; exit 3; }
[ $e -eq 0 ] || exit 3
echo "== size scan (staged vs $B): added/modified over 1 MiB outside public/"
git diff --cached --name-status --diff-filter=AM | grep -v $'\tpublic/' | while IFS=$'\t' read st f; do s=$(git cat-file -s :0:"$f"); [ $s -gt 1048576 ] && echo "  $st $s $f"; done; echo "  (end)"
msg="REL-1213 $LBL: apply $M3..$H"; [ "$3" = noskip ] || msg="$msg [skip ci]"
git commit -q -F - <<MSG
$msg

The change of $H since M3 ($M3), applied as one commit (git diff --binary | git apply --index --3way): its branch history never
comes in (the lead's ruling A: the 30 report stills over 1 MiB stay off main).

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYKGMhEiSFyTNh8tAy5
MSG
M=$(git rev-parse HEAD); echo "commit $M ($(git rev-list --parents -n1 $M | wc -w) words = 1 parent)"
echo "== tsc on $M"; npx tsc --noEmit -p .; echo "tsc EXIT $?"
echo "EXIT 0 ($(TZ=America/New_York date))"
