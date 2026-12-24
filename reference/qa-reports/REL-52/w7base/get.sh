#!/bin/bash
# World 7's base for one lane, in one go. In your own checkout, on your own branch, with everything committed:
#   git fetch -q origin release-0.10.20 && git show FETCH_HEAD:reference/qa-reports/REL-52/w7base/get.sh | bash -s -- 7-5
# The word at the end says who you are: 7-3, 7-4, 7-5, 7-6, 7-7, 7-10 get their own newest pushed work already merged with the base (you only move forward to it);
#   7-8 gets a new branch of its own (w78-on-base): the base and its four commits, because t-direct-56's own head must not be merged;
# every other word, or none, gets the base itself. It merges, says what it did, and pushes nothing. Its merge carries [skip ci].
V=w7base-3rc3; LANE=${1:-base}; R=$V; case $LANE in 7-3|7-5|7-7|7-10) R=onbase-$LANE;; 7-4) R=onbase-7-4-7-6;; 7-6) R=onbase-7-6-engw7;; 7-8) R=onbase-7-8;; esac
[ -n "$(git status --porcelain --untracked-files=no)" ] && { echo "STOP: commit your own work first, then run this again"; exit 1; }
T=$(mktemp -d); git show FETCH_HEAD:reference/qa-reports/REL-52/w7base/$V.bundle > $T/b || { echo "STOP: no bundle (did the fetch of release-0.10.20 run just before?)"; exit 1; }
git fetch -q origin main 2>/dev/null
for i in 1 2 3; do M=$(git bundle verify $T/b 2>&1 | grep -oE '^error: [0-9a-f]{40}' | cut -d' ' -f2); [ -z "$M" ] && break; echo "fetching $(echo "$M" | wc -l) commits you do not have yet"; if [ "$(git rev-parse --is-shallow-repository)" = true ]; then git fetch -q --depth 40 origin $M; else git fetch -q origin $M; fi; done
git fetch -q $T/b "refs/heads/$R:refs/w7/$R" --force || { echo "STOP: the bundle did not open; tell REL-52 what stands above"; exit 1; }
W=$(git rev-parse refs/w7/$R)
[ $R = onbase-7-8 ] && { rm -rf $T; git switch -q -c w78-on-base $W && echo "DONE: you are on the new branch w78-on-base, $W: the base and 7-8's four commits"; exit; }
O=$(git rev-parse HEAD); rm -rf $T
if git merge -q --no-edit -m "World 7's base $W ($R) [skip ci]" $W; then echo "DONE: $O -> $(git rev-parse HEAD) ($R $W)"; git merge-base --is-ancestor e5ffee51bfb4151fccb9281b3a3a0d6dbf02b432 HEAD && echo "main's last release e5ffee51b is in it: the test-link builder takes your branch"; echo "next: npx tsc --noEmit -p . and your own tests; nothing is pushed yet"
else echo "CLASHES in:"; git diff --name-only --diff-filter=U; echo "Settle them, or 'git merge --abort' and tell REL-52 your hash: the merge is then made for you."; fi
