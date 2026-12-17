# ENG-48E: parts 2-5 of eng-48c.txt (DIRECT-48's named reds on 4-8, and the veil's new words)

Base f5787fc93 (origin/t-eng-48b at the brief's hash; the branch's own head 7b5a3ce81 is three [skip ci] commits on). Branch t-eng-48e.
Code head **8fa56b976**. Scratch merge for 4-8 itself: t-direct-48 **f35fbfd8e** + t-eng-48e (merge commit 41c36e2d3, local only).
Started Thu Dec 17 17:00:18 EST 2026 (date).

**Merge note for DIRECT-48:** `src/game/w4Runtime.test.ts` conflicts (both branches edited the freed-chick test; this job deletes it).
Resolution: take t-eng-48e's file whole (it already carries direct-48's `generateAllLevels` import). Everything else merges clean.

## What changed
- **Part 2** `src/game/w4Runtime.test.ts:304-375`: the hint test reads every World 4 stage the game lists (`W4_STAGES`, no ids; it was
  '4-1'..'4-8' by hand). A piece counts as explained by a laid hint before it (as before) OR by the kit's own lesson as the game says it
  (`kitSays`, :313): he stands on the floor where he meets the piece in the running game, on a fresh device and session, and the line
  must reach Dot's page on Tips and on Help (`RealPlay.shows`). That is how 4-8's gatekeepers are taught (W4Host.tip `must`).
  Found on the way: the kit's side run must forget the session's heard tips (`forgetSent`) or the main run's laid "That collar." is
  swallowed as already heard (tipMemory's session map).
- **Part 3** the old nests piece retired whole: `src/game/w4Nests.ts` deleted; `protoStage.ts` the old 4-8 proto plan (400 lines, the
  nests, its cages, its knot/fall/guard/trade puzzles) deleted; `engine.ts` the nests draw and the parent's tailwind (`windV += out.wind`)
  gone; `w4Play.ts` `cliffNests` and the `wind` return gone; the cage critter `'eaglet'` gone (`types.ts:603`, `riverArt.ts:896,905`,
  `engine.ts:4985` follow, `gen2/pipeline.ts:4069`, `tools/inspect/beats.ts:210`, `tools/art/shot-stage-art.mjs` nest shots).
  Tests of the retired plan: `w4Stage48.test.ts` deleted; the freed-chick test deleted; the old 4-8 rows dropped from `w4Puzzles.test.ts`
  (STAGES row + its real-engine trade test), `w4Water.test.ts` (STAGES row), `w4RealReach.test.ts` (default list), all of which built
  `buildProtoStage(..'4-8')` directly; `gen2/designedCage.test.ts:41` drops its `!== 'eaglet'` (the value no longer exists).
  New check `w4Runtime.test.ts:378`: every cage a World 4 stage lays holds a little one that follows him, and no stage lays cliff nests.
  (4-6's eaglets in their nests, `w4.nests`, are another piece and stay.)
- **Part 4** `src/game/pieces/notchPiece.ts:35`: the numerals in `FONT_DISPLAY` 400 (was Georgia). I tried `FONT_UI` first: Outfit's I is
  a plain bar, III read as tally slots; the display face's slab-footed I keeps the Roman read (stills below).
- **Part 5** `src/game/w4Play.ts:461` and `src/game/dotLinesData.ts:344`: "Behind falling water, nobody can see you. Wait here."
  **On the base the row's new-look text was `null` (= cut: the veil line was never said on any setting).** The row now carries the new
  words in both columns; the line shows on Tips and Help (test `w4Runtime.test.ts:388`).

## Proof (logs in logs/ unless named)
| bar item | counts line | log |
|---|---|---|
| 2+3 red on t-direct-48 f35fbfd8e (w4Runtime) | tests 16, pass 14, fail 2: freed chick throws; "4-8: nothing says monkey..." | p2p3-red-w4Runtime-on-direct48-f35fbfd8e.txt |
| World 4 set on f35fbfd8e alone (31 files) | tests 214, pass 209, fail 5 (fonts, trade 4-8, realReach 4-8, freed chick, Dot-explains) | w4set-on-direct48-f35fbfd8e.txt |
| World 4 set on the scratch merge (31 files) | tests 213, pass 213, fail 0 | w4set-on-merge.txt |
| tsc on the merge | EXIT 0 | tsc-merge.txt |
| 2 plant: kit's keeper tip silenced, on the merge | tests 15, pass 14, fail 1: "4-8: nothing says monkey|lookout|guard|capuchin" | p2-plant-keeper-silent-on-merge.txt |
| 3 red on f5787fc93 / green on head | fail 1 ("4-8: eaglet at 1422, ..."), then pass 1 | p3-red-base.txt, p3-green-head.txt |
| 3 plant: old protoStage + w4Nests back on the head | fail 1 "4-8: a cage with no little one to follow him" | p3-plant-oldnests-back.txt |
| 4 red on f5787fc93 / green on 8fa56b976 | fonts fail 1 "notchPiece.ts: a retired face"; then fonts+notchRow 5/5 | p4-red-base.txt, p4-green-head.txt |
| 5 red on base / green / plant (row cut) | expected words vs "Behind the water nobody..."; pass 1; plant fail 1 "they reach her page" | p5-*.txt |
| touched (472 files, on 2faea3336) | **PARTIAL** at 18:16:19 EST: 1743 ok, 1 not ok = the known TODO R-165.312 (ENG-48B's 1 todo), 0 fail; still running at my hard stop, no EXIT line | touched-2faea3336-PARTIAL.txt |
| lock 16 layouts, record f5787fc93, check 8fa56b976 | `lock: 101/102 stages unchanged`, 4-8 moved (every part): the retired proto plan, intended | lock-record-base-f5787fc93.txt, lock-check-head-8fa56b976-vs-f5787fc93.txt |
| lock 16 layouts, record t-direct-48 f35fbfd8e, check merge cfd81a4e9 (f35fbfd8e + 8fa56b976) | `lock: 102/102 stages unchanged`, EXIT 0 | lock-record-direct48-f35fbfd8e.txt, lock-check-merge-cfd81a4e9-vs-f35fbfd8e.txt |

Stills (real game, toy 4-65, Normal, 390x844 and 844x390 at 2x): stills-notch/before-f5787fc93/, stills-notch/after-8fa56b976/.

## Found, not mine
- The old 4-8 is the base's 4-8: on t-eng-48e ALONE, tests that play 4-8 by id go red until DIRECT-48's merge (listed in the touched log);
  on the merge the World 4 set is 213/213. The lock base->head names 4-8 moved (intended: its data retired).
- The painted netting (`stageArtData.ts` netWhole/netTorn, `boss1010Data.ts` netTorn) and its draw `stageArt.ts drawNetArt` stay: with
  the draw removed artUse goes red (packed, never drawn). Retiring the frames is an art-sheet repack, the lead's call.
- The capuchin-trade room now has no stage (the kit room keeps its trade, kitStage.ts:269).

- **My slip:** the touched run ran in my scratch worktree at 2faea3336 while I switched that tree's notchPiece.ts (a face trial, then
  checkout of 8fa56b976) for the stills. Only notchPiece.ts differs; its two test files (fonts, notchRow) were rerun clean on 8fa56b976
  (5/5, p4-green-head.txt). The touched run is therefore not a clean run of one head; the release's full set must be.

## Learned
- A test that builds a second RealPlay inside another must clear tipMemory's session map (`forgetSent`) as well as localStorage.
- A dotLinesData row with `null` new text is a CUT line: changing an engine string's words is not enough to have it said.

## Hours and cost
Start Thu Dec 17 17:00:18 EST 2026, report pushed Thu Dec 17 18:16:32 EST 2026 (date): 1 h 16 against the 1 h budget, inside the 1 h 30 stop.
Cost: get_session gives no dollar figure; 112k tokens of context used at 17:55.
