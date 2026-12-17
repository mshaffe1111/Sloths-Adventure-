# ENG-CHIME2: a chime rings for its lane, wherever its pole hangs

Engine builder ENG-CHIME2 (Opus 5.5 high). Base origin/release-0.10.14 at 6ce526f55. Branch t-eng-chime2, head: see the last commit.
Started 17:44 EST, report finished 18:17 EST (times from `TZ=America/New_York date`). Logs: this folder.

## What changed
- **The fault, confirmed (base):** `src/game/w4Play.ts:515` `if (!z || Math.abs(c.x - p.x) > 700) return;`: a chime rang only within
  700 px of its POLE.
- **`src/game/w4Kit.ts:28` `CHIME_HEAR = 700`**, **`:36` `chimeHeard(c, z, x)`**: heard within CHIME_HEAR of the lane's box (its zone's
  x0..x1) OR of the pole. **`:41` `chimeSeen(c, x)`**: the pole itself within CHIME_HEAR (the old test).
- **`src/game/w4Play.ts:516`** the ring uses `chimeHeard`. The ring itself (chimeLean warn/ringing, the 0.6 s spacing, the sound) is unchanged.
- **The first-time line 'w4:chime'** (`w4Play.ts:521`): with lane hearing alone it could now be asked for while the pole is up to a lane's
  length plus 700 px ahead, off screen (4-3's second pole hangs 660 px past its lane's near edge... and 4-2's poles 3 and 4 hang past their
  lanes' far ends, 860 px from the near edge). The line says "they swing the way it blows", so it is only asked with the pole in his view:
  `&& chimeSeen(c, p.x)`. Its place stays `c.x`, which is honest because he is then within 700 px of it. So the line's timing is what it
  was on the base (the one difference: a lane ring just before the pole comes into view can hold the first seen ring up to 0.6 s).
- No stage data changed; no stage id, seed or x in engine code (`generalitycheck` PASS).
- New: `src/game/chimeLane.test.ts` (the bar), `tools/engine/chimeWalk.ts` (the walk it and the traces use).

## The bar I tested, and why it is stricter than "before the edge"
The walk (real engine, RealPlay, one 30 fps frame at each place): for every chime on every built stage, found from `DIRECT_LEVELS` (not a
typed list), both settings, he walks toward its lane from his spawn's side in 20 px strides from 1,600 px out. At each place the clock is
set to the lane's next warning, so only where he stands decides if it rings. With plain "it rings before the edge", the base PASSES 4-3's
second lane (rings 40 px before) and 4-4's (280 px before): the very lanes REL-44 found late. So the test asks for at least the lane's
whole warning at his full run before the edge: z.warn 1.4 s x PHYS.maxRun 285 = **399 px**.

## Proof
| Bar item | Counts line | Log |
|---|---|---|
| New test red on base | `# pass 0` `# fail 1`, `EXIT 1`: 8 chimes late or never (list below) | test-base-6ce526f55.txt |
| New test green on head | `# pass 1` `# fail 0`, `EXIT 0` | test-head.txt |
| Plant (a) old pole-only rule | `# pass 0` `# fail 1`, `EXIT 1` | plant-a-pole-only.txt |
| Plant (b) radius 0 | `# pass 0` `# fail 1`, `EXIT 1` | plant-b-radius0.txt |
| Walk, base | `# chimes 28 in-time 20 late 4 never 4` | walk-base-6ce526f55.txt |
| Walk, head | `# chimes 28 in-time 28 late 0 never 0` | walk-head.txt |
| touched.ts 6ce526f55 + chimeOnce + w4Stages | `# tests 185` `# pass 183` `# fail 2`, EXIT 1: both inherited (below) | touched.txt |
| Inherited, alone on base | `# tests 25` `# pass 23` `# fail 2`: the same two, same messages | inherited-base.txt |
| tsc | `EXIT 0` | tsc.txt |
| lockall --layouts 16 record (base) / check (head) | record `lock: wrote 3264 builds of 102 stages` EXIT 0; check `lock: 102/102 stages unchanged` EXIT 0 (it also prints a not-hashed note, "gen2 gained verdicts and drops", for 41 stages; reported by the tool, not a change it counts) | lockall-record.txt, lockall-check.txt |
| Frame cost | 28 chimes a frame (4-2 has 8): 0.150 us per frame, budget 33,333 us | framecost.txt |

**Late on the base (both settings unless marked):** 4-2 chime 3 (pole 11730, lane 10870..11690) and chime 4 (pole 5630, lane 4770..5590):
NEVER before the edge (poles past their lanes' far ends, not in REL-44's list). 4-3 chime 1 (pole 20160, lane 19500..20100): 40 px.
4-4 chime 1 (pole 9650, lane 9240..9750): 280 px Normal, 300 px Easy.

## Trace per stage (head, Normal; Easy is in walk-head.txt): first ring x / the lane's near edge / where he enters
- **4-2:** chime 0 5250/5990/5990, 1 8250/8990/8990, 2 11350/12090/12090, 3 **10170/10870/10870** (base: never), 4 **4070/4770/4770**
  (base: never), 5 4740/5480/5480, 6 10620/11360/11360, 7 12740/13480/13480 (700-740 px early each).
- **4-3:** chime 0 1740/2500/2500 (760 px early); chime 1 **18800/19500/19500** (base: 19460, 40 px).
- **4-4:** chime 0 4040/4740/4740, 1 **8540/9240/9240** (base 8960), 2 12070/13150/13150 (1,080 px), 3 18640/19340/19340.

## Found, not mine
- **Inherited:** `w4Runtime.test.ts:372` "Dot explains each World 4 piece...": `4-3: nothing Tips shows says "chime|wind" before the first
  of chimes at (2440, 1500)`, red on 6ce526f55 alone. A 4-3 teaching matter (level line / lead), not the ring.
- **Inherited:** `mistLook.test.ts:419` "2 shown, 390x844": `still standing at 14 s, the view is 440 wide, not back to its usual 469`,
  red on 6ce526f55 alone (a camera matter; the release branch's later engine.ts camera change may be what this needs).
- **Worth a listen (not checked by ear):** the ring test is x-only, as it was. With lane hearing, 4-2's upper lanes (top about -100..580)
  ring across their whole length plus 700 px while he walks below, so more chimes can be ringing at once on 4-2 than before.

## Learned
- "Before the edge" alone is too weak a bar for a warning: the base passed it by 40 px. Ask for the warning's own length at full run.
- RealPlay's `sim.w4.chimeRang` is a clean, sound-free way to see a ring in a test.

## Hours and cost
About 33 minutes (17:44 to 18:17 EST), inside the 45-minute budget; most of the wall time was the lock run. get_session gives no dollar figure; context used about 112k tokens.
