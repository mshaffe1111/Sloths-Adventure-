# ENG-QUEUE: a line or a tip never lands in another beat

Base 3fc614ebfc36a91c71ae7a3066d5e3d55222c4ec (ENG-MUST 5e2e23ba5 + ENG-CHIME 2d383f4c4, merged clean: no conflict-touched files).
Branch t-eng-queue. **Code head 2e3d0d565d6c32e20cbef94d1a4c028b59e4232e** (fbd60250c, fc2960f7a and ca97bb9a2 superseded on 12-17: see "Found after GO"). GO at 8:55 PM ET (the union's hand-off); the times here come
from `date`.

## The causes (CHECKED in the code; the trace is DIRECT-43's trace-final, one tap in the whole stage)
1. **The crumble tip after the shelf.**
   - The lesson was sent late: `lessons.ts` pickLesson measured the crumble, bounce and moving lessons to the platform's MIDDLE. On a
     wide shelf that is past its start, so it was sent at x 14,647 for a shelf from 14,760.
   - Then it waited: `dotGuide.ts` cutsIn `overOwn` made a stock lesson wait out the level's card's whole reading time (the note, 27.5 s),
     so it showed at x 15,122, on the shelf.
2. **The molting line in the finale.**
   - `DotGuide.tsx` queued a wayside aside with waitMs 60000.
   - On top of that, the 8 s story gap and the calm gaps and busy limit applied.
   - Nothing tied it to where it was laid: it showed 3,052 px late.
3. **The ~3x hold.** ENG-MUST (B)'s handOff gave way only to a line that passed mayStart. On Tips the 30 s gap or the busy limit stops a
   plain line, so the card stayed its untapped 3x (3-9's bat card).

## What changed (file:line on the head)
- `lessons.ts`:
  - pickLesson measures to the platform's NEAR END: the nearest point of its span to him. The place used for "behind him" stays the
    middle.
  - `HAZARD_LESSONS` (foe, nostomp, eagle, tough, gap, crumble, moving, water): the first line of each carries `GuideLine.hazard`.
- `dotGuide.ts`:
  - **Ruling 1, cutsIn:** a hazard lesson comes in over any card once that card has had GUIDE.minShowMs, except:
    - a must card, a warning, or another hazard's lesson;
    - **the level's own TEACH card** (stageTeach; see "Deviation");
    - a lesson that has already been shown once (it doesn't take turns).
    The card it cuts comes back to be read in full (push's `heard`). The level's own line (ownCutIn) does not cut a hazard lesson before
    that lesson has been on screen its minimum time, and a card coming back to be finished never does.
  - **Ruling 2:** `LATE = { ms: 8000, px: 600 }` and `lateWindowed()` cover a laid line (GuideLine.laid) and a `story:` wayside aside;
    must, warn, teach, goal, a puzzle's step and a scene line are outside it.
    - The tick drops such a line, unsaid, once 8 s have passed since it was queued, or he is 600 px from his x at its first tick.
    - Its clock stands still while the goal card holds every line or a camera moment hushes this one.
    - A card coming back to be finished (`back`) is outside the window.
    - Such an aside, while it is still IN its window (queued fresh, `inWindow`), takes the breath, not the 8 s story gap, and is not held
      by the calm gaps or the busy limit (mayStart): it is said at its moment or never.
    - A windowed line that steps aside (yield) keeps its moment (`moments`), so it comes back only inside its window.
  - **Ruling 3:** a card that ends having had its reading time gives way to ANY line waiting. That covers handOff (read in full) and
    tick's own ends (read, its move done, capped). Those lines count as asked (tapSeq), as after a tap: only the breath applies.
  - TickEnv.px is new. `DotGuide.tsx` and `tools/inspect/firsttimer.ts` (the bots' model of Dot) pass his x.

## Deviation: ACCEPTED by the lead's ruling (12-15, on checkpoint (b))
A first-time hazard lesson does not cut the level's own TEACH card (stageTeach): it waits that card's reading time. dotTeach.test's P13 stays as it is. Over a laid story card or an aside it still cuts in after GUIDE.minShowMs. The lead also accepted the other three refinements (no cut by the level's line before the lesson's own minimum, a card coming back is never cut, the window clock stands still under the goal card or a camera hush) and the four rewritten tests named below.

### What I wrote to the lead at the time
The hazard cut-in does not apply over the level's own TEACH card (stageTeach). With it, dotTeach.test's P13 went red: the stock foe lesson
cut a stage teach line at 2 s, which is 1-3's old trap-tip defect. 4-3's note is a laid story card, so 4-3 is fixed either way.

## Tests rewritten to the rulings (old -> new)
| Test | Old assert | New assert |
|---|---|---|
| dotGuide.test (B), the wayside case | the aside came a story gap after the 27.5 s note gave way at its reading time | the aside is dropped (past LATE.ms long before the note is read); nothing waits then, so the note keeps its 3x |
| dotGuide.test (B), the general case | gives way at max(reading time, the calm gap) | gives way at its reading time (ruling 3) |
| dotOnTime "1. the reverse" | a general line, even a hazard's lesson, never cuts the level's card before its reading time | a first-time hazard lesson comes in at the card's minimum time and the card comes back; a non-hazard lesson (the flag's) still waits for the reading time |
| dotOnTime "1. the spacing" | two plain lines keep the calm gap between them (10 s / 30 s) | on the phone the second comes after the first's reading time + breath (ruling 3) |
| storySeen "a must-know card and a warning" | the laid line waits for both and is said after | said after a warning (within 8 s); dropped when a must card's untapped 3x runs past LATE.ms |

## Found after GO
### 1. By the touched run (12-15, on fbd60250c), fixed in fc2960f7a
w5Order 5-2 and 5-3, "every first-time line comes before its thing", went red: `# tests 1003 # pass 1000 # fail 2` (base 3fc614ebf: 15/15).
- 5-2's opening aside stepped aside at 9.7 s and came back. The window's exemptions also applied to that comeback, so it took the card
  right after the spider card and held the cakes' line 525 px late.
- On seed 38 it came back at 66 s, over the soft chairs' line.
- Fix: the exemptions apply only to a line in its window, and a stepped-aside windowed line keeps its moment.
- w5Order + queueBeats + Dot's queue files: 215/215.

### 2. By the 4-2 page trace (12-17, on fc2960f7a), fixed in ca97bb9a2
- Two lines shown on base were lost: the leaf teach and the headwind teach.
- Cause: ruling 3 lived only in handOff, and a MOVE tip ends by tick's own branch. After 4-2's climb lesson, the lines waiting never counted
  as asked, and Tips' 30 s gap held them with nothing on the card (17 s) until they dropped.
- Headless, the base stalls the same way.
- Fix: every card that ends having had its reading time makes the waiting lines asked.
- 309/309 on Dot's queue files, w5Order and queueBeats.

### 3. 4-2's headwind teach: the lead's ruling (c), 12-17, done in 2e3d0d565
- Ruling 1 lets the gap lesson show as soon as it is sent (x 7,279 vs x 9,503 on base), so it uses one of Tips' two starts per 30 s.
- The headwind teach (FIRST_OF headwind) arrives about 7 s later, meets the busy limit, waits out its 9 s and drops.
- Exempting first-time things from the busy limit breaks dotTips.test "no more than two lines start in any 30 s", so it was reverted.
- Options put to the lead:
  - (a) leave it;
  - (b) first-time things skip the busy limit;
  - (c) a hazard lesson that comes in by ruling 1 does not count toward the busy limit (my recommendation).
- RULED (c). `dotGuide.ts` hazardCuts / push: a hazard lesson that comes in by ruling 1 is not recorded toward the busy limit. The dotTips
  30 s test is unchanged.
- queueBeats.test (c): the gap lesson cut in over a card, then the headwind teach (hint.4-2.head) with nothing up. RED on ca97bb9a2, GREEN.
- Dot's queue files: 336/336.
- Page, 4-2 on 2e3d0d565: "Flick up to hop up or over." at x 7,293, and "Chimes swinging at you? That's a headwind." at x 8,981.

### 4. 4-2's leaf teach (asked by the lead, 12-17): not live 4-2's
- The 4-2 in these page plays is this base's old generated 4-2. Its leaf line ("Your leaf! Flick up, then keep your thumb on the glass as you
  fall") is a plain stage hint, a move row with no `teach`.
- On Tips the busy limit (`dotGuide.ts` mayStart, the busy check) holds it: its two starts are spent by the wayside opener (2.5 s) and the
  climb lesson (4.6 s). It waits past its 12 s and drops, on base as on head.
- Live 4-2 (main, the hand-made level42.ts:331) lays the leaf line as `teach: true`. A stage teach line is `soon` and skips both the gap
  and the busy limit, so this mechanism does not hold it there.
- Not changed: it is the old plan, and the busy limit is the pacing rule the dotTips test pins.
- The leaf teach's loss on head is also seen on a second base play (trace/4-2-before-...-run2): page timing, not this change.

## Proof
| Item | Counts line | Log |
|---|---|---|
| tsc | 0 lines | (before each commit) |
| queueBeats on base 3fc614ebf | `# pass 1 # fail 3` EXIT 1 | logs/queueBeats-base-red.txt |
| queueBeats on head | `# pass 4 # fail 0` EXIT 0 | logs/queueBeats-head.txt (on 8afab60ee; the file is unchanged since) |
| plants, each red on its own test | centre-measure -> 1; hazard cut-in off -> 1; window 60 s -> 2; asked-on-read off -> 3 | logs/plant-*.txt and .diff |
| touched on fbd60250c (superseded) | `# tests 1003 # pass 1000 # fail 2`: w5Order 5-2/5-3, "Found after GO" 1 | logs/touched-fbd60250c-superseded.txt |
| touched on ca97bb9a2 (superseded) | `# tests 1003 # pass 1002 # fail 0 # todo 1` EXIT 0 | logs/touched-ca97bb9a2-superseded.txt |
| touched (accept form, base 3fc614ebf) on 2e3d0d565 | `# tests 1004 # pass 1003 # fail 0 # todo 1` EXIT 0 (tierBots in it: 1-1's calibration did not move) | logs/touched-2e3d0d565.txt |
| lock vs 3fc614ebf | `lock: wrote 3264 builds of 102 stages` (base); `lock: 102/102 stages unchanged` (2e3d0d565) | logs/lock-base-3fc614ebf.txt, logs/lock-head-2e3d0d565.txt |

Page traces: the scratch merge t-direct-43 b7ed322ba + the head + the molting line put back, as `dotOn('patience:r7b:done', ...)`. Adult
bot, no taps (tools/pagebot.mjs, REL-42's with PB_NOTAP), the bar by DIRECT-39's trace.py and DIRECT-43's spots43.json, by-line by
tools/bylines.py.

**4-3 Normal upright (on 2e3d0d565):** BAR PASS, shrine, 0 rescues.
- Crumble tip at x 14,536 (the shelf starts at 14,760).
- Molting line at x 15,617 (its moment is 15,620).

**4-3 Easy sideways (on 2e3d0d565):** BAR PASS.
- Crumble tip at x 14,564.
- Molting line at x 15,620.

The rounds on fbd60250c, fc2960f7a and ca97bb9a2 are in trace/round2-4, as text.

Base, for comparison (3fc614ebf + the molting line):
- Normal: tip at 14,838, past the shelf's start; molting MISSING.
- Easy: tip at 14,804; molting LATE at 16,630.

**By line, before vs after:**
- 4-3 Normal: LOST 0.
- 4-3 Easy: LOST 1, the petals' lesson at x 374. This is page start timing. On head the bot was at x 687 at 2.6 s (x 374 on base), so the
  fern's teach came first; the petals' lesson waited behind it and was dropped as old news once the petals were behind him (ENG-DQ's
  rule, unchanged).
- 4-1: LOST 0.
- 4-2: see "Open" above.

## Learned
- A queue rule that changes WHEN a line may start has to cover every way a card ends (handOff, and tick's move branch), and every way a
  line comes back (back, again, yield). Each one I missed showed up as a different stage's lost line.
- Page plays of the first-timer bot are not repeatable to the line: one base play showed 4-2's leaf line and the next did not. Run a
  before/after diff twice on the base before blaming the change.

Hours: Tue 8:55 PM to 9:40 PM ET, and Thu 10:43 AM to about 12:00 PM ET.
