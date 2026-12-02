# ENG-MERGE31-a: the lure chain (o + p, a05192d0a) onto the frozen World 3 landing (6b2571c0b)

EXACT NEXT STEP (3:45 PM ET Wed 12-02): JOBS 1, 2 AND 3 DONE; nothing is running. t-eng-land31 holds the lure chain (o + p) and q's fix, every count at its expected number (below). The one step left is the lead's: on "your turn", fast-forward t-eng-w3 to t-eng-land31's tip (`git push origin t-eng-land31:t-eng-w3`, never force; it must be a fast-forward of the remote t-eng-w3), then `git ls-remote origin t-eng-w3` must equal that tip. t-eng-w3 is untouched by this lane.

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

## Job 3: q's tip 98d2f963a (t-eng-line31-q, on a05192d0a) merged by hash
- The lead's "NOT A STOP. q's tip 98d2f963a" arrived during job 2; the merge waited until job 2's runs ended (the tree frozen while
  they read it). `git merge-base --is-ancestor a05192d0a 98d2f963a` yes; `git diff --name-only a05192d0a 98d2f963a` = only
  tools/inspect/firsttimer.ts (+10/-1, baitPlan) plus q's own reference/qa-reports/ENG-LINE31-q files.
- `git merge --no-ff --no-edit 98d2f963a` onto 80e3b1e7c: merge commit 780fa5711 (parents 80e3b1e7c, 98d2f963a), 0 conflicts;
  `git diff --name-only 80e3b1e7c HEAD -- . ':!reference'` = tools/inspect/firsttimer.ts only. tsc EXIT 0 (logs/j3-tsc.txt).
  No src/game/gen2 or engine.ts file changed, so the D168 text-readers are not re-run (they read only those files; green in job 1).
- Each alone on the q merge (src tree 780fa5711; later commits change only reference/):

| file | counts (alone) | expected | verdict |
|---|---|---|---|
| src/game/gen2/lureBots.test.ts | # tests 7 # pass 7 # fail 0 # todo 0, EXIT 0, 50 s (logs/j3-lureBots.txt) | 7/7 (the lead; q's log) | PASS (:186 now green) |
| src/game/gen2/worlds/w3Lure.test.ts | # tests 7 # pass 7 # fail 0 # todo 0, EXIT 0, 2 s (logs/j3-w3Lure.txt) | 7/7 | PASS |
| tools/inspect/castBots.test.ts | # tests 28 # pass 28 # fail 0 # todo 0, EXIT 0, 11 s (logs/j3-castBots.txt) | 28/28 | PASS |
| tools/inspect/tierBots.test.ts | # tests 9 # pass 9 # fail 0 # todo 0, EXIT 0, 208 s (logs/j3-tierBots.txt) | 9/9 | PASS |
| the CI tool line (the same gates.yml command, 48 files) | # tests 466 # pass 465 # fail 0 # cancelled 0 # todo 1, EXIT 0, 428 s (logs/j3-ci-tool-line.txt; todo = chaseBots #204, OPEN) | 466/465/0, todo 1 | PASS |

Job 3 verdict: q's fix turns lureBots :186 green (7/7) and moves nothing else in these files: tierBots, castBots, w3Lure and the CI tool line read exactly as on the pre-q tip.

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
- Worked: one runner script (`one.sh <file> <expected> <log>`) writes the expected count into the log's first line, beside the head,
  so every log carries its own 'expected' and a mismatch is visible in the file itself (gates.md 'Every total is checked'). Proposed
  for gates.md: every per-file log's first line reads `# file <f> head <h> expect <N>`.
- Worked: the third heavy run (seedlist --check) was queued behind the singles with an `until ... SINGLES DONE` waiter, so the box never
  ran more than two at a time (gates.md D168 section) and nothing sat idle.
- Failed once, caught: a redirect into a /tmp path that the container had cleaned mid-box made bash skip the whole `git merge`
  ('MERGE EXIT 1', HEAD unchanged; checked with `git log -1 --format='%H %P'` before going on). Proposed: briefs and runners keep
  their temporary files in the session's scratchpad, never bare /tmp, and every merge step prints `%H %P` after it.

## Learned
- For the next merge lane: the CI tool line now takes about 8 minutes (469 s) and tierBots about 3.5 minutes on this 4-CPU container,
  so a merge lane with the CI line + tierBots + castBots + lureBots + seedlist fits a 28-minute box twice (job 2 and job 3) only when the
  runs are two at a time from the start and the reading is done while they run.
- The stop hook asks for a commit at every turn end while logs are still being written; commit them as clearly labelled
  'snapshot, no EXIT line: NOT a result' so no one reads a half log as a count.
