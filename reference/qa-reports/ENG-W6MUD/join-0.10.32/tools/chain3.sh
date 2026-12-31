# chain2.sh <base>  : every guardian in turn, H_* from hashes.txt; stops at the first step that does not fit
S=/tmp/claude-0/s/721601433028/scratchpad; cd ${TREE:-$S/trial}; . $S/hashes.txt; X='CATALOG-MASTER.csv\|webp\|art/inventory/\|stageFiles\|journalCardsData\|toyblank\|vite.testlink\|guardian.md'
stop() { echo "STOPPED: $1"; exit 1; }
mg() { [ "$(git ls-files -v reference/methods/guardian.md | cut -c1)" = S ] && rm -f reference/methods/guardian.md; git diff --stat $(git merge-base HEAD $1) $1 > /dev/null; git diff --stat $(git merge-base HEAD $1) HEAD > /dev/null; git -c rerere.enabled=false merge --no-commit --no-ff $1 > $S/mg.txt 2>&1; git rev-parse -q --verify MERGE_HEAD > /dev/null || { tail -4 $S/mg.txt; stop "no merge began"; }; echo "clashes $(grep -c CONFLICT $S/mg.txt)"; }
whole() { git ls-files -u | awk '{a[$4]=a[$4]$3} END {for(k in a) if(a[k]=="123") print k}' | grep -v "$X"; }
tok() { F=$(whole); [ -n "$F" ] && python3 $S/tokmerge.py $F > $S/tok.$1.txt; }
lists() { python3 $S/csvmerge.py; [ -f reference/art/CATALOG-MASTER.csv ] && git add --sparse reference/art/CATALOG-MASTER.csv; python3 $S/common.py $1 | grep "LOOK\|gone\|adds" | cut -c1-160; git ls-files -u | grep -q stageFiles.json && node $S/listmerge.mjs $(git merge-base HEAD $1) HEAD $1 write | grep "BOTH\|written" | cut -c1-200; }
aside() { sed -i 's/this\.passes(/this.asideOver(/g;s/private passes(host: PieceHost)/private asideOver(host: PieceHost)/' src/game/pieces/guardianPiece.ts; }
base="src/game/engine.ts src/game/pieces/guardianPiece.ts src/game/stagePiece.types.ts src/game/dotLines.ts src/game/guardian.ts src/game/guardianHooks.test.ts"
fin() { python3 $S/take.py union reference/methods/guardian.md > /dev/null; git add --sparse reference/methods/guardian.md 2>/dev/null; [ -n "$3" ] && python3 $S/norm.py $3 | grep -v "^ok"; echo "gone: $(git diff --cached --no-renames --diff-filter=D --name-only HEAD -- src tools | wc -l) + $(git status --short | grep -c '^ D')"; if git grep -n '^<<<<<<<\|^>>>>>>>' -- src tools | grep -v journalCards; then stop "marks left"; fi; bash $S/seal.sh "$1"; git rev-parse -q --verify HEAD^2 > /dev/null || stop "not sealed"; T=$(npx tsc --noEmit -p . | head -6); [ -z "$T" ] || { echo "$T"; stop "types"; }; [ $(grep -c 'PIECE_KINDS.push(GUARDIAN_PIECE)' src/game/pieces/index.ts) = 1 ] || stop "the piece is pushed twice"; }
# chain3.sh <on> <name>... : S1 110 210 310 410 910 510, in any order, on the joined base and frame. IN: the worlds already in
IN=${IN:-}; ON=$1; shift
git reset -q --hard; [ "$(git ls-files -v reference/methods/guardian.md | cut -c1)" = S ] && rm -f reference/methods/guardian.md; git update-index --no-skip-worktree src/assets/enemies/journal-cards.webp 2>/dev/null; git checkout -q -f --detach $ON || exit 1
for n in "$@"; do h=H$n; h=${!h}; echo "### $n $h"; mg $h; tok $n; grep -A1 "guardian.ts hunk\|guardianPiece.ts hunk" $S/tok.$n.txt | cut -c1-260
  python3 $S/take.py ours src/game/movesJournal.ts 2>/dev/null >/dev/null
  python3 $S/take.py ours src/game/engine.ts > /dev/null
  # (the frame is whole before them all, 1458129482: none brings anything to it that is not there; whoever adds a line to it is laid in by hand first)
  git checkout -q HEAD -- src/game/guardian.ts src/game/pieces/guardianPiece.ts src/game/guardianHooks.test.ts src/game/dotLines.ts src/game/dotGuideView.ts src/components/dot/DotGuide.tsx src/game/stagePiece.types.ts src/game/guardianDot.test.ts tools/testlink/guardplay.mjs tools/testlink/realgame.mjs
  git checkout -q HEAD -- src/game/guardianAll.test.ts src/game/guardianFair.test.ts src/game/guardianPlay.ts src/game/handMadePace.test.ts tools/inspect/wayHands.ts src/game/dotGuide.ts src/game/dotGuide.test.ts src/game/stepAside.test.ts
  aside; uniq src/game/guardian.ts > $S/gu.ts; [ $(wc -l < $S/gu.ts) = $(wc -l < src/game/guardian.ts) ] || { echo "guardian.ts: a line stood twice, once now"; cp $S/gu.ts src/game/guardian.ts; }
  case $n in
    110) for f in src/assets/enemies/venom-body.webp src/assets/enemies/venom2-atlas.webp src/game/venomRig.ts; do git rm -q --sparse --cached $f 2>/dev/null; rm -f $f; done; python3 $S/g110.py;;
    310) sed -i "/^import { drawBossOverDark, drawGroundCues } from '.\/bossCues.ts';$/d;/^import { prowlerGlow } from '.\/lairProwler.ts';$/d;/^      drawGroundCues(ctx, this.boss, this.bossDef, floor/d" src/game/engine.ts;;
    410) sed -i '/^    this\.skyPillars = this\.bossDef/d;/^    setSovereignPillars(this\.skyPillars);$/d;/^      if (this\.skyPillars \&\& /d' src/game/engine.ts;;
    210) python3 $S/hunks.py $h src/game/bossArt.ts src/game/bossDefs.ts src/game/bossBot.ts src/game/bossFair.test.ts src/game/lairArt.ts | sed 's/^/ hunks /'; python3 $S/h210.py;;
  esac
  python3 $S/take.py union src/game/direct/registry.ts > /dev/null 2>&1
  [ $n = S1 ] || { w=${n%10}; IN="${IN:+$IN,}$w"; }
  # (it asks the old fights of 1-10 and 3-10 and no other: with both gone it asks nobody. Their promises: guardianFair, guardianAll, handMadePace)
  case ",$IN," in *,1,*) case ",$IN," in *,3,*) [ -e src/game/bossReach.test.ts ] && { git rm -q --cached --sparse src/game/bossReach.test.ts 2>/dev/null; rm -f src/game/bossReach.test.ts; echo "bossReach.test.ts out: neither fight stands"; };; esac;; esac
  # (the old fights of 1-10, 2-10 and 3-10 are what bossFair.test.ts and its hands play: with the last of them gone, guardianFair and handMadePace hold every promise of theirs)
  case ",$IN," in *,1,*) case ",$IN," in *,2,*) case ",$IN," in *,3,*) for f in src/game/bossFair.test.ts src/game/bossBot.ts; do git rm -q --cached --sparse $f 2>/dev/null; rm -f $f; done; echo "bossFair.test.ts and bossBot.ts out: none of their fights stands";; esac;; esac;; esac
  lists $h; cp $S/g210res/guardianKeepsSetting.test.ts src/game/ ; [ -n "$HOOK" ] && . $HOOK; fin $n $h "$IN"; done
echo "ALL IN: $(git rev-parse HEAD)"
