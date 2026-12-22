# DIRECT-57: 5-7 "Just for a Minute"

**State, 12-22, 2:50 PM ET.** Built, played and accepted by the lead (2:14 PM). The head for J6 is `af2672a8eec6b9bade749e208342821ad279d6a1` on `t-direct-57`; anything after it is this report.
**Next step:** ENG-W5JOIN joins that head into J6 and sends the hash. Then, on J6: take frame time against 4-3 again (it is over the bar on this head, below) and trace the lines again (ENG-W5T's cure for the early tips is `7b3b4b43e`).

## What it is
One big tree, eleven storeys. The road folds back over itself, the way up changes every storey, and the pink bell over the camp is in sight from the first screen. Dot pulls the first ribbon, will not pull the second (the turn: "Not here. They'd wake."), and past the camp pulls the third without a word. The light goes from a warm dusk at the foot to the moon at the door.

## What changed
| What | Where |
|---|---|
| the level and its test (11 tests) | `src/game/direct/level57.ts`, `src/game/directLevel57.test.ts` |
| its registry line, stage row, words | `direct/registry.ts:25`, `stagePlan.ts:144`, `dotLinesData.ts:502` on, `pokeyJournal.ts:102`, `stageClue.ts:70` |
| World 5's note moves from 5-2 to 5-7 (the lead: right) | `finds.ts:49`, `:446` |
| the old rolled 5-7 is gone | `gen2/game.ts`, `gen2/seeds.ts`, `gen2/worlds/w5.ts:131`, `stageSheets.ts`, `generality.known.json` |
| tests that named the old 5-7, or assumed no shipped level has leaf pads | `finds.test.ts:24`, `gen2/curate.test.ts:68`, `comesAndGoes.test.ts`, `gen2/game.test.ts`, `gen2/hurtFloor.test.ts`, `w5Stage54.test.ts`, `w5Stages.test.ts` |

## The bar, on af2672a8e
| Check | Result |
|---|---|
| level's test; tsc; generality; registrycheck; artcheck; knowncheck | 11 of 11; clean; PASS; PASS; PASS; PASS |
| bots by touch, seeds 1-40, both settings, leaf and double known | **359 of 360 clean**; kid seed 25 Normal put past once, on storey 5 (`logs/touch-1-40.txt`) |
| the same by plain keys | 359 of 360 clean; kid seed 25 Normal, storey 10 (`logs/keys-1-40.txt`) |
| tries lost, by touch, medians | Normal: kid **3**, adult **1**, child, middle and expert 0. Easy: 0 for all |
| shortest play | Normal 133 s; Easy **119.8 s** (adult seed 18), just under 2:00; the lead wanted Easy left alone |
| a miss to the next try, touch, medians | top bough 3.4 s; storey 10's first leap 4.8 s; **storey 10's second leap 14.3 s (60 misses, worst 43.5 s), over the lead's 6 s**; a fall from storey 5's high road or the climb after it 22 s (14 misses) (`logs/miss-to-next-try.txt`) |
| lock against J4, 102 stages | 5-7, and 5-2's collectibles (the note) (`logs/lock.txt`) |
| drawcheck 5-7 | PASS, both shapes |
| **frame time against 4-3** | **RED: 1.35x, 1.33x and 1.44x upright, 1.25x sideways; the bar is 1.2x** |
| lines, adult Normal and kid Easy | each once, whole; the lessons for leaves, stump and ribbon come storeys early (`logs/lines.txt`). The camp's two lines and her refusal seen on the page (`camp-note.jpg`) |
| `castBots.ts` as it stands, on 68e74adfe | adult Normal 0 of 40, kid Normal 14 of 40: its bots do not know the leaf and walk off one lip in storey 2. ENG-BOTS2's; the lead kept the break |

**Frame time, whose it is.** 5-7 upright: 30.9 ms on 1c38a0ec2, before ENG-LIGHT's merge; 37.9 ms on this head with a single light row; about 41 ms with the row by height. So it came with ENG-LIGHT's painting. J6 also brings ENG-LAIRDRAW's two pictures in place of six, which may cure it: not measured.

**Not run:** the whole unit suite on this head. The lead stopped it at 189 of 1040 files on 68e74adfe: 2 red, `artUse` (red on J4 too) and `comesAndGoes` (mine, cured). `seedlist` has no list for 5-7. `roadmapcheck` and `timecheck` cannot run in this shallow clone. The lines were traced in the engine only, so not separately upright and sideways.

## The stills
`beats-upright.jpg`, `beats-sideways.jpg` (24 places, taken on 68e74adfe), `top-bough-*.jpg` (the new ending), `camp-note.jpg`. The harness stands him at each place, so the old card in the pictures is not what a player sees.
Rough: the way-up vine sticks up a little over the top bough's lip.

## Owed, and found that is not mine
- Mine: storey 10's second leap. An overshoot on the open leaf still clears storey 9's road, and he comes back by the leaves. The lead accepted 8.3 s, from 12 seeds; 40 seeds say 14.3 s.
- Frame time (above): ENG-LIGHT, ENG-LAIRDRAW.
- `crown:` in my layout draws nothing on a level with a light row (ENG-LIGHT). It can be taken out after J6.
- No piece sends a spider up and down a net on a direct level; storey 8 has crumbling boughs instead.
- The tree bots' plan and way: cured by ENG-W5G, `5ec243684`.

## Hours
10:27 AM to 2:50 PM, 4 h 23 min, against a budget of 2 h and a hard stop of 4 h. The lead's changes to difficulty and light came after noon.

## Learned
1. **On a road that folds back, x is not a place.** Tips, light, lamps, petals and bots all read x alone and went wrong storeys away. Ask of every piece: does it check height?
2. **Decide where a miss lands before you place the leap.** The crux cost 24 s a miss until its road ran whole beneath it. Time "miss to next try" from the first lay.
3. **Count tries the way the game is played:** by touch, with every move he has been taught. Two counters disagreed for an hour because one had no leaf.
4. **Bots miss after a long run-up onto a narrow landing, not on small hops upward.** That is what makes a crux bite.
5. **Measure frame time again after every art merge,** not only after the level's own changes.

**Proposed rule for level.md:** every leap that can be missed names its rest, with a way back to the lip of at most 6 s; check: the miss-to-next-try table.
