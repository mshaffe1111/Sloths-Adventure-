# ENG-33U: a giant never waits for ever (REPORT, t-eng-33u)

**NEXT STEP (the lead):** TODO_NEXT

Base e7924ecf8 (release-0.10.7, freeze 5). Engine head **TODO_HEAD**. Start 2:29 PM ET, TODO_END. Every claim below is CHECKED (by me,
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

## The tests (counts lines; the whole files)
CHECKED (me), on the final head **072743496** in a clean worktree (logs `scratchpad/logs/final3-*.txt`), whole files:

| files | counts line |
|---|---|
| src/game/gait.test.ts, gaitCamera, gaitDark, gaitDraw, gaitFlight, gaitFollowCam, gaitKeep, gaitNose, gaitRest, gaitRow, gaitTime, giantBoss.test.ts, directLevel33.test.ts | `# tests 217 # pass 217 # fail 0` |
| tools/inspect/gaitBots.test.ts + gaitLearn.test.ts | `# tests 15 # pass 15 # fail 0`; careful player 3-3: `64 runs, 64 clean (the guard's bound 7.4 s)`; new player: `224 runs, 224 clean, 0 put-backs in all` |
| tools/inspect/gaitBare.test.ts | `# tests 5 # pass 5 # fail 0`; `3-3, bare: 320 runs, 320 clean`; toy bare 80/80, toy stoppers 252/252, 3-3 stoppers 40/40 |

RED ON THE BASE (CHECKED, the new tests on e7924ecf8's engine): gaitBots `# tests 12 # pass 11 # fail 1`, the careful player 7 of 64
(Normal seeds 8, 9, 13 both views at x 7135-7148, 338 s; Normal sideways seed 3 at x 12500, 356 s). gaitKeep + gaitNose
`# tests 42 # pass 36 # fail 6`: the marking-time test, the still step at the half-step, the whole step, the hold step by step, behind
its nose, NOSE_KEEP never for good. The landing-on-its-shadow check, planted on fa36d52ec (before the footfall fix):
`# tests 12 # pass 11 # fail 1` (foot 1: moved 250 after a whole step).

`npx tsc --noEmit -p .`: EXIT 0 (main tree, final head). `npx tsx tools/engine/generalitycheck.ts` on 072743496: `91 engine files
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

## On the page (built page of TODO_HEAD, tools/testlink/build.py; dist at `/tmp/claude-0/s/198860133937/scratchpad/page/dist-fa36d52ec`)
CHECKED (me): the lead's own `play33b.mjs`, unchanged, served from that dist, all four shapes. Logs: `logs/play33b-*.txt` here (and
`/tmp/claude-0/s/198860133937/scratchpad/page/final-play33b-*.txt`). The container is temporary: to re-check, run
`python3 tools/testlink/build.py` at fa36d52ec (the engine of this head) and `node play33b.mjs <setting> <view> <out> <dist>`.

| shape | END line (play33b's own) |
|---|---|
| Normal sideways | done true, x 15055, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 183.9 s |
| Normal upright | done true, x 15059, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 180.2 s |
| Easy sideways | done true, x 15053, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 189.1 s |
| Easy upright | done true, x 15051, hits 0, deaths 0, knocks 0, trod 0, misses 0, pageErrors 0, 185.1 s |

The same four on the earlier build (29eba1b3d, before the NOSE_KEEP clock fix) were the same: all done, all zeros. NOT RUN: the bare
bot's page run (I have no page driver for it; the bare bot is proven headless, 320/320 below).

## Stills (Normal, upright and sideways, on the built page; each case STAGED: he is set where the case puts him and stands)
`stills/sideways/` and `stills/upright/`, 13 each, shot by `shoot33u.mjs` (here) on the same built page at a phone's size (390 x 844,
844 x 390, 2x). It plays play33b's player verbatim and stages each case; its log names each moment's phase, head and sign
(`logs/shoot-normal-*.txt`). I looked at every one.
- **The half-step at its heel** (`00`-`05`; set 12 px behind its hindmost foot in the look stop, where the careful player stood on the
  base): `00` the look stop, sign up; `01` the STILL STEP: all four feet down, head low, no sign (head 0.00, sign 0.00, no foot in the
  air); `02` its head coming up through the still step, the sign growing (0.67 upright, 0.69 sideways); `03` the stop, sign whole;
  `04` the walk on: the foot by him lifts (foot in the air) and `05` lands a stride on. No foot on him (trod 0).
- **Behind the closing's nose** (`06`-`09`; as it stood at its mark he was set a stride behind its lead, under its chest): `06` it stands,
  its head up, no sign (sign 0.00, held 1.1 s); `07` held 3.6 s; `08` it sniffs at 6.0 s (the hold); `09` it walks on over him (trod 0).
  The wall's break itself is not in this set (the case's 16 s window closed a step before the stamp); the next case starts on the
  broken wall.
- **After the stamp, he stands** (`10`-`12`): `10` it stands for him (NOSE_KEEP; its hind legs and rump in view, 255 px ahead of him),
  `11` 3 s on, `12` it walks on once it has stood the hold (about 6 s by the shooter's own clock: 6.1 s upright, 5.9 s sideways; the engine test holds it to the hold exactly). The player then
  followed it out as play33b does.

## Nothing else moved
TODO_LOCK

## Tests rewritten to the new truth (never loosened)
- `gaitNose.test.ts` "the hold, step by step": it held "under its belly, behind its nose, the hold never counts ... and it waits for
  him" (`held` 0 after hold + 1 s). Now: behind its nose it hears nothing (misses stay 2), no sign (hush 0), it is not listening, his
  stillness counts as the hold (`held` >= hold - 1 s after hold - 1 s still there), and a move there starts it again (`held` 0, no miss).
  More is checked, not less; the test's rest (ahead of its nose it comes on, the full hold, the sniff, the wall) is unchanged.
- `gaitKeep.test.ts` "A FOOT THAT GAINS NO GROUND NEVER COMES DOWN ON HIM": title says the new mechanism (it does not lift where he
  could come under it; it never waits). The old checks stay strict (`moved` 250 at its path's end, no foot on him, no put-back) and
  two are added: its step's clock never stands still while it walks (0 frames), and a foot of it comes down within 3 steps.
- `gaitBots.test.ts` noPrintGap test: its title named `GaitState.stay`; it now names `GaitState.still`. Same assertion (0 feet).

## Found, not mine
- **play33b.mjs goes to the OLD fixed mark** (`G.noseMark`, line 51; since ENG-33R the closing comes to him and that place "means
  nothing in the game", gait.ts noseMark). That is how the careful player ran ahead and came back under its belly (seed 3). Harmless
  now (it waits behind its nose at most the hold), but the lead's player is not reading the game there. `G.headUp` is 0 too (line 51):
  it never reads the head, only phases.
- **Two heads in the cross-fade**: halfway through the head lifting (any announced stop, the still step's too), gaitDraw.ts
  frameWeights draws the 'up' frame over the 'walk' frame and the still shows two heads (sideways still `02-half-c`). Not mine; seen
  on every announce.
- **At 12 px behind its hind foot he is half hidden by its claws** (stills `01`, upright and sideways): its legs are drawn over him.
  As on the base (the lead's still at 82 s).
- **Dot's wall card** sits over the closing while he stands behind its nose, sideways (stills `06`-`09`): named in the brief as not
  this job.
- **A whole step at a path's end it must keep** (a giant that sleeps there or hands its body on): only reachable when he is SET DOWN
  under a raised marking-time foot; it moves the lead a stride past `far`, and a later stretch of that body would start a stride back
  from it. No bot or test reaches it (the marking-time test: 0 whole steps); named, not built around.
- `tools/engine/lockall.ts --layouts 16` takes about 40 minutes a record on this container.

## Learned
- A giant that waits on him must be read as a player reads it: if it LOOKS stopped, a player who keeps Dot's rule stops too, and a wait
  that only his moving ends lasts for ever. Every "wait for him" needs a bound or must not show as a stop. The never-stuck guard in
  gaitBots and gaitBare now catches any such wait (no change for longer than the gait's own longest phase plus a step).
- A careful bot that keeps Dot's rule exactly finds what the new-player and tier bots never do: they creep or walk on, so they never
  stand where the rule leaves him. Port the lead's own player into the suite (gaitCareful.ts) whenever the lead finds a stall.

## Hours and cost
TODO_COST
