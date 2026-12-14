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
RES=""
if [ $e -ne 0 ] && [ -n "$4" ]; then
  # (a ruled conflict only: the resolver asserts it is exactly the ruled hunk, else it fails and we STOP)
  c=$(git status --short | grep -E '^(UU|AA|DU|UD|AU|UA|DD) ' | awk '{print $2}')
  echo "conflicted: $c; resolver $4"
  [ "$c" = "src/game/stageSheets.ts" ] || { echo "a conflict other than the ruled one: STOP"; exit 3; }
  python3 $4 || { echo "resolver refused: STOP"; exit 3; }
  git add src/game/stageSheets.ts; e=0; RES="Conflict resolved by the lead's ruling (12-14 3:45 PM ET): src/game/stageSheets.ts '3-9' takes route39's side whole, its row and its comment."
fi
git status --short | grep -E '^(UU|AA|DU|UD|AU|UA|DD) ' && { echo "CONFLICTS: STOP"; exit 3; }
grep -lE '^(<<<<<<<|>>>>>>>) ' $(git diff --cached --name-only | grep -v '^reference/') 2>/dev/null && { echo "conflict markers left: STOP"; exit 3; }
[ $e -eq 0 ] || exit 3
echo "== ruling A (the lead 12-14 2:54 PM): every report picture over 1 MiB this change ADDS stays out, named in its folder's STILLS-OFF-MAIN.md"
OUT=0
while IFS=$'\t' read st f; do
  s=$(git cat-file -s :0:"$f"); [ $s -gt 1048576 ] || continue
  case "$f" in
    reference/qa-reports/*.png|reference/qa-reports/*.jpg|reference/qa-reports/*.jpeg|reference/qa-reports/*.webp)
      src=$(git log -1 --format=%H $H -- "$f"); d=$(dirname "$f"); note="$d/STILLS-OFF-MAIN.md"
      git rm -q --cached "$f"; rm -f "$f"
      if [ ! -f "$note" ]; then { echo "# Stills kept off main (REL-1213, $(TZ=America/New_York date '+%Y-%m-%d %-I:%M %p ET'))"; echo; echo "Each is over 1 MiB, so it was left out when this branch's change came into release-0.10.11 (the lead's ruling A)."; echo "Each stays, unchanged, in the history of the branch that made it: \`git show <hash>:<path>\`."; echo; } > "$note"; fi
      echo "- \`$(basename "$f")\` ($s B), \`$src\`" >> "$note"; git add "$note"; OUT=$((OUT+1)); echo "  OUT $s $f (from $src)";;
    *) [ "$st" = A ] && { echo "  ADDED over 1 MiB, not a report picture: $s $f: STOP"; exit 4; };;
  esac
done < <(git diff --cached --name-status --diff-filter=AM | grep -v $'\tpublic/')
echo "  left out: $OUT"
echo "== size scan (staged vs $B): added/modified over 1 MiB outside public/"
git diff --cached --name-status --diff-filter=AM | grep -v $'\tpublic/' | while IFS=$'\t' read st f; do s=$(git cat-file -s :0:"$f"); [ $s -gt 1048576 ] && echo "  $st $s $f"; done; echo "  (end)"
msg="REL-1213 $LBL: apply $M3..$H"; [ "$3" = noskip ] || msg="$msg [skip ci]"
git commit -q -F - <<MSG
$msg

The change of $H since M3 ($M3), applied as one commit (git diff --binary | git apply --index --3way): its branch history never
comes in (the lead's ruling A: the 30 report stills over 1 MiB stay off main).
$RES

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYKGMhEiSFyTNh8tAy5
MSG
M=$(git rev-parse HEAD); echo "commit $M ($(git rev-list --parents -n1 $M | wc -w) words = 1 parent)"
echo "== tsc on $M"; npx tsc --noEmit -p .; echo "tsc EXIT $?"
echo "EXIT 0 ($(TZ=America/New_York date))"
