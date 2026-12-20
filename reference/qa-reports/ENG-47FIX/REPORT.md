# ENG-47FIX report: four engine faults that held 4-7 back (with the lead's rulings of 2:52, 3:10, 3:38, 3:41 and 3:57 PM)

**STATE:** final code head **d0635dab3** on t-eng-47fix (base edbc43824; no level data touched). Jobs 1, 2 and 4 and item 3 are built
as the lead ruled; job 3 needed no engine change. The bar on d0635dab3 is the table under "Bar".
**NEXT STEP (exact):** the lead reads the bar, the stills (stills/STRIP-*-d0635dab3*, stills/1-1/) and the base-vs-head goal table.

Times are Eastern, pasted from `date`. Started 2:38 PM. Checkpoints: 1 at 2:49, 2 at 3:06, 3 at 3:54. A premature DONE went at 3:36,
before I had read the lead's 2:52 / 3:10 / 3:23 messages: my miss (I had not read my queue). Frame numbers and page timings come from
a software renderer (headless Chromium in a cloud container), not a phone.

## What changed (on d0635dab3)
- **Job 1 (accepted 3:57)** `src/game/vinePair.ts` `wayDownTrunk(v, platforms, travel)`. A trunk is a WAY DOWN only where (a) its top
  is a floor (the old test, kept as `floorTopTrunk` for the dark's light, so nothing drawn changes), (b) a floor lies within 120 px
  under its foot, and (c) that floor reaches further along the stage's travel than the floor at its top. On a way down this is always
  true; on a climb up or in a room, never. `lessons.ts` reads `LessonScene.travel`; `engine.ts` passes `this.mode.travel`.
- **Job 2 (ruling b 3:41, accepted 3:57).** `lessons.ts`: `lessonDone('shrine')` is true once the door is touched, and `engine.ts`
  lessonTick asks nothing after the reach. The goal lesson is asked by DISTANCE to the door, the same in both shapes: within
  `GOAL_ASK_PX` (~748) and never inside `GOAL_FLOOR_PX` (~598 = (GUIDE.flyMs + minShowMs) x PHYS.maxRun). Its "not behind him" follows
  the stage's travel. It used to read a run right only, so climbs and run-left stages never got the line. A goal line WAITING with him
  inside the floor never starts (`dotGuide.ts` TickEnv.`late`, set in `DotGuide.tsx`).
- **Job 3 (closed 3:10):** no engine change. The clear card counts its TIME up from 0 (`countUp.ts`), and DIRECT-47B's stills read it
  mid-count. The engine sends the reach's game time.
- **Job 4 (accepted 3:10)** `dotGuide.ts` ownCutIn `wayBack`, `Waiting.nearX`. A wayside card with no place of its own, cut by the
  level's own line after it was on screen, comes back only within LATE.px of where that showing landed. These come back as before: a
  card cut unseen, a card about a thing with a place (the fern clue), and a card cut by a first-time hazard lesson. CARDLIFE job 4
  (5a1648f77) does NOT fix it: cherry-picked onto a base scratch, way.4-7 still came back at x 34,526 (job4/).
- **Item 3 (the lead 3:38; accepted 3:57 with one guard)** `dotGuide.ts` TickEnv.`laidWhole`, `wholeHoldPx`, `waysideCard`,
  `Waiting.heldFor`; `DotGuide.tsx`. A wayside card does not START with the level's own line laid within a whole card's reach ahead
  (Dot's flight + its minimum, at his speed). Held so, ruling 2's 8 s / 600 px window is kept until that line is done; then the card
  shows once, whole. A card queued behind a level line already up is dropped by ruling 2, as before (dotGuide (B)). The guard: a held
  wayside card never starts within the goal lesson's ask distance of the door (TickEnv.`nearGoal`, `lessons.ts` goalNear). On every
  traced run the guard dropped nothing: way.4-7 started each time (below).
- **Tests.**
  - `src/game/wayDownGoal.test.ts`, 7 tests: jobs 1-3 and the distance ask.
  - `src/game/waysideOnce.test.ts`, 6 tests: job 4, item 3, the guard, 3 pins.
  - `lessons.test.ts`: the two 3-1-tower scenes now carry the travel and the storey under the trunk's foot, and the exit fixture sits in
    the ask's band. 150 px is no longer asked (the ruled floor). That fixture was red from 93151dfe8 to 566840579 because I had not run
    lessons.test: my miss.

## Job 1: the table and the lead's 3:10 conditions (accepted 3:57)
- **Table** `job1/table.md` (both settings, layout 1, every stage): the base fires on 54 stages / 460 trunks (Normal), the head on
  24 / 88. 4-7 drops 6 to 0; 3-1 keeps 21 of 21; every climb-up stage drops to 0.
- **Only-way column = 0.** Command: `npx tsx reference/qa-reports/ENG-47FIX/waydownFinds.mts {normal,easy} all`
  (job1/finds-*-566840579.txt). Trunks the head drops: 372 / 377. Of those, the ones whose climb down is the only way to a petal, find,
  golden seed or trail mark: 0 / 0. The check cuts only the edges from a trunk's top floor into it, on the level check's own reach
  graph. PLANT=1 (every edge in cut) finds 3 on 4-7 alone, so it can see a loss. No clause (d).
- **Required climb-down.** On that graph none is required anywhere (he can always drop). So I checked in play (kid, fresh save, the
  engine's own lessons; job1/climbdown-where-*.txt). The lesson first fires at:
  - **1-5:** Normal 60.2 s x 13,446, the same as the base; Easy 88.6 s x 20,536.
  - **3-1:** 3.0 s x 949, Normal and Easy.
  The base's first fire was 1-4 at 24.2 s, a climb-up tower: a false one, now gone.

## Job 2: where the goal lesson shows, every stage, base vs head (job2/table-goal-base-vs-566840579.md, 408 rows)
Each run: the kid, a fresh save per stage, seed 1, the engine's own lessons and camera (`goalWhere.mts`).
- WHOLE = asked at least 1.5 s before the reach. BLINK = asked, but less than that.
- NONE = never asked. Every head NONE where he reached the shrine is a boss arena (1-10, 5-10, 6-10, 7-10, 8-10, 10-10), where lessons are
  off by design. The other NONEs are runs where the kid never reached the shrine within the 420 s cap.

| | Normal sideways | Normal upright | Easy sideways | Easy upright |
|---|---|---|---|---|
| base edbc43824 | WHOLE 60, **BLINK 1**, NONE 26 | WHOLE 6, **BLINK 53**, NONE 28 | WHOLE 68, BLINK 0, NONE 22 | WHOLE 9, **BLINK 60**, NONE 22 |
| head 566840579 | WHOLE 67, **BLINK 0**, NONE 20 | WHOLE 66, **BLINK 0**, NONE 21 | WHOLE 74, **BLINK 0**, NONE 15 | WHOLE 74, **BLINK 0**, NONE 16 |

- **1-1 is WHOLE in all four on the head** (asked ~706 px out, 2.4 s before the reach). On the base it is BLINK upright (264 px, 0.8 s).
- d0635dab3 changed only held wayside cards after 566840579; the goal-ask code is the same.
- **1-1 on the real page** (566840579, adult N, page/page-566840579-1-1-*): the card is on screen upright from 36.5 s (x 31,374) to the
  reach at 38.57 s, and sideways from 43.5 s to 45.47 s. Whole in both shapes. Stills: stills/1-1/head566840579-ask-{1,2}-*.jpg.

## Bar (d0635dab3 unless named)
| Item | Result | Log |
|---|---|---|
| Toys, base edbc43824 | wayDownGoal RED 6/7 (job 3's GREEN: the engine was right); waysideOnce RED 2/5 (job 4 + item 3; the 3 pins green) | toyfinal-*-base-edbc43824.txt |
| Toys, head | wayDownGoal 7/7, waysideOnce 6/6 (also in the test files row) | logs/tests-d0635dab3/ |
| 4-7 page trace, adult N upright (shrine tail) | SHRINE, 0 hits/lives/rescues; **no climb-down line**; **way.4-7 once**, at 93.5 s x 34,526: held for the warm-air teach, then shown whole (the lead: a story aside, not tied to its spot, so once and later is right); **goal line 142.3 s x 48,726, 3.4 s before the reach** (145.73), gone at the reach; **card 2:26 = reach** | page/page-d0635dab3-L-aNu.txt |
| 4-7 page trace, kid E sideways | SHRINE, 0 hits/lives/rescues; no climb-down line; **way.4-7 once**, at its spot (70.8 s x 24,861: the teach is beyond a whole card's reach at his speed, so no hold); goal line 160.7 s, **3.5 s before the reach** (164.17); **card 2:44 = reach** | page/page-d0635dab3-L-kEs.txt |
| 4-7 adult N sideways (stills, shrine tail) | SHRINE, 0 hits/lives/rescues; no climb-down line; **way.4-7 once** (92.8 s x 34,526, after the teach); goal line 143.4 s, **3.2 s before the reach** (146.60); **card 2:27 = reach** (146.6 rounds to 147). Stills: STRIP-headd0635dab3-aNs.jpg: the goal card up at the shrine edge, none in the sail; the clear card mid-count at 2.5 s (2:18) and 2:27 once counted | page/page-d0635dab3-L-aNs.txt |
| castBots 4-7 1-40 both, fake | **every tier 40/40**, 0 lives, under the floor 0; every tier line IDENTICAL to DIRECT-47B's castbots-fake-b8789c685.txt (`diff` empty) | logs/castbots/castbots-fake-d0635dab3.txt, diff-fake-d0635dab3.txt |
| castBots 4-7 1-40 both, touch | **every tier 40/40**; every tier line IDENTICAL to DIRECT-47B's castbots-touch-b8789c685.txt (`diff` empty) | logs/castbots/castbots-touch-d0635dab3.txt, diff-touch-d0635dab3.txt |
| Test files (58: the brief's four, every importer of vinePair/dotGuide/lessons, the DotGuide component tests, the toys) | **58 files, every one EXIT 0; 583 tests, 583 pass, 0 fail** | logs/tests-d0635dab3/SUMMARY.txt |
| tsc / generality / the lock vs edbc43824 | PENDING | logs/tsc-d0635dab3.txt, generalitycheck-d0635dab3.txt, lock-check-d0635dab3.txt |

Kept from fce91d967 (before the 3:10 rulings): traces in both shapes, castBots fake and touch (identical to DIRECT-47B), the lock
102/102, and 55 test files 569/569.

## Item 4 (4-5's petals tip)
On 566840579, adult N upright, "Run through petals to pick them up." showed once (3.0 s, x 503). It is the fruit lesson's card, not a
wayside card, so the place limit does not touch it. The lead checks WAITHELP's double on the 0.10.16 line himself (3:57).

## Found, not mine
- The goal line BLINKS upright on the live game on 53 (Normal) / 60 (Easy) stages: the base table above. Fixed here.
- The dark's light still marks every floor-top trunk (`floorTopTrunk`): left unchanged so no picture moves. The lead's call.
- My slips:
  - b0c017588's trailer names the lead's session.
  - ee8422ba4 was pushed with tsc red.
  - The 3:36 DONE went out before I read my queue.
  - A "3:47" in a message was not pasted from date (date said 3:39).

## Learned
- Read the message queue (ReadNotifications) at every checkpoint: the lead's rulings arrive as notifications, not turns.
- A queue toy must cut at the page's own moment (inside the minimum time), not a tidy one.
- "Not behind him" written as `x >= px - 40` assumes a run right; read the stage's travel.

## Hours and cost
Started 2:38 PM. get_session shows no cost field (REPORTED: none to quote).
