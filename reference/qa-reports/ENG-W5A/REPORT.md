# ENG-W5A: World 5's one rule (soft ground) and stand-to-find, with their toys

## OWED (read first)
**NOTHING FROM THIS LINE GOES TOWARD MAIN until these three are painted and wired (the lead's ruling 12-21):**
1. **Painted soft ground** (a cushion, a moss bed): today soft is drawn as plain `moss_stone`, exactly like bark (the lead's paint job).
2. **Pokey's painted sleepy frames** (ART-W5SLEEPY, `ART-SPEC.md`): today his side-on `blink` frame stands in while he stands heavy-eyed or
   sits, under the old painted silk; nothing while he walks on soft. That stand-in shows on every live World 5 chair seat on this branch.
   When they are wired, the cakes' and the steam's sleepiness moves to the same frames and `drawSleepyOnPokey`'s glow and moon ring and
   W5Play.veil retire with it (one look for one feeling); not built now.
3. **A bare stump** (ART-W5PROPS): the stump is World 5's painted `fernStump` (a broken stump behind a fern), the toy's named stand-in.

**STATE:** JOB 1 (the rule, SIT retired, toy 5-81, bot skills) and JOB 2 (stand-to-find, toy 5-82, bot skill) built, tested, pushed on
t-eng-w5base. The whole bar is in (below). **EXACT NEXT STEP:** none for this job; I stop here (the lead's ruling). The next job (5-1's other
pieces) starts from this branch on its own brief.

Base main c5c433d56; release-0.10.17's union head f4538216778 merged in at f6f4d3706 (one conflict, threadFixtureStage.ts TOYS, both sides'
rows kept). Final code head: 06fc22e0a (later commits: logs and this report). Logs: `logs/` (each log's first line names it and its hash). Stills: `pics-soft/`, `pics-stump/`,
`pics-seam/` (390x844 upright and 844x390 sideways, 2x). Step 0's table: `STEP0.md`. The art lane's spec: `ART-SPEC.md`.

## What changed
- **The world rule, soft ground** (w5-plan rulings 1 and 2). `src/game/w5Kit.ts` `SOFT`, `stepSoft`, `droopStep`, `SoftSpan`, `onSoftSpan`,
  `popLanding`: soft droops his eyes; stopped `SOFT.settle` (0.4 s) on soft he sits; held until the trap chair's wiggle count (4, puzzleKit's
  CHAIR numbers); popped off past the soft's end on the side he came from; Easy stands him up at `SOFT.easyUp` (2 s); giveUp 10 s; never a
  heart (W5Host.hurt is gone: nothing in World 5's kit costs a heart now). `src/game/types.ts` `Platform.soft`, `PlayerState.sleepy`;
  `src/game/direct/lay.ts` `Floor.soft`. A live soft chair's seat is soft ground too (w5Play.ts chairSeats).
- **SIT-anywhere retired, one rule, no switch.** Deleted: `SIT`, `stepSit`, `sitDrowsy`, `silkSpeed`, `SitState/SitInput`, `newSit`,
  `W5Extras.gentle`, `laced`, `SEAMSTRESS.lace/most`, `W5Play.holdStill`, engine `STUCK_HOLD` and its call, W5_TEACH still/sit/wrapped/
  wrapGentle/laced/sheet/seamstress and their guide rows, dotTips 'w5.still'. SIT's half of the drowsy veil is out (W5Play.veil is the
  cakes'/steam's only).
- **The engine** (`src/game/engine.ts`): `w5Controls` (beside kitControls): the wiggle read from his thumb first; held, his thumb is not his.
  W5Play mounts on any stage with `proto.w5` or a soft platform. Host carries `poke`, `easy`.
- **His stand-in sleepy frame** (`heroStandard.ts` stdPick, `heroClips.ts` clipPick): his own side-on eyes-shut `blink` frame while standing
  heavy-eyed on soft or sat. STAND-IN (named below).
- **The Seamstress** (the lead's ruling 12-21): she knits and never looks up or casts (her look-up, cast, lace and "!" deleted with
  `stepSeam`); the sheets hang as scenery. Live stages that hold them: sheets 5-4 (3), 5-5 (4), 5-7 (2); the Seamstress 5-4 (1), 5-7 (1) (probe of the shipped
  builds, seed 1). Still: `pics-seam/`.
- **Words** (the lead's, 12-21): W5_TEACH.soft / .sat / .stump; new-look text s51start, s51end, s52end, s54end changed; s54admire text null;
  every `old` kept exactly (5-5's sheet hint keeps its old words inline, w5Stages.ts). Badges.ts Silk Shaker: "Wiggle free of the silk N
  times"; a shed is now one wiggle-free (W5Play.silkShed); earned medals stay (w5Soft.test.ts, an old save).
- **Dot on Tips**: 'w5.soft' -> 'soft', 'w5.sat' -> 'softSeat', 'w5.stump' -> 'stump' (dotTips.ts): without a thing, "Wiggle!" (a danger
  line) was dropped on Normal (dotGuideHelp.ts helpAllows) — found in my own stills, fixed. dotGuide.ts classifyLine: "Wiggle! Left" is a danger.
- **Stand-to-find**: `src/game/patience.ts` kind `'stump'` (the fill's timing lives there ONCE; W4Play untouched); `w5Kit.ts` `FindStump`,
  `STUMP`, `stumpSpot`, `stumpPetalAt`, `W5Extras.stumps`; `w5Play.ts` runs it (`stepPatience`), hides the petal until it has popped out
  (`shut`), draws the painted stump (`fernStump`), the painted sparkle (bossFx `spark0..5`) and the pop; never fills from soft; NO 2-second
  "fly to the spot" help for stumps (comment in w5Play.ts: the others are secrets). `lay.ts` `Beat.stumps` + `stumpFaults` (refuses a stump
  on soft or without a floor under its spot) -> `proto.w5.stumps`.
- **Bots** (`tools/inspect/firsttimer.ts`): `SOFT_SKILL { keepMoving, wiggle }`; STILL_SKILL's stillPlan also reads W5's stumps
  (`W5Play.stumpView`: a stump is done for him once its petal is out and down).
- **Toys** (DEV only, threadFixtureStage.ts, from 5-1's config): 5-81 `direct/softHarness.ts`, 5-82 `direct/stumpHarness.ts`.
  Tools: `tools/engine/softshoot.mjs`, `stumpshoot.mjs`, `seamshoot.mjs`.
- **Tests**: new `w5Soft.test.ts`, `softRow.test.ts`, `w5Stump.test.ts`, `stumpRow.test.ts`. Tests OF the retired rule replaced (each named):
  w5Kit.test "don't sit" x2 (kit), w5Play.test 5-2 wrap / 5-1 gentle, w5Fair "silk taught" + "jump sheds silk", w5Teach (whole file: now the
  wiggle line), w5Stage54 "sheet creep" + Seamstress lace (now: she knits on), w5Stage55 "off the branch the silk creeps", w5QA5 lace-slide,
  w5QA6 "past it the silk creeps", w5RespawnStill (a hit takes the heart now), medalStats (a wiggle-free counts once), w5Order stuck-helper
  silk + 5-4's lines (s54admire has no new-look card).

## The proof (counts lines copied from the logs)
| Bar | Result (counts line as the log prints it) | Log |
|---|---|---|
| (a) toys 5-81 and 5-82, castBots' castRun seeds 1-12, every bot, both settings | `COUNTS runs 216 bad 0 (every tier to the shrine, 0 rescues, 0 strands, Easy never held past 2 s)`; 0 sits; stump petals 3/3 in 106 of 108 stump-toy runs, 2/3 in 2 (petals are optional) | `logs/toybar-seeds1-12.txt` (at e6120f988) |
| (b) live World 5, 5-M and 5-1..5-10, seeds 1-12, all bots, both settings, base vs head | `COUNTS stages 11 rows 1188 moved 152; stages made unbeatable 0; NEW stranded ends 0 (5-M 108 and 5-8 9 end stranded in BOTH trees: inherited)`. Pass 5-1 107->108, 5-3 18->17, 5-7 103->101, 5-9 78->77; 5-M/5-6/5-8/5-10 moved 0. Cause of every moved row: the retired rule (bots no longer stop and shed silk; SOFT_SKILL walks them past seats), both directions | `logs/live-w5-diff.txt`, `logs/live-w5-base-c5c433d56.jsonl`, `logs/live-w5-head-ce8cb290e.jsonl` |
| (c) the lock, 16 layouts x both settings, base vs head | JOB 1 alone: `COUNTS builds 3264 moved 32 stages moved ['5-1'] parts ['proto.w5']` (c5c433d56 vs ce8cb290e). Final: `COUNTS builds 3264 (head 3264) moved 32 stages moved ['5-1'] parts ['proto.w5']` (union f4538216 vs e6120f988). The one part is the retired `gentle` flag; every other stage identical. generalitycheck `PASS`; tsc 0 | `logs/lock-diff-*.txt`, `logs/lock-*.txt` |
| (d) every test file importing a file I changed, one process each | 546 files (direct importers vs the union base, `tools/team/touched.ts`) at 4d1af76ad: `# tests 4390 # pass 4380 # fail 8 # todo 2`. The 8: 2 MINE (dotStuckHelp.test C-03 step/wall read the retired stillness hold `w5.grace`/STUCK_HOLD): fixed at 06fc22e0a, `# pass 3 # fail 0`. 6 INHERITED, each red alone on the union base f4538216 with the same names and green nowhere: groundStack.test #6 (`# fail 1`), padRide.test #27 (`# fail 1`), validate.test #40-43 (`# fail 4`); the same on my head. After 4d1af76ad: the 18 direct importers of w5Kit/w5Play at b026c9ee4 `files 18 fail0 18 notok 0, tests passed 173 failed 0`, tsc EXIT 0; the dotTips importers at b388cae9a 11 of 11 files `# fail 0` (darkBots there covered by the 546 run) | `logs/touched-4d1af76ad.txt`, `logs/touched-list.txt`, `logs/touched-reds-base-vs-head.txt`, `logs/w5-importers-final-b026c9ee4.txt`, `logs/dottips-tests-b388cae9a.txt` |
| (e) drawcheck, the toys alone, both shapes | `PASS (231 s; ...)`, 4 of 4 played (5-81 and 5-82, port and land). At my pre-merge head 5-81 failed on World 5's own shrine gradients (found, not mine; the union caches them) | `logs/drawcheck-toys.txt`, `logs/drawcheck-5-81-*.txt` |
| (f) stills, 390x844 and 844x390 at 2x | soft: walking on soft, sat and held, mid-wiggle, popped off, set down, Easy standing up (both settings); stump: sparkle, standing by it, petal pops out, picked; the Seamstress knitting on at 5-4 | `pics-soft/`, `pics-stump/`, `pics-seam/`, `logs/shoot-final.txt` (at b388cae9a) |
| tests new, RED on base, GREEN on head | `w5Soft.test.ts` 11/11, `softRow.test.ts` 12/12, `w5Stump.test.ts` 8/8, `stumpRow.test.ts` 11/11 (on the base they cannot load: SOFT, stepSoft, softHarness, stumpHarness and the 'stump' kind do not exist there). Planted: SOFT_SKILL.keepMoving off -> child sits 15x, 2 rescues; wiggle off -> held 10.03 s; STILL_SKILL.wait off -> 0 stump petals; a stump on soft -> lay.ts throws | the test files |

## Pictures, looked at as a player would
- **Soft, walking over it** (`1-walking-on-soft-*`): Dot's "Soft makes you sleepy, Pokey. Don't stop on it." is up as he crosses. ROUGH: the bed
  looks exactly like bark, and his eyes do not droop while he walks (no droopwalk frames): a player cannot see the soft or the droop yet.
- **Sat and held** (`2-sat-and-held-*`): "Wiggle! Left, right, left, right!" is up at once, on Normal and Easy (after the Tips fix). ROUGH:
  he reads "wrapped standing" (the old painted silk over his standing blink frame), not "sat in a seat".
- **Mid-wiggle** (`3-mid-wiggle-*`): the same frame with a wobble; no strain pose. ROUGH: needs wiggle_l/_r.
- **Popped off / set down** (`4-*`, `5-*`): reads right: a hop back the way he came, landing on the bark past the bed; the silk is gone.
- **Easy stands up** (`3-easy-stands-up-*`): he hops off by himself at 2 s with no thumb: reads right.
- **Stump** (`pics-stump/`): the sparkle reads as a bright star on the stump's top at phone size in both shapes (raised from 30 to 42 px
  after the first shots, where upright it was about 10 css px and easy to miss); the petal pops up out of it and comes down at his paws:
  reads right. ROUGH: the stump is the painted fernStump (behind a fern), not a bare stump.
- **Seamstress** (`pics-seam/`): she knits on, eyes shut, as he lingers 4 s at her sheet; no tell, no lace.

## Stand-ins (for the lead)
1. Soft ground drawn as the plain `moss_stone` ground: it looks exactly like bark. Needs painted soft ground (the lead's paint job, queued).
2. Pokey's sleepy look: his own side-on `blink` frame (eyes shut) while standing heavy-eyed or sat; nothing while WALKING on soft (no
   droopwalk frames). Lives on every live W5 chair seat on this branch (5-1, 5-2, 5-3, 5-5, 5-7, 5-9) until ART-W5SLEEPY's frames land.
3. Sat = that frame under the old painted silk (webSplat + cocoon fx): reads "wrapped standing", not "sat in a seat".
4. The stump: World 5's painted `fernStump` (a broken stump behind a fern), not a BARE stump; the sparkle is the painted boss-fx spark.

## The lead's rulings applied (12-21)
- Silk Shaker thresholds stay 5 / 40 / 150 until the first rebuilt World 5 levels exist. Counts sent: at head the bots sit 0 times on every
  live stage (SOFT_SKILL keeps them moving), so 0 wiggle-frees a run; the old rule's sheds (base, 60 Normal runs a stage): 5-1 2, 5-2 7,
  5-4 2, 5-5 1, 5-7 27, 5-9 20, others 0 (at most 0.45 a run). A human's sits are bounded by the live soft seats: 5-1 10, 5-2 2, 5-3 1,
  5-5 4, 5-7 14, 5-9 11 (seed 1).
- The live-stage bot moves are accepted as the cost of one rule; the per-row list is `logs/live-w5-diff.txt`.
- Dead code deleted (new replaces old): w5Kit `stepSeam`, `SeamState`, `SeamPhase`, `newSeam`, `admiring`, `SHEET`, `inSheet`,
  `SEAMSTRESS.watch/tell/cast/rest`; W5Play's seams, lace throw and her tell's "!"; their tests.
- The sparkle: kept as it is. It is not a code star: it is World 5's painted 6-frame `spark0..5` (boss-fx.webp, drawFx), twinkling, grown
  to 42-58 px. The HUD's `icons/sparkle.webp` is an 80x80 UI icon (inventory B4, layer 'ui', no world): drawing it in the world needs a new
  image-load path in w5Play, its catalog row moved and the chunk plan checked, more than a few lines.

## Found, not mine
- drawcheck on 5-81 at my pre-merge head failed on World 5's own exit shrine (`w5Look.ts drawShrineArt` createRadialGradient x2): the
  union already caches them (cachedRadialGradient); on the merge it passes.
- origin/release-0.10.17's tip (37099dcc7) is past the hash I was given; I merged the given f4538216.
- Inherited reds (red alone on the union base f4538216): groundStack.test #6 (the out-and-back toy's painted underside), padRide.test
  #27 (the breath toy, FIX-284), validate.test #40-43 (route x3, beats: rotten wood).
- Live World 5 bots, base and head alike: 5-M 0/108 pass (all stranded), 5-5 0/108 (124 rescues), 5-8 4/108 (680 rescues), 5-6 50/108,
  5-3 ~17/108, 5-4 58/108: inherited, unchanged by this job (rows moved 0 on 5-M/5-6/5-8/5-10).

## Learned
- A rule that holds the player must take his thumb in the engine's control step (as kitControls), before physics, not in the piece's step.
- On Dot's Tips (Normal's default) a danger line with no thing is dropped: every new World 5 line needs its key in dotTips.ts's map.

## Hours and cost
Start 2:14 PM ET, GO 2:21 PM, the bar in at 4:54 PM ET: about 2 h 40 min (the 546-file touched run alone took 93 min). get_session at the
end: cost_usd 8.74 (its usage reading, not refreshed while long runs went on: treat it as a floor).
