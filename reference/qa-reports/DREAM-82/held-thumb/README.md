# 4:01 PM, 12-25: one commit on 0.10.26's tree; the record is taken; handed to ENG-W6A at 4:20 PM

**The commit: a414aa8e63dab35bbd488091f47aa9c23d81754f** on t-eng-w6a-26's b0aaca573ae7bc204082b8527260d77535f655fe (`held-thumb-one.patch`, `held-thumb-one.bundle`; the patch on that hash gives the same tree). Out again by one revert, the record with it. ENG-BOTS2's waitRise proof and pond cure are in the base, not in it.

| Check | On | Result |
|---|---|---|
| THE RECORD, once | a48a1df02 (the same code without the pond, which 1-1 has none of) | passes: the expert 80 put-backs in 160 runs, 0.50 on the bound 0.50; 29 of the old 200 runs moved; no life, all finish, five verdicts as before |
| All 1,291 files that load the engine (or stood on the old list), tierBots apart | 77c60ea29 (held thumb on 9cb9895cc) | 1,289 green; validate.test.ts and world1.test.ts red, on the same checks without this change (R-165.139; CI leaves both out by name) |
| 2-2 with the pond cure, with and without the held thumb, Normal | the final code | expert, layouts 41 to 160: 166 lives without, 168 with; 1 to 40: 38 and 73 (luck: the first try after a loss is lost again in 33 % and 32 %); child 100 and 107, middle 70 and 71, 40 layouts each |
| A pond fall is counted once | the final code | 15 of 15, each with one set-down, 'loss' |
| 7-2, 7-4, expert, 20 runs each | a48a1df02 against e004d8098 | the same (a weak witness: he is rescued there again and again) |
| Generality, known lists, pictures | a414aa8e6 | PASS |
| My own tests, the ponds, Dot, 5-1, 7-2, 7-4, 7-6, the bots' record replayed: 31 files, 534 tests | a414aa8e6 | all green |
| 2-2's first deep pond on the built page, by touch, the thumb never lifted through three falls, upright and sideways (`pond-held-on-the-page.mjs`, `pond-upright.jpg`, `pond-sideways.jpg`) | a414aa8e6 | he stands (0 px in 3.3 s) each time; "Lift your thumb. Then push again." comes at 0.77 to 0.83 s; after the new push Dot's "Don't stop on the pads. Keep hopping!" comes back. In one still he is away: his usual blink after a put-back |
| Draw check | d19f04f2c11a4179a9777834a4b73b4758993401, 0.10.26 with it joined (ece8cc7862, line for line this commit) | PASS, 58 of 58, 1295 s, alone on the machine |
| Lock, clipcheck | the joined tree | NOT RUN by me; the lock is ENG-W6A's |

**Correction:** "the 716 files that play the engine" below was picked by names and missed those that load it as './engine'. By imports (`reach.py.txt`) it is 1,287.

# 1:21 PM, 12-25: every check has run once; it waits for tonight's tree (the NEXT release)

**The hash to put on it: 104f7f71d9409af39c9661eb8ed6c87086851339** (`held-thumb-4.bundle`, branch `lift-again-2`, on ba7b38f7f52df578a533ee403cdec70e392f3f44).

| Check | Result |
|---|---|
| The 716 files that play the engine, the touch layer, Dot's cards or a hand (`716-files.txt`) | all run; red only padRide 24 and tierBots (the record); riverRide is green, 31 of 31, since its plants stand anew |
| Draw check | PASS, 58 of 58, 22 minutes |
| Lock, 16 layouts, both settings, against bcaac3325 | 102 of 102 stages unchanged |
| Generality | PASS |
| The bots, A FIRST LOOK THAT DOES NOT COUNT | 29 of the 200 records moved, as before; nobody lost a life, all finish, rescues 2 as before; four verdicts stay. The expert on 1 to 160: 80 put-backs, 0.500, exactly on the bound, passes; the three places on 1 to 40 pass |

**Holding it:** padRide 24 (waitRise: ENG-BOTS2 found that a neighbour skill does its work; the lead decides what becomes of the test); the final tree's hash.
**On that hash, in this order:** join; types; the 716 again; draw check, alone; lock against that tree; generality; then THE RECORD, once: the 200 and the expert's 160, with `record160.patch` and BOTS.md in the same change; tierBots; the hash to the lead and to ENG-BOTS2.

# 12:37 PM, 12-25: the four skills, seeds 1 to 40, whole (goes into the NEXT release, first in line: the lead, 12-25)

Lives lost, the skill on and off, the same seeds in the old game (bcaac3325) and the cured one (9ed9d024b, the bots' new hand). Every seed: `four-skills.txt`, `.json`.
| Skill (its red plant) | Old: on, off | Cured: on, off | Seeds that lose more without it, cured (old) | Fewer without it, cured (old) |
|---|---|---|---|---|
| ride (riverRide 7), four bots a seed | 5, 151 | 10, 140 | 39 of 40 (39) | 0 (0) |
| handed (riverRide 16), child Normal | 2, 41 | 2, 29 | 19 of 40 (19) | 1 (1) |
| upstream (riverRide 22), child Normal on 2-1 | 27, 233 | 17, 212 | 38 of 40 (34) | 0 (1) |
| waitRise (padRide 24), child Normal on 2-2 | 107, 121 | 106, 120 | 5 of 40 (7) | 4 (2) |

**The cause of the four reds: the seeds, not the skills.** Each plant stands on a few chosen runs. After a put-back every run now goes another way (a new push, a little later), so those few runs lose other numbers of lives than they did; over 40 seeds each skill saves about what it saved before. **ride, handed and upstream plainly earn their place. waitRise is thin, and was before this change:** 14 lives over 40 runs in both games, all of it from seeds 6, 20 and 4; 31 seeds are the same with it and without.

**What could stand in their place, every bound as it is (NOT changed; the lead's word first):**
- ride 7 (roll 4 now; at least one bot over 2 lives without it, all within 2 with it): roll 3: 0/0/0/0 with, 0/0/6/2 without. Eleven of the 40 rolls would do (13 in the old game).
- handed 16 (roll 12 now; on at most 1 life and handed over, off more than 1): roll 2 or 21: 0 with, 4 without, handed once with it.
- upstream 22 (17 rescued; 15, 39, 6 five lives more): rescued without it 26 (0 to 11 lives) or 34 (0 to 11); five more: 28 (+13), 18, 20 and 29 (+10 each). Twenty of the 40 seeds pass the five (19 in the old game).
- waitRise 24 (seven seeds, each more lives without it): only five seeds do that now: 6 (+11), 20 (+10), 4 (+3), 31 and 34 (+1). Seven cannot be had. Fewer seeds would be a weaker proof, so I propose none.

# 11:23 PM, 12-24: CLOSED FOR THE NIGHT. UNFINISHED: nothing of this may be joined yet

**The hash: 5006833d8c9b3fa4d22b0a571a2d2141f4c765bf** (`held-thumb-4.bundle`, branch `lift-again-2`; needs ba7b38f7f52df578a533ee403cdec70e392f3f44 from t-eng-stepfoot). The game's code in it is that of 3fd33492688b10f956dc29d83ff044d556daca41; the two commits after it change tests only.

**The 716 files, by name in `716-files.txt`, run on 3fd334926:** 676 green, 3 red, 37 not run.
- The 3 red are scripts that hold an old push, and each is green, run by itself, on the hash above: directLevel51 (5-1's pool; the lead's ruling), fireflies and hornRow (they listen for words, and who holds on is now told to push again; the scripts lift).
- Of the 37 not run nearly all are bot files. Four planted tests in them are red for sure: riverRide 7, 16, 22 and padRide 24.

**The four skills, off against on, old game against cured** (`four-skills.txt`, `.json`; the cured side at 9ed9d024b). Lives lost at the river, summed over the 13 odd seeds from 1 to 25. HALF A TABLE: no ruling can rest on it.
| Skill | Old, on | Old, off | Cured, on | Cured, off |
|---|---|---|---|---|
| ride (riverRide 7; four bots a seed) | 2 | 46 | 2 | 42 |
| handed (riverRide 16; one bot) | 2 | 20 | 2 | 12 |
| upstream (riverRide 22, on 2-1) | not run | | | |
| waitRise (padRide 24, on 2-2) | not run | | | |

So far both river skills still save lives on the cured game, the second one fewer than before.

**NEXT STEPS, in this order**
1. The 37 files, and the 3 red ones again, on the hash above (`run-files.sh.txt`: one file a process, each writes its own result, a stopped run goes on).
2. The draw check, alone on the machine, with no limit of time. It has never been finished: the first try was cut off by my own limit and left no results.
3. The four skills, the rest of seeds 1 to 40 (`skills-toys.py.txt`, `skills-2-1-2-2.mts.txt`). The table goes to the lead; no plant and no bound changes before that is read.
4. The bots' record: the 200, and the expert on Normal on layouts 1 to 160 (`record160.patch`: put-backs on 160, the three places on 1 to 40, as ruled). It stood at 80 of 160, exactly on the bound; one more and the change is held.
5. The lock and the generality check on the last hash, then the hash to the lead and to ENG-BOTS2.

# 9:42 PM, 12-24: on ENG-STEPFOOT's last hash; Dot tells who holds on (NOT finished: tests are running)

`held-thumb-4.bundle`, branch `lift-again-2` (needs ba7b38f7f52df578a533ee403cdec70e392f3f44 from t-eng-stepfoot):
- **9ed9d024b59d41391b097222d37509f9a378e985**: the held thumb, all of it, with no conflict.
- **3c5788ff84fad7976a817f2addfa9245136d5fac**: Dot's line on top.

**"Lift your thumb. Then push again."** (`src/game/liftAgain.ts`.) Who is put back and only holds on stands there, and is never put back a second time, so no help would ever come. Now Dot is beside him and says it. Nothing is drawn on the screen for it: no thumb (Matt, 10-26), no ring or arrow (Matt, 10-29). Where she is away it is Pokey's own thought, as tips there already are.
| CHECKED on the page (`lift-page.mjs`; the machine was busy) | Readable after the put-back, game time |
|---|---|
| 4-4 upright | 1.03 s |
| 3-4 upright | 1.13 s |
| 5-3 sideways | 1.17 s |
| 7-3 sideways, Dot away | 0.77 s |
| 8-1 sideways | 1.13 s |

It stays through a lift; the engine takes it down the frame after he has moved, and the card fades as it always does. `liftAgain.test.ts`, 5 of 5: every level of the ten worlds but 4-D (he is not in it); never for who lifts in time, at a way, with no thumb down, or again on that visit once he has lifted by himself.
Stills: `lift-upright.jpg` (4-4, 3-4, 7-3), `lift-sideways.jpg` (5-3, 7-3, 8-1).

- **3fd33492688b10f956dc29d83ff044d556daca41**: a thumb that lay still while a piece had the thumbs; the tests moved into upAndOver.test.ts.
- **a31e14fc802157eebb42105be4341c6f4be621b3**: tests only. 5-1's one-jump hand walks on a third of a second after a put-back (the teaching pool had no pause before, and he ran past the little step by accident); beside it the held thumb at the pool, and a restless child: 40 of 40 plays over within 3 falls, one at the most, as in the old game (two at the most).

**FOR AFTER THIS RELEASE, a piece of its own (the lead, 12-24): the shared touch layer.**
1. A piece that takes the thumbs (InputEngine.takeThumbs) is not told of a thumb that already lies on the glass till it moves, nor that it lifts.
2. To start from: ENG-SWIM's line `wantsOld`, 2eecc651b94b0d372c2e247a54901c2c82b2f6d8 on t-eng-swim: a piece that asks is told of a thumb that lies there. Its lift is still to come.
3. In its proof: the carved pictures (a lift must not read as a tap) and 10-4's hands.

**Still open:** the 316 files on 9ed9d024b; the tests of Dot's cards on 3c5788ff8; four planted bot tests (riverRide 7, 16, 22; padRide 24) that no longer show their skill; then the draw check, the 200 and the expert's 160.

# 8:57 PM, 12-24: on ENG-STEPFOOT's, for reading only (their hash is still moving; NOT the last one)

**5416b033583445fb4571cfc85d6259c6c4ede858** in `held-thumb-3.bundle` (branch `held-thumb-3`; needs b9fda339195c70900f4a8f9fda09564f5f2ae806 from t-eng-stepfoot, which sits on World 7's 281897ead).

New since 3753710f4: the bots' lift is a class of its own, `src/game/pushAgain.ts`, line for line the rule ENG-BOTS2 read, now used by the bots, 7-6's own hand and two tests; `RealPlay.settle` forgets an old thumb, as it clears `inputGrace` (a test that sets him somewhere new).

**Old tests whose script held an old push (the lead's ruling: it lifts and pushes again, no bound changed, the held thumb itself beside it):**
| Test | What its script did | Beside it now |
|---|---|---|
| hall.test.ts, nobody is left behind | fell in hall 4 and held on | held on: one fall, 60 s, never out without the three |
| gaitRow.test.ts, a thumb held down gets nowhere | held through every stamp | stamped once, stands 60 s |
| gaitKeep.test.ts, the rule said again | held through 8 put-backs | one put-back, the line never due |
| gaitDark.test.ts, the dark row (upright, Easy, beside) | a foot came down on him, held on | none: the same animal's is in gaitRow |
| fireflies.test.ts, wait for me | swam ahead three times, held | put back once, 60 s, Flicker never dims |
| directLevel76.test.ts, two tests of floor 8 | 7-6's child held on after the fall | one fall, one heart on Normal, 60 s |
| helpLadderCadence.test.ts, his fast hand | walked off again and again, held | one set-back, the ladder says nothing |
| directLevel34, 35, 37: the lines are said | only set down elsewhere with the thumb down | none needed: cured in RealPlay |

All pass, each file whole. The search through the 316 files is not finished.

**Open, not mine to cure (REPORTED by ENG-BOTS2):** 7-2's child (`tools/difficulty/climb72.ts`), one seed of 12 on Normal, does not finish after a lost life: his hand has no way to begin the wall again. That is so without this cure too.

# 7:09 PM, 12-24: the expert: CHANCE; and the four by their own hand

**e22f1013d4d871a89fa08d36e2a9d1aaded08c77** (`held-thumb.bundle`, branch `held-thumb-bots`).

**The expert on 120 layouts the 200 do not have (1-1 Normal, 41 to 160), the same layouts old and new** (`expert-120.txt`; the new side at bdf2b6850):

| | Old hand, old engine | New hand, the cure |
|---|---|---|
| Put-backs | 57 (0.475 a run; I first wrote 56: my counter missed one that set him down further on; corrected 8:07 PM) | 55 (0.458 a run) |
| Of those, missed again at once at the same gap | 19 (33%) | 17 (31%) |
| Layouts 41-80 / 81-120 / 121-160, a run | 0.53 / 0.38 / 0.53 | 0.55 / 0.35 / 0.47 |
| Rescues; not finished | 0; 0 | 0; 0 |

113 layouts the same count, 2 more, 5 fewer; the mean difference is -0.017 a run, give or take 0.026. So the game did not get harder for the expert: the 25 on layouts 1 to 40 is chance. **And the old side itself fails the bound of 0.5 on two of these three forties (0.53):** forty runs are too few for a bound that near. All 160 together: old 75 (0.469), new 80 (0.500, just on the bound). The bound is not touched.

**By their own hand (the lead's ruling):** the teaching pool, the teaching river and 8-1's bats are now losses; a World 5 room's door and 7-6's falling hall are ways. All five are in `setDowns.test.ts`, and a held thumb at a pool is tested on the engine: one splash, then he stands. `hall.test.ts` "nobody is left behind": its hand lifts and pushes again after a fall, no bound changed. The three files: 62 of 62.

**Still to come:** the 200 runs again on the last hash (these pools are new since), the whole test set, 7-9 by touch sideways and on Easy, the draw check, ENG-STEPFOOT's hash under it.

# 7:03 PM, 12-24: loss or way; the bots' hand; the 200 runs (NOT recommitted: one verdict moves)

**bdf2b6850cc7bfff4ec21675189648fc61a6fba2** (branch `held-thumb-bots` in `held-thumb.bundle`; it replaces 845372254, which it contains).

**1. A door is no put-back (ENG-BOTS2's find: 845372254 stopped him behind every door of 7-9).** Everyone who sets him down now says `'loss'` or `'way'`; the types refuse a caller who does not, and `src/game/setDowns.test.ts` lists them all, each with its reason. A `'way'` also forgets an older thumb.

| Who | Which |
|---|---|
| A fall off the bottom on Easy; off a rope or a cliff wind there; a soft gap | loss |
| A life lost; Continue after the last life | loss |
| A fall that costs a heart; a fall with a price (back on the ledge, or at his last rest) | loss |
| Caught by a chase; the hunter's tangle | loss |
| Stuck in a valley of the moss; 8-4: the jar empty, or he fell | loss |
| An otter caught him (6-7, two places); a great foot came down on him; off the paper birds; into the dark under a hall of 7-9 | loss |
| **7-9: through a door, into the next hall or the last room** | **way** |
| A run the phone cut off starts again at its flag | way (a start: nothing was lost) |

**Four more put him back by their own hand, not by this road; nothing changed there, so a held thumb still runs him on:** the teaching pool and the teaching river (a splash, back on the bank), 8-1's sleeping bats, a World 5 one-screen room's door, and 7-6's dug hall as its floor falls. The first three are losses by the rule; the rooms have a pause of their own (0.12 s).

7-9 CHECKED: ENG-BOTS2's hand 12 of 12 to the end, every time the same as on bcaac3325 to the tenth; their held push after a door 276 to 322 px in every hall, as before; whole by touch on the real page, Normal, upright: cleared, and at the four doors where the thumb stayed down all the while he walks on 0.47 s after the dark.

**2. The bots' hand** (`firsttimer.ts` pushAgain, one place every pad passes): put back and standing with a push held, after his own reaction time (0.3 s, the child 0.4 s) the thumb is off for a tenth, then pushes again. It lifts nothing where no push is sent. `firsttimer.test.ts` 27 of 27 as written.

**3. The 200 recorded runs** (`200-runs.txt`; at the commit before the doors, 55cb9d204). On the base all 200 replay as committed. With the cure and the new hand 29 records move, and 2 more paths part with the same record. **All 31 part 0.37 s after a put-back, the frame the old pause ended.** All 200 still reach the shrine, no life lost.

| | Mean finish | Put-backs | Rescues | Verdict |
|---|---|---|---|---|
| Child Easy | 295.2 to 295.4 | 6, 6 | 0, 0 | the same |
| Child Normal | 408.4 to 410.3 | 119, 119 | 2, 2 | the same |
| Middle Easy | 194.4 to 194.5 | 7, 7 | 0, 0 | the same |
| Middle Normal | 203.7 to 203.3 | 23, 21 | 0, 0 | the same |
| **Expert Normal** | 173.1 to 173.7 | **18, 25** | 0, 0 | **true to FALSE: put-backs a run 0.45 to 0.63, the bound is 0.5** |

So this is a finding, not a re-recording. 120 other layouts for the expert, old and new, are running, to tell chance from cause.

**4. `hall.test.ts` "nobody is left behind", Easy, is red.** The game does right: his script holds left, falls, is put back beside the three, and now stands there; so the ride begins, and the script then lifts him by hand to the door in the middle of the ride. The script's hand has to push again as a person does; no bound changes. Not touched yet.

# 5:59 PM, 12-24: THE CURE, first hash (for the release after World 7; nothing merged)

**845372254c376c3a2d88484af8c87b7913cb177e**, three commits on the frozen World 7 (bcaac33254617c57b006deb49c87bbf669c2af02). It is in `held-thumb.bundle` here, because this branch's own tree is an older one and I may push to no other:
`git fetch reference/qa-reports/DREAM-82/held-thumb/held-thumb.bundle held-thumb` (needs bcaac3325).

**The rule:** put back with a thumb down, that push does nothing till it is a new one: he lifts, turns, flicks, uses another finger, or moves that thumb 30 px within half a second. One piece of code, `freshThumb.ts`, for the game's two put-backs (the soft fall, the flag) and the toys. Of touchGestures.ts only a getter under `steerMark()`; the rest of that file is ENG-STEPFOOT's.

| CHECKED by me | Before | With the cure |
|---|---|---|
| The 62 flags, thumb held 60 s (`held62.mts.txt`) | a life each within 3 s | all 62 alive, every heart left, not moved |
| All 1,557 flags of levels that go right or left: a life, a heart or a move within 3 s | 62 + 287 | 0 |
| Real page by touch, thumb never lifted for 9 s, then 6 s creeping 40 px (`live-cured.mjs`): 4-4 Normal and Easy, 2-1 Normal | game over | one life (the first fall, before any put-back), then he stands |
| 294 flags of levels that go up, down or stay, right held 6 s (`updown.mts.txt`) | 19 hearts, 23 set back | 1 heart, 293 stand |
| The same, left held | 9 hearts, 17 set back | 1 heart, 293 stand |
| The same, UP or DOWN held | up: 284 stay, 9 climb or walk away, 1 heart; down: 290, 3, 1 | the same |

**Up and down are not held back:** a held up still climbs after a put-back, as before; at none of the 294 did it cost a life.

**Does a normal player lose time? Not with a new push.** Engine: lift and push, a turn, or a flick moves him on the first or second frame, whether it comes 0.1, 1 or 5 s after the put-back (`src/game/heldPutBack.test.ts`; those same tests pass on the old engine). Real page: 63 to 203 ms from the first touch to running, all four ways of pushing.
**What does change:** who is put back at a safe place and just keeps holding used to run on after 0.35 s. Now he stands till they push again. That is the rule asked for, but a player will notice it.

Tests: 9 new; 4 of them fail on the old engine, as they should. Types clean.
**STILL RUNNING:** the bots, the recorded plays and the whole test set. **NOT RUN:** draw check, pixel checks. **Gamepad:** lift, turn and buttons end the old push; there is no 30 px rule for a stick.
**TO COME:** the move on top of ENG-STEPFOOT's hash, with these tests put into `src/game/upAndOver.test.ts`.

# 5:42 PM, 12-24: PUT BACK WITH THE THUMB STILL DOWN: the live game has it too

Asked by the lead: yes or no, with a place; nothing changed. **YES.**

**On the real page, by touch** (`live.mjs`; tree 944b38d48, which holds 0.10.23): stood at a flag, one thumb held the way the level goes, nothing else.
| Level | Flag | Lives lost, game time | |
|---|---|---|---|
| 4-4 Normal | 3,130 | 7.3, 8.9, 10.5 s | three lives, game over |
| 4-4 Easy | 3,130 | 6.8, 8.4, 10.0 s | the same |
| 2-1 Normal | 24,358 | 5.0, 5.9, 7.0 s | the same |

**Every flag of the levels that go right or left, Worlds 1 to 7, layout 1, both settings** (`flags.mts`, the engine alone): 1,557 flags. At 62 a held thumb costs the next life within 3 s, the middle one at 1.6 s. They are in 2-1, 2-2, 2-4, 2-7, 2-8, 2-9, 3-8 and 4-4 (in 4-4 at 10 flags on each setting). At 287 more he is moved or loses a heart within 3 s: most of those are falls that cost only time, but I did not look at each, and some may be something else moving him. Levels that go up, down or stay were not tried.

**Why:** after a put-back the engine keeps his push from him for 0.35 s (engine.ts `inputGrace`), and then the same old push runs him on. A fresh input already ends that pause early (`graceMoves`); nothing makes an old one wait.
**A cure, if it is wanted (not made):** let the pause last as long as the push is the old one, as freshThumb.ts does. It touches every level and every bot, so it wants its own round.
