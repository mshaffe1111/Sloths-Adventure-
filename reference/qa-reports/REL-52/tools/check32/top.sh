#!/bin/bash
# top.sh <joined hash> <dir name>: a worktree on it with my whole layer: five commits, 0.10.31's last commit, my papers, version and What's New. Local only
SP=/tmp/claude-0/s/814435744300/scratchpad; cd /home/user/Sloths-Adventure- || exit 1; git cat-file -e $1^{commit} 2>/dev/null || git fetch -q origin $1 || exit 1
git worktree add -q -B top-$2 $SP/$2 $1 && ln -s $SP/nm/node_modules $SP/$2/node_modules; $SP/next32/lay32.sh $SP/$2 | tail -1; cd $SP/$2
T=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD'
git merge-base --is-ancestor 8780c023446374840c58f2f5d58d9e104c985cd2 HEAD || git merge --no-ff -q -m "0.10.31 as it is on its release branch (its What's New date, 12-31) joined into 0.10.32 [skip ci]$T" 8780c023446374840c58f2f5d58d9e104c985cd2
git checkout -q rel31papers -- reference/qa-reports/REL-52 && git commit -qm "REL-52's papers: 0.10.31 merged, how 0.10.32 is asked, the turnover [skip ci]$T"
# (the last commit carries no [skip ci]: its push starts GitHub's run)
python3 $SP/next32/ver32.py $SP/$2 ${3:-2026-12-31} $SP/next32/whatsnew-0.10.32.txt && git commit -qam "0.10.32, No punches needed: the version and the words of What's New (the lead's, 12-30; they are true only with all seven guardians and the duck)$T"; git log -1 --format='top: %H tree %T'; git status --porcelain | head -3
