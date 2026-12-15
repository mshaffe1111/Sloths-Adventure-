# ENG-43A-find: a patience spot's find, kept silently as it opens (code head 8f0e4c1f0, base a20a39071)

**Why** (the lead, 3:26 PM ET on 12-15): DIRECT-43 laid World 4's note as a Keeper's Bell at Meeca's leaf, so its words showed twice:
read by Dot off the leaf, then again on the find's card (engine.ts touch-collect, then collectFind queueing the card).

**Where it lives:** t-eng-43a-find2, on top of the mist row (a20a39071). The first build, t-eng-43a-find at ac9fc3317 from f57c53649, is
superseded: I stopped its runs at 3:29 PM to keep the pieces on one line (pad, shade, mist row, find). The code is the same commit,
cherry-picked; the two conflicts in lay.ts (both added a PatienceRow field and a patienceFaults check) were resolved by keeping both. Its
test was then fixed so it does not lean on which stage is the note's home (below).

## What changed (file:line on 8f0e4c1f0)
- **`patience.ts:57`**: PatienceSpot.find, a find kept SILENTLY as the spot opens. **`lay.ts:72`**: PatienceRow.find. layPatience
  carries it onto the laid bud.
- **`lay.ts:1197` patienceFaults** refuses, each by name:
  - a find that is not a note of the level's world (it now takes the level's world);
  - a find given by anything but a bud;
  - a spot with no `say` (Dot must read the words, since no card does);
  - the same find also laid as a thing to touch (Beat.finds);
  - two spots giving one find (:1208).
- **`w4Play.ts:354`**: as the spot first opens (right after Dot reads its `say`), W4Play asks the host to keep its find (W4Host.keep,
  :137).
- **`engine.ts:1733` keepFindSilently** (the host's `keep`, :10716): onFind only, so the app keeps it in the satchel. There is no bell,
  no burst, no line, no score, and it is never queued for onFindShow, so no card.
- **`stageGenerator.ts:3186` addFinds** never places a find that a patience spot gives.

## The proof (paths under reference/qa-reports/ENG-43A-FIND2/)
| Check | Result | Log |
|---|---|---|
| touched (210 files, 4 chunks) | `# tests 473 # pass 473 # fail 0`, `# tests 393 # pass 392 # fail 0` (1 todo: tools/inspect/chaseBots.test.ts "chase bots (OPEN, todo)", unchanged since 11-15, on the base too), `# tests 414 # pass 414 # fail 0`, `# tests 394 # pass 394 # fail 0`, each EXIT 0 (210 `# file` lines) | touched-8f0e4c1f0.txt |
| lock --layouts 16 vs the base's own record | `lock: 102/102 stages unchanged`, 3264 builds, EXIT 0 | lock-8f0e4c1f0.txt |
| RED/GREEN (patienceFind.test.ts, 4 tests) | base `# pass 0 # fail 4`; head `# pass 4 # fail 0` | find-redgreen.txt |
| 4 plants, each checked applied | 4 of 4 RED (`# fail 2`, `# fail 2`, `# fail 1`, `# fail 1`); put back, 0 files changed | find-plants.txt |
| finds.ts from 6341276d1 laid over the head | `# pass 4 # fail 0` | find-finds6341.txt |

- **The tests** (patienceFind.test.ts):
  - the builder's check, each refusal by name;
  - addFinds never places a second copy, at the note's home stage as finds.ts says (findStage), and a stage with no spot giving it
    still gets its bell (the control);
  - the real engine, both settings: the leaf opens, Dot reads the note once, and onFind is called once with w4_note. onFindShow is never
    called, nothing waits in findsWaiting, and there is no bell in the stage, before or after he walks on to the shrine.
- **The plants:**
  1. the kept find also queued for a card -> the two real-engine tests;
  2. W4Play never keeping it -> the two real-engine tests;
  3. the check taking any find -> the check test;
  4. addFinds placing it again -> the generator test.
- **A miss of mine, caught:** in the first run (on ac9fc3317), plant 4's search text did not match the source, so it was never applied
  and its test ran unplanted (`# fail 0`). Every plant now prints `PLANT NOT APPLIED` if its edit did not land. The corrected plant bites.
- **finds.ts from the release line** (6341276d1: note home 4-3, keepsake 4-2): 4/4 pass. The first version of the generator test hard-coded
  4-2 as the note's home. It now reads `findStage(4, 'note')`, so it holds on either finds.ts.

## Not in this piece (the lead's rulings)
No finds.ts change: w4_note's home is already 4-3 on the release line, 6341276d1. No check that `say` equals the note's words: Dot's
line at the spot is the lead's.

## Lessons applied
- D19: the test uses the real engine and the real lay.
- Check the fact before acting: the 4-32 band, and w4_note's home stage.
- A plant must be proven applied, not assumed.

Written 4:36 PM ET.
