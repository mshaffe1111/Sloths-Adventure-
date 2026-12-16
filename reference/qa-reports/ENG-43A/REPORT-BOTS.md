**STOPPED 7:51 PM ET on 12-15 (the lead: accepted 7:53 PM, "the job is done"). Tip at the stop: ca35feef3 (code head cc97df517); this line is the last commit.**

# ENG-43A-BOTS: 4-3's rescued bot runs, read right; the soft-lock search's settle; a spot's moment (head cc97df517, base 9134b3a0d)

**Asked** (the lead, 12-15 ET):
- 5:55 PM: 4-3's 33 rescued castBots runs, said to be rooms 6 and 7 and room 4's vine.
- 6:07 PM rulings:
  1. castBots' rows say which note a rescue fired on;
  2. patienceLocks settles every empty risen pad;
  3. (b), the stuck counter skipping designed waits: NOT now, carried;
  4. room 4's vine only on DIRECT-43's new data.
- 6:09 PM: a patience spot's moment `patience:<id>:done`.

The work was built on DIRECT-43's head 107558cb9; its code head is a138f268b.
- **The head:** cc97df517, a138f268b with DIRECT-43's head 9134b3a0d merged in. By the lead's 6:54 PM ruling that head carries FINDS and the
  glide line's real fix. The merge is a merge only; no code of mine is in it.
- **What the merge brings:** none of the files a138f268b changed (the comm of the two file lists is empty).
- **The diff 9134b3a0d..cc97df517:** exactly this job's 12 files.

## What the runs really said (checked before fixing)
I ran all 180 cast runs on 107558cb9 (4-3, seeds 1-20, both settings), recording which note each rescue ended:
- **35 rescues, ALL in room 4:**
  - 26 at the catch floor's far wall (x 8081);
  - 9 at the stand's vine (x 7020 to 7610).
- **0 in rooms 6 and 7.**
- **What rooms 6 and 7 really are:** their notes are the bud's own fill and ride, traced frame by frame:
  - kid normal 1: fill 58.2 to 61.1 s, the pad lifts him 61.1 to 65.3 s, the shelf walk ends at 67.2 s;
  - that is about 9 s with no route progress, because the route runs under the shelf;
  - 180 of 180 runs note room 6's ride and 48 note room 7's, and none is rescued.
- **Why it misled two sessions:** castBots' rows kept only {x, what} for each note. Every rescued run also carried the routine room 6 note,
  so the rescues were pinned on rooms 6 and 7.

## What changed (a138f268b; the head cc97df517 is it with H merged in)
1. **castBots' rows say which note each rescue ended, and why** (tools/inspect/castBots.ts castStuck, rescuePlaces; firsttimer.ts
   rescue(why), FTRun.rescueWhat):
   - each note keeps `dur` and `rescued`;
   - a rescue fired by a loop (a set-down, a fall back, a pit) flags that loop's own note, never an open note beside it, and the same
     death three times says so;
   - rows carry `rescueXs` and `rescueWhat`;
   - the summary prints "rescued at: x … (why) n" for each bot and setting.
2. **The clock hold for a patience wait, (b): NOT in this head** (the lead's ruling; it was built before the ruling reached me).
   - It is kept whole on **t-eng-43a-hold at 615291e0b**: spotHeld, spotHold.test.ts on the shade toy at one storey and at two.
   - Its proof: RED 4/4 on the base, GREEN 4/4, the plant 4/4 (hold-redgreen-615291e0b.txt, kept in this folder).
   - On 4-3 it took room 6's notes from 180 to 6 and room 7's from 48 to 6, with every run's end and time the same.
   - This head takes it out in one commit, 1fe4ed4c.
3. **patienceLocks settles every pad he leaves** (src/game/puzzleCheck.ts):
   - growing a spot now settles every risen pad except the one he grows it from;
   - DIRECT-43's finale (its two-storey bud grown, then r7b's) read as a false soft lock, because the first pad stayed up for good;
   - the engine agrees: a settled bud is not `done`, so its shade goes too.
4. **A patience spot's moment** (patience.ts PatienceSpot.id, lay.ts, w4Play.ts W4Host.moment, engine.ts):
   - when a spot first finishes (a frond unrolled, a bud open at the top of its ride, the mist down), the engine records
     `patience:<id>:done` once, using the level's own row id;
   - wayside.ts `dotOn('patience:r7b:done', …)` lays Dot's line on it (DotGuide passes the engine's moments to dueLine).
5. **The calibration recommitted** (reference/qa-reports/R-165.59/calibration-main.jsonl, BOTS.md's procedure): ONE run of 200 moved, child Normal v1, a label only: its "set down here 8 times" note (x 6855) now reads `rescued: true`, the rescue it fired. No finish, life, put-back, rescue or end moved. BOTS.md has the entry.

## The proof (logs under reference/qa-reports/ENG-43A/)
| Check | Result | Log |
|---|---|---|
| RED/GREEN + plants, items 1, 3 and 4 (run on a2ada2ee2, the same code; a138f268b adds only the calibration record) | RED on the base and GREEN on the head for all three; every plant bites (castBots 2, patienceLocks 1, the moment 1) | bots-redgreen-a2ada2ee2.txt |
| where 4-3's 35 rescues fired on 107558cb9, by their own notes (the premise check) | 26 at x 8081, 9 at x 7020 to 7610 (room 4); 0 in rooms 6 and 7; every run's room 6 note never rescued | rescues-by-note-107558cb9.txt |
| castBots 4-3 1-20 both settings on DIRECT-43's tip 406b70f5 with this head merged in (clean) | 5 rescues, all `rescued at: x 8640 (set down here 8 times)`; kid, adult and expert 20/20 with none (on 107558cb9: 35, all room 4) | castbots-direct-406b70f5.txt |
| touched on the head (tools/team/touched.ts 9134b3a0d..cc97df517: 7 changed sources, 157 files, 3 chunks; all three re-run on the merge, as the lead ruled, because touched.ts a138f268b..cc97df517 lists darkBots) | **157 files, 1344 tests: 1343 pass, 0 fail, 1 todo** (chunks of 639, 663 and 42; each `# fail 0`, `EXIT 0`). The todo is chaseBots' open one, on every base today. All seven failures from before the merge are gone | touched-cc97df517.txt |
| (before the merge) touched on a138f268b vs 107558cb9, 153 files | chunk 0 green (42 tests, appended); chunk 1 722 tests, 2 fail; chunk 2 561 tests, 5 fail, 1 todo: the 7 base failures (below) | touched-a138f268b.txt (the green chunk); touched-a138f268b-chunk1.txt, -chunk2.txt (each whole) |
| lock --layouts 16 on the head vs H's own record (built on 9134b3a0d here: lock-base-9134b3a0d.txt), `--intended 4-3` | **101/102 unchanged**, EXIT 0: `4-3 (intended): proto.w4`, the only change. That is the spot ids only: across 4-3's 32 builds on H and on the head, proto.w4 is identical once each spot's id is taken out (ids A, B, great, r1, r2, r2b, r3, r4, r5, r7, r7b, r8f, r8m). Accepted as intended by the lead's ruling (6:54 PM) | lock-cc97df517.txt, lock-cc97df517-4-3-ids.txt |
| (before the merge) lock on a138f268b vs 107558cb9's own record | 101/102 unchanged; the one change is 4-3's proto.w4, the spot ids only (32 builds) | lock-a138f268b.txt, lock-a138f268b-4-3-ids.txt |

## Seven failures in the first touched run, all on the base 107558cb9; gone on the merge
Each was run alone on 107558cb9 and failed the same way there. On the head cc97df517 (H merged in: FINDS, and the glide line's real fix) every chunk is green:
- **finds.test.ts:36** "4-3 hides exactly one find, 0 !== 1". This is the FINDS miss, fixed by ENG-43A-FINDS 7a063ebb3 (accepted 6:51
  PM). It clears when DIRECT-43 merges FINDS.
- **Six "without the leaf" checks:**
  - w4Stage48.test.ts:74, "a glide nest is reachable without the leaf";
  - leafRow.test.ts, Normal and Easy;
  - w4LongDrop.test.ts, "4-7 can be finished without the leaf";
  - w4Stage46.test.ts, "4-6 judged without the leaf";
  - w4Stage49.test.ts:148, "a glide gap a jump crosses".
- **Where the leaf failures come from:**
  - 4-8's passes on 5008aae64 and fails on 107558cb9;
  - `git bisect` over DIRECT-43's 34 commits names 8c1da565, "4-3 Not in a Hurry laid as data … 4-2's data lines (skills glide from 4-2 …)";
  - the other five are the same family and were not bisected.
- DIRECT-43 and the lead were told at 6:45 PM. The lead's ruling (6:54 PM): DIRECT-43 takes the glide line's companion hunks on top of FINDS (H), and this head merges H.
- This head changes none of the leaf's code: castBots and firsttimer (the bots), puzzleCheck's patienceLocks, the spot id and moment
  (patience, lay, w4Play, engine), and tests.

## Room 4 (DIRECT-43's new data: e80902ef, and its tip 406b70f5, with this head merged in)
- The vine (x 7020 to 7610) no longer rescues anyone: that room was rebuilt.
- 5 rescues are left, all "set down here 8 times" at the mist's stand (x 8640): child normal 1 and 16, child easy 3 and 15, middle
  normal 11.
- Traced (child normal 1), the child hops the hidden ledges for real. It misses at different places each time (from the stand, past 9262,
  past 10062), is set back on the stand by the soft water, and tries again.
- That is the child tier's imprecise hops on a hard stretch, not the bot doing something a player would not. Tuning the bot past it would
  hide a real difficulty from the calibrated child tier, so it is not patched. It is DIRECT-43's design call: the hops, or a kinder
  set-back.
- kid, adult and expert: 20/20 everywhere; middle easy 20/20.

## Method used
reference/methods/stage-piece.md. The fact was read first (the rescue's own note), then the fix, each with a test that is RED on the base,
GREEN on the head, and a plant that bites.

## Lessons applied
- **Check the fact before acting.**
  - The job's premise (rooms 6 and 7) was checked against every run before any fix; it was wrong.
  - The pad-lift hold I first wrote was checked by its own plant. The plant did not bite, so that code was redundant and went.
- **The lock is accepted as intended, by the lead's ruling (6:54 PM): 4-3's proto.w4 spot ids only.**
- **Every request gets a number the same turn.** Each ruling became its own commit, and the carried one is kept on its own branch.
- **A gate must call the same code the screen calls (D19).** The moment is recorded by the engine and read by wayside's dueLine through
  DotGuide.
- **Never tune a bot to clear a level's rescue.** The child's misses are reported, not trained away.

## Method update (proposed)
- castBots' "rescued at" line is the first thing to read for a stage's rescues. A row's stuck notes are notes, and most are never rescues.
- Times in messages come from `date` (my 5:58 message said 6:04).

Written 7:50 PM ET on 12-15.
