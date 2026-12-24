# 7-10, the Golem, on the engine (DIRECT-65), 12-23, 9:24 PM ET

**State:** it stands in its place, in paint and in Matt's words: the next section. What is below that is the way there (gray, 12-23).
**Next step:** the lead plays 15a04362282fe0ad9c4b748940bc458d6898e8fa; then READ-1.
**See it:** `python3 tools/testlink/build.py --toy golemfight`, or `window.__play('7-76')` on a dev server. Pictures: `round-three-and-after.jpg` (newest), `on-the-buttons.jpg`, `whole-upright.jpg`, `whole-sideways.jpg` (before the last cures).

| File | What |
|---|---|
| `src/game/golemFight.ts`, `golemHoles.ts`, `golemSentence.ts` | the rules of rounds 1, 2 and 3, pure |
| `src/game/pieces/golemPiece.ts` | the same on the engine and drawn; it extends ENG-W7DIG's hand |
| `src/game/direct/golemRingHarness.ts` | the room |
| `tools/inspect/golemRing.ts` | scripted hands: none (round 1), `--two`, `--three` |
| `tools/testlink/golemfightshoot.mjs` | one finger through the glass, the whole fight; `pad` on the buttons, `small` at 320 x 568 |
| `tools/perf/golemdraw.mjs` | the draw check, moment by moment, on the gate's limits |
| `src/game/golemFight.test.ts` | 33 tests |

## IN ITS PLACE, IN PAINT, IN MATT'S WORDS: 7-10 is World 7's guardian (12-24; in-its-place.jpg)
**The hash:** 15a04362282fe0ad9c4b748940bc458d6898e8fa, on the one World 7 tree (t-eng-w6a de6e920ca2f7b5e7e36d5ff768d879606b53e7d5: all ten in their places, ENG-W5T's sounds). The level is `src/game/direct/level710.ts`; toy 7-76 is the same room under a toy's number, for the fight's tests, bots and draw check.

**Before it:** no scene and no card. A guardian whose `intro` is empty is met in his level (`bossSpeaksFirst`); every other one speaks as he did.
**The opening:** he is ASLEEP: eyes shut, his head and mouth go with his breath, his hand goes up to the itch in his sleep, strains, and falls back. The first thing Pokey does wakes him. Nobody begins: after 9 s he wakes and taps the floor (it was 4; the start card lies over his face for the first 4.5). The view stands on him from the first frame.
**Pokey says two things** (SCOUT-W7's words, the lead's yes): "He does what I did. Only later." as round one begins; "He wants to finish. I'll stand still." in round three, only for whoever does not find it (hit twice, or 12 s without one sentence said to its end), once.
**Round three waits** till every lit place has been knocked on (the lead, after ENG-BOTS2): a hand that thinks 5 s between two knocks gets home 12 of 12 on both settings, where 2.5 s was 0 of 12; no other hand's numbers are worse. While one is missing he looks over to it.
**After it:** the talk, the photograph, the card with three stars and 20,000 points, 2,000 more a heart (it said SCORE 0), World 8.
**The words** are Matt's yes to all eight points (REPORTED by the lead, 1:25 PM ET, 12-24): in their own places, no switch, the old ones gone.
**The paint** is ART-W6's (t-art-w6 1401235ac and 52c777af7), merged by three-way against 9bc10f538. His face stands on the map, on his cards and beside his name too (`golem-crest.webp`, laid together from the same carving).
**Out:** the old fight (his row in bossDefs.ts, lairGolem.ts, lairGolemObjects.ts, the crystal look, his lines on cards, his tests). **Kept:** giantArt.ts (3-3's walk). The gray drawings stay as what is shown if a picture does not load.

### Played whole in the real app by a finger, from map to map, no page error
| Play | On | What came of it |
|---|---|---|
| Upright, Normal, touch | 15a043622 | 1:42, three stars, World 8 open |
| Sideways, Easy, touch | 15a043622 | 1:37, three stars |
| Upright, Easy, drawn buttons | the state before round three's new wait and the ember rim | 1:31 |
| Sideways, Normal, touch: dies in round three, then stands wrong once | the same | back to round three; the light shows him where; 2:16 |
| Upright, 320 x 568, Normal: dies in round one | 98407cbd8, gray | back to round one; 2:05 |
| Sideways, Easy, drawn buttons, an old save that had beaten him | paint, before the haze was off | his time 1:01 kept, stars 2 to 3, 30,000 |
| Game over: Start over; Continue | 98407cbd8, gray | asleep again; round three with all hearts |

### What only the real app showed
- He was not asleep, though I had said so: his eyes were open. Cured.
- The start card hid "7-10" under a twig and showed crossed clubs. Cured (a guardian's card has no clubs).
- **Every level: Continue after the last life left its title over the screen for 21 s while the stage ran under it.** Cured in a commit of its own, 2425fede9351e6347adf29ef789ea9050ab5bad0 (2.2 s now).
- **The room was slow and no gate saw it.** On a machine slowed four times: the walls' pictures were unpacked in every frame (85 ms); then, in paint, the world's sky, hills and ground were drawn whole under the room (150 ms). Now 4 ms, beside 7-3's 35; 240 pictures a frame are 77. The counts had passed all along, so `golemdraw.mjs` now fails when one moment takes 1.7 times as long as another.
- Upright, World 7's haze lay brown over the giant and over his one line. The room brings its own light (`ownLight`): none is laid on it.

### Checks on it
On 15a043622: types; 821 tests of 76 files near it, three red, none of them 7-10's (`levels.test.ts`: 7-4's walk-under slots twice, 7-5's flags 2,419 px apart; the tree's); generality, art and known lists PASS; the fight's own draw check, every moment, 3 to 5 ms upright. The screen check's known list is one shorter (82): his line fits its card on the map.

### Not done, not known
- **The whole suite has not run on this hash.** No real phone. READ-1 has not played it.
- (Done since: see "The old blue Golem is gone" at the end.)

## READ-1's four finds (f440ad823), cured
| Find | Now |
|---|---|
| Round 2 has no end one can see; a lit sign goes gray again | a sign is stone till it is lit, then a gold sun for good; The third: the storey turns gold, he laughs, and 1.4 s later his hand fetches Pokey |
| The white wave is not shown before it hurts, and runs behind his hand | 0.6 s of trembling floor from the fist outward; the wave in front of the hand, 36 px high (it still hurts only below 22). The slab turns gold from 1 s before the knock till the wave is by |
| Nobody asks him to begin | after 4 s the giant taps the floor twice and waits; again every 6 s till something is done |
| Who jumps and stays is landed on, and the reason is gone | the ring's rim stands whole on the spot till the hand is there, and 0.35 s longer |

## After READ-1's second play (t-read-1 50cc93d83: 3:02 by touch, 3:42 on the button) and the lead's rulings
| Ruling | Now |
|---|---|
| Round 2 says neither when to punch nor when to jump | a knock on a slab answers: it gives, crumbs and a flicker of light fall through, and a FOOT blinks on it. Every print of the giant's shows what it will be, a foot or a fist. (In round 2 the prints were drawn under the slabs and could not be seen at all) |
| A fallen stone never lies over a sign; one knock lights it | what falls on a sign bursts and lies in crumbs to its sides; one knock, always |
| On the button, upright, the buttons lie over the fight | the view stands higher: in all three rounds the floor and every sign are over the top of Kick, at 390 x 844 and at 320 x 568. The see-through thumb pad still covers a little of the left foot of the room on the small phone |
| Nobody saw him itch | between copies his hand goes to the rune on his chest and stops short of it, straining; at every crack, sign and sentence he shuts his eyes and sighs, his smile wider each time; at the end he scratches that rune |
| The arm needs its shoulder | both shoulders, always there |
| Sideways his laugh has no eyes | he bends down to look into his hole, and the view draws back |

**The other boss levels have the buttons' fault too** (looked at, thumb pad on, upright): at 320 x 568 the floor of 1-10, 2-10 and 5-10 lies under Kick; at 390 x 844 1-10 and 2-10 only touch its top. An engine line, not mine. `padClear` in `src/game/padControl.ts` says how far down a screen is free.

## After READ-1's third play (a97695f66): two real faults, gone
| Fault | Now |
|---|---|
| Round 3: a long clumsy line covered the floor and both stairs, and there was nowhere to stand: 13 hits in 48 s | the giant goes Pokey's own way between two knocks, as long as two places stay free; if not, he takes the short way there, the longest one first. After the first wrong stand a soft light stands on a place where nothing comes, till the sentence is said |
| Round 2: his fist lands on the lit sign and it doesn't count | it is measured from the fist, 46 px either side of the sign. In round 3 the fist now goes to the sign itself, and a hit is measured from there too |

**Proof:** 1,000 clumsy lines through every order (up to thousands of steps astray between two knocks): never fewer than two places free of eight, and on every free one the sentence was said whole, without a hit. A test, 5 s.

## After the itch (SCOUT-W7's page, the lead's word, 8:32 PM)
The rune comes off his chest under his nails: a hollow, and something in it wrapped in cloth. He says his line. His open hand lies down by Pokey, takes him and lifts him to it; the three sentries turn round, one after the other. The level is won, and the live 7-10's own scenes play, word for word: "In... under... an hour", then the photograph, then the card. No new text. The toy stands on the live 7-10's row now, so the bar at the top, the shrine's card and "Reach the shrine" are gone, and the card says "Find out what the big one wants".
- **The sentries stand on his shoulder, not along the wall:** on the floor they would stand on the slabs that fall in round 2 and in the signs of round 3. They lift their mosses a breath after each ring.
- From the first crack on Dot's lessons keep quiet: "A flag! Fall, and you start again here" lay over his one line.
- In the engine: `PieceHost.wins()`, a boss's level with no boss to strike is won by its piece; `LevelConfig.goal`, the card's words (DIRECT-59's field, on a boss's level too).

## The third wave of round 1: a fault, counted and cured
The shared hand (version 1.2), 100 waves each, `tools/inspect/golemWave.ts`. "Best": hopping at the distance that suits it best; "looks near": 70 to 100 px off.

| Hearts lost in 100 | Before (22 high, 36 wide, 230 px/s) | Now (12, 12, 170) |
|---|---|---|
| ordinary, flick | best 17, looks near 45 to 75 | best 3, looks near 3 to 28 |
| ordinary, Jump button | best 56 | best 21, looks near 21 to 43 |
| child, flick | best 59 | best 36 |
| child, Jump button | best 76 | best 57 |

- **Which fault:** it could be seen coming, but it left too little time: a hop has about 0.4 s over it on the glass, less on the button, and the wave took 0.2 of that. Slower alone made it worse, for it is under him longer.
- It is drawn 28 high and what hurts is only its crest. The bots' bare press, lower than any thumb's hop, still loses 61.
- **A child on Normal still loses one in two or three.** Easy has no such wave: the slab stands to the end.

## CHECKED
- A finger on the built page, real touch: upright Normal, upright Easy, sideways Normal, all to the end, no page error. 83 to 93 s for one who knows it. Dying in round 1 brings him back to round 1.
- Scripted hands, both settings (median seconds, hearts lost, Normal):

| Hand | Minute + round 1 | Round 2 | Round 3 |
|---|---|---|---|
| knows it | 27 s, 0 | 7 s, 0 | 24 s, 0 |
| ordinary | 29 s, 0 | 12 s, 0 | 28 s, 0.5 |
| child | 32 s, 0 (one that watches: 41 s, 0.9) | 15 s, 0 | 30 s, 0.5, the slowest 49 s |

- Hit twice running by one place, the third time is free, in round 3 as in the first two.
- Who never stands still or never knocks in round 3 loses nothing and gets nowhere. On Easy round 3 costs no heart at all.
- On the thumb pad and its buttons: upright, sideways and at 320 x 568, all to the end with five hearts, 88 to 90 s.
- The draw check: every moment inside the gate's limits, both ways up. Frame time beside 7-3 on this machine, processor slowed 4 times: upright 31 to 35 ms against 33, sideways 61 to 71 against 67 to 75. The sentries had made it 85 to 95: they were drawn straight off their great sheet; now each is made once, small.
- 268 near tests, types, generality. The lock against 6-5's own line (4f422daa2): 102 of 102 the same.
- By finger to the end on the last code: buttons upright 320 x 568, touch upright Easy, touch sideways Normal with a wrong stand on purpose (one stumble, then said from the light). The scenes after it looked at in the real app, upright and sideways.

## Found by the finger, not by the bots
**A quick second tap on the last place threw away every knock before it.** The finger never got past the third sentence, seven tries running. Twice on one place is once now, and the wandering since is forgotten.

## The scenes after it: he sits there whole (scenes-after.jpg)
The built scenes showed him as the old fight's heap of rubble. Nobody has broken him now, so he sits behind Pokey as he sat in the fight, near two and a half Pokeys high upright and near two sideways: his eyes on Pokey, his mouth slow while he speaks, his eyes shut when he is pleased ("I... always... do."), looking down at the cloth when he speaks of the photograph. New figure `GI` in the scenes' own language (`src/game/storyGiant.ts`); only World 7's scenes after the fight use it. `storyFaces.test.ts` caught him too big for a 667 x 375 phone (his eyes out of the top): cured by the size sideways, not in the test. Looked at in the real app at 390 x 844, 844 x 390, 667 x 375 and 1024 x 768, and through to the last card upright.

## READ-1's four finds at 94f2c8b11, cured (read-1-finds.jpg)
- **Round 2, the same fist and only the second one counts.** ROOT: a punch took in whoever was within 46 px of where Pokey STOOD as he threw it; the fist, and its ring on the floor, come down 28 px before him. So he was hit up to 74 px behind the ring's middle and was safe 18 px past it. THE RULE NOW, in every round: within 46 px of the ring's middle (the ring as drawn) he is hit and the sign gives nothing; outside it he is not, and it lights. Tested on both sides, facing both ways. A door on ENG-W7DIG's hand (`CopyHand.fists`), which only the fight opens. My bots kept off the place where they had stood; they keep off the ring now.
- **Round 3, up on the right and his gold line up the left.** ROOT: a long way that leaves nowhere to stand is made short, and the short one always took the stairs on the low place's own side. It takes the stairs Pokey last took. Only where that still leaves fewer than two places to stand does he cut a corner: in 1,000 lines wandered at random, 98 of 2,000 ways. Two places always stay free. The free place on the lowest stairs is lit at that stair's inner end, clear of the knock beside it.
- **Sideways the vine was behind his shoulder.** It hangs over it, whole.
- **"The Photograph" cut at both edges.** A title is no bigger than its longest word has room for. All 70 chapter titles measured at 320, 360, 390, 667, 768 and 844 wide: none is cut (at 360 there had been six). On the three upright phones 18 to 32 of them are a little smaller than before. In the same line of code: "Grandma'S Garden" is "Grandma's Garden".
- Counts, round 3, 100 plays a hand, before and after: the same to the last digit (ordinary and child 0.4 hearts on Normal, none on Easy, all home). These hands go short ways, so the new line hardly touches them; the 1,000 wandered lines are what tests it.

## On World 7's newest base
REL-52's b5df56410 joined (the card's words are `goalWords` now), and ENG-W6LEAF's sentries (979044bd6): each pose is cut once in `sentryArt.ts` itself, so my own drawing of them (`drawMan`) is gone. The draw check passes: 30 to 36 ms a frame upright and 55 to 67 sideways on a machine slowed four times, beside 7-3's 30 and 74.

## The hall's two walls (hall-walls.jpg)
ART-W6's (t-art-w6 2851fba42, `reference/art/w7-hall`): what a sideways screen shows beside the room is old stone now and not plain gray. Looked at in all six moments, both ways up; nothing in them looks like a step, a sign or a door. Draw check passes: two pictures more a frame. Played to the end by buttons sideways. This came after the lead's play of 25b0d5ae8.

## Not done, not known
- When the three sentries turn round at the end, sideways, their spears stand a little over the right wall.
- **Length:** READ-1 needed 3:02 and 3:42 with time to think left out. The lead: the length is right, add nothing.
- A light tap (47 px) does not climb a stair (86): he has to hold it. It costs nothing but the try.
- Dying was tried by finger in rounds 1 and 3 (both come back to the same round), not in round 2.
- **The talk after it** in the gray level is SCOUT-W7's proposal (t-w7-scout, `reference/design/v2/w7-10-lines.md`, part 1), eight lines, as the lead asked; only toy 7-76 says it (`LevelConfig.newTalk`, `storyBosses.ts` PROPOSED). The live words, the card's VICTORY, the narrator and the hints wait for Matt; none is changed.
- The scenes' picture of him is code-drawn gray, a stand-in: ART-W6 has no Golem's face in the new look yet (eyes open, shut and a smile are on their list; 7-4's great face is not his).
- Sideways the words box stands over most of the hollow in his chest; upright all of it shows.
- No real phone has measured the frame time.
- **The whole suite has NOT finished on the counted hash, 25b0d5ae8eeb860304581d6c61dd51fbb2c94793.** 632 of its 1,221 files are through and 589 have not run (stopped 1:49 AM ET, 12-24, on the lead's word).
  - Through: every file of the seven folders in plain ASCII order (`LC_ALL=C sort`) up to and with `src/game/groundInk.test.ts`. The first run was cut off by its own 7,000 s limit after 592 files; the group of 40 after it ran to its end, 273 of 273.
  - One red: `artCutin.test.ts:134`. `src/assets/w6to10/props-made/w7c.webp` is 134,412 bytes and `manifest.json` says 101,120. It is World 7's base's (already so in b5df56410); REL-52 and the lead have it. (`R-165.312` in the log is a marked TODO, not a new red.)
  - **Not run in it: `src/game/groundSeams.test.ts` to `src/game/zones.test.ts`**, all straight in `src/game/`. golemFight, giantBoss, stageBackdrops, storyDirect and victoryScenes are among them; the near tests (390 of 390 on this hash) are not a stand-in for the rest.
  - The lead: the rest runs when Matt starts us again, best on World 7's joined base. In groups with a total each: the whole list in one command outlasts a two-hour limit, and a cut-off run looks like a green one unless its closing totals are looked for.
  - Neither fb23261912fd8d47ea934fa755e9c29d09d942cf (the hall's walls) nor 32c5c236e213cc293708efc258a5660458e1cb4f (two catalog rows) has had the whole suite.

## The old blue Golem is gone (the lead, 2:06 PM ET 12-24; written 2:23 PM ET)

Picture: `old-golem-gone.jpg` (before above, after below).

- One small picture of ART-W6's carved Golem, his parts laid together by golemStone.ts ($0, no new paint): `src/assets/w7/golem-small.webp`, drawn by `golemSmall.ts`.
- Where: his satchel card; the ten on the fortress wall before World 10; the shadow in World 7's arrival (bigger, his cracks faint in the dark, his eyes open); and two places not on the list: the ten shadows that end the opening story, and the ten on the wall in the ending ("I have waited a thousand years for—").
- Found on the way: the ten on the fortress wall hung in the air beside it. Their places were measured on the painting but never pinned to it. Pinned now, their feet on the ledge, both ways up.
- Deleted: golemSprite.ts, golemAtlasData.ts, its test, golem-atlas.webp (220 KB), his three story frames, his catalogue rows; and `colCrystal`, the crystal column of his old fight, which nobody has drawn since that fight went. (artUse.test.ts was red for it on 15a043622: not in my near list then, in it now.)
- NEEDS NEW PAINT, not a cut: the ending card "He talks the slowest at the council now. The others wait." (`src/assets/story/cards/stone-golem.webp`). It is one flat painting of a council, and the golem in it is green and mossy with a sloth-like body, seated with his back to us. No cut of ours turns his back or sits at that table.
- Left alone: the three old frames' pixels still lie in the shared story pages guard-0 and guard-1 (never drawn; taking them out means saving the other guardians' paintings again, a little worse), and `src/assets/w6to10/bosses/golem-anim.webp`, which does not ship.
- In the opening his shadow is a plain block among ten murky shapes, as murky as before.

## After the lead played it (2:21 to 2:32 PM ET 12-24; written 2:48 PM ET)

Picture: `after-the-lead-played.jpg`: a cold start on a slow net, before and after; round three sideways, before and after; the flag; the light under the floor.

- **Gray squares on a cold start: yes, in the real app, and worse than three squares.** With every picture 12 s late the whole room opened gray: the title card gave up after 6.5 s, whatever was missing. Cured in the engine, for every level: the card stays up while any picture the stage has asked for is still on its way (`pictureHold.ts`, used by stageReady.ts, App.tsx and ScreenVeil.tsx). A picture that fails is asked for again; after three failures the card stops waiting for that one; after 60 s it opens anyway, for a phone with no line at all. With every picture 9 s late, 7-10 now opens at 21 s, whole. On a phone that has the pictures already nothing changes.
- **Not cured by it: what a level asks for only further along.** I drove the camera over all 102 levels (sideways, Normal, every floor) and wrote down each picture first asked for after the opening. 14 levels have some: 1-2 (w1-new.webp); 1-5 (props2-atlas.webp, w1-new.webp); 1-7 (w1-bed.webp, w1-drop.webp, w1-lip.webp, w1-new.webp); 2-1 (cels-4.webp); 2-2 (M-02-a.png, M-03-a.png, w2-pad-small.webp); 2-3 (w2-pad-small.webp); 2-9 (w2-pad-small.webp); 3-2 (w8fungus.webp); 3-9 (fruitbat-anim.webp, thread-lit.webp); 5-7 (w5high-back.webp, w5high-front.webp); 8-1 (fruitbat-anim.webp, meeca-night.webp, w8roost.webp); 8-2 (w8roost.webp); 8-5 (meeca-night.webp); 8-8 (fruitbat-anim.webp). (7-10 has one too, climb.webp, a column the hall stands in front of: never seen.) On a slow net each of these can still show its stand-in, or nothing, the first time he gets there. Each cure is a line in stageManifest.ts, by what the level holds; those levels are other people's, so I have not touched them. How often a player really meets one is NOT measured.
- **Round three sideways:** only the picture of his head stands 78 px higher in that round (golemSentence.ts SAID.high). His whole smile is over the top ledge and his eyes are free. The "2" is under his nose. No ledge, place or time moved.
- **The flag:** the real one, lit, where round two begins, drawn by the piece before the hall, its pennant away from the wall. As round three begins it fades: from there he comes back to the plain stone in the middle, and nothing says CHECKPOINT.
- **The light under the floor as he laughs:** ART-W6's numbers (0.32, #ffcf7e). The stones and joints stay, and the glowing places stand out before it.
- Played by finger in the real app after this: sideways Normal and upright Easy, whole, no page error.

- **The number coins** (SCOUT-W6's sweep; written 3:06 PM ET): round gold stones now, the number cut in, in the game's own font (`gold-stones.jpg`). His other two points, the dark panels over the side walls upright and the straight cuts, are in the walls' paint: ART-W6.

## Round two could be stuck for good (the lead's play, Easy sideways by flick, 3:44 PM ET 12-24; written 3:35 PM ET)

Picture: `from-the-wall.jpg` (he only ever knocks from the left wall: nothing lights, the slab over it gives way, the next blow lights the place).

- **Why.** The fist comes down 28 px ahead of where Pokey stood. At the left wall he stands at x 392, facing it: the fist lands at 364, the place is at 410, 46 px off, and only LESS than 46 counted, on Easy as on Normal. The fist's picture lay over the place's edge. (I could not repeat the lead's run itself: the same script went through twice for me, on both trees. I found it from the numbers.)
- **And worse:** a child who only ever knocks, from anywhere, never got through at all, on either setting: after 150 s and 46 to 69 knocks still there. The second hole needs a hop, and nothing brought him to it.
- **(a), (b)** A blow whose picture touches the place lights it: 72 px, on both settings (the fist reaches 42 to each side, the place 30). From the wall too, whichever way he faces.
- **(c)** Nothing helped before. Now the giant helps after 2 blows running for nothing on Easy, 4 on Normal (two quick knocks are one). In the light his fist goes to the nearest place he can reach, and its ring on the floor with it from the start. In the dark the slab he knocks on gives way. Where no place is in reach at all, the nearest slab that opens the way to one does. A slab that falls so costs no heart.
- **Now:** who only ever knocks, from either wall, the middle or anywhere: Easy 21 to 40 s, Normal 31 to 56 s, no heart lost (30 plays each; in the tests). By finger on the built page, Easy sideways by flick, only from the left wall: through, 99 s in all, five hearts (`golemfightshoot.mjs <out> side easy wall`).

## The card that waits: its limit, and its price (the lead, 3:50 PM ET 12-24; written 4:12 PM ET)

- **It could stay up for two minutes.** The stage waits at two points, and each had a minute of its own: with the line cut 3.5 s in, the card was still up when I stopped looking, after more than 100 s. Now both share one minute, and it lets go sooner when nothing at all has come in for 20 s; a picture that fails and is asked for again is no sign of life.
- Checked in the real app, 7-10, empty cache: 3 Mbit/s opens at 33.7 s, whole (35.7 before; 25.0 with "his long clips come last"); the line cut 3.5 s in: 24.4 s (24.0 with that commit; 1-2 with it: 24.1); a line that goes silent: 29.1 s, measured one step earlier. Each time he walks at once, no page error. After a cut line the room is gray: there is nothing to draw it with.
- 7-10 no longer waits for the ruins' own kit and strips: none of them is seen in his room.
- **Its price.** First visit, empty cache, from the tap to the opening (s). At 10 Mbit/s: before the card waited / as it waits / with commit "his long clips come last":
  1-2: 9.1 / 11.5 / 8.6. 1-5: 10.5 / 13.3 / 10.6. 7-10: 8.6 / 11.6 / 8.6. At 30 Mbit/s 7-10 is 4.9 before and as it waits.
- **Why it can be free.** A first visit to 1-2 is 12.5 MB, and in the first four seconds the line carries Pokey's yawn, wave, look-around, belly-scratch and cheer: 3.1 MB he shows only after standing still 4 s, or at the exit. They are asked for once the stage is open now. One that is not in yet is not played.
- NOT measured: the first frame of a long clip that came in during play, on a real phone (it used to be drawn once under the card).
- **The 14 levels** are not in: `fourteen-levels.patch` (git apply, on b64807ba5). With it, 11 levels ask for nothing further along (3-2, 5-7 and 8-2 were never late), and it costs by itself, at 10 Mbit/s: 1-2 0.0, 1-5 0.1, 2-2 0.6, 8-1 0.9 s.

## On ENG-W6A's 944b38d48, with the lead's two conditions (4:19 PM ET 12-24; written 4:30 PM ET)

- **Joined.** REL-52 had cured the two-minute card at the same time (30 s for a whole start, the card up until the stage opens): theirs is kept, and mine adds one rule: 20 s without one picture coming in, and it lets go. So a slow line has 30 s now, not 60.
- **The cheer** (1-2, 10 Mbit/s, walked in by finger 8 s after the opening; he was set down near the door and its petal count was lowered): his long clips are all in 3.1 s after the opening, and he cheers. At 1 Mbit/s and straight after the opening the clip is missing: the level clears at once, and he is drawn as he stands.
- **One that is missing** never leaves him without a picture: standing for a minute and cheering, no clip is picked and his plain pose is drawn (lateClips.test.ts).
- **A late clip's first drawing**, page slowed four times, frames in ms: as first written, the frame after it took 49 to 92 (usual frame 37); with the clips warmed under the card, 49 to 66. So each now gets its first drawing in a quiet frame: a second into his standing still, one every half second, all before the first of them plays. Measured again: look-around 51 to 56, yawn 30 to 34, wave 33 to 49, no more than the frames before them (usual 33). The two others fell into the first second after the opening, where frames are 60 to 110 whatever is drawn. NOT on a real phone.
- **A gray room after a cut line**: when the line comes back, every picture is in 4.0 s later, without a restart.
- roadBots.test.ts "a child who is put out of a carving" is green on this tree.
