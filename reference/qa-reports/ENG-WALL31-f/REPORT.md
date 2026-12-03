# ENG-WALL31-f: R-165.690, seedlist --check names every refused listed roll by cause (the lead's note (1), FIRST)

Branch t-eng-wall31-f from origin/t-eng-wall31-e caeddf4da (code d581d2576 + the 0-edge toy 5dc57cc0d, both ACCEPTED). **The fix:
add94930b + 7b23fee56 (code) + 815ea5453 (the test's expectation, see (b))**. tools/ only: no edit to src/game/gen2/*.ts or engine.ts, so
D168 is not owed (the brief: "before the first push of ANY edit to src/game/gen2/*.ts or src/game/engine.ts"). Every run below read a clean,
frozen worktree (chattr -R +i on src and tools), never the tree I edit.

## EXACT NEXT STEP

(stamped Thu Dec  3 16:42:20 EST 2026 by `TZ=America/New_York date`)

This box: R-165.690 done and proven (the lead's note (1)); the lead's three asks on the kit-merge resolution answered in (d) and (e).
Nothing of steps (3)-(5) was started. The next WALL box, in the lead's order:
 1. **The 12-04 batch takes tools/engine/seedlist.ts with the kit's resolution exactly as (a) names it** (imports union; the kit's
    `finishLines([...kept], ...)`): the batch's seedlist --check on 3-1 must print the refused-by-cause line and reach its FAIL line,
    never a throw. A batch that merges t-kit-w3a and this line without the second hunk throws in the finish probe.
 2. **The finish probe by cause, seeds 1-200 (the lead's note (2)), read from (f)'s logs** (ENG-EASY31-c's bycause.mts: Normal built,
    its plan replayed on Easy, no list; mine 796e10c9e = kit + 0704b0021 vs fix b244e599a = kit + d581d2576): the two logs were still running at the box line (in this container; recorded in (f) when they end). Read their COUNTS and CAUSE lines; mine vs fix by roll and kind; any cause on the fix other than the band's ("a run end in the wrong-OPEN band") that mine does not have goes to the lead before landing. Early lines (seeds 1-~50) already show, on BOTH trees, Easy "blind running walk-off" / "blind drop" refusals (R-165.668, ENG-EASY31's fix is not on kit 708789804), and on the fix one Normal band throw and one Easy dark-rim error not yet matched against mine: judge them by seed when the logs end.
 3. **Flights (e's step 4) as written:** judge the 18 Normal / 5 Easy "another piece" landings one by one (ENG-WALL31-e
    logs/flymany-3-1-{normal,easy}-fix.txt); fix the probe's piece search to read the setting's stand-off from the engine (HANG.off on
    Easy / with the help; tower.ts or physics.ts file:line named in the probe), its own case = the L64 Easy trace (e's
    logs/fly-L64-easy-trace-fix.txt: grounded at frame 17, 14.8 px past the block's end), then re-fly all three settings.
 4. **L64 Easy upright still retaken (e's step 5)** with the camera settled after the placed start (never pinned): the slab's end and the
    gap in frame; dump beside it (feet, grounded, bough top, end x). **Feet = p.y (the lead's correction 12-03: every landing sets
    p.y = plat.y, engine.ts:2858/2917/2976; the head is drawn at p.y - p.height, 6681/8461; engine.ts:3391's y + height is the odd one
    out, being filed)**, within 2 px of the bough's top, grounded, settled by physics. The same for every flight dump in 3.

**Still running at the box line (in this container, recorded here when each ends):** 3-1 --check on b244e599a (d), the two bycause
logs (f), the lock on 815ea5453. If this report still shows a placeholder for one, that run is UNRUN: re-run it.

## (a) THE CHANGE (function table for the 12-04 batch; tools/engine/seedlist.ts is shared by every lane and every gate)

| file | function | change |
|---|---|---|
| tools/engine/listRules.ts | `listedBreaches` (new, exported, at the end) | the check's list pass: seedList.ts `seedListBreaches` over the whole list exactly as before; ONLY when that throws, every listed seed is judged again one by one (`seedListBreaches(cfg, kit, [seed], 0, its plan, also)`); a seed that throws is REFUSED, named on each setting its build throws on, and is a breach line `<id> seed <s> <setting>: refused: <the whole message>` (the check never passes on it, law 22); the list's two whole-list lines (under the minimum; a seed twice) judged here too on this path, in seedList.ts:261-262's words |
| tools/engine/listRules.ts | `refusalCause` (new) | the cause by KIND: for a tower refusal, the text after the LAST `UNMENDABLE` (tower.ts:808), its segments up to the first holding a number (or that segment's words before its number when only "tower" comes before it); any other throw: its class name and words up to the first number |
| tools/engine/listRules.ts | `refusedLine` (new) | `refused N of M listed: <cause> x k, ...` (N and k counted by seed); undefined when none |
| tools/engine/listRules.ts | imports | + `seedListBreaches` (seedList.ts), + `buildGen2Stage` (pipeline.ts), + `UNMENDABLE` (tower.ts) |
| tools/engine/seedlist.ts | the `--check` block | `seedListBreaches(...)` -> `listedBreaches(...)` (same arguments); the refused rolls print AT ONCE after it (count line + one line per roll and setting); `kept` = the listed seeds not refused; asPlayedBreaches and the verdicts loop judge `kept` (with no refusal `kept` is every listed seed, so the success path builds and prints exactly as before) |
| tools/engine/seedlist.ts | imports | + `listedBreaches`, `refusedLine`; - `seedListBreaches` (no longer read here) |
| tools/engine/seedlist.test.ts | test 13 (new, at the end) | the planted case (b) |

**The merge with the kit (KIT-W3a-at's t-kit-w3a 708789804) CONFLICTS in tools/engine/seedlist.ts, two hunks, both resolved on scratch
b244e599a (never pushed), the exact diff vs the kit in logs/kitmerge-seedlist-resolution-b244e599a.diff.txt:**
1. the imports: the union (the kit's `provenPlan` + this line's `listedBreaches`, `refusedLine`; `seedListBreaches` dropped).
2. the kit's finish probe (R-165.662, `finishLines`) sits right after asPlayedBreaches: it must judge `kept`, not `provenSeeds(id)`:
   `if (probesFinish(cfg)) b.push(...finishLines([...kept], (seed) => provenPlan(id, seed)));`. Without it the finish probe rebuilds a
   refused roll and THROWS (finishProbe.ts finishVerdict has no catch), so the check dies before its FAIL line. The 12-04 batch takes
   this resolution as written.

## (b) TEST FIRST: the planted refusal, RED on the base, GREEN on the fix (each alone, clean worktree)

The plant goes through the check's own path: the list's judge (`BuildRequest.also`, called INSIDE the build, pipeline.ts:5222 and
buildRolledOn's `req.also?.(n, 'normal')`) throws a real `TowerRefusal` with 3-1 L1 Normal's miss text on 1-1's 2nd listed seed's
Normal judging; seeds 1 and 3 run the real judge. (a) the base path (`seedListBreaches`) THROWS TowerRefusal at it (what --check did);
(b) `listedBreaches` names it by seed, setting and cause, the other two clean; (c) with no plant it returns exactly `seedListBreaches`'
lines and nothing refused, no count line; (d) the cause of the kit merge's wrapped Easy refusal and of a non-tower throw; (e) seedlist.ts
reads it.

| run | result | log |
|---|---|---|
| seedlist.test.ts alone on base caeddf4da (its test file = add94930b's) | **RED**: `tests 13, pass 12, fail 1`, `not ok 13`, `L.listedBreaches is not a function` AFTER assertion (a) passed (the plant reaches the build and the base path throws), EXIT 1 | logs/seedlist-test-RED-on-caeddf4da.txt |
| seedlist.test.ts alone on 7b23fee56 | `tests 13, pass 12, fail 1`: MY OWN expectation was wrong, not the fix: it named Normal only; the fix named the roll on BOTH settings, because Easy's build lays Normal's plan and judges it with the Normal judge first (pipeline.ts buildRolledOn, `const n = ... buildRolled({ ...req, difficulty: 'normal' })` then `req.also?.(n, 'normal')`), exactly as 3-1's "Normal's plan refused on Easy" (ENG-WALL31-e mine log). Corrected in 815ea5453 (two entries asserted, by setting; nothing loosened: the count by seed stays `refused 1 of 3`) | logs/superseded/seedlist-test-7b23fee56-FAIL-1-my-own-expectation-named-normal-only-corrected.txt |
| seedlist.test.ts alone on 815ea5453 | **GREEN**: `tests 13, pass 13, fail 0, todo 0`, EXIT 0 (the 12 existing cases all pass) | logs/seedlist-test-GREEN-815ea5453.txt |
| src/game/ciTests.test.ts alone on 815ea5453 | `tests 4, pass 4, fail 0`, EXIT 0 | logs/ciTests-815ea5453.txt |
| tsc (`npx tsc --noEmit -p .`) on 7b23fee56 | no output, EXIT 0. **Named:** the repo's tsconfig excludes tools/ (only files a src test imports, like listRules.ts, are checked); seedlist.ts is NOT type-checked by it. A tsconfig that includes the three files shows 15 errors in them on this tree and 15 on the kit merge, all no-node-typings cascades (TS7006 on `l` in old tests, TS18048 `row` at the top), none in the new lines | (inline) |
| generalitycheck on 7b23fee56 | PASS | (inline) |

## (c) THE SUCCESS PATH IS UNCHANGED (the gate every shipped list runs through)

`git diff 7b23fee56 815ea5453 -- tools/engine/seedlist.ts tools/engine/listRules.ts`: 0 lines (815ea5453 changes only the test), so the
runs on 7b23fee56 are the head's code.

| run | base caeddf4da | fix 7b23fee56 | diff of the logs (header line aside) |
|---|---|---|---|
| `npx tsx tools/engine/seedlist.ts 1-1 --check` (CI's) | `the verdicts refuse 0 of 161 listed seeds`, `seedlist 1-1: PASS (161 seeds, each clean on both settings)`, EXIT 0 (the re-run, frozen wt-base) | on **815ea5453** (frozen wt-fixh; = 7b23fee56's code): `the verdicts refuse 0 of 161 listed seeds`, `seedlist 1-1: PASS (161 seeds, each clean on both settings)`, EXIT 0 | **identical** |
| `npx tsx tools/engine/seedlist.ts 2-2 --check` | `the verdicts refuse 0 of 100 listed seeds`, `PASS (100 seeds, ...)`, EXIT 0 | the same two lines, EXIT 0 | **identical** |

Logs: logs/seedlist-{1-1,2-2}-check-base-caeddf4da.txt, logs/seedlist-1-1-check-fix-815ea5453.txt, logs/seedlist-2-2-check-fix-7b23fee56.txt.
The first base 1-1 log printed the same two lines but no `EXIT` line (its wrapper shell was ended by the tool): not counted, kept in
logs/superseded/, re-run. The first fix 1-1 ran in the edited tree: killed, not counted (Learned). seedlist.test.ts's 12 existing
cases all pass on the fix (the GREEN run above).

## (d) THE KNOWN FAILING TREE: 3-1 on the kit merge (kit 708789804 + the fix, b244e599a; tower.ts = d581d2576, as e's 00e87741f)

RUNNING at the box line (started on frozen wt-kitfix2; recorded here when it ends). The lead's three asks are read from it: listed =
kept + refused (the count line `refused N of M listed`; the verdicts line `of <kept>`; the kit's finish-probe line `of <kept> listed
seeds`), EXIT 1 with every refused roll named by seed, setting and cause, and the finish probe's line covering every kept seed.

## (e) THE LEAD'S PLANT: a list whose ONLY bad roll is a refused one must still FAIL (scratch worktree, never pushed)

The plant (logs/plant-only-refused-2-2-scratch.diff.txt): listRules.ts listJudge throws a real TowerRefusal when it judges 2-2's 5th
listed seed; nothing else changed. 2-2's list is otherwise clean (its --check PASSES on base and fix, (c)).

| run | result | log |
|---|---|---|
| `seedlist.ts 2-2 --check` on scratch a8077b21f (815ea5453 + the plant) | `seedlist 2-2: refused 1 of 100 listed: unmendable miss: tower: a run end in the wrong-OPEN band x 1`, the roll named on each setting (`2-2 seed 5 normal: ...`, `2-2 seed 5 easy: ...`), then `seedlist 2-2: FAIL` with the two `refused:` breach lines (whole message), **EXIT 1**. listed 100 = kept 99 + refused 1 | logs/plant-only-refused-2-2-check-a8077b21f.txt |
| what the plant also showed | the verdicts line said `refuse 0 of 100 listed seeds` though it judged the 99 kept: a counter that did not count what it says. Fixed in d4497a5dd: `of ${kept.length}` plus `(the N refused above not judged again)` when any is refused; with none refused the line is byte-for-byte the old one | (inline) |
| the same plant on d4497a5dd (scratch 35c532b3c) | `seedlist 2-2: refused 1 of 100 listed: unmendable miss: tower: a run end in the wrong-OPEN band x 1`, named on normal and easy; **`the verdicts refuse 0 of 99 listed seeds (the 1 refused above not judged again)`**; `seedlist 2-2: FAIL` with both `refused:` lines; **EXIT 1**. listed 100 = kept 99 + refused 1, each number on its line | logs/plant-only-refused-2-2-check-35c532b3c.txt |
| `seedlist.ts 2-2 --check` on d4497a5dd (no plant) | `the verdicts refuse 0 of 100 listed seeds`, `PASS (100 seeds, ...)`, EXIT 0; **identical** to the base's log (header aside) | logs/seedlist-2-2-check-fix-d4497a5dd.txt |
| seedlist.test.ts alone on d4497a5dd | **GREEN**: `tests 13, pass 13, fail 0, todo 0`, EXIT 0 | logs/seedlist-test-GREEN-d4497a5dd.txt |

## THE LOCK

`npx tsx tools/engine/lockall.ts --layouts 16 --out logs/lock-fix-815ea5453.json --check <ENG-WALL31-a's
reference/qa-reports/ENG-WALL31-a/logs/lock-base-1451a3bfa.json>` on frozen wt-fixh 815ea5453 (`git diff 1451a3bfa HEAD --
tools/engine/lockall.ts`: 0 lines). This line changes tools/ only; src/ differs from e's d581d2576 by one test file
(towerBandEnds.test.ts, the 0-edge toy) that lockall never imports, and d4497a5dd changes only seedlist.ts's verdicts line, which
lockall never imports. Result: RUNNING at the box line (recorded here when it ends).

## (f) THE FINISH PROBE BY CAUSE (the lead's note (2)): seeds 1-200, no list, mine vs fix

ENG-EASY31-c's tools/bycause.mts (copied as is: reference/qa-reports/ENG-WALL31-f/bycause.mts): each seed's Normal built, its plan
replayed on Easy. Mine 796e10c9e = kit 708789804 + 0704b0021 (tower.ts = 2d0fa7435, as e's edbc0df62); fix b244e599a. __BYCAUSE__

## Polish check

No screen, still or clip changes in this box: the change is a gate tool's failure path (what the check prints when a listed roll is
refused). Its "screen" is the log a lane reads: each refused roll is one line with its seed, setting and cause by kind, and one count line
`refused N of M listed: <cause> x k`, printed BEFORE any later pass can rebuild a refused roll; then the FAIL list and EXIT 1. Looked at in
logs/seedlist-3-1-check-kitfix-b244e599a.txt (d). The L64 Easy upright retake (step 5) is NOT done this box: named in the next step.

## Learned

- A test's expectation about the engine is a claim like any other: I wrote "refused on Normal only" from the plant, not from the build;
  the first GREEN run showed Easy's build judges Normal's plan first (pipeline.ts buildRolledOn). Read the build path the plant runs
  through before writing what it should name.
- A tool's later passes must not re-walk what an earlier pass refused: the kit's finish probe has no catch, so a refusal named by the
  list pass would still kill the check one pass later. Print the names FIRST, then judge only what is kept.
- `npx tsc --noEmit -p .` does not cover tools/engine/seedlist.ts (tools/ is excluded; listRules.ts is checked only because a src test
  imports it): a merge with conflict markers in seedlist.ts passed it on my scratch tree. A resolved merge is grepped for markers before
  it is committed or read.
- **Owned (D115 shape, a 4th time):** my first fix-side 1-1 --check ran in the MAIN tree I edit: `cd <worktree> && nohup ... &` puts
  the cd in the backgrounded subshell, so the NEXT line's nohup started in the main tree. Found by listing each run's /proc/<pid>/cwd;
  killed by PID, no verdict taken (logs/superseded/seedlist-1-1-check-fix-7b23fee56-KILLED-ran-in-the-edited-tree.txt), re-run on frozen
  wt-fixh. The check that caught it: before reading any run's result, `readlink /proc/<pid>/cwd` for every running reader. Proposed for
  dispatch-packet.md D115: start every background run as `(cd <frozen tree> && nohup ... &)`, one subshell per run, then list the cwds.
- Lessons applied: D115/D131 (every run on a frozen, chattr'd worktree), D153/CI #93 (counts lines, EXIT n on every log), D59 (runs
  already started finish in this container), law 22 (a refusal is a breach line: never a pass), D167 (git diff on both revs before any
  'same' claim: 815ea5453's code = 7b23fee56's). LAWS.md and LESSONS.md read in full at the start of this box.

## Method update (proposed)

- gates.md, the seedlist --check gate: add "a listed roll whose build throws is refused by name (`refused N of M listed: <cause> x k`),
  every other listed roll still judged; EXIT 1". And: any pass added to --check after the list pass judges `kept`, never `provenSeeds`.
