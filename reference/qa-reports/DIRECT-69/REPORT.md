# 6-9 "Everybody Was There" (DIRECT-69, built by SCOUT-W6). ACCEPTED by the lead (played whole, both ways up). State at 6:18 PM, 12-23: one drawing changed since, for READ-2

**One idea.** The roof of leaves is shut. He hangs on a vine, his weight folds a leaf as big as a house open, light falls in, the gray turns to water, and somebody was sitting there in the dark all along.
The level is `src/game/direct/level69.ts`, its test `src/game/directLevel69.test.ts`, the plan and the lead's rulings `PLAN.md`.

## The road
| Beat | What he does | Who was there |
|---|---|---|
| 1 under the lid | down out of the sun; one pool is clear already | |
| 2 the first leaf | the first vine, over solid ground | two turtles |
| 3 light to light | three vines, each lower; under the second flight something comes up: rings, he waits, he goes; a spear he reads from the root, then a leap | an otter; nobody, only his shadow; the old manatee |
| 4 the long glide | a vine only a glide reaches; a lift to a ledge no jump makes | an otter with a basket; the heron |
| 5 it shuts behind you | a swim with the dark at his heels; a light on two backs | a turtle, the calf |
| 6 no leaf at all | Flicker goes first, root by root; a spear in two of the gaps | |
| 6b old friends | boards break, and he knows the water; a wall of mud | a crab |
| 7 the brightest shaft | the rest | the heron |
| 7b under the tree | a heavy leaf over a root he must go under | |
| 8 the crux | five heavy leaves: swim, run across, hang still, keep beside Flicker's little light, fly over what comes up | four backs in a row; the V |
| 8b the letting go | hangs under a root with a blunt end, no curl: he lets go onto a lower one over the gray (30 on, 140 down; Easy 8 on). A miss: back on the ledge, a flag on it | |
| 9 everybody | the great leaf sticks; they come and pull, one after another; noon | all of them |
| 10 the bell | a jackfruit whistles down and lands before him; the walk to somebody's table; past the door one leaf stays shut | |

## Six faults found and cured
1. **Under two roots he swam past the next vine**, in beat 5 and in the crux: the crux's second question was never asked, and every bot count before 1:35 PM counted that. Both are banks down to the bed now.
2. **Over the top of the tree's root** he walked past the V in the crux, on dry bark. The trunk now leaves only the last 140 px free, to climb out by.
3. **A spear in a gap he climbs out of** cannot be read: the climb is longer than the quiet between two spears. ENG-BOTS2 found the first (x 11,052), my bots the second. None is left.
4. **Three of the five lines went before they could be read** (their places were too short: he runs 285 px a second). Each has 2,000 px now; the test holds every line to its flight and reading time.
5. **The old manatee hung in the air** over his root in beat 3 (READ-2, x 4,625). He lies in the water behind it now, 46 px deep as at the great leaf; a test holds it. `stills/the-old-manatee-in-the-water.jpg`. Drawing only: no floor, water or time moved.
6. **Easy, a step of 6 px** at x 5,630 (and one of 2 at x 17,454) drew a pale square with a straight edge (READ-2). They are 12 and 18 px down now; a test allows none under 10. A faint seam is left in the ground painter at both (`stills/easy-small-steps-close.jpg`): ENG-STEPFOOT's.

Four leaps of 160 across and 76 up (Easy: the low ones) stand on the road, ruled in by the lead. A miss at any of them, or at the letting go, puts him back at the ledge before it.

## Checks, on c2e4d6599f1d56f4f658370214993e92818726de (ENG-W6A's 112f92b07 in it)
| Check | Result |
|---|---|
| its own test | 18 of 18 |
| tsc | clean |
| the game's own check and the petal rules, both settings | 0 errors, 97 and 95 petals, 18 flags, none over 2,300 apart |
| lines, 8 whole plays | all five up for their whole reading time (logs/lines-read.txt) |
| engine generality, registry, paint check (on 018ea0485, the same road) | PASS |
| draw check, both shapes (on 018ea0485) | PASS (logs/draw-check.txt) |
| bots, seeds 1-40, both settings, touch | 359 of 360 home by themselves (the expert plays Normal only), quickest 158.9 s. The one: the Easy kid, seed 11, misses the leap at x 5,023 three times the same way and is lifted over (logs/bots-40-seeds-touch.txt). Fake input: 349 of 360 (logs/bots-40-seeds-fake.txt): ten stood on the low toe by the heron of beat 4 until they were lifted; from there he hops back to her and she carries him up (tried on the page); one missed the leap at x 5,023 |
| lock against 112f92b07 (on 018ea0485) | 3,264 builds of 102 stages: only 6-9 moved |
| the unit tests that touch this level (on 018ea0485) | 47 files, 1 red: artUse (open item 3) |
| frame time against 4-3 | upright 1.09 (p95 0.98) on 9bb75aac4; sideways 0.99 (p95 0.96) on 1a47ae2c1; whole road played, 18 of 18 leaves pulled |

The whole unit suite was NOT run here to its end: the lead stopped it at 5:36 PM (86 files through, none red); it runs once, on ENG-W6A's joined head.

## How hard (ENG-BOTS2, 018ea0485, 5:36 PM; tries a whole run)
| Hand | Normal |
|---|---|
| sure | 0.1 |
| ordinary | 0.85 |
| child | 3.2 (the lead's mark: 3.0 to 3.5) |

At the letting go, misses in 100: sure 0, ordinary 35, child 43 (6-8's, by the lead's numbers: 10 / 39 / 47); each costs a heart. Easy: 0 for all three. Whoever steers as he lets go never misses; steering only after: ordinary 60, child 74.
Table: `reference/qa-reports/ENG-BOTS2/whole-levels/6-9-018ea0485.txt` on t-eng-bots2.

## Polish check (stills at 2x from the running page: `stills/every-beat-upright.webp`, `stills/every-beat-sideways.webp`, `stills/the-letting-go.jpg`)
- Light and dark: every leaf he opens lets light in on somebody or, once, on nobody; the gray turns to water only under it.
- Where it glows he can stand: a rim of lit moss on every top in the dark, roots and broken trees too.
- What can hurt him is seen first: rings before what comes up, both roots of the letting go from the ledge (sideways) or as he hangs (upright).
- The friends are the same painted ones as in 6-3; Pokey is in front of them where he stands among them, and both turtles' faces show beside him.

## Open, with others
1. The friends are painted (ART-W6, 12-23): `stills/friends-upright.jpg`, `stills/friends-sideways.jpg`. A better flipper and tail for the manatee come under the same names. The jackfruit is still drawn. OWED: inventory rows for both sheets.
2. Frame time: settled, under 1.2 both ways up (9:25 PM). CHECKED with ENG-W6MUD's roadwalk.mjs on 1a47ae2c1 (`logs/roadwalk-1a47ae2c1.txt`): upright 1.248 before, 1.092 now; sideways 0.993. ENG-LIGHT's part: the view at rest, soft light plain, noon's beams where they have paint. Mine: the dark is smoothed on a quarter of the px and laid doubled (zoneArt.ts halfStretch); largest difference 5 of 255, 3 or more on 0.1% of the px. NOTHING WAS TAKEN OUT of the picture. Dearest still: the noon after the haul 1.41 (was 1.47 in the same walk, 1.84 in ENG-W6MUD's), the second light 1.40, the crux's first two leaves 1.40 and 1.34. Then, on 2047560dc: leaves hang over the roof's steps (the straight cut beside the bright shaft, x 15,892; `stills/roof-steps-2047560dc.jpg`), the plain dark over the roof is laid unsmoothed (2 ms), and upright is 1.09 again, p95 0.98 (`logs/roadwalk-9bb75aac4-upright.txt`). A sloping roof was tried and thrown out: 1.12.
3. `artUse.test.ts`: World 5's pictures (ENG-W6A's note): red on eight pictures of World 5, none of this level's.
4. The pale gray plume on both great trunks (READ-2) is the moss cushion the claw root piece grows on a trunk's edge (`pieces/clawRootPiece.ts` GROWS 'moss', b4545f840): its builder's.
5. The straight end of the haze across a bank (READ-2): cured by ENG-LIGHT in 47f5f5fdc, on its way into the join.
