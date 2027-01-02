#!/bin/bash
# lay36.sh <shipping hash> <day, 2027-01-01 or 2027-01-02>: my layer of 0.10.36 in g32, branch top36: release-0.10.20 (my papers) + the shipping tree + the version commit. Local only
SP=${SP:-/tmp/claude-0/s/814435744300/scratchpad}; H=$1; DAY=$2; cd $SP/g32 || exit 1; [ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 2; }
git fetch -q origin release-0.10.20 main t-eng-w6mud; git merge-base --is-ancestor origin/main $H || { echo "main is not in it"; exit 2; }; [ "$(git show $H:package.json | grep -c '"version": "0.10.35"')" = 1 ] || { echo "its version is not 0.10.35"; exit 2; }
T=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD'
git checkout -q -B top36 origin/release-0.10.20 && git merge --no-ff -q -m "0.10.36: the shipping tree ${H:0:10} on REL-52's papers [skip ci]$T" $H || { echo "MERGE"; exit 1; }
[ -d $SP/next36/papers ] && cp -r $SP/next36/papers/. reference/qa-reports/REL-52/ && git add reference/qa-reports/REL-52 && { git diff --cached --quiet || git commit -qm "REL-52's papers for 0.10.36 [skip ci]$T"; }
python3 -I $SP/next36/ver36.py $SP/g32 $DAY $SP/next36/whatsnew-0.10.36.txt && git commit -qam "0.10.36, Say cheese!: the version and the words of What's New (read by the lead, 1-1)$T"
echo "head $(git rev-parse HEAD) tree $(git rev-parse HEAD^{tree})"; git log --oneline -4 | cat; echo "beside the shipping tree, outside my papers:"; git diff --stat $H HEAD -- . ':!reference/qa-reports/REL-52' | cat
echo "last message carries skip ci: $(git log -1 --format=%B | grep -ci 'skip ci')"; node tools/joinlists.mjs --check | tail -1; npx tsx --test src/game/whatsNew.test.ts src/game/playerText.test.ts 2>&1 | grep -E '^# (tests|pass|fail)|^not ok' | paste -sd' '; git status --porcelain | head -3
