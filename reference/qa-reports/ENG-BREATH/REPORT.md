# ENG-BREATH: the breathing rows read him where the live game does (padRide #27)

STATE: __STATE__

Base release-0.10.17 a3606cc4f8b02d35fd189b888875ed57cb46aad5 (code head 86afcd6a7). Branch t-eng-breath. Fix commit 6f02fb938.
Lead's ruling at checkpoint 3 (5:44 PM ET message, read 5:45 PM): **A**, the fix stands (the live read; the toy untouched).

## What changed (file:line)
- `src/game/heroPoint.ts:25` **breathFrom** = `p.x + p.width / 2`, beside heroMid, with a comment saying why: it is the live game's read
  (main c5c433d56 engine.ts:2157 and :7285), BREATH_AIM's near 100 px / lead 0.1 s were proven on it, and moved onto his middle the toy went 26/27.
- `src/game/engine.ts:2197` noteArrivals and `:7367` aimBreaths read `breathFrom` (were `heroMid`, ENG-W4MID). Nothing else in engine.ts changed.
- `src/game/heroMidRead.test.ts` taught the exception: test 2 pins the aim's soonest to `(mark - breathFrom) / maxRun` on the real engine on 2-2;
  test 3 (new) pins the arrival point: with his middle 12 px short of the mark (x + width / 2 10 px past it) the row is noted arrived after
  one frame; test 4 (new) lists the two breathFrom readers by name and fails on any other engine.ts reader of it.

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

__FOUND_MORE__

## The bar
| bar item | counts line | log |
|---|---|---|
| padRide.test 27/27 | head 6f02fb938 `# pass 27` `# fail 0` `EXIT 0` | logs/repro/padRide-head.txt |
| heroMidRead gate green | head `# pass 5` `# fail 0` `EXIT 0` | logs/repro/heroMidRead-head.txt |
| heroMidRead red with the fix planted out (both readers back on heroMid, breathFrom kept) | `# pass 2` `# fail 3` `EXIT 1` (tests 2, 3 by behaviour, 4 by source) | logs/repro/heroMidRead-planted.txt |
| tsc | `npx tsc --noEmit -p .` printed nothing, exit 0 | __TSC__ |
__SET__
| the probe: live stages with breathing rows | `breathprobe.ts` (logs/tools/), every non-secret stage built as the game builds it, both settings, layouts 1-4, breathsAhead's own filter: **1 stage, 2-2** (4 rows, 10 pads) on main and on head. So the brief's "three stages" is one | logs/repro/breathprobe-{main,head}.txt |
__CAST__
__LOCK__

## The audit: every reader ENG-W4MID moved (t-eng-w4mid 2b2428a60, code 2ea813937, base ef5b7fc68), lines on THIS base a3606cc4f
Labels are the heroMidRead gate's own header (base): the breath watch and the HUD point named first, the rest "drawn or heard, not played".
"Compared with live" asks: did any bot run compare this reader against the live game (main c5c433d56 or a live release)?

| file:line (base) | reader | label | decides play? | compared with the live game |
|---|---|---|---|---|
| engine.ts:753 | drum doubling (drumDoubled) | heard | no: sound.drumTick only | n/a (W4MID castBots 2-9 vs ef5b7fc68: equal counts) |
| engine.ts:1813 | heroScreenPoint (HUD pickup flight) | drawn | no | n/a |
| engine.ts:2196 | breath arrivals (noteArrivals) | decides play | YES | W4MID: castBots 2-2 vs its base ef5b7fc68, NOT live; it MOVED (Normal child/middle/expert lives and times). **Now back on the live read (this job)**; __CAST_SHORT__ |
| engine.ts:7366 | breath aim (aimBreaths) | decides play | YES | as above |
| engine.ts:7628 | water sign rattle (x, and feet y+48 -> y) | drawn | no: signRattle drawing only | n/a |
| engine.ts:7679 / :7684 | water drawn over him in a zone | drawn | no (no stage has water zones: W4MID REPORT) | n/a |
| engine.ts:8475 | off-screen thing marks | drawn | no | n/a |
| engine.ts:9981 | slide overlay | drawn | no | n/a |
| engine.ts:10104 / :10106 | Meeca's thought-box keep-out | drawn | no | n/a |
| dotGuidePerch.ts:103 | **findTarget** (cx = his middle) | "draw only" (W4MID's page list) | **YES: wrongly labelled.** findTarget decides a tip's `gone` in the tip queue, on the page (DotGuide.tsx:318) and in the bots (tools/inspect/firsttimer.ts:1115), for topics trunk, vine, rope, log, foe: which of Dot's tips are dropped | **NONE against live.** Only incidentally inside W4MID's castBots 2-2 / 2-9 / 4-5 runs vs ef5b7fc68. Touches every stage that tips a trunk, vine, rope, log or foe |
| dotGuidePerch.ts:261 choosePerch, :482 pokeyRect, :604/:610/:615 landingRects, :672/:673 aheadZone, :733/:742/:751/:766 actionRects | Dot's perch and the boxes she keeps off | draw only | no: page layout only; no bot reads them (firsttimer imports findTarget only) | n/a |
| DotGuide.tsx:1296 | Dot's look toward him | draw only | no | n/a |
| seeThrough.ts:42 | HUD fade-under-him box | draw only | no | n/a |
| w4Net.ts tripBox / tripHazard (`him`), w4Play.ts knotHim | Dot's trip hazard box starts beside him | W4MID: "the one play change" | YES (4-5's timed knot: whether a gust or rock pauses her trip) | castBots 4-5 vs ef5b7fc68 identical (W4MID), NOT vs live main |
| w4Play.ts frondHim, dotAtKnot / dotBeside, drawSpotMark rim, the slit view's left edge | where Dot and the marks are drawn | draw only | no | n/a |

Named to the lead: findTarget (no run against live; most stages) and the 4-5 trip box (compared with ef5b7fc68 only).

## Learned
- A toy that measures "arrival" with its own copy of a reader goes red when the engine's reader moves, and the red does not by itself say
  which side is stale: run the toy once with its copy moved too (one line) before deciding.
- A reader list labelled by where a function is called from misses the second caller: findTarget was "draw only" for the perch and
  decides the tip queue in DotGuide and the bots. grep every caller before labelling.

## Hours and cost
__HOURS__
