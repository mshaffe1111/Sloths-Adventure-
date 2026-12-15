#!/bin/bash
# Push release-0.10.12. Before the freeze the HEAD commit's message MUST carry [skip ci] (GitHub reads only that; -o ci.skip is ignored).
cd /home/user/Sloths-Adventure- || exit 2
exec 9>/tmp/claude-0/s/545029026025/scratchpad/rel/git.lock; flock -w 120 9 || { echo "git lock busy"; exit 3; }   # one commit/push at a time (the batch commits too)
[ "$(git branch --show-current)" = release-0.10.12 ] || { echo "REFUSED: not on release-0.10.12"; exit 2; }
msg=$(git log -1 --format=%B)
if [ "$1" != "--freeze" ] && ! grep -qF '[skip ci]' <<<"$msg"; then echo "REFUSED: HEAD $(git rev-parse --short HEAD) has no [skip ci]"; exit 1; fi
for i in 1 2 3 4; do git push -u origin release-0.10.12 && exit 0; sleep $((2**i)); done; exit 1
