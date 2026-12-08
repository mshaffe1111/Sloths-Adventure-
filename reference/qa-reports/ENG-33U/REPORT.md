# ENG-33U: a giant never waits for ever (REPORT, t-eng-33u)

**NEXT STEP (the lead):** merge t-eng-33u's engine head **2d61079d6** into release-0.10.7 (the commits after it are this report only),
then the release's full set of checks once on the merged head. Everything this job's bar asks is CHECKED below; nothing is open but
what "Found, not mine" names.

Base e7924ecf8 (release-0.10.7, freeze 5). Engine head **2d61079d6**. Start 2:29 PM ET, report 4:16 PM ET. Every claim below is CHECKED (by me,
how) or NOT RUN. Logs: `/tmp/claude-0/s/198860133937/scratchpad/` (container; copies of the counts lines are here).

## The cause (CHECKED: a headless port of play33b.mjs lines 54-100, the giant's state dumped frame by frame, Normal sideways seed 8)
1. Through the rhythm stretch's 3 s look stop he stands at x 7135.2, **12.8 px behind its hindmost foot** (foot 3 at 7148): play33b
   line 92, "a pace behind its hind foot".
2. The next beat is Normal's half-step (level33.ts:116, `half: true`): `strideNow` is 0 (gait.ts:366 on the base), and the foot due is
   that same hindmost foot.
3. gaitPiece.ts:289-290 (base) sets `link.under`; gait.ts:614 sets `s.stay`; gait.ts:615 `s.t -= dt` holds the step clock at 0.013 s for
   good (the foot 2 px up).
4. headUp reads 0 (gait.ts:464) and `landing()` is null (gaitPiece.ts:229): no sign, no shadow, nothing moves. By Dot's rule he stands.
   Both wait: 338 s to the run's cap. Your reading was right.
5. **A second freeze the sweep found** (Normal sideways seed 3): he comes back to play33b's old fixed mark and stands 86 px behind the
   closing's nose, at its front foot. gait.ts:681-687 (base): "behind its nose it waits: it does not walk back", no sign: it stands for
   good (356 s). Same family: NOSE_KEEP (gait.ts:736, base) stood for a follower 400 px back for good, too.

## The fix (engine only)
- **A STILL STEP** (gait.ts:629, `s.still`): as a step begins, where the foot due would come down on its own print (a half-step, or
  marking time) and he is, or could be at his top speed (PHYS.maxRun 285 px/s x one step, gaitPiece.ts:294 `link.nearing`), within its
  reach of that print before the step is out, **it does not lift**: all four feet stay down and the step passes on its own clock
  (gait.ts:645). The script never waits. Half-step: the same foot lifts for the walk on and lands a stride on. Marking time: the next
  foot takes the next step. `walking()` is false through a still step (gait.ts:416), so no shadow, no foot in the air
  (gaitPiece.ts:230, gaitDraw.ts:157).
- **A WHOLE STEP** (gait.ts:634, `s.whole`): a no-ground foot already up that finds him under it (only by a put-back or a respawn: he
  cannot outrun the bound) takes a whole step a stride on, its shadow given its full lead there first. It never waits, never lands on him.
  A footfall never takes ground back (gait.ts:508): at a path's end a whole step stays taken and it marks time there (capped back, its
  body jumped a stride back and its next foot came down two strides from its shadow: my bug, caught by the strict marking-time test
  at 3:08 PM and fixed in 072743496; the tests now hold every landing to where its shadow showed).
- **BEHIND ITS NOSE** (gait.ts:713): still on its floor behind the closing's nose, with some of it in view, his stillness counts as the
  hold. It hears nothing there (no miss) and shows no sign; held, it sniffs and walks on over him.
- **NOSE_KEEP** (gait.ts:774): each stand for a follower lasts the hold at most (`s.stood`, its own count: the step's clock stays at
  the step's start while it stands, as the dark reads it; counted in the step's clock, it would have faded away while standing near
  its last footfalls, caught in my own review and fixed in fa36d52ec), then it takes the step.
- ENG-33R's `s.stay` and the clock hold are deleted (new replaces old).

**How it reads (Dot's rule).** When it waits, nothing of it moves and no foot is in the air: it never shows a frozen mid-step. At its
heel the half-step is a pause, then its head comes up into the stop (the sign shows), then it walks on. **The bound:** its clock never
stops for him. A still step is one step (0.8 s Normal, 0.9 s Easy); marking time, at most 3 still steps before a foot moves (no 4 feet
fit inside 2 x 267 px); the closing waits behind its nose at most the hold (6 s Normal, 4 s Easy), NOSE_KEEP at most the hold per stand.
Not changed (the lead's ruling 2:47 PM): KEEP_IN, out of his view.

## Added by the lead at 3:17 PM (gaitDraw.ts only, no gait logic)
- **ONE HEAD AT A TIME** (gaitDraw.ts `shownFrame`, used by drawGait and paintedNose): the body frames are whole bodies whose heads stand
  in different places, so the old cross-fade (the next frame at full strength, this one over it at its weight) painted two heads through
  every head-lift, turn, look and sniff. Now a CUT at half way, as the lying picture's quick swap (LIE_SWAP); the sniff frame's far front
  leg piece goes with its frame. No blend can show only one of two whole bodies, so a cut is the only way to never show two heads.
  At 30 fps the head goes from low to up in one frame, at the half-way point of its 0.5 s lift (0.8 s Easy).
  Test `gaitDraw.test.ts` "ONE HEAD AT A TIME" (both ways, 40 s each, every head state): no frame paints two body frames both over 15%.
- **HE READS AT ITS FEET** (gaitDraw.ts `legSee`, `LEG_SEE` 0.45, `SEE_PAD` 46 px; drawLeg; gaitPiece.ts passes his y): a near leg he
  is behind is painted see-through, eased by how near his middle is to the leg's span from its join to its sole, so nothing pops as he
  walks by. Only while his feet are below its middle; its far legs and body are untouched. Test "HE READS AT ITS FEET": at its heel
  (12 px behind its sole) and on its sole the near leg is at 0.45; 200 px off it is whole; walked past 2 px at a time its strength never
  changes more than 0.06 a step; up over its middle, whole.
- Both tests RED on the old drawer (072743496's; `LEG_SEE` given as 0.45 in that copy only, since the old drawer has no such export):
  `# tests 14 # pass 12 # fail 2` ("dir 1 near leg 0: at its heel, 1.00 strong"). GREEN on 2d61079d6: 14/14.
- **Stills** `stills/heads-and-heel/{before,after}/` (before: built pages of fa36d52ec / 072743496, the old drawer; after: 2d61079d6),
  upright and sideways, each looked at:
  - at its heel: before, he is all but hidden under its near hind claws; after, he stands clear in front of the see-through leg.
  - the head lifting mid-way: before, two heads (sideways 0.38 and 0.69); after, one head (sideways 0.38 the low head, 0.78 the raised
    one; upright 0.33 and 0.67: upright its head is off the top of the view, as on the base).
  - the stamp at the wall (staged: as the closing sets off he is set 60 px short of its wall and stands; it comes to him, stands over him,
    walks on over him and stamps): he stands under its chest and reads, before and after (its near front foot stamps a stride behind him).
  - NOT SHOT: the near front leg in the air over him mid-step (the shot's trigger never fired); the drawer test covers that place.

## The tests (counts lines; the whole files)
CHECKED (me), on the final engine **2d61079d6** (worktree at 13ebd260a; nothing after it touches src) in a clean worktree (logs
`scratchpad/logs/final4-*.txt`), whole files:

| files | counts line |
|---|---|
| src/game/gait.test.ts, gaitCamera, gaitDark, gaitDraw, gaitFlight, gaitFollowCam, gaitKeep, gaitNose, gaitRest, gaitRow, gaitTime, giantBoss.test.ts, directLevel33.test.ts | `# tests 219 # pass 219 # fail 0` |
| tools/inspect/gaitBots.test.ts + gaitLearn.test.ts | `# tests 15 # pass 15 # fail 0`; careful player 3-3: `64 runs, 64 clean (the guard's bound 7.4 s)`; new player: `224 runs, 224 clean, 0 put-backs in all` |
| tools/inspect/gaitBare.test.ts | `# tests 5 # pass 5 # fail 0`; `3-3, bare: 320 runs, 320 clean`; toy bare 80/80, toy stoppers 252/252, 3-3 stoppers 40/40 |

RED ON THE BASE (CHECKED, the new tests on e7924ecf8's engine): gaitBots `# tests 12 # pass 11 # fail 1`, the careful player 7 of 64
(Normal seeds 8, 9, 13 both views at x 7135-7148, 338 s; Normal sideways seed 3 at x 12500, 356 s). gaitKeep + gaitNose
`# tests 42 # pass 36 # fail 6`: the marking-time test, the still step at the half-step, the whole step, the hold step by step, behind
its nose, NOSE_KEEP never for good. The landing-on-its-shadow check, planted on fa36d52ec (before the footfall fix):
`# tests 12 # pass 11 # fail 1` (foot 1: moved 250 after a whole step).

`npx tsc --noEmit -p .`: EXIT 0 (main tree, 2d61079d6). `npx tsx tools/engine/generalitycheck.ts` on 2d61079d6: `91 engine files
(309 exempt under the engine folders), 26 literals, 26 known` PASS.

## The never-stuck guard
`tools/inspect/gaitCareful.ts` `StillWatch` / `stillGuard`, run on every play in gaitBots (all toy rows and the careful player on 3-3) and
every run of gaitBare. A span fails when, for longer than the bound, his place (to a pixel) and every giant within 700 px of him that is
on its script (not waiting, resting, asleep or gone) are unchanged: its phase, beat, step, footfalls, foot, `moved`, its four feet's
places, standing for him, its wall. Clocks (`t`, `held`) are left out on purpose: a giant whose clock runs while nothing of it moves is
still waiting. Named with the stage, x, time and phases.

**The bound** (`stillBound`, from the stage's own gait numbers, both settings): the longest single phase in which nothing of it moves
for a still player, plus one step. 3-3: max(the longest stop 3.4 s, the least stop after a stamp 0.5 + 1 + 0.2 = 1.7 s, the tell 0.5 s,
the closing's hold and grace 6 + 0.5 = 6.5 s, its sniff 1.6 s) + the closing's 0.9 s step = **7.4 s** (Easy: 4 + 1 + 0.9 = 5.9 s). The
toy rows: 6.5 + 0.8 = 7.3 s. On the base it named all 7 stalls (338-356 s) and no toy-row run.

## On the page (the built page of the final engine 2d61079d6, tools/testlink/build.py; dist at `/tmp/claude-0/s/198860133937/scratchpad/page/dist-2d61079d6`)
CHECKED (me): the lead's own `play33b.mjs`, unchanged, served from that dist, all four shapes, nothing else running. Logs:
`logs/play33b-*.txt` here (and `/tmp/claude-0/s/198860133937/scratchpad/page/final3-play33b-*.txt`). The container is temporary: to
re-check, `python3 tools/testlink/build.py` at 2d61079d6 (or this branch's head: nothing after it touches src) and
`node play33b.mjs <setting> <view> <out> <dist>`.

| shape | END line (play33b's own), on 2d61079d6 |
|---|---|
| Normal sideways | done true, x 15058, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 183.5 s |
| Normal upright | done true, x 15055, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 179.8 s |
| Easy sideways | done true, x 15055, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 186.8 s |
| Easy upright | done true, x 15055, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 183.2 s |

The same four were all done and all zeros on the earlier builds too (29eba1b3d and fa36d52ec). NOT RUN: the bare bot's page run (I have
no page driver for it; it is proven headless, 320/320 below).

## Stills of the stall's cases (Normal, upright and sideways, built page of fa36d52ec, the old drawer; each case STAGED)
`stills/sideways/` and `stills/upright/`, 13 each, by `shoot33u.mjs` (here: play33b's player verbatim, each case staged, its log
`logs/shoot-normal-*.txt` names each moment's phase, head and sign), at a phone's size, 2x. I looked at every one.
- **The half-step at its heel** (`00`-`05`, set 12 px behind its hindmost foot in the look stop): the look stop; the STILL STEP (all four
  feet down, head low, no sign, no foot in the air); its head coming up, the sign growing; the stop; the walk on, the foot by him lands a
  stride on. trod 0.
- **Behind the closing's nose** (`06`-`09`, set a stride behind its lead as it stood): it stands, head up, no sign; held 3.6 s; it sniffs
  at 6.0 s (the hold); it walks on over him. trod 0. (The wall's break is not in this set: the window closed a step before it.)
- **After the stamp, he stands** (`10`-`12`): it stands for him, its rump in view 255 px ahead; 3 s on; it walks on once it has stood the
  hold (about 6 s by the shooter's clock; the engine test holds it to the hold exactly).

## Nothing else moved
- `node tools/perf/drawcheck.mjs`, alone, on 2d61079d6: `played 48 of 48 asked (scenario x orientation)` `PASS (1073 s)`, 3-3 upright
  and sideways among them (`logs/drawcheck-final.txt` in the scratchpad).
- The lock, once, last (`npx tsx tools/engine/lockall.ts --layouts 16`): recorded on the base's engine (a worktree at 0e44129d9: e7924ecf8
  and the new test files only) `lock: wrote 3264 builds of 102 stages`; checked on 2d61079d6 (worktree at 13ebd260a):
  `lock: 102/102 stages unchanged`, EXIT 0. No stage moved, 3-3 included: the change is the giant's runtime and its drawing only (the
  build-time model, gaitTime.ts, steps the giant with no link, so the still and whole steps never fire there). Its "gen2 gained verdicts
  and drops (not hashed)" line is the lock's standing note, not a change.

## Tests rewritten to the new truth (never loosened)
- `gaitNose.test.ts` "the hold, step by step": it held "under its belly, behind its nose, the hold never counts ... and it waits for
  him" (`held` 0 after hold + 1 s). Now: behind its nose it hears nothing (misses stay 2), no sign (hush 0), it is not listening, his
  stillness counts as the hold (`held` >= hold - 1 s after hold - 1 s still there), and a move there starts it again (`held` 0, no miss).
  More is checked, not less; the test's rest (ahead of its nose it comes on, the full hold, the sniff, the wall) is unchanged.
- `gaitKeep.test.ts` "A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM": title says the new mechanism (it does not lift where he
  could come under it; it never waits). Still strict: it marks time at its path's end (`moved` 250, or 250 + a stride exactly when he
  was set down on the print of the foot then in the air: a whole step, foot 1), no foot on him, no put-back. Added: its step's clock
  never stands still while it walks (0 frames), a foot of it comes down within 3 steps, and every foot lands where its shadow showed.
- `gaitBots.test.ts` noPrintGap test: its title named `GaitState.stay`; it now names `GaitState.still`. Same assertion (0 feet).

## Found, not mine
- **play33b.mjs goes to the OLD fixed mark** (`G.noseMark`, line 51; since ENG-33R the closing comes to him and that place "means
  nothing in the game", gait.ts noseMark). That is how the careful player ran ahead and came back under its belly (seed 3). Harmless
  now (it waits behind its nose at most the hold), but the lead's player is not reading the game there. `G.headUp` is 0 too (line 51):
  it never reads the head, only phases.
- (The two heads in the cross-fade and him hidden at its heel, found here first, were added to this job by the lead: above.)
- **One frame as a stop ends**: the phase reads `walk` the frame before the next step's still decision is made (the decision is made as the
  step begins, on the next frame). That frame the foot's lift is 0 and no shadow shows (a shadow shows only its last 0.6 s), so nothing
  is seen; but `piece.landing()` reports a foot due for that one frame. My page shooter misread it once as "a foot up". Left as is.
- **Dot's wall card** sits over the closing while he stands behind its nose, sideways (stills `06`-`09`): named in the brief as not
  this job.
- **A whole step at a path's end it must keep** (a giant that sleeps there or hands its body on to a later stretch): reachable only when
  he is SET DOWN under a raised marking-time foot (the marking-time test does it, foot 1: it lands a stride on, on its shadow, and marks
  time there). Its lead is then a stride past `far`, so a later stretch of that body would start a stride back from where it lay. No
  stage or bot reaches that; named, not built around.

## Learned
- A giant that waits on him must be read as a player reads it: if it LOOKS stopped, a player who keeps Dot's rule stops too, and a wait
  that only his moving ends lasts for ever. Every "wait for him" needs a bound or must not show as a stop. The never-stuck guard in
  gaitBots and gaitBare now catches any such wait (no change for longer than the gait's own longest phase plus a step).
- A careful bot that keeps Dot's rule exactly finds what the new-player and tier bots never do: they creep or walk on, so they never
  stand where the rule leaves him. Port the lead's own player into the suite (gaitCareful.ts) whenever the lead finds a stall.

## Hours and cost
Start 2:29 PM, report at the time above: about 1 h 55 min (checkpoint 1 at 2:45 PM; the lead's added drawing jobs from 3:17 PM).
`get_session`: `cost_usd` 36.25 at 4:16 PM (output 251k tokens, cache reads 133M). Most of the time went to proof, not code: the page runs and
still shoots run in real time (about 3 minutes each; a few repeats when four browsers starved the shots), and the lock takes about
11 minutes a record.
