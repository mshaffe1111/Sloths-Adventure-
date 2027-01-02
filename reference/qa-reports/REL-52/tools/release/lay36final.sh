#!/bin/bash
# lay36final.sh <final hash> <day>: the final tree of 0.10.36 joined into release-0.10.20, which has the version and What's New already; then the card's day alone. Local only, g32, branch top36
SP=${SP:-/tmp/claude-0/s/814435744300/scratchpad}; H=$1; DAY=$2; cd $SP/g32 || exit 1; [ -z "$(git status --porcelain)" ] || { echo "not clean"; exit 2; }
git fetch -q origin release-0.10.20 main t-eng-w6mud; git merge-base --is-ancestor origin/main $H || { echo "main is not in it"; exit 2; }
T=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD'
git checkout -q -B top36 origin/release-0.10.20 && git merge --no-ff -q -m "0.10.36: the final tree ${H:0:10} (Meeca's picture, the levels' lists, the walkers) [skip ci]$T" $H || { echo "MERGE"; exit 1; }
[ -d $SP/next36/papers ] && cp -r $SP/next36/papers/. reference/qa-reports/REL-52/ && git add reference/qa-reports/REL-52 && { git diff --cached --quiet || git commit -qm "REL-52's papers for 0.10.36's final head [skip ci]$T"; }
python3 -I - "$DAY" <<'P'
import sys; p='src/game/whatsNew.ts'; s=open(p,encoding='utf8').read(); i=s.index("version: '0.10.36'"); j=s.index("date: '",i)+7; assert s[j:j+10] in('2027-01-01','2027-01-02'); open(p,'w',encoding='utf8').write(s[:j]+sys.argv[1]+s[j+10:])
P
git diff --quiet || git commit -qam "0.10.36, Say cheese!: the day on the card, $DAY$T"
echo "head $(git rev-parse HEAD) tree $(git rev-parse HEAD^{tree})"; git log --oneline -4 | cat; echo "beside the final tree, outside my papers:"; git diff --stat $H HEAD -- . ':!reference/qa-reports/REL-52' | cat; git diff $H HEAD -- package.json src/game/whatsNew.ts | grep '^[-+] ' | cut -c1-120
echo "last message carries skip ci: $(git log -1 --format=%B | grep -ci 'skip ci')"; node tools/joinlists.mjs --check | tail -1; npx tsx --test src/game/whatsNew.test.ts src/game/playerText.test.ts 2>&1 | grep -E '^# (tests|pass|fail)|^not ok' | paste -sd' '; git status --porcelain | head -3
