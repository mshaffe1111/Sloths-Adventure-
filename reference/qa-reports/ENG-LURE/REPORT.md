# ENG-LURE (R-165.502 + R-165.527): REPORT, box 3 (hand-over, written Sat 11/28 1:02 PM ET; branch t-eng-lure-wip-c, NOT the shared branch, D117)

## EXACT NEXT STEP (box 4 starts here)
Base: `git fetch origin t-eng-lure-wip-c t-eng-w3 && git checkout -B t-eng-lure-wip-c origin/t-eng-lure-wip-c` (109087329 or later);
`npm ci --legacy-peer-deps` (background). **ReadNotifications FIRST: two asks to the lead are open (below).**
0. Step 0's full unit suite (the CLAUDE.md line, a frozen worktree on the BASE 9a60a27d, before box 3's changes) FINISHED past the line:
   4204 tests, 4195 pass, 6 FAIL, 3 todo (58 min). The 6 are all w3Lure.test.ts (2201-2206, 'no roll of 3-1's draft lays the call
   toy'), the red box 3 fixed at 280a28a3; the todos are known (R-165.312 and two others). The BASE lock on t-eng-w3 4f49571e0 also
   finished: 3264 builds of 102 stages, EXIT 0, committed as reference/qa-reports/ENG-LURE/lock-base-4f49571e0.json (f5d57807): use
   it as `--check` for the candidate's lock (`npx tsx tools/engine/lockall.ts --layouts 16 --check <that file>`) with the key-set diff.
1. THE COUNT RULE: GREEN in box 3 (e0c0c710 + this commit), NOT yet gated. Planted RED first (10908732, 53 s): seed 1 Normal 19/18,
   seed 3 Normal 19/18, Easy 18/12, 18/12, 17/12. ONE cause, both settings: pipeline.ts fillSockets called the purge's top-up BEFORE
   the `if (nodeAsks)` block, whose ask top-up then filled each dial's missing count on top (on Easy most dialled sockets drop, so the
   asks added about 6). Fix (granted): the call moved below that block (its `fixed` takes the asks' 'topup' fills for spacing) and
   topUpFoes' `need` = lay less EVERY animal standing (was: those at x <= lastX). After: "the purge's exact count" 6/6 rolls
   (18 Normal, 12 Easy) and R-165.527's test green (2/2). WHAT CAN MOVE: any stage whose budget fights for its goal (topUpFoes'
   first line), and above all one that also has node asks (the order). The lock decides: run it in box 4 (step 2) and trace each row.
   Dialled nodes SHORT of their dial (NOT ours; for the kit lane, R-165.593; the test prints them each run): X `Xl1&>:&ocelot*2`
   laid 1 on seeds 1, 2, 3 Normal; S `Sl1&<:&ocelot*3` laid 2 on seeds 2 and 3, Normal AND Easy.
1b. THE SPORE SPAN FLIP: GREEN in box 3 (granted: ours, whole game), NOT yet gated. pipeline.ts:3072 now lays
   `z.span && mirrored !== leftward ? { ...z, span: [1 - z.span[1], 1 - z.span[0]] } : z`. Planted RED first: the new
   src/game/gen2/lureBots.test.ts "the spore span flips with its section" (3-1's tower, seeds 1-3, lureHarness kitOf('3-1'); asserts the
   cloud covers the patch and at least one roll is flipped): RED 'seed 1: the patch at 956 is off its cloud 356-656'; after: 1/1, and
   w3Lure 6/6 (7/7 together, 11 s). tsc 0, generalitycheck PASS. No listed stage lays a spore `span` (opt-in, the toy only), so this
   can move no listed stage; the lock decides.
   NEXT (box 4): (i) pre-freeze (D168): tsc; generalitycheck; the WHOLE test file of every source changed vs t-eng-w3's tip
   (`git diff --name-only <tip> HEAD -- src tools`) plus every test file importing pipeline.ts, lureHarness.ts (heavy: split it, two
   heavy runs at most). (ii) the lock: base = t-eng-w3's tip (`--layouts 16 --out base.json`), `--check base.json` on the candidate,
   key-set diff; EXPECT moves on purge/gauntlet stages whose budget fights for its goal (the top-up order and need); trace each row
   (rule 28), castBots on every SHIPPED one that moves, against MAIN (D170, D132), and seedlist --check on each moved listed stage.
   The changed set vs 4f49571e0 is 17 files (castPlay, chimeArt, engine, gen2/{lureBots.test, lureHarness, lureLay(.test), pipeline,
   spore, types, worlds/w3, worlds/w3Level.test, worlds/w3Lure.test}, predators/{lure, ways, world3}, tools/engine/listRules): engine.ts
   and pipeline.ts are imported by almost every test, so the pre-freeze set IS the full unit suite (run it as the CLAUDE.md line, on
   the frozen candidate, in the background; box 3's step-0 suite ran on the BASE 9a60a27d, before these changes).
   (The BASE lock is done: step 0 above. If t-eng-w3 moves past 4f49571e0, record a new base lock on its new tip.)
   (iii) then the bot skills (box 2's step 1) in lureBots.test.ts beside the span toy, the stills, the gates, the landing.
2. Then box 2's steps 1-4 below (the bot skills on the lure toy, the stills harness, castBots if the lock moves a listed stage, the
   gates, landing). The toy is now on 3-2's LEVEL row (below), so the bot toys and the stills harness build 3-2's draft, not 3-1's.

## Done in box 3 (pushed to t-eng-lure-wip-c)
- Box 2's RED (w3Lure 6/6 fail after the tower merge) ROOT-CAUSED: on t-eng-w3 4f49571e0 3-1's down tower lays the toy LEFTWARD;
  pipeline.ts:3044/3049 flip a section's sockets and patch bounds when `mirrored !== leftward`, but pipeline.ts:3072
  `sporeZoneOn(shelf, z, srng)` lays the spore `span` UNFLIPPED (spore.ts:19-22). Probe seed 1 Normal: floor 256-1256, stone 1036 and
  patch 956 (flipped), cloud 356-656 (not), so the prowler's socket (t .62, flipped to 636) is in the cloud and foeInZone drops it.
  Not the tower's: any mirrored or leftward section with a spore `span` (KIT-W3b's lure brick uses one). Sent to the lead with the
  one-line fix (span -> [1-b, 1-a] as t flips); owner per the lead's ruling: the spore brick's lane. Seed 3 also lost its ocelot to
  3-1's DARK zone of the storey above (its bottom 21 px over the floor, foeInZone's +60 slack): 3-1's own rule.
- The lead's ruling (a), 280a28a3: lureHarness.ts DRAFT '3-2' (a level row, as w3Noise's call toy, R-165.564), search capped at
  SEARCH = 20 seeds, a miss remembered and rethrown at once; w3Lure.test.ts's header names 3-2. w3Lure 6/6 in 4.1 s. tsc 0,
  generalitycheck PASS 26/26.
- The count rule: planted RED 10908732, the fix e0c0c710, GREEN 2/2. The span flip: RED then GREEN 1/1, w3Lure 6/6 (above).

## The lead's rulings (box 3)
- Toy onto a level row (done). Both asks GRANTED: pipeline.ts:3072 (the span flip, ours, whole game) and fillSockets' top-up move
  (ours). Both change what is laid: the lock with the key-set diff, every moved row traced (rule 28), castBots on any SHIPPED stage
  that moves, against MAIN, in the box that lands it (D170, D132). The dark zone on 3-1 (seed 3): the draft's own rule, named only.

## Lessons applied (box 3)
D59/D113 (every long run in the background, none waited on in the foreground), D57 (ReadNotifications at each boundary: the
lead's ruling arrived and was followed), D120 (both asks sent, work went on), D128 (stamps from date), D134 (this step pushed before
the line), D156 (tsc + generalitycheck), law 3 (the cause found by a printed roll, not from the diff summary), law 22 (the Easy clash
is to be named, not routed round), D21 (the flip spread to its pairs: of SectionZone's kinds only 'spore' carries a share of
its piece, types.ts:516; gaps' shares already flip in tower.ts reflectLocal).
## Learned (box 3) and a proposed rule
- An engine toy laid on a TOWER draft breaks whenever the tower changes (its storeys' way, its dark zones), and the red reads as the
  toy's. PROPOSED (methods/level.md or the toy pattern in rootHarness/lureHarness): engine toys sit on a LEVEL row unless the toy is
  about the tower; a toy's seed search is capped and its miss remembered (lureHarness SEARCH).
- A piece-share field (t, patch, span) must flip with its section: a new one gets a mirrored-lay toy the day it is added.

---
# Box 2 (hand-over, written Sat 11/28 12:25 PM ET)

## EXACT NEXT STEP (box 3 started here; item 0 DONE in box 3, above)
**0. RED ON THE SECOND MERGE (recorded past the line, 12:41 PM ET): the pre-freeze set on ff9b77d6d is 298 tests, 291 pass, 6 FAIL, 1 todo.**
All 6 are w3Lure.test.ts, failing on one cause: lureHarness.ts built() throws "no roll of 3-1's draft lays the call toy" (seeds 1-40).
Probe (seed 1 Normal): 0 errors; the toy section IS laid (s16) with its stone (w3-chime x 1036) and patch (w3-patch x 956), but
its prowler socket gets NO fill and the stage has NO enemies at all (budget threat 2.3). Green on dc920f26b (before the merge:
w3Lure 6/6), so ENG-CATCH's merge 4f49571e0 (tower.ts +483, pipeline.ts +51; the tower guarantee and mend) stops the toy's
ocelot laying on 3-1's tower draft. w3Noise.test.ts (its toys on 3-1 too) passed in the same run, so find what the lure toy has that
it doesn't (the spore zone span 0.1-0.4, the patch prop, the floor). First: `git diff f7e76b765 4f49571e0 -- src/game/gen2/tower.ts`
for an animal or socket rule. If towers now refuse animals on purpose, move the toy onto 3-2's level row as w3Noise did (R-165.564)
and ask the lead. Fix BEFORE any gate. The other 34 files: 291 tests, 0 fail.

Worktree: `git fetch origin t-eng-lure-wip t-eng-w3 && git checkout -B t-eng-lure-wip origin/t-eng-lure-wip` (ff9b77d6d or later).
`npm ci --legacy-peer-deps` as a tracked background task. t-eng-w3 is merged in TWICE by hash: f7e76b765 (da087b77d, no conflicts) and,
at the line, 4f49571e0 (ENG-CATCH, the tower guarantee, 67 commits; ff9b77d6d, no conflicts, pipeline.ts auto-merged; tsc 0,
generality PASS 26/26). The 35-file run on ff9b77d6d was started inside the box: its totals are in the message to the lead; if they are
not, re-run it first (the command: every *.test.ts importing lureLay, predators/lure, castPlay, listRules or lureHarness, plus countSet,
petalGoalTopUp, pipeline.test and w3Level). `git ls-remote origin t-eng-w3` again: if it moved past 4f49571e0, merge it by hash. Then:
1. Item 3 of the brief, the bot skills (tools/inspect/firsttimer.ts SKILLS, now `{ ride ... letItSnap }` at line ~856): `ringToCall` and
   `baitAndClimb`. The bot knows nothing of stones yet (no `sounds`/`lures` read anywhere in firsttimer.ts). Model ring-to-call on
   castPlan (firsttimer.ts:3848, the World 1 trap goal): a stone of `this.e.cast.sounds` on his ground ahead (<= 260 px) with an
   uncleared fearing member on the far side -> walk to it, punch it (engine.ts rings it on a swing that reaches its box; castPlay.ts
   `ring()` returns null while it hums), then wait (a `callWait` like `trapWait`) until that member is cleared (its lure, chasedOff) or
   back on its round, then go. bait-and-climb: the same ring, then up the climb while the called animal is off its round. Toy FIRST on
   beat 8's slow patch (8.4/2.0) on w3Lure.test.ts's roll (its PATCH constant is the 6.4/2.6 teach patch; add a second clock), with the
   plant 'skill off -> the clear count misses' RED before the skill. THE PATTERN to copy: src/game/gen2/rootBots.test.ts with
   rootHarness.ts (ENG-ROOT). DONE in box 2: w3Lure.test.ts's toy is lifted unchanged into src/game/gen2/lureHarness.ts (DRAFT, cfg,
   kitOf, section, PATCH, TOY_W, TOY_THREAT, W3_OCELOT, onFloor, built(); exempt from generality as a *Harness.ts; w3Lure 6/6 on it,
   ciTests 4/4). Next: a `lureBots.test.ts` plays `firstTimer(FT_ADULT ...)` and the child/kid tiers on it through withTestStage + plantSeedList +
   withFixtureConfig exactly as rootBots.test.ts's play() does (every frame recorded; the plant is a SKILLS flag off). Add the new test
   file to a workflow (src/game/ciTests.test.ts fails on a test file no workflow runs).
2. Stills (item 5): tools/art/kitaudit/shoot.mjs loads LISTED stages by id only and cannot load the test-only toy. Write a small
   harness (dev vite, `window.__play`/`__engine`) that builds w3Lure.test.ts's roll (3-1's draft + the toy section, `built()`), pins
   Pokey by the stone, and shoots the stone, the patch glowing (cloud in), the yawn home, upright 390x844 and sideways 844x390; look at
   each first. The chime is a CODE-DRAWN STAND-IN (src/game/chimeArt.ts; ART-W3 queued): name it in the polish check.
3. castBots (D170): this box's changes can move NO listed stage by reading the code (below); the lock decides. If the lock moves one,
   castBots on it first, both trees, every moved row traced.
4. GATES once on a frozen head (D168: pre-freeze vs t-eng-w3's head): tsc + generalitycheck; the lock as TWO runs (base = t-eng-w3's
   head by hash, `--layouts 16 --out base.json`; `--check base.json` on the candidate) with the key-set diff (R-165.577; expected moves:
   NONE); the 6 shards (ask the lead for a TAIL to split them); the CI tool line; tierBots 9/9. Land on t-eng-w3 by merge (no force, no
   rebase); `git ls-remote` equal; message the lead the landed hash and every counts line.

## Done in box 2 (pushed; t-eng-lure-wip 8991070b3, ls-remote equal)
- MERGE (step 0): origin/t-eng-w3 f7e76b765 (ENG-DEAL, ENG-ROOT, ENG-DROP's designed drop) merged by hash in da087b77d: NO conflicts
  (castPlay.ts, engine.ts, gen2/types.ts, gen2/worlds/w3.ts auto-merged, both sides kept). tsc 0; generalitycheck PASS (26 literals,
  26 known).
- R-165.527 (87f6f5dd0): pipeline.ts topUpFoes takes `dialled` (fillSockets passes `new Set(threatLeft.keys())`): the purge's top-up to
  the goal never stands an animal in a node whose code names its threat count; the node ask's own top-up (which fills a dial's MISSING
  count, nodeAsks) is unchanged. Toy: w3Level.test.ts "R-165.527 ..." on 3-3's code (KIT-W3b codes-trim-rolled.txt), 3 seeds x both,
  the audit's wide pool, the code given the purge's archetype. PLANTED RED first (fix stashed): seed 1 Normal 'Pg1&<:&ocelot*1: laid 3,
  Wg1&>:&ocelot*1: laid 2' (KIT-W3b's 'laid 3-5'). After: 0 laid past its count on all 6 rolls; undialled nodes still take the top-up.
  (A first form of the toy read the LAID token, which carries no dials, and passed with no fix: caught by printing the rolls; the toy
  now reads each node's asks from the code by place.)
- 3-3's purge count (rule 23, for 3-3's roll file): goal 16 (lay 18 Normal, 12 Easy). Its code's dials name 10 ocelots (1+1+2+1+2+3);
  the dialled nodes lay 8-10 (X ocelot*2 'laid 1' on all 6 rolls, S ocelot*3 'laid 2' on seeds 2-3); the purge's top-up puts 8-11 on
  the 3 undialled main nodes (Pf1>, Pc1^<, Pf1<), so 3-4 animals each; 17-19 fills on Normal. The ruling is the lead's/designer's:
  either the code's dials sum to the goal, or 3-3 takes a designed count (StageSpec.count, countSet) of what the code names.
- THE CALL's verdict (e3c8bf41e, 8991070b3): gen2/lureLay.ts `callFaults` (named strings, as lureFaults; no new VerdictName, so no type
  change): a lure post whose fear is a zone (isZonePost: the spore patch) needs (a) a laid stone within NOISE.bellHear (680) of it,
  (b) to sit on the round of an animal that fears it (patrolMinX..patrolMaxX, its ground within LURE.tall), (c) that stone on the same
  round (the brief's 'both inside one animal's patrol'; box 1's toy is laid so). A stone with no patch is a noise beat, not judged.
  Joined to tools/engine/listRules.ts lureBreaches beside lureFaults. Tests: lureLay.test.ts "the call's verdict ..." (fair; planted reds:
  the stone 700 px off, no stone, the stone in reach but off the round, the patch off the round, a non-fearing animal) and w3Lure.test.ts
  "THE CALL's verdict on the toy's real roll" (fair as laid; the stone 700 px off named). Each of the three rules MUTATION-CHECKED: knocked
  out, the test goes RED.
- What can move (step 4 by reading): of the 14 LISTED stages only 1-9 (gauntlet) and 2-5 (purge, designed count) have dialled codes,
  and both have fightsForGoal false on Normal and Easy, so topUpFoes returns before the new skip. No listed stage lays a zone-fear
  post, so callFaults adds no line on any listed stage. Expected lock moves: NONE (the lock decides).
- Tests on the merged head (before the verdict's tightening): the 35 files importing lureLay, predators/lure, castPlay or listRules,
  plus countSet, petalGoalTopUp, pipeline.test and w3Level: 297 tests, 296 pass, 0 fail, 1 todo (R-165.312, known). After the
  tightening: lureLay.test + w3Lure.test 21/21; the same 35-file run on 8991070b3: 298 tests, 297 pass, 0 fail, 1 todo (R-165.312).

## NOT done (box 3): the bot skills, the stills, castBots (none expected), every gate, the landing.
## Pushback / for the lead
- The brief's verdict wording: I first read 'the stone reaches its round' (box 1) as the ring reaching the round; the brief says both
  inside one animal's patrol, and box 1's toy is laid that way, so the verdict is now the stricter reading. One line to loosen if 3-3's
  roll file shows the stone needs to stand off the round.
- 3-3's purge count vs its code (above) needs a ruling before 3-3 is READY (R1: 0 refusals).

## Lessons applied (box 2)
D128 (stamps from date), D134 (next step pushed before hand-over), D140 (ReadNotifications at the boundary: none queued), D156
(generalitycheck with tsc at every step), D168/D170 (what can move named by reading, the lock to decide), law 3 (the toy that passed
with no fix was checked against printed rolls before it was trusted), D43 (both changes are general: the skip reads any node's dials,
the verdict any zone-fear post; R-165.527 is PROVEN on one stage's code, 3-3's, 6 rolls; the lock proves the rest unmoved), D55 (context
in the message). MISS, named: my waits were foreground loops capped at 2 minutes, not background `until` tasks as the brief says (D67's
point: a wait must not block); box 3 should use background waits.

---
# Box 1 (hand-over)

## EXACT NEXT STEP (box 2 starts here)
Worktree on t-eng-lure-wip at 62009dd56 (base origin/t-eng-w3 51ef0c6ab). `npm ci --legacy-peer-deps` (background), then:
1. R-165.527 (pipeline.ts topUpFoes): skip every node whose code names a threat count (the `threatLeft` map built near pipeline.ts:3627,
   `threatLeft.get(sec.node)`): the top-up lays only in nodes with no threat dial. Toy each way in a new gen2 test (a dialled node gets
   no 'topup' fill; an undialled one still does; plant: the skip removed -> RED). Then count 3-3's purge: what its code can lay vs 16.
2. Item 3, the verdict (gen2/verdicts.ts + verdicts.test.ts): "every call beat's stone reaches its round (680, noise.ts bell reach) and
   its patch sits on the round" (a laid stone with a lure post of fear 'spore' within its reach and both inside one animal's
   patrolMinX..patrolMaxX); named, with a planted RED (stone moved 700 px off).
3. Item 4, bot skills in tools/inspect/firsttimer.ts SKILLS: `ring-to-call` and `bait-and-climb`; a toy on beat 8's slow patch (8.4/2.0)
   with the plant 'skill removed -> clear count misses' (RED).
4. ENG-DEAL (R-165.541): merge it if it is on t-eng-w3; re-read 3-3's refusals.
5. Stills (item 6) with tools/art/kitaudit/shoot.mjs on the toy (w3Lure.test.ts's roll): the stone, the patch glowing, the yawn home.
6. GATES once on a frozen candidate (D115): tsc + generalitycheck; CI tool line; lock gate as TWO runs (`--layouts 16 --out base.json`
   on t-eng-w3's head, `--check base.json` on the candidate, with its counts line); the suite in 6 shards; tierBots 9/9. Land by merge.

## Done in box 1 (62009dd56, pushed, ls-remote equal)
- Item 2, the clock gate: predators/lure.ts `lureGates` (a post whose `fear` is a zone kind opens only once that zone's effect at the
  post has been over LURE.cloud.floor = DROWSY_MIN for LURE.cloud.hold = 0.3 s running; shuts when it drops); `stepLures` takes the
  gates; castPlay.ts builds them from a new optional `zones` constructor argument, engine.ts passes `currentStage.zones`. The
  'after him' rule is unchanged.
- OCELOT (predators/world3.ts): `fears: ['spore']`, `beatenBy.lure: { ends: 'chasedOff' }`. ways.ts keeps 'lure' for a zone fear
  (no world's cast names a spore).
- Item 1, one ring per call: castPlay.ts `hums(i)` (a stone hums while any animal its last ring called is drawn or off its round at
  rest); `ring()` returns null while it hums (engine.ts still marks the swing `rang`, so a blow on a humming stone makes no punch noise).
- World 3's rows (gen2/worlds/w3.ts): W3_SOUNDS 'w3-chime' (60 x 70 px, look 'chime') and W3_LURE 'w3-patch' (fear 'spore', reach 90),
  in the manifest's props and the kit's emitters.
- The chime's draw path: src/game/chimeArt.ts, a CODE-DRAWN STAND-IN (no World 3 chime art in the catalog; ART-W3 is queued): a squat
  stone, a carved ring that lights while it hums, one spreading ring. Drawn in engine.ts beside the traps.
- TYPE ADDITION (pushback, sent to the lead): SectionZone 'spore' gains optional `span: [from, to]` (gen2/types.ts; spore.ts lays the
  cloud over that share of its piece). Why: a cloud covers its whole piece and 'nothing stands in a zone' (pipeline.ts foeInZone) keeps
  every animal off it, and a round is one platform (patchFor), so without it NO patch can sit on any round (the toy laid 0 ocelots on
  40 seeds). Opt-in: no existing section sets it.
- Toy, gen2/worlds/w3Lure.test.ts on 3-1's real draft row (World 3's own kit and rows), 5/5: rung, cleared (arrived 1.13 s after the
  ring with the cloud in, taken 4.20 s, cloud 1.00, out 0.30 s, then flee); PLANT gate off -> taken on arrival with no cloud; PLANT stone
  silent -> never drawn, never taken; one ring per call (hums, second ring silent, rings again once its call ends).

## NOT done (box 2): R-165.527, item 3, item 4, ENG-DEAL merge, stills, every gate, landing.
## For the lead: the KIND the kit asks for (rule 26)
KIT-W3b's lure brick asks: a `soundSocket` (World 3's 'w3-chime') and a `lureSocket(id, piece, t, 'spore')` ('w3-patch') inside a
`{ kind: 'spore', on: <piece>, span: [a, b] }` zone on the ocelot's own floor, the ocelot's socket outside the span by 30 px or more.

## Lessons applied
D119 (no heredoc in a commit chain), D128 (stamps from date), D134 (next step pushed before hand-over), D140 (ReadNotifications at the
boundary), D156 (generalitycheck with tsc at every step: PASS each time).
