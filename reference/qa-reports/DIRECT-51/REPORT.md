# DIRECT-51 REPORT: 5-1 "Don't Sit", the whole level as data

STATE: level on t-direct-51 at 80aa4f040c9475a559638f08e567df9084add490. Holds ENG-W5JOIN J3 d5867ccb2, ENG-STEPFOOT 5eca5adf1. HARDER.txt (12-22) is in, both settings.
EXACT NEXT STEP: when the lead sends J5 (mist, the rocking cup): `git merge <J5>`; put `rocks: true` on the cups in level51.ts;
`npx tsx --test src/game/directLevel51.test.ts`; then the long bars once on that head ("Not run", below).

## The level (src/game/direct/level51.ts)
Bark is safe, soft puts him to sleep, standing still finds secrets. The gentlest of the nine, and harder as it goes: 55 things he must do,
never over 700 px apart but for the glide-in. Misses are free pools up to the third trolley (only the pond that lifts is open water), real
drops from there on. THE CRUX is the last pond: flag, bloom, trolley on its island, a drop onto two boughs that give, the moss pier, the last
leap. THE BRAVE WAY: boughs that give, up to the third stump. No jump needs a second jump.
Easy: the same asks, landings 9 px wider at each end, a fall loses nothing.

## Before and after HARDER.txt (levelcost, ENG-WATCH3's)
| | before (678d79ff2) | after |
|---|---|---|
| straight running over 700 px at a time, Normal | 90% of the level | the glide-in, 5.4 s (the lead: leave it); in some plays one more, 800 to 1,190 px, when he takes a low road |
| the same, Easy | 90% (77% in table-1206, a later head) | 4%, the glide-in |
| tries lost, Normal, median | 0 for everyone | kid 0 (mean about 0.5), grown-up 0, slow child 3.5 |
| put past a spot, Normal | none | slow child 0 of 24, kid 2 of 24 |
Where tries go: the last pond, the boughs across, the third trolley's drop, the brave way.
Pieces I could not make hard: the shy orchid (only dressing: w5Kit SHY); the pot, cup and rug (a miss costs nothing).

## The bar
| line | result | head |
|---|---|---|
| directLevel51.test | 14 of 14 | 80aa4f040 |
| the lines, four page plays, brand-new saves | BAR PASS, all four: every line once, in order (logs/lines-adfa4f153). Then "Another one" moved to the third trolley: two of the four played again, BAR PASS (logs/lines-4e93adcff); the other two not yet | adfa4f153, 4e93adcff |
| the built page, grown-up Normal upright and kid Easy sideways | door both times, 156.3 s and 148 s, 0 px drift, 0 hearts (play-80aa4f040). The picture sheets there are of the hash before, 4e93adcff: one 44 px step differs | 80aa4f040 |
| hardness meter | Normal 2.9, Easy 2.6 on f103da30c, before HARDER; not run since. **The 41 is dropped for 5-1 (the lead, 12-22): a meter that reads the shipped 4-7 as 0 cannot judge a hand-made level; the lead judges it by playing it.** | f103da30c |

**Not run on this shape, plainly:** the whole suite, registrycheck, the lock (only 5-1 moved), castBots 1-40 fake and touch, drawcheck, frame
time against the old 5-1 and 4-3, the touched-unreached list. They passed or were part-run on the easy level before HARDER, which proves
nothing now.

## Open, none hidden
- World 5's painted backdrop shows a mossy bank in every gap that reads as a floor. ENG-LIGHT's mist cures it (J5).
- The broad stump he ends on is a bark block (art lane: a cut stump, 360 wide, about 55 high, flat top).
- Before a crumbled bough comes back he must fall or leave it: alone, its gap is always one double jump; two in a row are reached by a drop
  too high to hop back up. The test holds it, and goes red on a planted one.

## The old 5-1: where each thing went
- Its plan and its eight lines are gone (w5Stages.ts, w5Lines.ts). 5-2's two reminders lost their "again" and "another".
  gen2/worlds/w5.ts lessons: chair, spider and double name 5-2.
- Tests re-found BY PROPERTY through w5FindHarness.ts, which THROWS when no stage holds the thing. w5Stages' opening test is split: the
  carving and the table to directLevel51.test, the chairs, guests and spiders to 5-2 and 5-3.
- w5RealReach lets off bare ground wholly past the shrine (the lead's yes, on a plant). The plant's two red lines: `flower #990001 at
  (34730, 1106) is never picked up`; `the level check reaches platform 95 (x 34430..35010, y 1140), the engine never does`.

## Learned (for the next builder)
- Run the cost command on the first draft: "0 lost, every bot" was a level that asked nothing.
- 155 px gaps lost 25 tries a run; 100 px lost 1. The number of real drops, not their width, is what a slow child pays for.
- A gap under a high road is a blind drop: keep it 230 px clear of where a leap comes down.
- A put-back point must be on dry bark and off the moss: 110 px behind a narrow island is water, and he falls for ever.
- A lesson must be on the only road; on one of two roads it comes late or twice.
- A crumbling bough over water needs one with bark under it first: the slow child stands and looks for longer than it holds.
- On a brand-new save World 1's first-gap lesson cuts whatever Dot is saying: keep her opening line and the next one 1,200 px and more apart.
- Read a test's result before writing it in a commit message (8d476859c says 14 of 14; it was 13).
- Never sleep on a background run: look at it after a minute. Nine minutes went on plays that had not started.
