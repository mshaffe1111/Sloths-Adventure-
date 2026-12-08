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
- **A STILL STEP** (gait.ts:625, `s.still`): as a step begins, where the foot due would come down on its own print (a half-step, or
  marking time) and he is, or could be at his top speed (PHYS.maxRun 285 px/s x one step, gaitPiece.ts:294 `link.nearing`), within its
  reach of that print before the step is out, **it does not lift**: all four feet stay down and the step passes on its own clock
  (gait.ts:641). The script never waits. Half-step: the same foot lifts for the walk on and lands a stride on. Marking time: the next
  foot takes the next step. `walking()` is false through a still step (gait.ts:414), so no shadow, no foot in the air
  (gaitPiece.ts:230, gaitDraw.ts:157).
- **A WHOLE STEP** (gait.ts:630, `s.whole`): a no-ground foot already up that finds him under it (only by a put-back or a respawn: he
  cannot outrun the bound) takes a whole step a stride on, its shadow given its full lead there first. It never waits, never lands on him.
- **BEHIND ITS NOSE** (gait.ts:709): still on its floor behind the closing's nose, with some of it in view, his stillness counts as the
  hold. It hears nothing there (no miss) and shows no sign; held, it sniffs and walks on over him.
- **NOSE_KEEP** (gait.ts:768): each stand for a follower lasts the hold at most (`s.stood`), then it takes the step.
- ENG-33R's `s.stay` and the clock hold are deleted (new replaces old).

**How it reads (Dot's rule).** When it waits, nothing of it moves and no foot is in the air: it never shows a frozen mid-step. At its
heel the half-step is a pause, then its head comes up into the stop (the sign shows), then it walks on. **The bound:** its clock never
stops for him. A still step is one step (0.8 s Normal, 0.9 s Easy); marking time, at most 3 still steps before a foot moves (no 4 feet
fit inside 2 x 267 px); the closing waits behind its nose at most the hold (6 s Normal, 4 s Easy), NOSE_KEEP at most the hold per stand.
Not changed (the lead's ruling 2:47 PM): KEEP_IN, out of his view.

## The tests (counts lines; the whole files)
TODO_TESTS

## The never-stuck guard
TODO_GUARD

## On the page (built page of TODO_HEAD, tools/testlink/build.py; dist at `TODO_DIST`)
TODO_PAGE

## Stills (Normal, upright and sideways, on the built page; each case STAGED: he is set where the case puts him and stands)
TODO_STILLS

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
