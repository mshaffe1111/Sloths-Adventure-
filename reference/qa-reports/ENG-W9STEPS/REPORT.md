# ENG-W9STEPS: five steps, and the sixth melts the first (12-23)

Base 31411435f5ad76118acb572e8ff7cad025532cb1. **World 9's commit: 72686d3c9e9fe2ed8674b17f2abd4ed51a4db93e**, carried in `w9steps.bundle` (this session may push one branch only). CHECKED by me unless it says REPORTED.

**Play it:** `git fetch reference/qa-reports/ENG-W9STEPS/w9steps.bundle local-w9steps`, check it out in a folder of its own, `python3 tools/testlink/build.py --toy steps`, serve `tools/testlink/dist-toy-steps/`. Built only, not put anywhere. In dev: `?fixture=steps`.

## Worst first
1. **No thumb on glass has played it.** Mine are touch events sent into the page. The question (does he pour in front of his feet without stopping, and laugh when the first one melts?) is open.
2. **Upright, the view has to ease wider** or the melt is off the screen: he sees one step behind him, and the first is five back. He is about a quarter smaller there. The lead approved it from the stills.
3. **Place 3's rule is not the brief's.** The brief's tap knocked a step out in 1 and 2 and made it taller in 3. Now HOLD ALWAYS POURS, TAP ALWAYS KNOCKS OUT; held with no lava in reach, the step in front grows. The lead agreed.
4. **The sounds are borrowed and I have not heard them**: the water's splash, a rock's warning for the melt, the crumble for a knock.
5. **The level bots cannot pour.** Only the test's own hands can. No level can be built on it until they learn it.
6. **He can still press too late**, running at the lava's very edge. He misses, hops back, and with the thumb still down pours on. It costs nothing.

7. **Upright, the lava under the steps is one flat orange down to the bottom of the screen.** That is for the paint.

## After the lead's play (accepted, 1:41 PM)
- **A step two high is ONE column** that got taller: its new top glows as it grows, and no seam is left (`stair.webp`). With two there and one about to go, the red edge is on its top half alone.
- **The page** opens on place 1 and carries no game's name: not in its tab, its shared card or its splash. That holds for every `--toy` page built on this line, the faces and the dig too.
- **A miss counts as a fall** for the General's count, once World 6's `fell` is joined (e204c0c81 on `t-eng-w6basket`); until then the line does nothing.

## Flown against the brief's sums
| Brief | Flown |
|---|---|
| a roof 24 over his head: about 155 px with a jump, a second jump and the leaf | 191, and he catches a floor 200 away: two places for nothing. At 18: 135. The roof is 18, and the row refuses over 20 |
| hold and run: the next place hard before his foot, every time | yes: 20 starting places, both settings, 440 pours, no miss |
| place 3 needs two stacked and one beside | yes: three of his five. With one or none he comes nowhere near (swept) |

## Real fingers found what my driver did not
- **A quick flick to jump knocked out the step he was jumping on to**, and spent water, and splashed. A flick is a jump and nothing else now.
- After a miss with the thumb still down he walked into the lava for ever. He pours on.
- Arriving with the thumb down, the step grew into a wall in his face. Nobody pours upward: water goes on a step no higher than his feet.
- Holding while running at a step already there, he waited 0.3 s in case it was a knock, and missed. Running, the thumb only pours.
- The page wrote each finished play down twice, the second as "not to the end".

## Choices the brief did not make
- A tap within 0.4 s of another TAP never knocks out, not only after a pour: a thumb tapping fast put a step in and took it out again.
- A step grows once (two high) and never quicker than 0.45 s after the last pour, so it is seen to grow.

## What changed
| Part | Where |
|---|---|
| The rule, plain and pure; the row and its faults; the count of every state | `src/game/pourSteps.ts` |
| Running it, his thumb, the drawing, the log | `src/game/pieces/pourPiece.ts` |
| The punch thumb: down, let go, or taken back (`InputState.act`) | `inputEngine.ts`, `touchGestures.ts` (one getter), `TouchController.tsx`, `PadController.tsx` |
| One row, `Beat.pours` | `direct/lay.ts`, `stageGenerator.ts` |
| Two lines: the pot takes the thumb; no mega punch | `engine.ts` |
| The toy 9-80, the page, its log, its player | `direct/pourHarness.ts`, `src/toy/StepsToyApp.tsx`, `pourWatch.ts`, `tools/testlink/stepsplay.mjs` |

## Proof
| Bar | Result |
|---|---|
| Its own tests | 13 of 13 |
| Never stuck, every state | 3 places, 5 steps: 65; 8 places with 5, 6, 7: 22,054, 115,210, 430,330 states. 0 stuck |
| Nobody crosses without pouring | 276 tries a setting, off banks and steps, both ways: 126 px at the furthest, two places are 200 |
| The built page by touch events, both shapes | hold, tap by tap, fast taps, turn round: all home, no miss, no knock (one tap-by-tap run stopped at my script's own limit, and went home alone) |
| Planted faults | 18 of 18 red (`planted.txt`), on 6bfec4501. Two were green at first, water growing a step under him in the air and a step growing for ever: both tests were weak, and are mended |
| The lock against the base | 3,264 of 3,264 builds, 102 of 102 stages the same (`lock.txt`), on c9860f2d6; what came after is tests, the drawing of a tall step, the page's name and one line for the falls |
| Types, generality | clean |
| Draw check | not run on the toy: it is gray and in no world's list |

## Learned
Send fingers into the built page before trusting a driver that sets "thumb down" by hand. Every fault a player would have met came from the join between a flick, a tap and a hold.

## Clock
Started about 1:00 PM ET. Gaps 1 and 2 to the lead about 1:13. Place 3 by finger at 1:34, with a release's share run in between. The session tool shows me no cost.
