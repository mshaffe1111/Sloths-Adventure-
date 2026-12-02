# ENG-MERGE31-a: the lure chain (o + p, a05192d0a) onto the frozen World 3 landing (6b2571c0b)

EXACT NEXT STEP (STAMP_NEXT): NEXT_STEP_TEXT

## Job 1: the merge (pushed)
- `git checkout -B t-eng-land31 6b2571c0b && git merge --no-ff --no-edit a05192d0a`: merge commit 84dd0c62c (parents 6b2571c0b,
  a05192d0a), 0 conflicts (`git diff --name-only --diff-filter=U` empty).
- `git diff --name-only 6b2571c0b HEAD -- . ':!reference'` = exactly the 7 files: src/game/gen2/lureBots.test.ts, lureHarness.ts,
  lureLay.test.ts, lureLay.ts, worlds/w3Lure.test.ts, tools/inspect/firsttimer.ts, tools/inspect/wheelStepOff.test.ts.
- Deps: `npm install --no-audit --no-fund --legacy-peer-deps` EXIT 0; package-lock.json restored after (`git status` clean).
- tsc: `npx tsc --noEmit -p .` EXIT 0 (logs/tsc.txt).
- D168 text-readers (gates.md's grep, 14 files, plus hurtFloor.test.ts first = 15 files), each alone, all green (logs/d168-textreaders.txt):
  hurtFloor 16/16, sfxGame 5/5, bossTells 12/12, bounceAura 3/3, chasePiece 19/19, dotTips 14/14, judgedTable 6/6, seedListChunk 2/2,
  verdicts 35/35, movesJournal 5/5, pacerBehindBanks 5/5, pieceHook 8/8, playerText 77/77, w5QA5 10/10, weatherDrift 4/4.
- generalitycheck: `74 engine files ..., 26 literals, 26 known` PASS, EXIT 0 (logs/generality.txt).
- Pushed t-eng-land31 6b2571c0b..e7864efd2 (fast-forward; `git ls-remote` = HEAD e7864efd2).

## Job 2: each file alone on the merged tip (src tree 84dd0c62c; logs commits on top change only reference/)
Expected counts: from the side the file comes from (a05192d0a for files the chain touched, 6b2571c0b for the rest).

| file | counts (alone) | expected (source) | verdict |
|---|---|---|---|
| src/game/gen2/lureLay.test.ts | # tests 15 # pass 15 # fail 0 # todo 0, EXIT 0 (logs/lureLay.txt) | 15/15 (ENG-LINE31-o REPORT :26-27, chain side) | PASS |
| src/game/gen2/worlds/w3Lure.test.ts | # tests 7 # pass 7 # fail 0 # todo 0, EXIT 0 (logs/w3Lure.txt) | 7/7 (ENG-LINE31-o logs/w3Lure.txt, chain side) | PASS |
| tools/inspect/wheelStepOff.test.ts | # tests 2 # pass 2 # fail 0 # todo 0, EXIT 0 (logs/wheelStepOff.txt) | 2/2 (ENG-LINE31-p logs/wheelStepOff.txt) | PASS |
| src/game/gen2/nodeLetters.test.ts (imports lureLay) | # tests 6 # pass 6 # fail 0 # todo 0, EXIT 0 (logs/nodeLetters.txt) | all pass, 6 test calls in the file (unchanged; 6b2571c0b side, the land's suite had no red here) | PASS |
| src/game/gen2/lureRow.test.ts (imports lureHarness) | # tests 3 # pass 3 # fail 0 # todo 0, EXIT 0 (logs/lureRow.txt) | all pass, 3 test calls in the file (unchanged; 6b2571c0b side) | PASS |
| src/game/gen2/lureBots.test.ts | # tests 7 # pass 6 # fail 1 # todo 0, EXIT 1 (logs/lureBots.txt); the one red is :186 (#6 BAIT AND CLIMB, Normal): "child: landed 227.77 cleared 232.67 by 'lure' passed -1.00 hits 0" | 7 tests, 6 pass, 1 fail = only :186 (ENG-LINE31-p REPORT :12, the same child row), owned by ENG-LINE31-q | AS EXPECTED |
| tools/inspect/castBots.test.ts | # tests 28 # pass 28 # fail 0 # todo 0, EXIT 0 (logs/castBots.txt) | 28/28 (ENG-LAND31-a logs/tip-castBots.txt) | PASS |
| tools/inspect/tierBots.test.ts | # tests 9 # pass 9 # fail 0 # todo 0, EXIT 0, 213 s (logs/tierBots.txt) | 9/9 (ENG-LINE31-p logs/tierBots.txt) | PASS |
| the CI tool line (gates.yml's `npx tsx --test tools/engine/library.test.ts tools/engine/seedlist.test.ts ... tools/inspect/...` command, 48 files, run by its own text) | # tests 466 # pass 465 # fail 0 # cancelled 0 # todo 1, EXIT 0, 469 s (logs/ci-tool-line.txt); the todo is chaseBots #204 (OPEN, ENG-B4) | 466/465/0, todo 1 (5245d8535 read 466/464/1 with only wheelStepOff:70 red; p fixed it) | PASS |
| `npx tsx tools/engine/seedlist.ts 1-1 --check` (a list reader of listRules) | 'the verdicts refuse 0 of 161 listed seeds', 'PASS (161 seeds, each clean on both settings)', EXIT 0, 213 s (logs/seedlist-1-1-check.txt; its header names 4d3a0c4b6, a logs-only commit on the same src tree 84dd0c62c) | refuse 0, PASS, 161 (the lead's brief) | PASS |

Job 2 verdict: every count equals its expected count; the only red is lureBots :186 (owned by ENG-LINE31-q). No unexpected red, so no
side-by-side run on 6b2571c0b / a05192d0a was needed.

Files that import lureLay.ts or lureHarness.ts (`git grep -l -E "lureLay|lureHarness" -- '*.test.ts'`): lureBots, lureLay, lureRow,
nodeLetters, worlds/w3Lure (src/game/gen2), and tools/engine/seedlist.test.ts (names lureLay in a comment only; it runs in the CI tool
line). Engine importers of lureLay.ts (not tests): lureHarness.ts, worlds/w1.ts, worlds/w1Arc19.ts, worlds/w3.ts, tools/engine/listRules.ts.

## Job 3
JOB3_TEXT

## Polish check
- No screen, art or stage changed in this lane (a merge of the lure chain; its code is a verdict read only by listRules and the toy
  harness, plus two bait-skill fixes in the first-timer bot). Nothing to shoot: no still or clip is claimed. The proof is the counts
  above, each checked against its expected count.

## Method used
reference/methods/gates.md: the D168 section (text-readers before the first push), 'A file list is guarded before a run', 'Every total
is checked against the expected count', 'A run longer than the box gets its own container', 'Cite a CI line by its command'.

## Lessons applied
D168 (text-readers before the first push; hurtFloor first), D167 (`git cat-file -t` on the merge hash before the merge), D153 (no
check passes with nothing compared: every total sits beside its expected N), D91/D110 (no `| tail` before `&&` on a gating step:
`set -o pipefail` in the commit/push chain), D115 (the tree is frozen while runs read it: no merge of q's tip until the runs end),
D122/D123 (background runs with a 2-hour limit, two at a time on 4 CPUs), D36 (`git ls-remote` = HEAD after each push).

## Method update
METHOD_UPDATE

## Learned
LEARNED
