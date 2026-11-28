# ENG-DARKW (R-165.597, R-165.598, 3-1's dark words): box 1

## EXACT NEXT STEP (stamped Sat 11-28 2:00 PM ET by `TZ=America/New_York date`; box 1's hand-over)
Branch t-eng-darkw-wip (safe-keep; never t-eng-w3 until the lead rules the moved rows). It holds the words change and B (R-165.598), with
t-eng-w3 dcccd1641 merged BY HASH (46106ac9c). NOT frozen. FIRST the zone-closeness fix (Unresolved: FOUND). A (R-165.597) NOT started.
1. A, the bot (tools/inspect/firsttimer.ts): startJump (:4513 on the wip) calls glowJump BEFORE the plan is drawn; glowJump (:3744) asks
   only a grounded press within GLOW_JUMP 200 px (:214). Build: after the plan is drawn (kind, hold, d2 at :4527-4535), fly the PLANNED
   jump from his own constants: vy -PHYS.jumpV at the press, then the bot's own hopFrame (firsttimer.ts:1094: takeOffStep, airStep, the
   cut PHYS.cutV after `hold`); at d2 the second press: vy = secondJumpV(vy, PHYS.doubleV * (1 + ASSIST.doubleJump * assist)) (physics.ts
   :137; engine.ts:2678, `assist` = the engine's assistNow() :7459, read via the bot's `this.e`); if that flight passes a glowRims rim (not runOff, dir his way, not given up) of the piece he
   stands on and sinks below its height past it (as RimWatch counts going over) with !glowGo(rim, DARK_AHEAD), the jump is not pressed:
   glowStop = { rim, since } and return {} (as glowJump). A flight that lands back on the piece or on higher ground is no going over.
   Planted toy first in src/game/gen2/darkBots.test.ts (lipToy :569 is the template): a tier bot pressed past GLOW_JUMP whose second press carries him over a sleeping
   rim, RED on the wip before the fix; a plant flag (as noAirStop) RED with the fix removed.
2. castBots 3-1 x40, child,middle,expert (expert Normal only), base dcccd1641 DONE (cast/rows-, sum-base-dcccd1641.*): pass child N 16
   E 2, middle N 9 E 1, expert N 10; unlit exactly middle Normal 30 and middle Easy 13 (box 2's rows reproduce). Fix head vs it: every moved row traced (rule 28); expected middle Easy 13
   and middle Normal 30 clear, nothing new unlit. Then lockall --check with the key-set diff (B is inside RimWatch only: no lay read).
3. Pre-freeze (D168) vs the landing base: tsc; generalitycheck; the whole files dark.test, darkBots.test, firsttimer.test, dotTips.test,
   playerText.test, plus every test importing firsttimer.ts / castBots.ts / dark.ts (D118). Freeze; hash to the lead for 6-shard tails;
   the CI tool line (gates.yml 'rolled') and tierBots. DEADLINE (packet step 4): if A is not frozen when box 2 starts, freeze the words
   alone (cherry-pick 39512843f + 8475ed985 onto t-eng-w3's head) and land it; A+B follow.
4. The base suite on 44e0bbbdb (step 0) was RUNNING at hand-over: /home/user/wt/logs/base-s{1,2,3}.log; its verdict goes below.

## Done-items (box 1)
- (1) the words: ZONE_LINE.darkStill = "Too dark? Stand still. The glowworms will wake." (dotTips.ts, the keeper's 3.dark.fallback,
  lines-3-1.md:68 on t-story 3557af5c; unchanged on the newest 71d7c56b); FIRST_OF keyed to its words -> 'dark' (Tips says it, D50);
  engine.ts's eng.glow.woke guide line REMOVED (the woke sound stays). playerText "the dark zone's words": RED on 44e0bbbdb
  (proof/words-red-44e0bbbdb.txt), GREEN (proof/words-green.txt). Commit 39512843f.
- (1b) "Never where 3-1.teach.still already played": dotTips `zoneLine(z, hints, played)`, called by the engine's zone loop: a zone line
  is not said where the stage's own teach (StageHint.teach) of the same FIRST_OF thing already played on this stage (tip memory);
  3-1.teach.still's words keyed FIRST_OF -> 'dark'. dotTips.test "a zone line is the fallback": RED on 44e0bbbdb, plant (the condition
  removed) RED on "the teach played on this stage: no fallback", GREEN (proof/fallback-*.txt). Commit 8475ed985.
- (3) B, R-165.598: RimWatch takes the stage's dark lights; a crossing's litAt is the earliest of the rim's light and any light reaching
  where he comes down (read at the crossing's own time), so a light that woke after he went is still dark. The 11-25 slide ruling and
  put() kept. dark.test "judged by the light he comes down in": RED on the base code (proof/measure-red-base.txt), GREEN with all 7
  RimWatch tests (proof/measure-green.txt). firsttimer.ts passes the dark zones' lights. Commit 4736e246f.
- On the wip: tsc 0; generalitycheck, roadmapcheck, timecheck, knowncheck PASS; whole dotTips.test + playerText.test 87/87.

## Polish check
No screen or art changed; Dot's words only (the keeper's). The bubble is not shot yet: next box, 3-1 at its dark zone, both ways up.

## Pushback
- protoStage.ts:2340/:2375 still hold "Too dark to see... Stand still and listen..." (the hand-built 3-1/3-2 hints) and dotLinesData's
  rows; the kit (t-kit-w3a) retires the rows; the proto hints are named here, not changed (outside the packet's two items): the lead's call.
- World 8 does not share darkStill: dotTips.test "World 8 does not share darkStill" (every World 8 stage, layouts 1-2, both settings:
  no dark zone with a sleeping light, zoneLine gives the fireflies' line) PASS, proof/w8-nodarkstill.txt.

## Suggestions: (kit lane) key 3-1.teach.puff's words in FIRST_OF to the puff's thing so a puff zone line falls back the same way.

## Unresolved
A (R-165.597) not built; castBots fix not run; lockall, pre-freeze, freeze, tails, landing: not done. FOUND (fix FIRST next box): RealPlay 3-1
says the fallback at 0.03 s, x 140 (proof/zlfirst-wip.txt; the old line the same on 44e0bbbdb): the first dark box starts 256 px right at
his height (proof/zbox-wip.txt), close by the 420 px rule, so it comes BEFORE the kit's arrival teach. Fix: zoneLine DEFERS (zoneHinted not
set) while a teach of the same thing ahead is unshown; planted first.
## Method update: a fallback line is tested as the code the engine calls (zoneLine), and its ORDER against the teach in RealPlay.

## Learned: diff every lane touching the same files first: the kit already retired the rows; tests sit mid-file so the kit's merge clean.
- A claim about where things lie is printed (zbox) before it is written: "nothing dark near" was wrong for 1 min. Lessons: LAWS 3 (the zone loop and dotGuideHelp read first); D50 (the new words keyed in FIRST_OF); D57; D59 (RUNNING named).

## Turnover note: engine-core.md not rewritten in box 1 (the successor's, with A).
