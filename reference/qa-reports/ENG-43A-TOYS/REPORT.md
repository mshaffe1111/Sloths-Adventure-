# ENG-43A-toys: World 4's pieces with no stage, on one toy (code head 5008aae64, base d3f0aa8e8)

**Why** (the lead, 4:52 PM ET on 12-15; DIRECT-43, 4:22 PM): the new hand-made 4-3 lays none of four World 4 pieces any more. So four
w4Runtime.test.ts tests can no longer find a subject:
- #3, a plugged fall's pool;
- #4, pouring water. By property it lands on 4-8's first fall, where the test's own geometry, the "outside" spot 160 px before the fall,
  no longer opens the leaf;
- #5, a surging fall with no plug;
- #7, the thief.

## The toy: 4-35, `window.__play('4-35')`, DEV only, in no world's list (direct/fallsHarness.ts)
On World 4's own config (4-1's look). No row lays a fall, a boulder plug, a pool or a monkey, so they are the toy's own:
`fallsToyW4`, laid after its rows by `DirectLevel.w4` (lay.ts `withToyW4`). Both the registry and threadFixtureStage apply it, so the
page and the tests build the same toy. Along the row:
- **T, the thief** (x 420, on the floor): a capuchin by a petal, with posts at x 760 and 980.
- **A, the plugged fall:**
  - a step (y 800), then a shelf (y 700) with a boulder (4-3's 96x88) to push into the channel at x 1700;
  - the fall it plugs pours off the shelf (260 wide, to the floor);
  - its pool's log (x 2000, 170 wide) rides at 150 over the floor and sinks to 30 over it as the pool drains.
- **B, the surge** (x 2600, 200 wide): pours 2 s, eases 0.8 s, quiet 2 s.
- **The shrine** at x 2950.
- **C, the pouring fall**, past the shrine and out of his way (a fall that always pours is a wall of water): x 3300, 500 wide (4-3's
  width), top 480. It is FIRST in the falls list, so a test that asks for "a fall with no veil and no surge" finds it. There is open air
  in it and 160 px before it.

**The toy id for DIRECT-43 to re-point the four tests to: `4-35`** (`FALLS_TOY`, direct/fallsHarness.ts). Each test's own selection
finds its subject there unchanged:
- `w4.pools[0]`;
- `falls.findIndex(!veil && !surge)`, which is the pouring fall;
- `falls.findIndex(surge && !plug)`;
- `monkeys.findIndex(job === 'thief')`.

Register the toy the way fallsToy.test.ts does: `DIRECT_LEVELS[FALLS_TOY] = { id, layouts, w4: fallsToyW4 }` inside
`withFixtureConfig(threadFixtureLevel(FALLS_TOY), …)`.

## The thief: NOT retired, and why (the lead had said yes at 4:59 PM)
- **The first fact held:** only the generated 4-3 lays a thief (protoStage plan '4-3', then w4Stage43.ts:433 and :517). lay.ts has no
  monkey row, and gen2's World 4 mix has no thief.
- **The wall:** three of its poses (`w4-props#capFists`, `#capHoldPetal`, `#capRunPetal`) are packed on World 4's props sheet. Nothing
  else draws them (capSitBranch is also the trader's, puzzlePlay.ts:2779). With the thief gone they would be undrawn, and
  artUse.test.ts fails: "every packed piece is drawn, or on the reasoned allow-list (which only shrinks)".
- **Not a way out:** adding them to that list (law 5: a known list only shrinks; law 22: never change a rule to get around a defect).
- **Retiring for real** means repacking the props sheet, which is an art job.
- **So** the thief stays in the game and goes on the toy, as the lead's own instruction allows for "if something can lay it". Its
  retirement is CARRIED until a props repack is planned. The list of what goes when it is:
  - capuchin.ts: the thief job, `path`, CAP.snatch/tease/catch*/wait, CapState.post/carrying, the flee/tease/dropped modes, `caught`
    and `stepThief`;
  - W4Play: its thief branch, and drawMonkey's flee/tease poses;
  - w4Stage43: its two thief monkeys and their two hints;
  - dotTips: 'hint.4-3.thiefWarn', 'w4.thief', 'hint.4-3.monkey';
  - dotLinesData: the three rows;
  - the tests: w4Runtime #7, five capuchin tests, one w4Play test;
  - the three poses, repacked off the sheet.

## The proof (paths under reference/qa-reports/ENG-43A-TOYS/)
| Check | Result | Log |
|---|---|---|
| touched (96 files, 2 chunks) | **96 files, 861 tests: 861 pass, 0 fail, 0 todo** (chunks of 440 and 421; each `# fail 0`, `EXIT 0`) | touched-5008aae64.txt |
| lock --layouts 16 vs the integration head's own record | **102/102 stages unchanged**, EXIT 0 (3264 builds). Nothing was retired, so 4-3 is unchanged too. | lock-5008aae64.txt |
| RED/GREEN (fallsToy.test.ts, 5 tests) | RED on the base: the head's test file cannot load, because direct/fallsHarness.ts does not exist there (`# fail 1`). GREEN on the head: `# pass 5 # fail 0` | toys-redgreen.txt |
| plant 1: the registry not laying a toy's World 4 pieces | bites: `# pass 1 # fail 4`. The four running tests (#3, #4, #5, #7) lose their subjects. Test 1 still passes because it builds through the page's own path (threadFixtureStage), which this plant leaves alone. | toys-redgreen.txt |
| plant 2: the pouring fall no longer first | bites: `# pass 3 # fail 2`. The lay test and pouring water fail, because the test's own selection (`!veil && !surge`) then lands on the plug. The first try's search text did not match: its guard printed PLANT NOT APPLIED, it ran unplanted (5/5), and it was not counted. The fixed plant, run again at 5:17 PM, is in the same log. | toys-redgreen.txt |

fallsToy.test.ts runs w4Runtime's own four checks on 4-35, word for word: the plugged fall, pouring water, the surge and the thief. It
also checks that the toy lays and that the level check passes it, on both settings.

## Method used
reference/methods/stage-piece.md, with the toy built on frondHarness.ts's DEV-only pattern (a toy id, in no world's list, built by the
thread fixture on the page and by the registry in node tests).

## Lessons applied
- **Check the fact before acting.**
  - Before deleting the thief, I checked every place that could lay it: lay.ts rows, gen2 mixes, protoStage plans.
  - Then I checked what its removal would break: artUse.test.ts and its three packed poses.
  - That is what stopped a retirement that would have turned a gate red.
- **Never change a rule to get around a defect (law 22), and a known list only shrinks (law 5).** artUse's allow-list was not grown to
  let the thief go.
- **A gate must call the same code the screen calls (D19).** The toy's World 4 pieces are laid by one hook, `withToyW4`, which both
  the page (threadFixtureStage) and the node registry call. The test runs w4Runtime's real checks on the real lay.
- **A plant must be proven applied.** Both plants print "PLANT NOT APPLIED" when their diff is empty. That guard caught plant 2's
  first try, which ran unplanted. Without the guard, a 5/5 run would have looked like a plant that does not bite. It was fixed and run
  again.

## Polish check
4-35 is a DEV toy: in no world's list, never on a player's screen. Its falls, pool, boulder, log and thief are the game's own pieces
with their own art. No look changed, so there are no stills; the lock shows every shipped stage unchanged.

## Method update (proposed)
- stage-piece.md: "World 4's falls, pools and monkeys have no lay row. A toy that needs them gives them through `DirectLevel.w4`
  (lay.ts `withToyW4`)."
- Also: "before retiring a piece, check artUse.test.ts for art only it draws. If there is any, the retirement waits for a sheet repack,
  and the piece moves to a toy."

Written 5:18 PM ET on 12-15.
