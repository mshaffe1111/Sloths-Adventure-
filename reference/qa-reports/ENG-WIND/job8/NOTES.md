# ENG-WIND job 8 working notes (the lead 3:38 PM ET 12-15): the bots re-anchor to the traced route after a ride or a fall (4-3 rooms 6-7)

- Brief: DIRECT-43 head a6df18687, castBots 4-3 s1-2 both settings reach the shrine but with 1-4 rescues each.
  - (A) room 6: he rides bonus bud B up to its petal shelf (HIGH 820, x 10170..10600). prog.target says "the way on is 260 px down"; he paces 10096..10358 and never walks to the shelf end at 10600 to drop.
  - (B) room 7: off the crumbling shelf, he lands 330 px short of bud r7b, turns BACK to the near face ("the way on is 260 px up", x 12419), rescued.
- Steps:
  1. a6df18687 + job 6 (6fae6bce3, db2960184) cherry-picked: castBots 4-3 s1-2 both, counts to the lead.
  2. Fix on t-eng-bot43 from db2960184, firsttimer.ts only. Toy rows first: 4-31 shade toy (A), a toy of room 7's shape (B). RED on base, plants.
  3. castBots 4-3 s1-2 on a6df18687 + job 6 + fix: 0 rescues in rooms 6-7.
  4. Leaf and patience stages' rows vs base: no pass drops.
  5. touched + lock, accept --base db2960184. Hard stop 6:30 PM.
- Trees:
  - wbase = a6df18687 + job 6 cherry-picked (detached 656c08018, 59994ee60);
  - w42 = a6df18687;
  - main tree on t-eng-slot12 (job 7 WIP, leave it).
- Code: Progress (firsttimer.ts ~760-930: step/target/off/under/relocate), describe (~2896), stillPlan (~3753 on a6).

## 3:50 PM ET: step 1 done; the base question

- Step 1 (CHECKED, `step1-compare.txt`): job 6 moves 0 of 18 runs on 4-3; 27 rescues both ways.
- The shade toy 4-31 (`direct/shadeHarness.ts`) and room 7's pieces are DIRECT-43's.
  - They need its `lay.ts` (PatienceRow: bud/frond/mist, rise, shades), which db2960184 does not have.
  - So the toy rows cannot be RED "on db2960184". Proposed base: a6df18687 + job 6 (wbase, detached 59994ee60).
  - The fix and its test stay firsttimer.ts + one test file, so DIRECT-43 can cherry-pick them.
- Where to look (firsttimer.ts):
  - (A) Progress.target / the way-on choice when he stands on ground the route does not use, higher than the route (a ride took him up). He should head for his ground's end toward the way and drop, not pace under the target's x.
  - (B) after a fall short of r7b: the rewind (off > OFF_WAY 260 / under > UNDER_REACH 175 → relocate(level)) picks the point he fell from (260 up, a face) instead of the way on ahead at his height.
