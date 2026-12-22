#!/bin/bash
# join.sh <tag> <lane name> <lane hash> <merge base> <message body file>: squash.py onto release-0.10.18's head, the tree proven against the lane, tsc, fast-forward. Pushes nothing.
set -e; S=/tmp/claude-0/s/948420356233/scratchpad; cd /home/user/Sloths-Adventure-; T=$1; N=$2; L=$3; B=$4; H=$(git rev-parse HEAD)
[ -z "$(git status --porcelain)" ] || { echo "working tree not clean"; exit 1; }
cat $5 $S/trailer.txt > $S/$T.msg; C=$(python3 $S/tools/squash.py $H $L $B $T "$N" $S/$T.msg); echo "$T $C parent $(git log -1 --format=%h $C^)"
a=$(git diff $B $L -- . ':!reference' | git patch-id --stable | cut -c1-12); b=$(git diff $H $C -- . ':!reference' | git patch-id --stable | cut -c1-12); echo "code patch-id lane $a here $b"
MT=$(git merge-tree --write-tree --merge-base=$B $H $L | head -1); git diff --no-renames --name-status $MT $C | grep -v 'STILLS-OFF-MAIN.md$' | awk '{print $1}' | sort | uniq -c | sed 's/^/not on main (D = left off): /'
echo "outside qa-reports against the plain merge: $(git diff --name-only $MT $C | grep -vc '^reference/qa-reports/' || true)"
git merge -q --ff-only $C; npx tsc --noEmit -p . ; echo "tsc EXIT $? on $(git rev-parse HEAD)"
