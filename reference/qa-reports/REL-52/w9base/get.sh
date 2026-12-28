#!/bin/bash
# World 9 on the release 0.10.29, for one lane, in one go. In your own checkout, on your own branch, with everything committed:
#   git fetch -q origin release-0.10.20 && git show FETCH_HEAD:reference/qa-reports/REL-52/w9base/get.sh | bash -s -- 9-1
# The word at the end is your lane: 9-1 (t-eng-w6leaf), 9-2 (t-eng-w5g), 9-8 (t-eng-w5d). 9-3 and 9-4 (t-eng-w9fire) have joined main themselves (4faaa6e21d): nothing to do.
# It merges YOUR OWN work, already settled with main, into your branch: what you did since stays. Nothing of another lane comes in. It pushes nothing; its merge carries [skip ci].
MAIN=4b212821e69bde67614bc859b47349aa5072edbd; P=reference/qa-reports/REL-52/w9base
git merge-base --is-ancestor $MAIN HEAD 2>/dev/null && { echo "nothing to do: main's release 0.10.29 is in this branch already"; exit 0; }
case "$1" in 9-1) L=9-1; O=f8cac81171e5226f5c3a815d8cabb4a60a42ee01;; 9-2) L=9-2; O=5f345daa0847b065505bceff8374cdb1d82615cc;; 9-8) L=9-8; O=349bf723c90c10de9f1987433f47fc94fb769009;; 9-3|9-4) echo "STOP: t-eng-w9fire holds main already (from 4faaa6e21d on): git pull it"; exit 1;; *) echo "STOP: which lane? 9-1, 9-2 or 9-8. Another branch: tell REL-52 its hash, the merge is then made for you."; exit 1;; esac
[ -n "$(git status --porcelain --untracked-files=no)" ] && { echo "STOP: commit your own work first, then run this again"; exit 1; }
F=$(git rev-parse FETCH_HEAD) || exit 1; R=w9on29-$L; T=$(mktemp -d); git show $F:$P/$R.bundle > $T/b 2>/dev/null || { echo "STOP: no bundle (did the fetch of release-0.10.20 run just before?)"; exit 1; }
git merge-base --is-ancestor $O HEAD 2>/dev/null || { [ "$(git rev-parse --is-shallow-repository)" = true ] || { echo "STOP: this branch does not hold lane $1's work $O: the wrong branch, or the wrong word at the end"; exit 1; }; }
D=; [ "$(git rev-parse --is-shallow-repository)" = true ] && D="--depth 60"; for h in $MAIN $O; do git cat-file -e $h^{commit} 2>/dev/null || git fetch -q $D origin $h || { echo "STOP: the fetch of $h failed; try once more"; exit 1; }; done
git fetch -q $T/b "+refs/heads/$R:refs/w9/$R" || { echo "STOP: the bundle did not open; tell REL-52 what stands above"; exit 1; }
rm -rf $T; W=$(git rev-parse refs/w9/$R); H=$(git rev-parse HEAD)
if git merge -q --no-edit -m "World 9 on the release 0.10.29: $W ($R) [skip ci]" $W; then echo "DONE: $H -> $(git rev-parse HEAD) ($R $W)"; git merge-base --is-ancestor $MAIN HEAD && echo "main's release 0.10.29 ($MAIN) is in it: the toy build takes your branch"; echo "next: npx tsc --noEmit -p . and your own tests; nothing is pushed yet"
else echo "CLASHES in:"; git diff --name-only --diff-filter=U; echo "Settle them, or 'git merge --abort' and tell REL-52 your hash: the merge is then made for you."; fi
