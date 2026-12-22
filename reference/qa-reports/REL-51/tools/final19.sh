#!/bin/bash
# final19.sh <FINAL hash>: the join as one commit on release-0.10.19, tsc, the freeze push (so candidate.yml runs), then the bar, the page and the timings, one after another
set -e; S=/tmp/claude-0/s/948420356233/scratchpad; L=$1; cd /home/user/Sloths-Adventure-
for a in 42186957e 58cda3ab3 24cab4ba7 c0dff26e0 b41c9e3ec; do git merge-base --is-ancestor $a $L || { echo "$a is NOT in $L"; exit 1; }; done
cat > $S/join19.txt <<M
REL-51: World 5's first four levels join 0.10.19 (ENG-W5C's line A, $L); THE FREEZE

5-1 Don't Sit, 5-2 Manners, 5-3 Not One Crumb, 5-4 The Leaf Song, with World 5's engine lanes under them, as one commit on 0.10.18
(main a22f556fa). @@N@@ report pictures and files over 1 MiB are left off main and named in each folder's STILLS-OFF-MAIN.md. Version
0.10.19 and What's New are in. The full candidate run is this commit's own.

M
$S/tools/join.sh W5A "ENG-W5C line A" $L 42186957e $S/join19.txt
H=$(git rev-parse HEAD); git log -1 --format=%B | grep -i skip && { echo "THE MESSAGE HOLDS THE MARKER"; exit 1; }
[ -z "$(git diff --name-only a22f556fa HEAD -- src | grep -E 'level49|glideRow|seeds-1-7')" ] || { echo "4-9 or 1-7 touched"; exit 1; }
git push -q origin release-0.10.19; [ "$(git ls-remote origin refs/heads/release-0.10.19 | cut -f1)" = "$H" ]; echo "PUSHED $H"
sleep 20; gh api "repos/mshaffe1111/sloths-adventure-/actions/runs?head_sha=$H" --jq '.workflow_runs[] | "\(.id) \(.name) \(.status)"'
