# ENG-W5A: World 5's one rule (soft ground) and stand-to-find, with their toys

**STATE: JOB 1 and JOB 2 built, tested and pushed on t-eng-w5base. NOTHING FROM THIS LINE GOES TOWARD MAIN until painted soft ground and
Pokey's painted sleepy frames are wired (the lead's ruling 12-21): the side-on 'blink' stand-in on the live chairs lives on this branch only.**
**EXACT NEXT STEP:** BAR_NEXT

Base main c5c433d56; release-0.10.17's union head f4538216778 merged in at f6f4d3706 (one conflict, threadFixtureStage.ts TOYS, both sides'
rows kept). Final code head: HEAD_FINAL. Logs: `logs/` (each log's first line names it and its hash). Stills: `pics-soft/`, `pics-stump/`,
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
- **The Seamstress** (the lead's ruling 12-21): she knits and never looks up or casts (`w5Play.ts` no longer calls `stepSeam`); the sheets
  hang as scenery. Live stages that hold them: sheets 5-4 (3), 5-5 (4), 5-7 (2); the Seamstress 5-4 (1), 5-7 (1) (probe of the shipped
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
BAR_TABLE

## Pictures, looked at as a player would
POLISH

## Stand-ins (for the lead)
1. Soft ground drawn as the plain `moss_stone` ground: it looks exactly like bark. Needs painted soft ground (the lead's paint job, queued).
2. Pokey's sleepy look: his own side-on `blink` frame (eyes shut) while standing heavy-eyed or sat; nothing while WALKING on soft (no
   droopwalk frames). Lives on every live W5 chair seat on this branch (5-1, 5-2, 5-3, 5-5, 5-7, 5-9) until ART-W5SLEEPY's frames land.
3. Sat = that frame under the old painted silk (webSplat + cocoon fx): reads "wrapped standing", not "sat in a seat".
4. The stump: World 5's painted `fernStump` (a broken stump behind a fern), not a BARE stump; the sparkle is the painted boss-fx spark.

## OWED
- When the painted sleepy frames are wired (the art's own wiring job): the cakes'/steam's sleepiness moves to the same frames, and
  `drawSleepyOnPokey`'s glow and moon ring and W5Play.veil retire then (the lead's ruling 12-21: one look for one feeling). Not built now.
- Dead code now: w5Kit `stepSeam`/`SeamState` (no caller since she only knits) and `admiring` (its tests only). Left for the lead's call.

## Found, not mine
- drawcheck on 5-81 at my pre-merge head failed on World 5's own exit shrine (`w5Look.ts drawShrineArt` createRadialGradient x2): the
  union already caches them (cachedRadialGradient); on the merge it passes.
- origin/release-0.10.17's tip (37099dcc7) is past the hash I was given; I merged the given f4538216.
- Live World 5 bots, base and head alike: 5-M 0/108 pass (all stranded), 5-5 0/108 (124 rescues), 5-8 4/108 (680 rescues), 5-6 50/108,
  5-3 ~17/108, 5-4 58/108: inherited, unchanged by this job (rows moved 0 on 5-M/5-6/5-8/5-10).

## Learned
- A rule that holds the player must take his thumb in the engine's control step (as kitControls), before physics, not in the piece's step.
- On Dot's Tips (Normal's default) a danger line with no thing is dropped: every new World 5 line needs its key in dotTips.ts's map.

## Hours and cost
GO 2:21 PM ET (start 2:14 PM) to END. get_session: COST.
