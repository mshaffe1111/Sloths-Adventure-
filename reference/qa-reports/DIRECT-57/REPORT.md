# DIRECT-57: 5-7 "Just for a Minute"

**State, 12-23, 12:27 PM ET: the version in release B is `6c4083996c392ea55dd25b2ecb15a7535d5feda5`, accepted by the lead at 12:27 PM.** This section is the newest; the older ones are under it and describe earlier versions.

## What changed this morning
- **The camp stops him.** He sits down in the empty chair as he comes to it (`NoteChair.stop`), the note is his, the pink bell goes out. He asks on the way in, she answers just past the chair.
- **Harder, by leaps he can see:** storey 6 two high leaps, storey 10 three rising ones, each with a bough close under. Storey 5 one real drop (a heart on Normal, only back to the flag on Easy). A trolley twice on the only way.
- **No storey can be skipped,** flown from every floor in the engine, both settings. **Only sky in a real drop.** Both are tests in `directLevel57.test.ts`.
- **One sky:** no veil under a web hung above the garden's bank (`w5PadsLook.ts`).

## Counts on this version
- Bots, seeds 1 to 40: all home; average tries lost Normal kid 0.1, child 0.2, adult 0; Easy 0.1, 0.1, 0 (`logs/g40-normal.txt`, `logs/g40-easy.txt`).
- Hand version 1.1, whole level, by ENG-BOTS2 on the earlier `4388f3e9b`: sure 0, ordinary 1.5, child 3.8. Not run again on this version.
- Draw limits pass. The wood's pictures: 68.5 MB Normal, 78.1 MB Easy, if all were held at once (limit 80).

## Left, worst first
1. The leaves hold a careful player two whole turns, about 11 s at the third place (the lead, for after B).
2. Easy: 6.4 s of walk and vine with nothing asked, from the vine past the real drop along storey 6 (bar 6 s). Normal: 7.2 s from storey 9 to 10.
3. REL-51 found one stop of 167 ms upright near x 2,399, y 890. The last commit changed wood near there; not timed since.
4. When a dead plank goes, its twig stays standing (DIRECT-58). The twigs are baked with the limbs: a change to the drawing, next release.
5. The grown-up bot stands over 15 s at a trolley in 7 of 40 plays (Easy 8): its own habit on even seeds.

## Learned (for the next tower)
- Bots do not show a badly placed step. The hand does: a small step's middle belongs over the bough he leaves.
- He rises about 200 px at most: keep 210 or more between storeys wherever one can be reached from the other.
- Wood painted across a gap is read as a floor.
- A line tied to a moment is dropped when that place leaves the screen; lay the answer on the road instead.

**State, 12-23, 7:54 AM ET: the version to take is `dfc130951a70c51ab435f8d54a7076a4e268d67d`, on J8.** The newest section is this one; the night's is under it.

## What is left, worst first
1. **By the bots Normal is still too easy:** median tries lost, kid 0 to 1, adult 0 to 0.5 (the lead wants 5 and 2). They almost never miss a leap. By the human hand the last crossing now costs something (below).
2. **At the crux (storey 10's narrow bough) a few plays are helped past on Normal:** 2 of 40 kid plays and 1 of 40 adult plays. He overshoots, and the way round takes about 12 s. Inside the lead's bar.
3. **Frame time upright:** 1.20x of 4-3 by REL-51 (REPORTED), before the second high bough was added. Not measured on this version.
4. **From the last flag the singing leaves are not in view.** Upright he sees the first high bough and its petal; sideways both high boughs. The leaves come into view from the second bough.
5. **Not run:** the whole suite, the lock, clipcheck, Easy's seeds 27 to 40.

## What changed this morning
| The lead's point | Done |
|---|---|
| 1. the vine at the last take-off | 80 px back from the edge; it had caught an ordinary hand's jump about half the time |
| 2. the last crossing | two high leaps (128 px across, 92 up), two singing leaves, the door on its own limb. A miss drops him on the bough below, no heart; back at the edge in 3 to 6 s |
| 3a. the high leap met first | storey 6, with a bough close under it |
| 3b. the trolley on storey 10 | **not possible:** it needs 110 px of clear air over its tray, and the crux's boughs hang there. Instead the long road on storey 9 is broken once, 100 px, with a bough and a step under it. The trolley on storey 9 is gone |
| 4. upright, foothold by foothold | every hold in view: 191 of 193 ways on Normal, 196 of 198 on Easy; the other four skip a nearer bough that is in view (`logs/footholds-*.json`) |
| 5. the adult's 17 s place | gone: he had stood waiting for the trolley. Worst now 10.3 s over seeds 1 to 40 |

| By DIRECT-58's hand, version 1, 300 crossings, misses in 100 (rough) | sure | ordinary | child |
|---|---|---|---|
| the last crossing, Normal | 2 | 29 | 49 |
| storey 6's high leap, Normal | 0 | 4 | 12 |
| the last crossing on Easy, from the first high bough (its net is not measured) | | | 3 |

No single leap costs an ordinary hand more than about 17 in 100 at any height or width tried (`git log`: the sweep); two in a row add up.

| Checked on `dfc130951` | Result |
|---|---|
| adult Normal and kid Easy, built page, both shapes | door reached, 0 hearts, 0 drift, all four |
| bots: Normal seeds 1 to 40, Easy 1 to 26 (`logs/bots-1223-stair.txt`) | all home; every one of the lead's bars passes on both settings |
| drawcheck on 5-7; types; generality; knowncheck | PASS both shapes; clean; PASS; PASS |
| 159 tests in 15 files (level, limbs, World 5, finds, lights, pads, hand) | green |
| reach tests for 5-7 | 2 of 2 |

Stills: `look/stair/`.

# The night of 12-22

**State, 12-23, 1:21 AM ET: stopped for the night at a clean point.** 5-7 is one great tree now, all eleven storeys; the lead accepted the look at `ee1fd22d4`. The version to take is `eb2dc1b1fef39239895dedb1c43a79aff0d2a6f4` (J7 and ENG-LIGHT's height inside). J7.1 has `3f1e67360`, which is red on Easy's reach test; `eb2dc1b1f` cures that. Everything under "Before the tree" is older.

## What is left, worst first
1. **The vine at the last leaps is a trap for a real hand.** It ends right at the take-off edge of the top bough (x 2114), so a flick up to jump catches the vine and throws him back. My human hand (300 crossings each): an ordinary hand falls **52%**, a child **68%**, a sure hand 0%. The bots never showed it.
   With the vine 80 px back from the edge, an ordinary hand falls **0%** and a child about **15%**. But the vine had also been helping the bots over that leap: without it, on seeds 1-12, one kid play did not get home and three plays were put past a spot. So the change is NOT in the level. It is `top-vine.patch`, ready to apply, with a wider first landing and a lamp at the vine's foot.
2. **Normal is too easy.** Median tries lost: kid 1, adult 0; the lead wants 3 to 5, and 1 to 2. An ordinary hand loses nothing on either row of singing leaves (0 of 300 and 1 of 300; a child 1% and 2%).
   **Proposal, one place: the three last leaps under the moon.** Apply the patch first, then make the middle bough something that moves: one singing leaf that opens and shuts, on the crux's own beat. Aim: an ordinary hand falls 35 to 50% of crossings (about one try), a child about 70% (two to three). The rest bough under it and its vine bring him back. These are aims, not measurements.
3. **The grown-up stays over 15 s at one place in 3 of 12 Normal plays** (worst 17 s, x 2351, storey 9's end).
4. **Frame time upright is 1.25x 4-3's middle frame; the bar is 1.2x.** Sideways 0.84x. Measured on a shortened road (1,000 frames, before the last two commits): the full walk did not finish in 9 minutes.
5. **The far trees behind the start are flat black** (stills `normal-side-00111`, `normal-up-00113`). They are painted so in `w5twi1-far.webp`: a fifth of that picture is near black. Not this level's: the light row or the picture.
6. **Not run:** seeds 13 to 40, the lock, clipcheck, the build check. The whole suite ran out of time after 1,728 passes; its one failure, `animalsGo.test.ts` b, is the same on J7 without this level.
7. **Not checked place by place:** that upright, from every resting place, the next foothold is in view.

## The tree (12-22 night)
| What | Where |
|---|---|
| the limbs: bark laid along a line, thick at the root, thin at the tip, moss where he walks | `src/game/limbArt.ts` |
| the rows and their check: a limb grows from trunk, limb or ground; moss always has a floor; a limb floor always has a limb | `src/game/limbLine.ts`, `limbLine.test.ts` |
| the paint, 27 KB, cut from the great tree's own bark and the painted log's moss (no new paint, no Hugging Face) | `src/assets/w5tree/w5-limbkit.webp`, `tools/art/w5/limbkit.py` |
| how the tree grows: one rule makes every storey's limbs from its floors | `level57.ts` (`grow`, `twigs`, `steps`, `hangs`) |
| Easy's 8.4 s run gone: the trolley again on storey 9; storey 5's first road shorter; a lamp at every turn | `level57.ts` |

| Checked on `eb2dc1b1f` | Result |
|---|---|
| adult Normal and kid Easy on the built page, both shapes | door reached, 0 hearts, 0 drift, all four |
| level tests and limb tests; types; level check; reach tests for 5-7 | 15 of 15; clean; true on both settings; 2 of 2 |
| bots, seeds 1-12, all tiers (`logs/bots-1223.txt`, ENG-WATCH3's counter) | all home, nobody put past; crux at 82%, 1.8 s after its flag; Easy passes every bar |

| Checked a few commits earlier | Result |
|---|---|
| drawcheck on 5-7 (`3f1e67360`) | PASS, both shapes |
| memory held by the limbs, at 12 places | at most 25.6 MB; 63 MB if every one were held |
| what the limbs add to a frame, standing still | about 3 to 17 ms in the headless renderer; it was 13 to 102 before they were smoothed 'low' |

Stills: `look/before/`, `look/storey2/` (the first storey, before and after), `look/after/` (whole plays at `9c97e74e4`, before the plainer twigs; and `whole-tree-map.jpg`, a drawing aid).

## Learned
- Floors as loose logs can never look like a tree. Grow the thing first, by one rule, and let the check refuse a floor with nothing under it.
- One storey shown and accepted before the other ten: the other ten then took about 40 minutes.
- Bots do not find a vine that catches a hand at an edge. Proposed rule: no climb's top within 60 px of a take-off edge. A scan of 5-7 shows this is the only one on the way across a leap; storey 8's high road has one 24 px from its end.
- A drawing cost is measured with the piece on and off at a standstill. That found the smoothing in minutes; the walk alone did not.

# Before the tree

**State, 12-22, 6:03 PM ET: paused at the lead's word, at a safe point.** This commit is IN WORK, not for a release: 5-7 on J6.1 (`d314d640e`) with the crux moved into the last third. The version accepted for J6.1 is `a6a60c8f63f16fc12b48096461544df7413732ee`.

## The crux in the last third (the lead, 5:40 PM)
| By ENG-WATCH3's counter (`b3410f92c`), touch, seeds 1-12 | J6.1 | Now |
|---|---|---|
| the hardest place, Normal | 55% through (storey 7's last long leap; misses went off the tree's side) | **82%: storey 10's second leap, 2.2 s after its flag** |
| tries lost on Normal, median: kid, adult | 1, 0 | 1, 0 (18 and 2 in all, over 12 plays each) |
| all home, nobody put past | yes | yes (and 48 of 48 over seeds 1-24 by my own counter) |

**What changed, all in `level57.ts`:** storey 7's long leap lands on a wide bough (`[1838, 2060]`). It was missed by overshooting, so a wider landing cured it and a shorter leap made it worse. The top bough has three leaps instead of two (`const TOP`), and the door stands 280 px further on. On Easy, the net up to storey 10 hangs nearer. Level's own test 11 of 11, level check true on both settings.

## What is left, in order
1. **Easy has one plain run of 8.4 s** (storey 9's road and the way up from it; the bar is 6 s). It came with the crux's cure, which made that road longer; the nearer net did not mend it. It needs one small thing to do on that road, but no hole: the road is what catches a miss at the crux.
2. **The kid is over 25 s at one place in 2 of 12 plays** (worst 30.4 s), **the adult over 15 s in 1 of 12** (19.4 s): three or four goes in a row at storey 10's second leap, about 6 s back each time.
3. **Tries are still low:** kid 1, adult 0, against the lead's 3 and 1. What moves the count is the number of leaps and the run-up before each; the length of a leap hardly does. Settings tried for the three leaps, seeds 1-24, average tries for kid and adult: `1562, 1628, 1834, 1900, 2106` 2.25 and 1.62, but 7 of 48 plays put past; `1566, 1622, 1838, 1904, 2110` 1.38 and 0.79; `1562, 1612, 1816, 1878, 2084` (laid now) 1.42 and 0.92; `1562, 1624, 1836, 1906, 2100` 1.08 and 1.08.
4. **From the first lip he does not see the door any more:** it stands about 930 px away. The lead wanted both leaps and the door in view.
5. **The full proof on this version:** seeds 1-40 in every tier, both shapes to the shrine, drawcheck, frame time, the lock, and stills of the new top. None of it has been run; no picture of the third leap has been looked at.
6. **The bough between the leaps must not crumble.** It grows back only after 30 s and off his screen (`regrow.ts`, `engine.ts:3782`), so one miss would leave him no way on.
7. **A bough under storey 5's high road: I advise against it.** Two drops there in 280 plays, 11 and 16 s back; and it would let him skip a storey from storey 4's net.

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
