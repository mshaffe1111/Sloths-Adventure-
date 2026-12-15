# ENG-WIND job 6, step 1: 4-6's pacing (the lead, 1:43 PM ET 12-15)

Branch t-eng-46pace from DIRECT-42's head 8da6aa4cb. Logs only: no code commit (step 2 waits for the lead's word).
Every claim is marked CHECKED (run here, log named) or REPORTED (read, not run).

## The answer: the BOTS, not the time model

The bots time out. The stage itself does not run past its time, and the time model is not the cause.
Two rules in `tools/inspect/firsttimer.ts` freeze the first-timer bot on 4-6. With both fixed, every tier reaches the shrine,
and the quick tiers finish inside the stage's own length (STAGE_SECONDS '4-6' 240 s, protoStage.ts:371).
Two STAGE items make real falls longer than STAGE-RULES allows. They are named below, and they are not this fix.

## Cause A (bot): a still spot matched by x alone, at any height (CHECKED)

- `firsttimer.ts:3544`: `nearPuzzle` returns "a still spot" when his x is inside a mist column's x range. It ignores height.
  - 4-6 is a climb, and its top mist columns stand straight above the nest ledges 3000 px below.
  - So on a nest ledge he is "at a still spot", and `firsttimer.ts:4092` stands him there 6 s.
- `firsttimer.ts:3810`: `takeIn` re-reads Dot's last 4 lines EVERY frame.
  - So the 'still' that `firsttimer.ts:4094` uses up at the spot is learned again the next frame (`firsttimer.ts:3826`).
  - It comes from "Thick mist! Stand still and it shows the ledges." That line is shown at 76.5 s and is still among the last 4 at 400 s, because few lines follow it.
  - CHECKED in `scripts/shown.ts`: 'still' is in his learned set at every 10 s sample from 80 s on.
- Result:
  - Under any mist column, at any height, he stands 6 s, steps one frame, then stands again.
  - At a REAL mist column he stands for good and never climbs the ledges it shows.
- Evidence, headless (castBots' own call):
  - Expert Normal s1, t 370-420, on the nest ledge y 4381 (`ntrace-expert-normal-s1-t370-420.txt`):
    - `stillSpot` is on throughout, beside a nest that sleeps and wakes;
    - he creeps x 1120 → 1088 in 50 s;
    - he is under the mist column x 952-1152, y 1321.
  - Kid Easy s8, with the x match fixed but not the re-read, at the real column x 2645-2845, y 6072 (`ntrace-PATCH-kid-easy-s8-t195-225.txt`): back-to-back 6 s stands, never a climb.
  - Kid Easy s8, base: time spent per floor (`ytrace-kid-easy-s8.txt`; floors from `scripts/mist46.ts`):

    | floor | what is there | time |
    |---|---|---|
    | y 3745 | mist and 2 nests | 261 s |
    | y 4408 | mist and nest | 245 s |
    | y 3023 | nest | 126 s |
    | y 4705 | 2 nests | 111 s |

- REL-41's "stuck at the pinwheel-lift puzzle (x2320-2706)" is a LABEL from the same x-only match (`firsttimer.ts:3541`, rooms):
  - the room's box is y 6433-6943, and he was at y 7481;
  - the real stop there: the kid climbs trunk x 2487, steps left off plank 20 (x 2447-2774, y 7215) without a jump, and lands back on the floor plank (`trace-kid-easy-s8.txt`).

## The real page (pagebot on vite at 8da6aa4cb, kid Easy, seed 8 = `?layout=7`; both shapes) (CHECKED)

| run | upright | sideways |
|---|---|---|
| base 8da6aa4cb | shrine at 502 s, 9 rescues | shrine at 453 s, 7 rescues |
| base: frozen on the nest ledges y 5009/4705/4408 | 253 s | 194 s |
| with the fix (`fix-draft.diff`, scratch, reverted) | shrine at 321 s, 5 rescues | shrine at 319 s, 7 rescues |
| with the fix: nest ledges | 45 s | 27 s |

- Same shape both ways, and the same first rescues as headless (y 7481 at 68.7 s, the side fall at ~106 s).
- Stills:
  - `page-kid-easy-s8-upright/s14.png` (game ~213 s): he stands beside a SLEEPING eaglet on the y 4705 ledge, which is when he should walk;
  - `page-kid-easy-s8-sideways/s21.png`: the same stand at y 4408.
- Frame logs: `page*/log.json.gz`.
- Page and headless differ in degree, not cause. The page shows more of Dot's lines (a nest's "Whoa!" at 184.7 s), which push the mist line out of the last 4, so 'still' goes sooner. Headless, the same seed hits the 1200 s cap.
- A first try used `?layout=8`: the page builds variant layout+1, so that was the wrong stage. It was stopped and discarded.
- Its node process (PID 1326) outlived the first stop and wrote into the new sideways folder until I stopped it by PID. The final logs are the second run's (the summary line's g, rescues and log are its own).

## The fix (step 2, on the word): `firsttimer.ts` only, 8 lines (`fix-draft.diff`)

1. `nearPuzzle` (3541, 3544) reads at his height:
   - a still spot only within 60 px of its ledge's y;
   - a room only inside its box's height (this fixes the labels).
2. `stillUsedAt` (set at 4094): only a line put up AFTER he last stood at a still spot teaches 'still' again (3814, 3826).
   That is the rule the comment at 3828 already states ("a still spot's 'still' is used up at the spot").

Measured: every tier, seeds 1-6, headless, castBots' call (`sample-compare.txt`; the fix by monkey-patch, `scripts/ytrace3.ts`).
The draft diff gives the same result on kid Easy s8: 338 s, 6 rescues (`ytrace-FIXDIFF-kid-easy-s8.txt`).

| tier | base 8da6aa4cb: shrine/out of time, median, rescues | fix: shrine/out of time, median, rescues |
|---|---|---|
| kid normal | 2/4, 1200 s, 24 | 6/0, 414 s, 48 |
| kid easy | 3/3, 1028 s, 26 | 6/0, 383 s, 44 |
| adult normal | 2/4, 1200 s, 31 | 6/0, 407 s, 51 |
| adult easy | 4/2, 659 s, 41 | 6/0, 412 s, 54 |
| child normal | 3/3, 1078 s, 13 | 6/0, 382 s, 16 |
| child easy | 5/1, 648 s, 14 | 6/0, 328 s, 17 |
| middle normal | 4/2, 855 s, 4 | 6/0, 185 s, 2 |
| middle easy | 6/0, 326 s, 3 | 6/0, 202 s, 3 |
| expert normal | 3/3, 920 s, 3 | 6/0, 202 s, 1 |
| ALL 54 | out of time 22 | out of time 0 |

- Kid and adult rescues roughly double (for example 24 → 48), because they now play the whole stage, its falls included (Stage items below).
- The base seeds 1-3 file is the clean rerun in the second worktree. The first try ran beside an edit; it was stopped and kept as `sample-BASE-s1-3-STOPPED-edit-beside.txt`.

Lock diff: none expected. The fix is `tools/inspect` only and no stage is built differently, so the lock should stay 102/102 (step 2 runs it).

What it moves:
- bot rows on every stage with still spots (World 4 patience) or kit rooms, and wherever Dot's words carry 'stand still / wait here';
- 1-1 has no such line in middle Normal seeds 1-3 (REPORTED, `scripts/said11.ts`); the tierBots 1-1 calibration replay settles it in step 2.

Spread (the lead's call):
- `firsttimer.ts:3543` matches Dot's knots by x alone too, and returns BEFORE the still-spot check;
- the knots are on the across stages (4-2, 4-4, 4-5, 4-8), so a knot at another height can hide a still spot there;
- the same height test, against the knot's `ground`, would close it.

## Stage items: not this fix, named (CHECKED in RealPlay)

### a. A walk-under slot that R-165.698's rule misses: ENG-FALL's

- Where: 4-6 seed 1, shelf x 594-900 y 8122 (bottom 8146) over the floor x 900-1244 y 8152.
  - The shelf's bottom is 6 px above his feet. `walkBand.ts:20` `SLOT.level` is 2, so `levelCheck.ts:584` does not count it.
- What happens: off the trunk top at x 940 he walks left into it and falls 1469 px to y 9621.
  - This is the adult Easy s1 "x782" fall in REL-41.
  - The expert s1 does it 6 times, about 150 s (`ntrace-expert-normal-s1-t29-33-slotfall.txt`, `ytrace-*-expert-normal-s1.txt`).

### b. The tree's open outer ends

- A hop that overshoots a plank's OUTER end falls the whole tree:
  - kid s8: 4632 px, off the right end of plank x 2435-2995 y 5316, to the floor (`ntrace-kid-easy-s8-t101-104-sidefall.txt`);
  - expert s1 with the fix: 8688 px, down the left edge from the crown at y 1505, about 110 s.
- STAGE-RULES:171 (450 px at most) is checked by `w4Catch.test.ts` on hop GAPS only, between two planks, not on a plank's outer end.
- Whose it is: the lead's call.

## Polish check

- Page stills, judged as Matt would see them on a phone:
  - `s14.png` upright: Pokey stands, frozen, by a sleeping nest. Plainly wrong: a player walks then.
  - `s21.png` sideways: a frozen stand by a waking nest. Right then, but held for minutes.
- With the fix, `end.png` (both shapes): at the shrine.
- No game art or screen changes: the fix is in the bot.

## Lessons applied

- Times from `TZ=America/New_York date`.
- Long runs in the background, each to its own log ending `EXIT n`.
- At most 2 worktrees: wbase served the page, and w42 was moved to 8da6aa4cb for the clean base rerun.
- Stopped by PID only.
- A run beside an edit was discarded and rerun, not kept.
- The scratch edit was reverted: wbase is clean at 8da6aa4cb.
