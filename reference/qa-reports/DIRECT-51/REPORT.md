# DIRECT-51 REPORT: 5-1 "Don't Sit", the whole level as data

STATE and EXACT NEXT STEP: see the bottom line of "What is left". Branch `t-direct-51`; base db5991b36 + t-eng-w5base 8b4c8a2d0 + t-eng-light bfb95700c.

## The level (src/game/direct/level51.ts)
One idea: bark is safe, soft puts him to sleep, standing still finds secrets. Roots up to Meeca's carving; orchids that shut, or a bough over
them; hops, a dip under a plank, props that are the step up; the first stump; up and along the old tree; the bolster in a hollow beside the
way; two ponds; the polite trolley with a bough over its head, then two more; up the last tree and down the stairs of evening into dusk; the
broad stump before the set table.
34,318 px to the shrine, 45 heights, longest flat single road past the landing 850 px, the commonest height 8.5% of the way.

## The bar
| line | result | head | log |
|---|---|---|---|
| castBots 1-40, both settings, fake input | 360/360 to the shrine, 0 lives, 0 hits, 0 rescues, shortest 140.2 s; medians adult 146, kid 152 (Normal), child 7:01 (Normal) | f103da30c | logs/cast-f103da30c-s1-40-fake.txt |
| the lines, adult Normal upright and kid Easy sideways | BAR PASS, BAR PASS: all eight in order, never more than one card waiting | f103da30c | logs/lines-f103da30c/ |
| hardness meter | Normal 2.9, Easy 2.6. **The 41 is dropped for 5-1 (the lead, 12-22): it is the stroll that teaches one rule, and a meter that reads the shipped 4-7 as 0 cannot judge a hand-made level; the lead judges it by playing it.** | f103da30c | |
| directLevel51.test | 11 of 12: **ONE RED, OPEN**: "played: one plain jump", the trolley's lesson (below) | 2e5b6bc5c | |

## Open faults (none in the level's data)
1. **The trolley's lesson can be missed** (w5Play.ts:420, stepTrolley's 'home' phase): parked, it says nothing. 5 of 26 timed arrivals on
   each road pass the first one untold, and on the adult page play "How polite" was never said. ENG-W5T builds the fix. The red stays red.
2. **A square hole at the foot of every step of 60 px or more** (protoArt.ts:2243 faceCut). ENG-STEPFOOT. stills-fault/.
3. **The gold sunbeams lie over Pokey and the soil, upright.** ENG-LIGHT.

## Stand-ins and roughness, plainly
- The broad stump he ends on is a bark block (art lane: a cut stump, 360 wide, about 55 high, flat top).
- Dot in the earth on some sheets is my shooter setting him down: in the played page she is never there (nine play frames looked at).
- The laugh with the last orchid needs its own opening distance (about 100), the tipping cup a piece that rocks: both with ENG-W5T.

## The old 5-1: where each thing went
- Its plan and its eight lines are gone (w5Stages.ts, w5Lines.ts). 5-2 is "Quiet, Please" until its own level lands; its two reminders lost
  their "again" and "another" (the spoken `old` words changed the same way: they are what the engine sends). gen2/worlds/w5.ts lessons:
  chair, spider and double now name 5-2.
- Finds, medals, badges: 5-1 held none. The journal's spider card is met in 5-2; a save that has it keeps it.
- Tests, each re-found BY PROPERTY through w5FindHarness.ts (it THROWS when no stage holds the thing): w5Fair (tall stumps, the soft seat,
  the wobble), w5QA5 and w5SpiderView (awake spiders), w5Play and medalStats (a soft chair), dotStuckHelp and w5Order (a low and a tall stump).
- Moved to the stage that holds the thing: w5Order, w5Teach, artDress, dotBox to 5-2 and 5-3; w5Stages' opening test split: the carving and the
  table to directLevel51.test, the chairs, guests and spiders to 5-2 and 5-3.
- Its "every step before the lesson is one plain jump" is now the whole level: a one-jump player walks 5-1 from the glide to the shrine.
- w5RealReach plays the stage the game builds; stump petals are stood for in the engine. Ground wholly past the shrine is let off only while
  bare (the lead's yes, on a plant). The plant's two lines, red: `flower #990001 at (34730, 1106) is never picked up`; `the level check
  reaches platform 95 (x 34430..35010, y 1140), the engine never does`.

## Learned
- Measure the draft with the bots before sending the plan: five minutes, and the plan's seconds were real.
- A line needs its whole reading time of road before the next (about 1,200 to 1,700 px at a run), or the page drops it.
- A soft bed and a prop are solid to the world's bottom: never over a road. A floor lower than the ponds' water is water: a life.
- Lay raised ground side by side, never one floor on another.
- An upright screen sees about 330 px ahead and 135 behind: a moving piece's whole stretch must fit in that.
- Never edit files under a dev server that a page play is using: play from a frozen worktree.
