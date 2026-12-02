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
JOB2_ROWS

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
