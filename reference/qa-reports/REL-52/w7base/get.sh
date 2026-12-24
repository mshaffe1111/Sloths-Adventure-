#!/bin/bash
# World 7's base for one lane, in one go. In your own checkout, on your own branch, with everything committed:
#   git fetch -q origin release-0.10.20 && git show FETCH_HEAD:reference/qa-reports/REL-52/w7base/get.sh | bash -s -- 7-5
# It merges the base into your branch, says what it did, and pushes nothing. Its merge carries [skip ci]. The word at the end is your level: for 7-4 and 7-5 it brings your own newest work already merged with the base.
V=w7base-3rc14; LANE=${1:-base}; R=$V; P=reference/qa-reports/REL-52/w7base; X=onbase-$LANE # (onbase-<level>.bundle, where there is one: that lane's own work already merged with the base)
[ -n "$(git status --porcelain --untracked-files=no)" ] && { echo "STOP: commit your own work first, then run this again"; exit 1; }
T=$(mktemp -d); F=$(git rev-parse FETCH_HEAD); git show $F:$P/$V.bundle > $T/b || { echo "STOP: no bundle (did the fetch of release-0.10.20 run just before?)"; exit 1; }
git fetch -q origin main 2>/dev/null
for i in 1 2 3; do M=$(git bundle verify $T/b 2>&1 | grep -oE '^error: [0-9a-f]{40}' | cut -d' ' -f2); [ -z "$M" ] && break; echo "fetching $(echo "$M" | wc -l) commits you do not have yet"; if [ "$(git rev-parse --is-shallow-repository)" = true ]; then git fetch -q --depth 40 origin $M; else git fetch -q origin $M; fi; done
git fetch -q $T/b "refs/heads/$R:refs/w7/$R" --force || { echo "STOP: the bundle did not open; tell REL-52 what stands above"; exit 1; }
git show $F:$P/$X.bundle > $T/x 2>/dev/null && git fetch -q $T/x "refs/heads/$X:refs/w7/$X" --force && R=$X
W=$(git rev-parse refs/w7/$R)
O=$(git rev-parse HEAD); rm -rf $T
if git merge -q --no-edit -m "World 7's base $W ($R) [skip ci]" $W; then echo "DONE: $O -> $(git rev-parse HEAD) ($R $W)"; git merge-base --is-ancestor 406ed7d663e88ba3d04d0516be646e91fecf8f25 HEAD && echo "main's last release 406ed7d66 (0.10.22) is in it: the test-link builder takes your branch"; echo "next: npx tsc --noEmit -p . and your own tests; nothing is pushed yet"
else echo "CLASHES in:"; git diff --name-only --diff-filter=U; echo "Settle them, or 'git merge --abort' and tell REL-52 your hash: the merge is then made for you."; fi
