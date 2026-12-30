#!/bin/bash
# World 7 for one lane, in one go (since 12-24, 1:25 PM ET: one tree for all, the branch t-eng-w6a). In your own checkout, on your own branch, with everything committed:
#   git fetch -q origin release-0.10.20 && git show FETCH_HEAD:reference/qa-reports/REL-52/w7base/get.sh | bash -s -- 7-5
# It merges t-eng-w6a's newest into your branch, says what it did, and pushes nothing. Its merge carries [skip ci] (a merge without it starts GitHub's full run).
[ -n "$(git status --porcelain --untracked-files=no)" ] && { echo "STOP: commit your own work first, then run this again"; exit 1; }
git fetch -q origin t-eng-w6a main || { echo "STOP: the fetch failed; try once more"; exit 1; }
W=$(git rev-parse origin/t-eng-w6a 2>/dev/null || git rev-parse FETCH_HEAD); git fetch -q origin t-eng-w6a && W=$(git rev-parse FETCH_HEAD); O=$(git rev-parse HEAD)
if git merge -q --no-edit -m "World 7's one tree $W (t-eng-w6a) [skip ci]" $W; then echo "DONE: $O -> $(git rev-parse HEAD) (t-eng-w6a $W)"; git fetch -q origin main && git merge-base --is-ancestor FETCH_HEAD HEAD && echo "main's last release is in it: the test-link builder takes your branch"; echo "next: npx tsc --noEmit -p . and your own tests; nothing is pushed yet"
else echo "CLASHES in:"; git diff --name-only --diff-filter=U; echo "Settle them, or 'git merge --abort' and tell ENG-W6A and REL-52 your hash: the merge is then made for you."; fi
