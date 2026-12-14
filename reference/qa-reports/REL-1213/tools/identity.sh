#!/bin/bash
# REL-1213: the candidate == the 3-way merge of the two fix heads (base M3), outside what only the candidate holds. usage: identity.sh <HD> <HE>
HD=$1; HE=$2; M3=7d034fe98aa29d41d24843c39c31c084015432a3; cd /home/user/Sloths-Adventure- || exit 2
T=$(git merge-tree --write-tree --merge-base $M3 $HD $HE) || { echo "the two fix heads conflict with each other: $T"; exit 3; }
T=$(echo "$T" | head -1); N=$(git rev-parse HEAD)
echo "fix-heads merge tree $T (base M3, $HD + $HE); candidate $N"
X=(':!reference/qa-reports/REL-1213' ':!reference/qa-reports/ENG-39A/pics' ':!reference/qa-reports/ENG-39B/pics' ':!reference/qa-reports/ENG-CI' ':!reference/qa-reports/ENG-W4GRIT' ':!package.json' ':!src/game/whatsNew.ts' ':!.github/workflows/candidate.yml' ':!.github/workflows/deploy.yml' ':!src/game/ciTests.known.json' ':!src/game/mixer/stumps.test.ts' ':!src/game/mixer/support.test.ts' ':!src/game/mixer/support.ts' ':!src/game/w4Grit.ts' ':!src/game/w4GritFrames.test.ts' ':!tools/inspect/w4GritScan.ts' ':!tools/validate/play.ts' ':!tools/validate/validate.test.ts' ':!tools/validate/world1.test.ts')
git diff --quiet $T $N -- . "${X[@]}"; e=$?; echo "git diff --quiet <merge tree> <candidate> outside the candidate-only paths: EXIT $e"
[ $e -eq 0 ] || git diff --stat $T $N -- . "${X[@]}" | tail -5
echo "== non-reference files changed vs 7e4cb3b59 (the first freeze):"; git diff --name-only 7e4cb3b59921ec4aff8d2823cc6415c7ebf5643b $N | grep -v '^reference/'
