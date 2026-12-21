# ENG-BREATH: the breathing rows read him where the live game does (padRide #27)

STATE: DONE (fix job and job 2). Nothing left running. Code head ba9799671 for REL-49; the 4-5 finding is for the lead to rule on.

Base release-0.10.17 a3606cc4f8b02d35fd189b888875ed57cb46aad5 (code head 86afcd6a7). Branch t-eng-breath. Fix commit 6f02fb938.
Lead's ruling at checkpoint 3 (5:44 PM ET message, read 5:45 PM): **A**, the fix stands (the live read; the toy untouched).

## What changed (file:line)
- `src/game/heroPoint.ts:25` **breathFrom** = `p.x + p.width / 2`, beside heroMid, with a comment saying why: it is the live game's read
  (main c5c433d56 engine.ts:2157 and :7285), BREATH_AIM's near 100 px / lead 0.1 s were proven on it, and moved onto his middle the toy went 26/27.
- `src/game/engine.ts:2197` noteArrivals and `:7367` aimBreaths read `breathFrom` (were `heroMid`, ENG-W4MID). Nothing else in engine.ts changed.
- `src/game/heroMidRead.test.ts` taught the exception: test 2 pins the aim's soonest to `(mark - breathFrom) / maxRun` on the real engine on 2-2;
  test 3 (new) pins the arrival point: with his middle 12 px short of the mark (x + width / 2 10 px past it) the row is noted arrived after
  one frame; test 4 (new) lists the two breathFrom readers by name and fails on any other engine.ts reader of it.
- `src/game/heroMidRead.test.ts` (the audit, the lead's accepted proposal 5:54 PM): test 6 pins findTarget's found-or-not for every decision
  topic (trunk, vine, rope, log, foe, ledge) the same from his middle and from px + pw / 2, on the real engine's view of 1-7, 3-4, 5-4 and
  8-5 (picked by `logs/tools/topicprobe.test.ts`, log `logs/repro/topicprobe-raw.txt`), every 157 px and 11 px either side of every vine,
  foe and rope end; test 7 lists every findTarget caller in src/ and tools/ by its line as decides or draws, and fails on a new caller or on
  gap/water in a decision's topics (gap and water are the only cases whose filter reads cx). The header names findTarget. No code reverted.

## Found (first, for ENG-WATCH: the lead's word)
**The true-middle read is self-consistent but is not the live game's play.** `logs/repro/padRide-diag.diff`: the base engine UNCHANGED, only the
toy's stop line moved from `e.player.x + e.player.width / 2 < mark` to `e.player.x < mark`:

| run (tools/inspect/padRide.test.ts alone) | counts | log |
|---|---|---|
| base a3606cc4f | `# pass 26` `# fail 1` (#27: 'wait 0.9 try 1-5: off 1.01 s in', 'wait 1.9 try 0-5: warn 0.21 s in') | logs/repro/padRide-base.txt |
| main c5c433d56 (live) | `# pass 27` `# fail 0` | logs/repro/padRide-main.txt |
| head 6f02fb938 (the fix) | `# pass 27` `# fail 0` | logs/repro/padRide-head.txt |
| DIAG: base engine, toy stops him at his middle | `# pass 27` `# fail 0` | logs/repro/padRide-diag.txt |

Why the base is red: the toy stops him when x + 22 reaches the mark; the base engine notes arrival only at x = mark, so it never sees him
arrive, `late` is never recorded, every try is aimed at the soonest (wait 0 passes, wait 0.9 is 0.9 s off, wait 1.9 a breath out).
Why that is still not "the toy is stale": in real play the aim itself moves. From his middle, soonest is 22 / 285 = 0.077 s longer, so
every row rises 0.077 s later against where he physically is, on a lead of 0.1 s proven on the live read. Moving the read and keeping the
same play would need near 122 px (a re-tune the ruling forbids). The design question (should the breath watch read his middle, with near
and lead re-proven) belongs to the job that settles every "where is he" read (ENG-WATCH).

**4-5's castBots moves on the release line, and it is the BOT, not the game (job 2, the lead 6:18 PM):** 3 Easy rows, time only, all PASS.
- Child easy 37 steers (main 151.8 / moved 158.8 s). The 4-7 line's base f0aef5788 151.8, its code head 7bc5507ad 158.8. A plain
  first-parent bisect was INVALID (the line's older first-parent history is release-0.10.15-era World 4: 4-5 gives 297.9 / 276.5 s or no
  row; `logs/bisect47/steps-bisect1-invalid.txt`). Among the 50 first-parent commits that contain f0aef5788: FIRST MOVED **3750281d8**
  "DIRECT-47B merge (c): ENG-BOTS1 job 6 55d489812" (158.8; its first parent 27dcb7275 151.8). **55d489812** alone 158.8; ffac882c8 (ENG-BOTS1
  jobs 1-5, which main has) 151.8. f0aef5788..55d489812 changes only `tools/inspect/firsttimer.ts` and `src/game/botsLikePerson.test.ts`.
- One-change replay: the release head's game (6f02fb938) with ONLY `tools/inspect/firsttimer.ts` from main c5c433d56: 151.8 / 150.4 / 148.9 on
  all three rows = main exactly. 4-5's game is unchanged; nothing moves for a player.
- Where the 7 s go (`logs/tools/trace45.ts`, his place every 0.5 s, `logs/bisect47/trace45-{main,head}.txt`): the runs are the same to
  t 147.6 but for a 28 px lower arc at t 71.9-74.0 that rejoins. Then, jumping onto the last ledge (solid, x 16788-17570, y 280; shrine
  17270), main lands at x 16934; the new bot (job 6: "lets the leaf go over the floor he means to land on") lands 101 px shorter at 16833,
  near the ledge's front edge, stands 2 s, hops back left off it (to x ~16534, over the net knot at 16628), walks back, stands 1.5 s at 16951
  (main stood there 1.6 s at 16934) and reaches the shrine at 158.8 s. A bot's hesitation at a ledge's edge, not a wait, fall or new route.
- Judgement: landing short is what a child does; hopping back OFF the goal ledge and walking round again is not (nothing at its edge asks
  for it): a clumsier bot, an item for the bots' queue (ENG-BOTS1 job 6 at the last ledge), not for this release (the lead's ruling 6:34 PM).
- Other stages: the change is in the bot only, so it can re-score castBots wherever the bots are told of the leaf; no stage's play moves.
  ENG-FALLFRAME 903a777ac is not on this path; ENG-PERF47 b9b8e3103 is on the line after the first moved commit (not checked further).

**METHOD (for the engine card):** a castBots comparison across branches must hold the BOT fixed (the same `tools/inspect/firsttimer.ts` on
both sides, e.g. `git checkout <one side> -- tools/inspect/firsttimer.ts`), or it compares the game and the test player at once.

**The audit's item 2, corrected (my miss, corrected before a line was built):** I first named dotGuidePerch.ts findTarget (W4MID moved its
cx to his middle) as deciding play, from its callers alone. Its decision callers (the tip queue's `gone` on the page DotGuide.tsx:318 and in
the bots tools/inspect/firsttimer.ts:1115; the struggle help DotGuide.tsx:1674) read only whether a target is found, and for their topics
that never reads cx: cx only ranks candidates (drawn) and filters gap/water, which only drawing callers ask for. Now pinned (tests 6, 7).

## The bar
| bar item | counts line | log |
|---|---|---|
| padRide.test 27/27 | head 6f02fb938 `# pass 27` `# fail 0` `EXIT 0` | logs/repro/padRide-head.txt |
| heroMidRead gate green | head `# pass 5` `# fail 0` `EXIT 0` | logs/repro/heroMidRead-head.txt |
| heroMidRead red with the fix planted out (both readers back on heroMid, breathFrom kept) | `# pass 2` `# fail 3` `EXIT 1` (tests 2, 3 by behaviour, 4 by source) | logs/repro/heroMidRead-planted.txt |
| tsc | `npx tsc --noEmit -p .` printed nothing, `TSC 0`, at ba9799671 (and at each commit) | run in the tree, no log file |
| heroMidRead at ba9799671 (with the findTarget pins) | `# pass 7` `# fail 0` `EXIT 0` | logs/repro/heroMidRead-h5.txt |
| findTarget pin red, planted cx filter on trunk | `# pass 5` `# fail 1`: '1-7 x 19161 facing 1 trunk: from his middle true, from px + pw / 2 false' | logs/repro/heroMidRead-planted-findTarget.txt |
| caller pin red, planted 'gap' in firsttimer.ts GONE_TOPICS | `# pass 6` `# fail 1`: "GONE_TOPICS asks for gap or water" | logs/repro/heroMidRead-planted-gonegap.txt |
| every test file importing breathAim / heroPoint / the breath watch, each alone, at 6f02fb938 (engine src unchanged to the head) | barRows `# pass 8 # fail 0`; breathAim `# pass 3 # fail 0`; heroMidRead `# pass 5 # fail 0`; perchMid `# pass 4 # fail 0`; tempo `# pass 6 # fail 0`; padRide `# pass 27 # fail 0`. No red: none mine, no open fault, none inherited | logs/repro/set-*-head.txt, padRide-head.txt |
| the probe: live stages with breathing rows | `breathprobe.ts` (logs/tools/), every non-secret stage built as the game builds it, both settings, layouts 1-4, breathsAhead's own filter: **1 stage, 2-2** (4 rows, 10 pads) on main and on head. So the brief's "three stages" is one | logs/repro/breathprobe-{main,head}.txt |
| castBots 2-2 seeds 1-40 both settings, main c5c433d56 vs head 6f02fb938 | summary lines identical (every tier PASS 40/40; child normal 369.7 s / lives 107, middle normal 208.9 s / 73, expert normal 180.2 s / 38); rows `ROWS IDENTICAL 360/360` (sorted byte compare). No row moved, so no reader to trace | logs/repro/cast-2-2-{main,head}.{txt,jsonl} |
| castBots 4-5 seeds 1-40 both settings, main c5c433d56 vs head 6f02fb938 (the trip box, the lead's item 3) | every tier PASS 40/40, 0 lives, 0 hits on both. 3 of 360 rows moved, time only: child easy 37 151.8 -> 158.8 s, middle easy 34 148.9 -> 149.7, middle easy 4 150.4 -> 150.1 (summary child easy median 155.7 -> 156.1; middle easy 150.4 -> 150.3, min 148.9 -> 149.2). Normal identical | logs/cast45/cast-4-5-{main,head}.{txt,jsonl} |
| ...the 3 rows traced (one-reader replay, `logs/tools/rep45.sh`) | main 151.8 / 150.4 / 148.9; head 158.8 / 150.1 / 149.7 (controls = the full runs); head with ONLY the trip box switched back = head (not the trip box); W4MID base ef5b7fc68 = main; W4MID code head 2ea813937 = main (W4MID moves nothing here); REL-49 M1 0df436bba (the 4-7 line, first parent main) = head. **The move enters with the 4-7 line merge**, not with W4MID; not traced to a reader inside it (no budget) | logs/cast45/rep45-*.txt, *.jsonl |
| the lock vs 86afcd6a7 (lockall.ts --layouts 16: record on 86afcd6a7, check on head 6f02fb938; engine src = ba9799671) | record `lock: wrote 3264 builds of 102 stages` `EXIT 0`; check `lock: 102/102 stages unchanged` `EXIT 0` (the gen2 verdicts line is the known one) | logs/lock/lock-out-86afcd6a7.txt, lock-check-head-vs-86afcd6a7.txt |

## The audit: every reader ENG-W4MID moved (t-eng-w4mid 2b2428a60, code 2ea813937, base ef5b7fc68), lines on THIS base a3606cc4f
Labels are the heroMidRead gate's own header (base): the breath watch and the HUD point named first, the rest "drawn or heard, not played".
"Compared with live" asks: did any bot run compare this reader against the live game (main c5c433d56 or a live release)?

| file:line (base) | reader | label | decides play? | compared with the live game |
|---|---|---|---|---|
| engine.ts:753 | drum doubling (drumDoubled) | heard | no: sound.drumTick only | n/a (W4MID castBots 2-9 vs ef5b7fc68: equal counts) |
| engine.ts:1813 | heroScreenPoint (HUD pickup flight) | drawn | no | n/a |
| engine.ts:2196 | breath arrivals (noteArrivals) | decides play | YES | W4MID: castBots 2-2 vs its base ef5b7fc68, NOT live; it MOVED (Normal child/middle/expert lives and times). **Now back on the live read (this job)**; castBots 2-2 main vs head: identical, 360/360 rows |
| engine.ts:7366 | breath aim (aimBreaths) | decides play | YES | as above |
| engine.ts:7628 | water sign rattle (x, and feet y+48 -> y) | drawn | no: signRattle drawing only | n/a |
| engine.ts:7679 / :7684 | water drawn over him in a zone | drawn | no (no stage has water zones: W4MID REPORT) | n/a |
| engine.ts:8475 | off-screen thing marks | drawn | no | n/a |
| engine.ts:9981 | slide overlay | drawn | no | n/a |
| engine.ts:10104 / :10106 | Meeca's thought-box keep-out | drawn | no | n/a |
| dotGuidePerch.ts:103 | findTarget (cx = his middle) | "draw only" (W4MID's page list) | its cx moves only drawing: the decision callers (`gone` DotGuide.tsx:318 and firsttimer.ts:1115; struggle help DotGuide.tsx:1674) read found-or-not, which does not read cx for their topics | no run against live; the reason it cannot move a decision is now a test (heroMidRead 6, 7) with two plants; castBots 2-2 identical to live includes it |
| dotGuidePerch.ts:261 choosePerch, :482 pokeyRect, :604/:610/:615 landingRects, :672/:673 aheadZone, :733/:742/:751/:766 actionRects | Dot's perch and the boxes she keeps off | draw only | no: page layout only; no bot reads them (firsttimer imports findTarget only) | n/a |
| DotGuide.tsx:1296 | Dot's look toward him | draw only | no | n/a |
| seeThrough.ts:42 | HUD fade-under-him box | draw only | no | n/a |
| w4Net.ts tripBox / tripHazard (`him`), w4Play.ts knotHim (w4Play.ts:670) | Dot's trip hazard box starts beside him | W4MID: "the one play change" | YES (4-5's timed knot: whether a gust or rock pauses her trip) | W4MID: 4-5 vs ef5b7fc68 identical. This job: 4-5 main vs head moved 3 Easy rows, and the replay with the trip box switched back = head: the trip box moves none of them (see the bar) |
| w4Play.ts frondHim, dotAtKnot / dotBeside, drawSpotMark rim, the slit view's left edge | where Dot and the marks are drawn | draw only | no | n/a |

Named to the lead (checkpoint 4, 5:50 PM): findTarget (then corrected, 5:54 PM) and the 4-5 trip box (compared with ef5b7fc68 only; now castBots 4-5 main vs head, above).

## Learned
- A toy that measures "arrival" with its own copy of a reader goes red when the engine's reader moves, and the red does not by itself say
  which side is stale: run the toy once with its copy moved too (one line) before deciding.
- A reader list labelled by where a function is called from misses the second caller: findTarget was "draw only" for the perch and
  decides the tip queue in DotGuide and the bots. grep every caller before labelling.

## Hours and cost
Started 5:24 PM ET (get_session created_at), finished about 6:40 PM ET: about 1.3 h. Cost: get_session reports no dollar figure.
