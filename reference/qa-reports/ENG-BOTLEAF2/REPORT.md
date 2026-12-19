# ENG-BOTLEAF2: two bot-tool reds for REL-45's freeze, and 4-5's top-corner stall

Base release-0.10.15 aa00697df2ba5ac7ff9d9f1a2a9b46eb3a22a7a6. Branch t-eng-botleaf2. Code head 119c71fb3f33163da7c2c7dc491fd49dddfbf6e4.
Started 1:33 PM ET (clock). Bot and test files only (firsttimer.ts, netBot.ts, offWay.test.ts, netFarBots.test.ts). No stage, no words,
no game engine touched.

## (1) hopJudged "hung deck" (#41): a real bot fault, fixed in the bot
Cause (CHECKED, frame trace, long line A, kid Normal seed 2; knows [glide] alone reproduces it, [grab] or [punch] alone do not): after
the respawn on the deck one hop's target flicked back to line A's start (2388), which set his `way` to -1. On line A the route's rope points
lie 58 px under his hands, so firsttimer.ts's "the way on is below, close across: keep the way he was going" rule (dy > 40, |dx| < 120)
read true every frame while he hung. His target was 2580, to his right, but the stale way walked him 2,000 px back to x 608.
Fix: `SKILLS.ropeAlong` (firsttimer.ts:1263 doc, :4136-4141): that rule is not read while he hangs on a rope; along a rope the way is the
route's own x.

## (2) offWay #5 ("the bot reads no process in the browser"): the test's premise made explicit
The fall-back stall is the test's MEANS: the test guards the `process` read in that stall's note. With the cache filled inside the
fixture, taughtBefore('4-32') = [glide, grab, punch]. With the leaf the child rides up the 540 px wall ("shrine 66.7 0 []") and never reaches
the read. With knows [] (or [grab, punch]) he falls back 8 times as before ("fell back down from here 8 times"). Change (offWay.test.ts:127,
:137): the test's own firstTimer call passes `knows: []`, with a comment saying why. The assertion is unchanged. This is not a loosening: on
base the test was blind (the planted unguarded read passed it); now the plant is red.

## (3) 4-5 "on a trunk" at x 16788 (child Normal 28, middle Normal 30): fixed in the net bot
Cause (CHECKED, trace + engine read): the child came onto plat 20's top off the high line. One stale step left put him at its corner,
where netBot.ts (it runs before the bot each frame) took the net with Up. engine.ts:6390 vaults off a net's top only after netTravel > 4 px
(a grab at the top must not bounce him straight back). netBot pressed up+right at the top, with travel 0, for 20 s.
Fix: `NET_SKILL.climbFirst` (netBot.ts:34-36, :92): at a net's top with travel <= 4 he climbs down a step first, then up and over (the
engine's own rule, read by the bot). Only 4-5 has nets (checked every stage).

## Proof table (logs in reference/qa-reports/ENG-BOTLEAF2/logs/)
| Bar item | Counts line | Log |
|---|---|---|
| hopJudged hung deck: red base, green head, plant | base "# fail 1" (4 lines: "long line A: kid normal 2: went back to x 608 ...", "... ended shrine, 1 rescues", same kid easy 2); head "# pass 1"; plant ropeAlong off: the same 4 lines, "# fail 1" | session run |
| hopJudged.test.ts whole file at 76c7009e4 | "# pass 37 # fail 0" | touched-set-76c7009e4.txt |
| offWay #5: red base, green head, plant | base "# fail 1"; head offWay file "# pass 5 # fail 0"; plant (FT_BROKEN read unguarded) "it threw: Cannot read properties of undefined (reading 'env')", fail 1 | session run, touched-set-76c7009e4.txt |
| Net toy test (netFarBots.test.ts:35) | base code: "off the net onto the ledge ... ({"x":1000,"y":600,"climbing":true})" fail 1; head "# pass 1"; plant (climbFirst off) asserted red inside the test. netFarBots file at 119c71fb3: "# pass 7 # fail 0"; w4Runtime 15/0; firsttimer.test 27/0 | nettests.txt |
| castBots 4-4 seeds 1-12 both, every tier, base vs head 76c7009e4 | identical PASS lines (diff empty); every row 12/12 | cast-*-4-4.txt |
| castBots 4-5 seeds 1-12 both, every tier, base vs head 119c71fb3 | every row 12/12 on both; PASS lines identical | cast-base-4-5.txt, cast-head-4-5.txt |
| castBots 4-5 child + middle Normal seeds 13-40 | base "child normal PASS 27/28 ... rescued at: x 16788 (on a trunk) 1", "middle normal PASS 27/28 ... x 16788 (on a trunk) 1"; head both "PASS 28/28", no rescue | cast-*-4-5-cm.txt |
| Other rope stages (ropeAlong reads only while hanging), base vs head 76c7009e4 | 1-3, 2-2, 4-1 identical; 2-5 identical (the same rescues listed in another order); 3-2 identical but kid Normal median 145.8 -> 145.7 s. NOT RUN: 3-4, 3-5, 3-6, 3-7, 3-9, 8-2, 9-1, 9-5, 9-8, 10-1 (stopped to give the touched set the CPU) | cast-*.txt |
| Touched set (the 56 test files that import firsttimer.ts directly, each in its own process) | at 76c7009e4 all 56 rc=0, no red (hopJudged 37/0, offWay 5/0, tierBots 9/0, castBots 30/0); the net change's files at 119c71fb3: netFarBots 7/0, w4Runtime 15/0, firsttimer 27/0 (only 4-5 and net toys have nets) | touched-set-76c7009e4.txt, nettests-119c71fb3.txt |
| tsc | EXIT 0 at 119c71fb3 | |

## Found, not mine
- The rope stages listed NOT RUN above.
- 2-5's kid fails on base too (Normal 3/12, Easy 6/12, "a turtle near" rescues).

## Learned
- A rule that reads "the way on is below him" must say what "below" means on a rope: the route's rope points always lie under the hands.
- A bot layer that relies on an engine action (the net vault) must read the engine's own conditions for it (netTravel), or it can press
  forever.

## Hours and cost
1:33 PM to 2:14 PM ET (clock), 41 min. get_session gives no cost.
