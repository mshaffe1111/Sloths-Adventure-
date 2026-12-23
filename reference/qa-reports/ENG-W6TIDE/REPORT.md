# ENG-W6TIDE: water that moves, wheels, one slow look, the wreck

Branch `t-eng-w6tide`. **STATE (Wed 12-23, 2:45 PM ET): built, in World 6's base through a4f387a3b (ENG-W6A's join da0cf3a64). Stopped on the lead's word: machines are short.**
**NEXT STEP for whoever takes it up:** the "not done" list below, top first. For builders: `LEVEL-BUILDER.md`. Play: `#fixture=lowtide` (6-72), `#fixture=marks` (6-73), `#fixture=mill` (6-74).

## Not done, worst first
1. **No thumb on glass has played any of it.** Bots and a guessed hand only.
2. **The last commits have no lock of mine.** 4e86ab7fc is the last one proven. After it: `levelCheck.ts` (two lines), my toys, bots' tools, and a merge of the base. ENG-W6A's join locks it.
3. **The files that import what I touched were never run whole on one head:** the longest run, 943 cases, no red, was stopped on 49ec5c3fe, before the last merges. An earlier one had 5 red
   with one cause, another toy's 70 px floor, already cured in the base. World 6's whole suite on the join has to say the rest.
4. **6-4, two small ones at x 12,205** (ENG-W6A, `ENG-W6A/step-6-4.webp`): the lower sand begins on a straight cut against the step (the bed under a hanging piece gets no end of its own in
   `fitBeds`); a small stump there is cut upright on its right, not traced.
5. **6-74 is short of seeds 11 (one run of nine) and 12;** the six orders of its wheels were run on seed 1 only (24 of 24 clean).
6. **The hand reads Normal only**, not Easy. It does not read the raft in the tank, the vine, or a slow swimmer in front of the gray.
7. **6-8:** the bots reach the door, with one rescue each in the climb itself (x 738, x 994), in their own route-finder's stretch.
8. **6-7, from DIRECT-56 (2:44 PM), all six orders come home there; read by me, not worked on.** Their quick cures: `DIRECT-56/w67/scratch-tools.patch` at 250b24514.
   Picture: in a wheel's look a flat gray block with a hard side under the part of the pool that is clear (still 11); sand on a bank's steps still cut square (01, 03, 14, 16), though I cured that on 6-74.
   Bots: a leg with a dive and a free swing is laid through a wall (`tideWay.ts`); `swimPad` sleeps in a channel in the air; `hopPad` repeats a hop between two level floors 22 px apart;
   `wadePad` walks against a turned wheel's post.
9. `look-along-*.webp` are old pictures: the look is now 2.6 s, they show the first length.

## What it is
| Part | Where |
|---|---|
| Tides, floats, masts, puddles, the gray behind and below him | `src/game/tide.ts`, `pieces/tidePiece.ts`, `tideArt.ts` |
| Wheels, buckets, thorns; a wheel's look, one place or two | `wheels.ts`, `thornBed.ts`, `pieces/turnPiece.ts`, `wheelsArt.ts`, `lookAlong.ts` |
| The raft in its tank | `tank.ts`, `pieces/tankPiece.ts` |
| Steps that are held up; the wreck | `boards.ts`, `hull.ts`, `hullArt.ts`, `pieces/boardsPiece.ts`, `pieces/hullPiece.ts` |
| Toys, bots, hand | `direct/tideHarness.ts`, `direct/millHarness.ts`, `tools/inspect/tideWay.ts`, `tideWalk.ts`, `tideSkill.ts`, `tools/difficulty/tideHand.ts` |
| In shared files, marked [ENG-W6TIDE] | `engine.ts` (`swimsUnder`, the channel), `direct/lay.ts`, `openWaterArt.ts` (`shore`, `topRuns`), `pieces/openWaterPiece.ts` (`standsOf`, `fitBeds`), `protoArt.ts` (`nooks`, World 6's left sides), `pieces/ringsPiece.ts` (`under`), `barRows.ts` (`free`), `levelCheck.ts` |

## The proof
| Check | Result | Head | Log |
|---|---|---|---|
| Lock, 102 stages, 3,264 builds | 0 differ, on each of 9 heads | last 4e86ab7fc | `lock.txt` |
| Own tests | wheels, lookAlong, walkUnderSlot, tide, openWater, hull: 71 of 71 | this commit | |
| Planted faults | 64 of 64 red; one of them only after I wrote a truer fault | | `planted-*.txt` |
| Bots, touch, both settings | 6-72: 99 of 99 clean. 6-73: 99 of 99 at the door, 96 clean, 3 put-backs. 6-74: 91 of 91 clean. No rescue | d2d6f5218 | `bots-d2d6f5218.txt` |
| ... with the last change to their hops | seed 1: 27 of 27 clean | this commit | `bots-last-skill-seed1.txt` |
| ... with the skill off | seed 1, grown-up and child: 0 of 12 pass without a rescue | this commit | `bots-skill-off-seed1.txt` |
| The hand, 300 each, Normal (sure / ordinary / child) | in at the first bucket 97 / 95 / 81 in 100; off at the ledge 100 / 100 / 100; the dry posts missed 0 / 0 / 16; the thorn stands 0 / 0 / 0 | this commit | `hand-mill-normal-300.txt` |
| Drawcheck, both shapes | three toys PASS, worst 4.85 of 7.5 screens; 6-4 with every hull PASS | 4e86ab7fc | `drawcheck-*.txt` |
| Level check | three toys, both settings, no error | 4b95a0fc1 | |
| J9's paintcheck 1 of 3 | FAIL: 0 new, 48 fixed entries still listed (5-5) | 852382d71 | `j9-paintcheck-1of3-852382d7.txt` |

## My own faults
- `boards` stopped the game as the first one came on screen. My tests laid them and never drew them. Now one draws every piece on every layer.
- The mast's and the hull's first pictures misled: a cask on a stick, ribs like thorns. A picture is judged beside Pokey, on the level, before it is called done.
- I made the level check read a tide state by state from the start; ENG-W6MUD's, which walks from where he stands, is the right one and replaced it.

## Learned
- Look at a rising water every half second, not only at rest: both of 6-4's worst faults were in between.
- "Joined" is not all or nothing: a side held at its top corner is open below it. Three faults had that one cause.
- Before a new cure, ask who has one: planks on ropes, stilts and tideCheck were there already.

## Stand-ins for ART-W6 (size in px; Pokey is 89)
raft, canoe, barrel, boat (drawn from `src/assets/w6/tide-floats.webp`); bucket 116 x 46; wheel and pipe; thorn bed 128 x 62; gush 150 x 140; foam 150 x 44; puddle 170 x 16; murk 64 x 110; deep's fade 64 x 170;
mast trunk 34 thick, nest 190 x 190, band, cut rope; tank walls, gate, boards; the wreck in parts: plank strip 27 high, the same with the stripe, broken end, hole with ribs, round window 46, rail 17, rib 23 wide.

Hours: 10:03 AM to 2:45 PM ET, 4.7 h.
