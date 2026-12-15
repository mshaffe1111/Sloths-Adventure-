# ENG-43A-FINDS: a stage's finds, from every source the engine lays one (code head 7a063ebb3, base 5008aae64)

**Why** (the lead, 5:41 PM ET on 12-15; DIRECT-43 on t-direct-43): DIRECT-43's hand-made 4-3 gives World 4's note through its leaf, a
patience spot (`proto.w4.patience[i].find`, the ENG-43A find). It is not a find collectible. So two checks miss it:
- finds.test.ts:36, which counts `stage.collectibles` of type 'find' at :40 and :66, reads "4-3 hides exactly one find 0 !== 1";
- findsPlaced.test.ts:17, which counts the same at :34, reads "4-3 … 0 finds" on every layout.

## What changed (file:line on 7a063ebb3)
- **finds.ts:364 `stageFinds(stage)`.** Every find a stage lays, from every source the engine lays one:
  - a find to touch (a collectible of type 'find', returned as `c`);
  - a patience spot whose `find` is set (returned as `spot`, its index).
  It is found by property, never by a stage id.
- **stageGenerator.ts:3186 addFinds.** Its own rule, "place none where a spot gives the stage's find", now asks `stageFinds`. The engine
  and the two tests read ONE rule; before, it was a line in addFinds alone.
- **finds.test.ts:**
  - :42 counts with `stageFinds` (it was :40);
  - :80 counts with `stageFinds` (it was :66);
  - a spot's find keeps the same bar as a find to touch: it is a note, given by a bud with its words, on a reachable pad, more than
    320 px from the start and the exit (a find to touch keeps every check it had);
  - a new unit test of `stageFinds` itself.
- **findsPlaced.test.ts:35** counts with `stageFinds` (it was :34).

## The proof (paths under reference/qa-reports/ENG-43A-FINDS/)
| Check | Result | Log |
|---|---|---|
| tsc --noEmit | 0 errors | (run before the commit) |
| RED: DIRECT-43's head a4db1ed2 (the real 4-3) with its old tests | `# pass 5 # fail 2`: "4-3 hides exactly one find" and "4-3 normal layout 1..8: 0 finds" | finds-redgreen.txt |
| GREEN: a4db1ed2 with this head merged in (clean), the two files whole + patienceFind + findHints | `# pass 14 # fail 0` | finds-redgreen.txt |
| plant on that merge: stageFinds skips patience spots | bites: `# pass 8 # fail 4` (finds.test :36, the stageFinds unit test, findsPlaced, and patienceFind's addFinds test: a second find placed) | finds-redgreen.txt |
| the base 5008aae64 with the head's two test files | RED: `# fail 2`; `./finds.ts` does not export stageFinds | finds-redgreen.txt |
| GREEN: the head itself, the same four files | `# pass 14 # fail 0` | finds-redgreen.txt |
| plant on the head | bites: `# pass 9 # fail 2` (the stageFinds unit test, and patienceFind's addFinds test) | finds-redgreen.txt |
| touched (tools/team/touched.ts 5008aae64: 2 changed sources, 140 files, 3 chunks) | **140 files, 1274 tests: 1273 pass, 0 fail, 1 todo** (chunks of 629, 603 and 42; each `# fail 0`, `EXIT 0`). The todo is chaseBots' open one, on the base too | touched-7a063ebb3.txt |
| lock --layouts 16 | **102/102 stages unchanged**, EXIT 0 | lock-7a063ebb3.txt |

**The lock's record.** It checks against d3f0aa8e8's own record (lock-base-d3f0aa8e8.json, committed in ENG-43A-TOYS), not
5008aae64's. 5008aae64's lock proved 102/102 unchanged against that record, so the two hash the same. 5008aae64's own `--out` was lost:
the container was rebuilt between jobs (my branches, scratch files and node_modules went with it; origin held every commit).

## Method used
reference/methods/stage-piece.md. The rule moved into the engine first (the helper), then the checks read it.

## Lessons applied
- **A gate must call the same code the screen calls (D19).** addFinds and both tests read one helper, so the check cannot drift from
  what the engine lays.
- **Check the fact before acting.** The red is shown on the real 4-3 (DIRECT-43's head), not assumed from the message.
- **Never loosen a test.** A spot's find meets the same reachable, clear-of-start-and-exit bar as a find to touch, and a find to touch
  keeps every check.
- **A plant must be proven applied.** Both plants print "PLANT NOT APPLIED" if their diff is empty.

## Method update (proposed)
stage-piece.md: "a new way to lay a find (or any counted thing) adds itself to the one helper the engine and its checks read (finds.ts
stageFinds), never a second count."

Written 6:31 PM ET on 12-15.
