# ENG-BOTS31-b: re-pin the two dark plants the better bots moved, by property (R-165.637)

EXACT NEXT STEP (stamped Mon 11/30 12:05 PM ET): NOT FROZEN. Ruling (a) DONE: darkBots.test.ts :602 and :849 re-pinned by property (:628 a search by shape over child Normal rolls
1-40, found roll 3 x 840 y 3350 on both trees; :943 RED + :951 GREEN on a hand-built toy rim, because no child Easy roll 1-40 holds the
woken-light give-up any more); each RED and GREEN proven alone on 42e0ee81e+tests and on 0060fbd26+tests; the whole darkBots file
39/39 on both trees. Next: read t-eng-bots31-late (my castBots x40 AFTER and the CI tool line, both running at the line) and a-'s owed
counts (3 shards, lockall, the 15 other dark files on both trees); run whichever is still missing on d82f13a69's successor; FREEZE only
with every shard's totals line and the castBots before/after table.

Branch t-eng-bots31, from ENG-BOTS31-a's head 42e0ee81e (by hash). t-eng-w3 is still 0060fbd26 at the start (git ls-remote): the
frozen dark toy (darkToyPool.json, KIT-W3-SHARED-b) has NOT landed, so the re-pins are against the current toy (darkHarness.ts).
Changed: src/game/gen2/darkBots.test.ts only (tests; no game code, no bot code, no rule, no test bar). The base for "both trees" is
0060fbd26 (a worktree of it with this test file copied in).

## Ruling (a): the two plants

### darkBots.test.ts :602 (noLevelRead's RED): now a SEARCH by shape
WHY IT WENT RED: the pin was a place (child Normal roll 2, the lip by x 458, y 6602). Scanned on the head (child Normal, rolls 1-3 and
21-22 both ways, cap 240): planted roll 2 no longer stands at 6602 at all (its stands: 556,1740 and 969,3530); the UNPLANTED child now
stands at 352,6602 instead. The better bots reach roll 2's lower tower another way, so the pinned place no longer holds the shape.
THE RE-PIN (D151, no roll number): `lipShape()` searches child Normal rolls 1-40 in order for the first PLACE where all of the bar holds:
a stuck line with a `dip` in the planted run (noLevelRead), the bough over his floor read 'double' planted, 'single' unplanted, and no
unplanted stand within 60 px. The RED asserts all four (the bar unchanged: the read a double AND a stand in that dip; and now the GREEN
half on the same place too). The GREEN on roll 19 (:575) is unchanged. The RED is now :628.
FOUND (both trees the same): roll 3, x 840, y 3350, planted 'double' and 'in a dip 287 px deep, the way on is 182 px down' (t 50.8);
unplanted 'single', no stand there, reaches the shrine. (Roll 2's 969,3530 stand was a candidate: the unplanted child never stands
within 40 px of it to read, so it is not taken.)

### darkBots.test.ts :849 (noWokeWait's RED): now a hand-built toy rim, RED and GREEN
WHY IT WENT RED: the pin was roll 23's rim at x 876, y 5509 (child Easy, cap 130). With the better bots the planted child passes that
rim lit. Scanned on the head, planted (noWokeWait), child Easy: NO roll 1-40 gives up any stop (37 rolls to the shrine at cap 400;
21, 22, 27 at cap 130, gaveUp [] each). The shape is gone from the rolls, not the skill, so no roll can be found by property.
THE RE-PIN (lipToy's way, the file's own pattern): `wokeToy()` sets his ground and dark aside for a floor whose right end is a dark rim
over a landing his height below (a sleeping light, an id no stage light has), stands the child on Easy a body's height in, facing it.
The light WAKES inside the give-up's window but is lit only his lead after it (R-165.601's case). Where the window ends is the planted
run's own: a first run with the light never woken gives the moment his give-up fires; the light then wakes DARK_AHEAD.easy / 2 before
it. RED (planted): the woken light is given up after it woke. GREEN (new, same toy, unplanted): never given up, he goes over it lit.
The roll-23 GREEN (:870) is unchanged. The RED is now :943, the new GREEN :951.

### Proof, both trees (each run alone, `--test-name-pattern`)
- HEAD 42e0ee81e + this test file (committed e8784c668): `npx tsx --test --test-name-pattern="noLevelRead, the plant" src/game/gen2/darkBots.test.ts`:
  tests 2, pass 2, fail 0 (:628 the search RED, and the hand-built shape RED :679). `--test-name-pattern="WOKEN light too|woken light is
  waited for on the same toy"`: tests 2, pass 2, fail 0 (:943 RED, :951 GREEN).
- BASE 0060fbd26 (worktree, this test file copied in): the same two runs: tests 2, pass 2, fail 0; tests 2, pass 2, fail 0. The :628 search
  finds the same place on both trees (roll 3, x 840, y 3350; the probe on each tree: planted '876 f-1 double' + 'in a dip 287 px deep'
  at t 50.8, unplanted '879 f-1 single', no stand).
- `npx tsc --noEmit -p .`: exit 0. `npx tsx tools/engine/generalitycheck.ts`: PASS.

## Rulings (b) and (c)
(b) No rule change made: a thorn bed costs a heart; a-'s bot fix (a bed is never a landing) stands untouched. (c) pipeline.ts:4370's
'soft' for a bed and engine.ts:8769's 'pit' for the last heart are R-165.641's, not touched.

## Step 3: the late counts
ENG-BOTS31-a's late counts are NOT IN: `git ls-remote origin t-eng-bots31-late` was empty at 11:56 AM ET and at the line. So:
- RUN BY ME, IN: the whole src/game/gen2/darkBots.test.ts, concurrency 1, on both trees: HEAD (e8784c668's test content, the same
  tests as d82f13a69: that commit only reworded the :943 note): tests 39, pass 39, fail 0, todo 0. BASE 0060fbd26 + this test file:
  tests 39, pass 39, fail 0, todo 0. The two plant reds a- named (:602, :849) are gone on both trees; no new red in that file.
- STILL RUNNING AT THE LINE (started before it; counts go to t-eng-bots31-late): castBots x40 AFTER (3-1's b64e88040 in a scratch
  worktree with this branch's two bot files copied in, `cmp` equal; `GEN2_DRAFT=3-1 npx tsx tools/inspect/castBots.ts --stage 3-1 --seeds
  1-40 --bots child,middle,expert --setting both --par 2`, started 11:56 AM ET); the CI tool line (gates.yml:157 verbatim, started
  12:05 PM ET).
- NOT RUN by me (a-'s, still owed by its late branch, or the next box): the suite in 3 shards, lockall --layouts 16, the other 15 dark
  files on both trees, castBots.test and tierBots on this head. What this box changed cannot move them: `git diff --stat 0060fbd26 HEAD
  -- src` names only src/game/gen2/darkBots.test.ts (a test; no game code, so every stage is byte-identical by construction, lockall NOT
  run), and no tools/ file changed since a-'s cef58fe2e (castBots.test 18/18 and tierBots 9/9 there, a-'s counts).
- BEFORE (TAIL-31-b, b64e88040, the base bots; a-'s table): child N 3/40 (37 rescued runs, 163 rescues, 55 lives pit), child E 0/40 (40,
  218, 0), middle N 0/40 (40, 253, 33 pit), middle E 0/40 (40, 268, 0), expert N 0/40 (40, 258, 32 pit). AFTER: late.

## Polish check
No screen changed (tests only). What I checked as a player would see it: the found :602 place is a real stand on roll 3 of the toy
(the planted child stands 'in a dip 287 px deep' for 8 s+), and the unplanted child crosses it to the shrine.

## Learned
- A plant pinned to a roll's place dies every time the bots get better; a search by the stuck line's own fields (`dip`) and the read
  finds the shape wherever the bots now meet it, and fails loudly (a named assert) if no roll has it.
- When the bots get good enough that no roll holds a fault's shape, build the shape (a toy) and take its timing from the bot's OWN
  run (the planted give-up moment), not from a constant copied out of the bot.

## Lessons applied
D15/D59 (the plant RED with the fault, GREEN without, each run), D151 (no roll number: a search by shape, or a toy), D168 (the whole
test file run on both trees), D92, D170, CI #93 (every claim with its counts line or marked NOT run).

## LATE (after the line; stamped Mon 11/30 12:19 PM ET)
- The CI tool line (gates.yml:157 verbatim) on a605804ff's tree (tools/ identical to cef58fe2e): tests 357, pass 356, fail 0,
  cancelled 0, skipped 0, todo 1 (the known 'chase bots (OPEN, todo): the CHILD bot on Normal reaches the fork' # TODO). Exit 0.
- castBots x40 AFTER: STOPPED by me unfinished (no rows): ENG-BOTS31-a's t-eng-bots31-late (2917eb175) pushed the same run finished
  (castbots-3-1-after-cef58fe2e.jsonl, 200 rows), and `git diff --stat cef58fe2e HEAD -- tools src` names only darkBots.test.ts, so
  the bots are byte-identical and the seeded runs replay exactly. Its table (a-'s, BEFORE -> AFTER): child N 3/40 -> 7/40 (lives 55 ->
  4 pit), child E 0 -> 12/40, middle N 0 -> 8/40 (33 -> 2 pit), middle E 0 -> 8/40, expert N 0 -> 4/40 (32 -> 2 pit); rescues 163/218/
  253/268/258 -> 71/68/62/81/73; wall-turn stalls 42/51/111/116/104 -> 0. Still 4-12/40: 3-1 is far from the bar.
- a-'s other late gates on cef58fe2e: importer files 318/314/2 fail (darkBots :602 :849, now re-pinned here: 39/39 on both trees),
  2 todo; lockall --check 102/102 unchanged; the 16 dark files 100/14 on both trees, the 14 identical (stumps 1, support 1, validate 5,
  world1 7: inherited). The suite's 3 shards: a- says pending (its next late commit); NOT run by me.
- NOT FROZEN until the 3 shards' totals are in for a tree that holds this test file (src differs from cef58fe2e only by it).
