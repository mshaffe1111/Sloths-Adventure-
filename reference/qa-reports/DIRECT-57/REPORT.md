# DIRECT-57: 5-7 "Just for a Minute"

**State, 12-22, 3:50 PM ET: stopped at the lead's word (usage).** 5-7 is `a6a60c8f63f16fc12b48096461544df7413732ee`, accepted for J6.1. No level or tool file has changed since. The sections below "J6.1" describe the J6 version (`af2672a8e`).
**Next step, if release B still wants it:** the harder ending below. Start from its last bullet.

## Open
1. **The harder ending (the lead, for release B): NOT DONE.** Wanted by touch over 40 seeds: kid 3, adult 1, nobody helped on, the hardest place after 75%, a miss at most 12 s back, Easy untouched. Now: kid median 1 (average 1.4), adult 1, one kid of 40 helped on. Tried on `const TOP` in `level57.ts` (lip, bough from, bough to, next bough), all put back:
   - The length of the first leap hardly matters: 212 to 240 px gave the same count. At 254 px the bots' whole plan broke.
   - The width of the bough between is the lever: 46 px or more does nothing; 42 px or less makes the second leap fail over and over (at 42 px, 29 of 48 plays were helped on). I found no width between that gives kid 3 with nobody helped on.
   - So more tries need more places to miss, not a harder one: the next thing to try is a third leap. It would cost the view of the door from the lip, which the lead wants kept.
2. **The bough between must not crumble.** A broken bough grows back only after 30 s and off his screen (`regrow.ts`, `engine.ts:3782`), and there it stays in view: one miss would leave him no way on.
3. **A bough under storey 5's high road: not built, and I advise against it.** I named that road by mistake; the 58 s was storey 10's second leap, now cured. In 280 plays on J6's bots two drops there cost 11 and 16 s. A bough there would hang within a jump of storey 4's net and let him skip a storey.
4. **Frame time** on J6 with the light in two pictures: ENG-LAIRDRAW measures.
5. **Not run on this head:** the unit suite, the lock, drawcheck.
6. `STAGE_SECONDS` for 5-7 in `protoStage.ts` should be 150 (given to ENG-W5JOIN).

## J6.1: the way back from the crux
An overshoot at storey 10's second leap glided past the left end of storey 9's road and fell under the leaves. Now the leap stands 170 px further right, the road reaches 60 px further left and ends 60 px higher, and the vine up stands by the crux's start. The second leap's own numbers are unchanged; the first is 15 px shorter than J6's, because J6's newer bots missed it three times running.

| By touch, on J6, seeds 1-40, leaf and double known | Before (`af2672a8e`) | Now |
|---|---|---|
| second leap, back at the crux's start | 14.3 s, worst 43.5 (from the leap) | **5.85 s, worst 7.2** (from landing; the glide adds about 1 s), 42 misses |
| plays not clean | 1 of 360 | 1 of 360 (kid seed 18, Normal) |
| tries lost on Normal: kid, adult | 3, 1 | median 1 (average 1.4), 1 |
| longest time with nothing gained, Normal: kid, adult | not measured | median 16.6 s, worst 33.1 (1 of 40 over 25 s); median 16.4 s, worst 29.5 (2 of 40) |
| shortest Easy play | 119.8 s | 143.8 s |

The two "way back" numbers are timed differently, as the table says. "Nothing gained" is my own measure (`logs/counter-j61.mts.txt`), not ENG-WATCH3's.
Still long: a miss off storey 5's high road falls to storey 4 and costs that storey again (ENG-WATCH3 saw 58 s on J6). Not touched.
`finds.test.ts` is red on J6 without this level's change: "5-9 hides exactly one find".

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
