# 8-6 "Glide by Moonlight", the whole toy (ENG-SWIM, 12-24, 5:36 PM ET)

On Matt's phone on 12-24: the fifth hash, 7:16 PM, code `2a9d450144951fb69a2edbb18e5c0d0ad9dd1605` on t-eng-swim. The sections below are newer. Page: `python3 tools/testlink/build.py --toy w86`. It opens on the PLAIN GRAY SKETCH (no paint, no bar, no hearts); the switch has six empty waves, landing alone, on and on, and the whole flight on the painted wood for the workshop.
Pictures: `last-bed.webp` (from the last crest to the end, both ways up), `dips-sideways.webp` (the two dips with sleepers, the phone turned), `sketch-upright.webp`, `sketch-sideways.webp`, `whole-upright.webp` (painted, the big shadow still a butterfly in it), `parachute.jpg`. Numbers: `hands.txt`.

## FOR THE RELEASE (12-26, 3:56 PM), code `adad642f925714c073ade8ccc42817bae9a45032`
The level is `2314f0c637afee8cb85dc06d4fabb38f53850ff8`; the last commit only teaches a check of all levels the flight, on ENG-W6MUD's joined tree `6d4eb1ef8a62d87a467585292a354db61ddf5dd1`. `2314f0c63` is `16765bd12137728cfdcd2d7500b201f10b6444b0` (READ-2's YES, report on `t-read-2`, `8934910c10`) with World 8's common tree `83548bb69fbe8276a5001bbb86a093809f439ab4` joined. ENG-W6MUD joins what came after.
Pictures: `level-upright.webp`, `level-sideways.webp` (Normal), `level-easy-upright.webp`: the whole level, by touch, on the shipping build of `16765bd12`. `card-almost-nobody.webp`: the card in 8-4's new layout, on the joined one (the opened eye was put into the game's memory for the picture). Numbers: `hands.txt`, counted anew on the joined code.

**What came since the first hash as the level**
- **Yesterday's 13 lost tries were the script's, not the level's.** Its finger reached the glass 0.07 to 0.10 s later than the hand reckoned with; a person feels that lateness and allows for it. The hand now does too. Old and new code lose the same tries at every crown when the lateness is the same. Flights by touch since then: 0 or 1 try lost.
- **Petals in the air**, 43 (47 with the walk's), along the dive and the swing up: they show the way. No test's number was touched. Every one is caught by ordinary hands, the hardest by 23 of 80 flights (`hands.txt`), and the reach check of all levels now asks the flight's own rules of each (`swoopView.ts` `onAFlight`), with no exception for 8-6; one moved off its flight is red.
- **The walk in is 1,310 px of plain ground** before anything can happen (`safeStart.test.ts` asks 1,300).
- **The last flag** has a question of its own in `levels.test.ts`, as 8-4 has, only for a level where no life can be lost (the lead's yes, 12-26).
- **The thumb still down after a landing**: about a second later the board says "Lift your thumb. Then push again." It is the house's rule (`liftAgain.ts`), not one of 8-6's own.
- **The card says one true thing.** Thrown back, nobody woken: "Slow and steady!" and "Nobody Woke Up". An eye opened: "Almost Nobody", never the other. The moon stands beside it in place of the heart fruit. With the join, 8-4 and 8-6 use one field for it (`deed`); mine (`praise`) is gone.
- **The big valley, the phone turned:** the next crown is in the picture before he leaps.

**Length:** by the level's own hand 129 s, who knows it 126 to 127 s (both settings, on `16765bd12`); by touch from the start to the card 2:16 to 2:25.

**Tries lost, 40 flights a hand, all 40 get home**
| Hand | Normal: middle, 9 in 10 | woke nobody | Easy: middle, 9 in 10 | woke nobody |
|---|---|---|---|---|
| ordinary, 0.3 s late | 0, 4 | 31 | 0, 0 | 37 |
| slow, 0.5 s late | 1, 4 | 18 | 0, 1 | 35 |

**WATCH: the last bed, on Normal.** READ-2's running hand lost three tries there in all five goes, and READ-2's own cold play lost about 25 s there. My hands lose none, because they know beforehand what a new player does not: here one falls LOW before opening. Who folds for a quarter second, as at every valley, opens high, is lifted, and sails over the bed. After two such misses the light on the bed calls him to open low, after three the air sets him down in it: READ-2's hand got in on the fourth try each time, after about ten seconds. Nobody can be stuck. Not changed tonight; if Matt stops anywhere, it will be here. The first thing I would try: the light calls after the first miss.

**CHECKED**
| Check | Result | On |
|---|---|---|
| Whole flights by touch, map to card, Normal and Easy, both ways up | no error; 0, 0, 0 and 1 try lost | `2314f0c63` |
| The card in 8-4's layout: nobody woke and never thrown back, both ways up; an eye opened (three stars), upright; somebody woken (two stars), sideways | true and whole | `2314f0c63` |
| The toy page `--toy w86`, its own walk to the end | PASS | `2314f0c63` |
| Types; backdrop rows (`stripink --check`) | PASS | `2314f0c63` |
| Draw check on 8-6, both ways up | PASS | `adad642f9` |
| `directLevel86` 15, `swoop`, `petals`, `directLevel83`; generality; types | pass | `adad642f9` |
| `flowerReach.test.ts`, asked of 8-6, 8-3, 1-9 and 1-1 only | pass | `adad642f9` |
| The wide test list, stopped twice before its end (the joined tree runs it once, the lead, 12-26): 2,405 passes, 2 red (`climbTime` "old climbs: 6"; `dotLines`, 8-1's aside), neither 8-6's | not whole | `16765bd12` |
| The same, 2,541 passes, 0 red, as far as `easyMode` in the alphabet | not whole | `2314f0c63` |

**RED ON THE JOINED TREE, not 8-6's** (the same four without my commit; told ENG-W6MUD, 3:54 PM): `levels` "8-2 has water below the spawn"; `safeStart`, the start on a bough; `zones` twice, 8-2.

**NOT RUN by me on this code:** the menu check (the end card's layout changed with the join; the card for "thrown back, nobody woken" I have not seen in it, READ-2 saw it on `16765bd12`), the paint check, the lock of Worlds 1 to 7 (REPORTED good by ENG-W6MUD on the join), `flowerReach` over all levels, the gen2 tests. **Not seen by anybody:** a real phone; the sound by ear.

### TURNOVER: what is left, in this order
1. The release's full run at GitHub is the first whole run of the tests on 8-6. Anything red that names 8-6 is a fault of mine to take up here.
2. The last bed on Normal, if Matt stops there (WATCH, above).
3. A line for What's New, if wanted: "8-6: I glide over a whole sleeping wood by moonlight. Shh. Nobody wakes up!"
4. The workshop's toys 8-60 to 8-67 (`threadFixtureStage.ts`; no player comes to them). The level, its hand and its tests are laid from `swoopHarness.ts`, so only the entries go, not the file.
5. Her two pictures in the lit window (`walk`, `look`) still have the old outline: paint, ART-W6's. The door is not in the picture upright at the foot of the wood.
6. The old rolled 8-6's rows in the generator go when World 8's last rolled level is laid.

**Learned** (for the next builder of a level with rules of its own)
- A level that moves him in a new way must teach EVERY check that asks "can he get there": level check, reach check, pace, flags, start. I taught the first and heard of the others one red at a time. Look for them all on the first day: `grep -l "outOfReach\|validateStage\|WAY_HANDS" src/game/*.test.ts`.
- My hands knew the last bed beforehand and so never lost there; a new player does. A hand that brings its habit from the valley before to a new thing finds what a hand that knows cannot.
- Run the wide list once before the first hash goes to a reader, not after the last.

## 8-6 IS THE LEVEL (12-25, 4:04 PM), code `bab3096eb5059484743043701845d4fcfc0e0a61`
It is 8-6 in the game now: `src/game/direct/level86.ts`, in World 8's shared list `direct/world8.ts`. The old rolled 8-6 is not played any more. Main 0.10.25 (`f4ea3b3b5`) and ENG-W6MUD's `e823ab22f` are in. Pictures, all from the SHIPPING build, played by finger from the map to the results card: `level-upright.webp`, `level-sideways.webp` (Normal), `level-easy-upright.webp`.

**What a player meets**
- The map says "Don't wake anybody.", the card at the start "This stage: don't wake anybody".
- Dot says her one line as he walks in. As he takes the leaf she hops onto his head (ART-W6), and stays there, standing, flying and falling, till the picture goes dark at the last bed. From his first leap to the ground no card of anybody's comes up, and no beginner's tip.
- "Hold to fly. Let go to fall." comes when her line has gone: with his first leap, or 2.2 s after he has the leaf. It stays till he has been swung up out of a drop twice.
- Heard: the night tune at half on the ground; in the air no tune and no crickets, only wind, and her wings as they open and at every beat; the tune again as he comes down on the last bed.
- Dot's little map hangs on the dead top (ART-W6's paint). He has it as he lands there, in silence; her card about it opens at the door.
- The hearts are away: nobody can lose one here. The third star is for the goal: nobody woken. There is no clock.
- The results card says no score where there is none (a rule for every level, and the out-of-lives card had it already). He who woke nobody reads "Nobody Woke Up" (the lead's words); he who did reads "Almost Nobody. I crossed a whole wood tonight. Somebody opened one eye, and went back to sleep." (mine, the lead's yes).
- A game the phone cuts off in mid-flight comes back on the last crown he had come to, or in the last bed, or at the foot of the wood; whom he woke stays woken. (Android only, as every flag.)
- A pause in mid-air: he flies on for up to 1.5 s, or till a finger is down again. It dropped him before.
- **The drawn pad and the keys could not fly at all.** Now, while the leaf is his, the pad and its buttons are gone and any finger anywhere flies; Jump on the keys is a finger too.

- The map calls it "Stealth", not "Sprint" (the lead, 3:47 PM: no run word over "Don't wake anybody"); its music is the sneaking kind for it.

**The third star, 40 flights a hand:** woke nobody: Normal 26 (0.3 s) and 18 (0.5 s); Easy 33 and 25.

**The level check flies it** (`swoopView.ts`, `swoopShadow.ts` flownFaults): from the first crown to the last bed and up to the dead top, by the flight's own rules, and only what was flown counts as ground. Planted: a valley 3,000 px wide, a hill 560 px up, a dead top 700 px up: each is refused, by what cannot be come to. It takes 5 to 7 s a setting, never in the game itself. What it does not judge is how hard the flight is.

**Tests changed because 8-6 is no longer rolled, none made looser**
- A rolled stage in its place: `doubleTaught`, `w8Heart` (8-5; 8-2 layout 1), `walkedPath` (8-5's 91 and 8-9's 78 petals, read on live main `f4ea3b3b5`), `w8Game`, `glideStages`.
- "Exactly three finds in plain sight" is four, by the lead's ruling of 1:34 PM; 8-6 is off the list of levels with a fern.
- World 8's own thing on a hand-made level was "the dark" alone; the flight counts too, where the check can fly it (`zones.test.ts`; the lead's yes). Planted: the flight taken out, and a valley nobody can fly over, are both red.
- 8-6's night strip was 2931 x 976, against the rule (1302 high, 2100 to 2800 wide), and I had pinned that as an exception. The lead said no, rightly. It is 2800 x 1302 now (`tools/art/w8/glidestrip.py`), out of the same paint, and no star or stroke of light comes in it twice; seen beside the old one at four places, both ways up, on a turned phone 932 px wide.

**CHECKED**
| Check | Result |
|---|---|
| Worlds 1 to 7 against live main `f4ea3b3b5`: 72 stages, 288 builds, 7,088 values | 0 different |
| Draw check on 8-6, both ways up | PASS |
| Real fingers, screen and drawn pad, both ways up: fly, pause, resume, fall, a call | as it should be |
| Green screen, art, known lists, generality, chunks, types | PASS |
| Paint check, all 102 levels (three parts; the last few commits came while it ran, none of them ground) | PASS |
| My own tests, the neighbours', the thumbs', the menus', the sound's | 554 pass, 0 fail |
| The toy page `--toy w86`, built and flown to its door | PASS |
| Menu check, every screen, three saves | PASS |
| Keyboard check | PASS alone; it had failed once beside the test suite, on a full machine |
| Build time of 1-1 (four times slower machine) | PASS alone (139 ms, limit 150); over it beside the test suite |
| Whole flights by finger on the shipping build: Normal both ways up (three times), Easy both ways up | to the results card, no error |

**RUNNING as this is written:** the whole test suite, once, on this code. (An earlier run on `d1e1d8a4d` was stopped after 1,793 tests, none red, to begin again on this one.)
**NOT RUN:** the roadmap check and the time-stamp check (they need the whole history, this clone is shallow); a slow phone's frame time since Dot is on his head (the draw check counts one small picture more).
**Not seen by anybody:** a real phone; the sound (measured only). **Not done:** the toys 8-60 to 8-67 go, and the What's New line comes, with the release.

## Main's release is in, and on Easy she is back (12-25, 11:59 AM)
- **Main `3de665660` (PR 101) is merged, `ec0a0c004`.** Two places met, `engine.ts` and `touchGestures.ts`; both sides are kept whole. 379 tests of my neighbours and 292 of what the release touched pass, 0 fail. The page builds again.
- **MY MISS, found on the built page: on Easy, from ec1363dd8 to 972c889f2, the second shadow was not there at all, and the end was skipped with her** ("play again" the moment he landed). Last night I wrote that her way on Easy was cured. It was not: worked out in rising air she had no way, so she was gone. Normal was never touched.
  - Why it got through: my proof was that who follows her does as well as who does not, 36 and 36. The two were the same because nobody was there to follow. And I had looked at Easy over two valleys only, never to the end.
  - The cause: in rising air he hardly ever sails over the next crown, he is set down on it or climbs its side; the search took only "over" for a way.
  - The cure, on Easy only: to be set down on a crown is a way too, the higher he comes to it the better, and of several the drop with the most room for a slow thumb.
  - The new test asks first that she IS there, in every row, on both settings, over every valley of hers, and that the end is played; it fails on last night's code. New rule for me: a comparison counts only when the thing compared was seen to be there; and a setting is flown to its end on the built page.
- **Who follows her on Easy, 40 flights each, without a loss:** 0.3 s: 34 (who does not: 35); 0.5 s: 24 (24). Normal's counts are the same to the letter.
- Looked at on the built page, both ways up, both settings: whole flight home; on Easy she is beside him over valleys 18, 19 and 20 and the end is played (4.3 s).

## Easy has its own air, and the help comes earlier and stays (11:10 PM)
The lead's two answers, 10:53 PM. Nothing here is on a page yet: see the first step below.
- **Easy: warm air out of every valley from the first try.** The waves, the crowns, the times and the words are Normal's. On the screen it is the same quiet flight with a few more leaves going up. A bed close under its crest is no valley: it has its own help, as before.
- **Normal: the help comes after the third loss in one valley,** behind the trees too (it was one later there), and once three valleys have had to give it, it stays to the end of the flight.
- **The hand that never learns, 0.22 to 0.38 s, 48 flights a setting, all home:**

| opens so high over the leaves (px) | 200: lost, middle / most | 225 | 250 | a flight, middle (s) |
|---|---|---|---|---|
| Normal before (44a371fdd, counted again) | 32 / 39 | 19 / 27 | 11 / 15 | 248, 203, 158 |
| Normal now | 12 / 16 | 13 / 16 | 9 / 15 | 160, 167, 153 |
| Easy now | 2 / 6 | 1 / 3 | 0 / 1 | 117, 113, 109 |

Never more than 5 lost in one valley, on either setting.

- **Ordinary hands, 40 flights each:** Normal as before (0.3 s: 25 without a loss; 0.5 s: 12). Easy 35 and 24.
- **On Easy the second shadow showed the wrong moment** (who followed her: 17 of 40 clean, who did not 35). What I did about it that night was wrong, see the section above.
- **More help is also more help for a thumb that only beats time.** Whole flights within three minutes, of 289 beats: Normal 8 (it was 2; seven of them need 168 to 179 s and lose 6 to 10), Easy 30. At random 0 of 100 on both.
- **A thumb that is only held gets nothing from it:** valley by valley the same on Easy as on Normal, never past her, never home. (Pressed anew on each crest and only held, it does come over 10 of the 22 valleys from some places, on both settings, as before tonight. Never the whole flight.)
- **His own shadow** is baked once; it was a gradient made anew in every frame, which put one crest over the limit (3 of 2). Same picture.
- **What a painted frame costs** has its own tool now, `tools/inspect/swoopCost.mjs`: it flies the whole flight and fails over `limits.json`. PASS, both ways up: at most 4.8 screens (7.5), 123 pictures (400), 56 paints (1800), 2 gradients (2), 9 clips (19). Counted before tonight's air, which draws a few leaves more. Frame TIME is not settled: other work ran beside it.
- Tests: the flight 44, its neighbours' 38 files 375 pass, 0 fail; `src/audio` 224; tsc, generality and artcheck pass. Two new tests; the one for her way fails on the old way (9 of 20 against 18).
- NOT RUN: the page build (below), paintcheck, drawcheck, clipcheck, the wide sweep, the lock on Worlds 1 to 7 (only the flight's own files changed tonight).

### The next step, in this order
1. ~~Merge main's release `3de665660`~~ done 12-25, see above. The lock on Worlds 1 to 7 is running.
2. `drawcheck.mjs`: its harness for toy stages, with its own test (it finds no engine on 8-64, exit 2).
3. Frame time on the built page beside 4-3, with nothing else running.
4. ART-W6's travelling wood is ready: `24f39e541` (flown whole on 44a371fdd; it takes the place of c52b1a4c6; no conflict in a trial merge, REPORTED). The woods change at crests 5, 9 and 16: move those numbers with any wave put in or taken out.
   Her shadow: inside her outline one calm even dark, the leaves only just showing, so that wings and ears stay whole on the needles; the bright leaves round her stay.
   She who turns over will be the Dozer, the big sleepy moth (the lead's yes, REPORTED); ART-W6 paints her first. Her sigh is `Turner.sigh`, 0 to 1.
5. The peek: ART-W6 paints it after her; I only set when it shows.
6. W8-PITCH-2 plays ec1363dd8, or the merge that follows it. Of 44a371fdd they say YES for the phone (11:12 PM, REPORTED): a held thumb gets past her nowhere, the late dives are fair, the small ones' free place is seen in good time. Whole flights, one play each: a hand 100 to 260 ms late 167 s and 6 lost upright, 146 s and 4 sideways; 220 to 380 ms late 284 s and 37 lost, 316 s and 42, "too long". That was before tonight's earlier help. Their wish: in the second half the help after one or two losses. The lead decides, after that hand has flown the new hash.
7. Her smile: W8-PITCH-2 saw it for sure on the fifth throw, not yet clearly on the third. Look at the third one on the built page, both ways up.

## She is in the whole flight, and carries nobody for nothing (10:52 PM)
W8-PITCH-2 on 9a673fdd9: the best joke in 8-6, but she plays the level for me: a thumb held down from the first valley on came over both her crowns for nothing, and who dived late after her throw fell. Turned round, then joined. Pictures: `she-turns-over-joined.webp`.
- **A thumb still down from the landing is no hold,** as everywhere else: she throws him with the leaf shut, back on to her belly, again and again, till he lifts it once. Tested from the valley BEFORE her, at twelve moments of her turning.
- **After her throw the leaf spills till he lets go,** as after the trees' breath, and the crowns after her stand 240 px higher: who only holds comes down short (0 of 54, from every side of her and at every moment of her turning), loses nothing, and is back beside her. Who lets go once, anywhere from 40 to 250 px past the edge, gets over.
- **She answers his thumb at once:** his leaf opens over him as he presses, and she tips over within an eighth of a second if she has begun to sigh. A press made while he slides off her counts too.
- **The third throw for nothing and after: she smiles in her sleep.**
- **Her two sounds,** made for her and judged at the output (`tools/audio/w86sounds.mjs`): the sigh -24 dB, the flop about -25 dB in the loudest 0.4 s, where a plain effect is about -18; 37 % and 25 % of them over 500 Hz, where a phone has a voice. The first try had 5 and 1 % there: a phone would have been silent. Nobody has heard them.
- **Joined between the bed between two families and the quiet place:** 22 waves. The bough before her throws him only over the second family now; she is what throws him up to the highest crown.
- **Time, start to door on the page, four flights without a loss: 1:51 to 1:55,** past the window without a look. The look adds about 6 s, each try lost 4 to 6. So who has just learned it is at 2:00 to 2:20, and no wave is repeated.
- **Hardness:** 160 flights of people, all home; 0.3 s 0 lost in the middle, 0.5 s 1, 4 at most in 9 of 10. The hand that never learns, 0.22 to 0.38 s: 48 of 48 home, never more than 5 in one valley, in the middle 11 to 32 lost and 158 to 248 s.
- **Steady beats through the whole flight in three minutes: 2 of 289** (27 before she was in it), at random 0 of 100.
- **The second shadow in paint** (`second-shadow-painted.webp`): the wood's own leaves shine out round her, softly to nothing, and she lies on leaves only, never on the air beside them.
- **What a painted frame costs,** my own count over the whole flight, before she was joined: at most 5.0 screens (limit 7.5), 109 pictures (400), 56 paints (1800), 9 clips but for one frame as the foot of the wood is baked in the dark. `drawcheck.mjs` itself cannot play it: its harness finds no engine on 8-64 (exit 2). OPEN.
- **Lock, Worlds 1 to 7,** on 9a673fdd9: 72 stages, two layouts, both settings, the same bytes.
- **Easy is the same flight as Normal.** That was never decided, only left. (Decided and built since: the section above.)
- Tests: 38 files 373 pass, 0 fail; `src/audio` 224. The page is built and its picture check passes.

## She turns over, in gray, its own entry on the switch (10:32 PM)
Pictures: `she-turns-over.webp` (rows 1 to 3: thrown with his thumb down; rows 4 and 5: nobody holds). Code: `swoopTurns.ts`. In no whole flight yet: the lead flies it first.
- **The joke:** everybody has lain in a bed beside somebody heavy who turns over. She sleeps across a crown, three times as wide as the small ones, and there is room for him on the side she is not on. He comes down beside her like a feather; she sighs, goes up on her edge, flops over, and up he goes, 465 px. She is the bough.
- **Nobody waits for her.** His feet beside her make her stir after a quarter of a second, and his thumb down tips her over: from the thumb to the air it is one second at the longest (tested for seven moments and three places to stand). A thumb there is never dead and never too early.
- **Nobody holds?** She throws him all the same, he comes down on her belly, slides off, and she sighs again. It goes on till he holds, and costs nothing.
- **Alone she turns over every 3.4 s,** and sighs a whole second before: from the crest before he sees it, both ways up. The leaf sets him down on her crown wherever he comes; softly on her, she gives and he slides off; hard, and her eyes are open and he is out, as everywhere.
- **The second time her flop runs on through the leaves** to the next crown, and five small ones roll over one after the other: the free place runs along to the other end while he is in the air, and is at rest a good second before he can be there. That is the question of the beat: not where the room is, but where it will be.
- **Only to hold on does not get him past her:** the crown after her stands too high. He comes short, loses nothing, and is back beside her.
- **Hardness,** 40 flights over these five waves: 0.3 s 0 lost in the middle, 2 at most in 9 of 10; 0.5 s 1 and 4, nearly all on the small ones. The hand that never learns, 0.22 to 0.38 s: 72 of 72 home, never more than 5 in one valley.
- **Time:** about 16 s without a loss, from the crest before her to the crown after the small ones. With it 8-6 would be about 1:45 to 1:50 without a loss.
- **Not good yet:** her sigh is the breathing trees' breath and her flop a landing; both want a sound of their own. She is a gray stand-in, and who she is, is not mine to say.
- Tests: five new, swoop 40; 38 files 372 pass, 0 fail. The page was built and looked at.

## The leaf was invisible on the toy's page (10:24 PM)
W8-PITCH-2 on 4bc51e8cd: only the two stems of the leaf were drawn. My miss: I had looked at the workshop's page and not at the built one.
- **Why:** a toy's page leaves out every picture that is not on its list and puts one empty pixel in its place. ART-W6's leaf (`w8/canopy.webp`) is drawn in the gray flights too, since 4bc51e8cd, and `w8/` was not on the list.
- **Cured:** all of `w8/` is on w86's list. CHECKED on the built page, both ways up, sailing and diving.
- **It cannot vanish silently again:** each empty pixel carries the name of its picture now, and `build.py --toy` opens the page it has built, goes through every entry of its switch both ways up, and FAILS with the names of the pictures the toy draws and does not have (`tools/testlink/blanks.mjs`, about 50 s). On the code before the cure it fails with `w8/canopy.webp`, in six entries.
- It counts for every toy's page, not only this one. Tried on w86 only.

## The leaf in his paws, her shadow behind him, ART-W6's leaf, window and breath (10:13 PM)
31c10561d joined (it holds b01992a5d). Pictures: `leaf-in-his-paws.webp`, `ending.webp` (new), `quiet-place-painted.webp`.
- **He never lets go of the leaf, and it is never on his back** (Matt: "more like a parachute and not strapped to its back"). It shuts over his head, and he dives after it, both paws on it, point first. ART-W6 and I had built the same thing at the same time; theirs is in, gray and painted, with their leaf.
- **Too late, he goes head first INTO the leaves:** only the hind end of him is seen, and the leaves close round him. Painted with ART-W6's own leaves.
- **At the end somebody stands behind him:** when the hanging shadow has gone, ART-W6's outline of her, twice as tall as he is, only a shadow, while he gives the leaf; as it comes to lie she is gone, before he looks up. The two stacked balls were meant to be his own shadow; that one is out. The flying shadow has her head now, small and round, and folded her outline.
- **ART-W6's window at the quiet place** moves by the same times as the gray one. Clear of the board sideways.
- **The painted flight is out of the toy's menu** (the lead: only when they have said yes to it as a whole). For the workshop: `#fixture=swoop-painted`.
- Not good yet, painted: the flying shadow on the dark leaves is hardly more than its light edge.
- Tests: 38 files 367 pass, 0 fail. Not run: drawcheck, frame time.

## No valley holds anybody; and a thumb that lies quite still (9:59 PM)
The lead, after W8-PITCH-2 lost 22 in 152 s with a thumb 0.22 to 0.38 s late and did not get home: that hand is the measure for an ordinary child; through any valley within 6 tries, and home in one play.
- **Their hand is a tool now** (`neverLearns`, tools/inspect/swoopPeople.ts): it lets go over the edge, opens when it sees him a fixed height over the bottom, each time that much too late, and never learns. On the code before it stood in the valley after the first rest, or in the one with the first sleepers, for the whole five minutes, as they did.
- **Air rises out of a valley he has fallen into three times,** all of it after five: folded he falls more slowly near the leaves, and opened it carries him over the next crown. A few leaves go up with it; nothing else tells of it. Behind a breathing tree it comes one try later, after the trees' own help. The trees' numbers are as they were.
- **A little of it for everybody:** in the first four waves (0.3 of it), over the two dips with sleepers (0.7: warm air rises from who sleeps there, as over the last bed), and behind the second shadow (0.35).
- **Measured, 24 flights each:** 0.22 to 0.38 s late, opening 200, 225 or 250 px over the bottom: all 72 home, never more than 5 lost in one valley; lost in the middle 23, 13 and 9; 196, 161 and 131 s. 0.1 to 0.26 s late: 0 to 1 lost in the middle, 3 at most.
- **People who look are hardly helped:** ordinary hand 0 lost in the middle and 3 at most in 9 of 10, slow hand 1 and 2.
- **The price:** 27 of 289 steady beats now get through the whole flight in three minutes (11 before), with 5 to 17 tries lost, none under 118 s; at random 1 of 100 (before: 0).
- **A thumb that was down before he took the leaf and never stirs is known at once** now (the touch layer tells a mode that asks for it, `wantsOld`; no other mode asks), and 0.4 s after the leaf is his it is a hold. On the built page with a sent finger that never moves, the running one and a second one, both ways up: he flies.
- He takes the leaf as soon as he is under it (52 px earlier) and steps up to the stalk.
- Tests: 38 files 367 pass, 0 fail (one new, for that hand).

## Nobody is woken: he is quiet, and World 8's plants are off (9:52 PM)
The lead on `ending.webp`: he stands there as if he were shouting. Pictures: `ending.webp` (new, gray and painted).
- **It was a yawn,** the big one he does when he has stood still for four seconds. The game never counted his flying as moving, so he yawned the moment he came down, on any crown. He stays awake and quiet all through 8-6 now, and turns to the little one as the leaf comes down on it.
- **At the door he waves, his mouth shut,** where he cheers everywhere else, to twelve pairs of eyes; the door does not chime, it is three small notes; and World 8's line there ("One more branch behind you.") is not said. "Touch the door!" still stands on the door, as in every level.
- **No loud thing but a fall:** the chime on the last bed is three notes of World 8's scale; when they wake, two low notes too near each other instead of the punch. The thump stays: it is what wakes them.
- **World 8's plants are off** (`grows: []`, ENG-W89's 3a5650f91, taken over as it is). Painted, the wood itself is the floor now: the roots and flowers that stuck out of the leaves at the brink and by the last bed came with World 8's painted ground under them. Left: the blue mushrooms and roots INSIDE the rock at the foot; they go when the foot is painted.
- Other levels: the wave, the silent door and the quiet notes only where a piece says `softly`, and only this one does.
- Tests: 38 files 366 pass, 0 fail (one new: nothing in this piece may cheer, chime or punch); ENG-W89's own 3, the great bird's and the hero's clips pass.

## ART-W6's paint is in: the great trunk, the bed, the bough, the far tree (9:45 PM)
cf2a8ae56 joined on a4bae4265. `painted-upright.webp`, `painted-sideways.webp` are new: the same flight from the brink to the door.
- **The bough moves right:** seen frame by frame at the first family. It gives a little as he stands on it, whips up under him as he leaps, swings out in about a second.
- **The giving before the lit hollow** is the best picture of the painted level.
- **The near window of the quiet place moved down 30 px:** sideways its whole frame hangs clear of the board where he stands. Its paint is still mine and gray; ART-W6 has the order and times of what the figure does.
- **Upright the painted world is about a quarter darker where he flies** than sideways: World 8's own shade along the picture's edges (the same in all its levels), and upright he flies near the left edge. Not touched: it is the world's look.
- **Still to go:** World 8's glowing mounds, lamps and mushrooms at the brink, by the last bed and at the foot (ENG-W89 builds that switch), the mast, the foot of the wood, the near window.
- Tests: 38 files (every test that reads the pieces' folder, owns the thumbs or knows this flight): 365 pass, 0 fail. Not run: drawcheck, frame time.

## The way on and off, put right (9:39 PM)
W8-PITCH-2 on a3e142cf0: the first hold after he picks up the leaf does nothing; and four things about the ending. The lead: all of it. Pictures: `ending.webp`.
- **The first hold flies him.** The cause: the thumb he ran in with was waited for, and the touch layer only tells of a thumb that was there before once it MOVES. Lifted without a tremble, its lift was never told, and the next thumb was taken for the old one. Now nobody waits for it: the touch layer says of a finger that it lay there already (one new word in `touchGestures.ts`, which nobody else reads), and any finger that comes down after he has the leaf is a hold.
- **Tested for every way a thumb can arrive,** through the real touch layer: lifts without a tremble (this one fails on the old code), trembles and lifts, lifted before, pressed again while he is still taking the leaf (off as soon as he has it), the other thumb with the first lying still or trembling, the first never lifted, nobody presses. On the built page with sent touches: the lift without a tremble, both ways up, and the thumb that lies there.
- **New, and mine: a thumb that never lifts is a hold 1.6 s after he took the leaf.** The line says "Hold to fly", and he is holding. It is over solid ground; it costs nothing.
- **Everybody asleep has a leaf for a blanket, in the gray too,** in every row and dip. Only the smallest one has none.
- **The ending turned round:** 1.4 s after he is down (it was 4.3) he gives the leaf; it takes 2.4 s (it was 0.9): opens over his head, goes across, sinks down on the little one and covers it to the chin. The picture comes in close for it. The other shadow's farewell fits into the first 1.4 s.
- **"Hold to fly. Let go to fall."** stands from when the leaf is in his paw till he has been swung up twice; never on foot. The lead's word was "from the first hold"; I show it a moment before that, or nobody tells him to hold.
- Time: start to door on the page 1:39 with two lost.
- Not seen: a real thumb; the sound of the leaf going down is still the old rustle.
- **Sounds judged, word by word** (the lead: `pieceSounds.test.ts` was red since the breathing trees, and I had not run it): the find is two notes of World 8's scale now, no wind chime, whose recording is a wooden clatter; his jump, the leaves he brushes and the tug on the stalk keep their recordings, because they are the thing. By the list's own words of each recording, not by ear.
- Tests: swoop 34 (one new); with the touch layer's, the other pieces' that own the thumbs, and the neighbours 279 pass, 0 fail.

## The quiet place, in gray (9:20 PM)
In every whole flight on the switch. Pictures: `quiet-place.webp`. Code: `swoopQuiet.ts`.
- **The highest crown of the wood,** and from there on every crown is lower. He is set down there. In the tree across the gap the lit window, as high as his own eyes: somebody walks up and down in it, eleven steps, a turn, eleven back.
- **He stands still, his thumb off, for 1.1 s: so does somebody.** The figure ends its step, turns, comes up to the pane, looks out for 1.9 s, steps aside. The window stays lit and empty, and nobody comes back to it. Two points on its head; nothing says who.
- **He flies straight on: nobody has noticed him,** they walk on. A test asks both.
- **The second shadow is not there before he has left this crown.** First the window, then the shadow. Until now it came in on the way up to it.
- **Sideways the time bar hung over the window;** it is 100 px lower than first drawn, and clear of it both ways up.
- **The waves after it are tuned anew,** because the shadow's own way had come out with less room: a slow hand lost 14 tries behind it in 20 flights, now 1. The flight was changed, not the test. 40 flights a hand, all there: 0.3 s 0 lost in the middle and 3 at most in 9 of 10, 0.5 s 1 and 3.
- **Time, honestly:** it adds 2 s for who flies on and about 6 s for who stands and looks; I had guessed 14. Start to door on the page 1:42 with two tries lost, flying straight on. Without a loss about 1:29, or 1:34 with the look.
- The window is painted by nobody yet: in the painted flight it is the same drawing on a dark tree.
- Tests: swoop 33, one new; with five neighbours 117 pass, 0 fail. A wider sweep was begun and stopped by me before it told anything: the last whole one is from 874195194.

## The painted trial, flown whole (9:07 PM)
On the switch: "All of it, on the painted wood" (8-64), from the brink to the door. Strips: `painted-upright.webp`, `painted-sideways.webp`: twelve moments of one flight each way up, by my hand of numbers (0.3 s late, two tries lost). With ART-W6's crowns and squirrels (9f466022e).
- **The sea sky is in the engine now** (`w8glide`, far and sky; its middle strip is empty), for this toy only. Clouds over the horizon only; under it the sea, and on it the moon's light. Made by `tools/art/w8/glidesky.py`.
- **The moon stays:** it stands ahead of him at the brink, behind him in the middle, and is still in the picture at the last bed, both ways up.
- **His shadow** darkens the leaves themselves and nothing else, to the last tip; never the air beside a steep side.
- **Does the line his feet touch still read on the slopes?** On the stills yes: the light tips of the leaves draw it. Whether a thumb feels cheated by a 15 px sprig only a thumb can say.
- **"One eye open" is not seen in flight.** Upright a small squirrel is about 20 px on the phone, and even three times enlarged I could not tell the peeking one from the sleeping. All awake is seen at once: they sit up and the leaves fall off them.
- **The smallest without a leaf** is seen when he stands beside it: it is next to him, and the only one with its belly bare. From the air, before he comes down, no.
- **Baking the wood** waits for its picture now: never a stand-in first and then again. About 0.3 s here, at the first picture.
- **Still stand-ins:** the leaf, his poses, the great trunk, the tree with the window, the mast, the whole foot of the wood. World 8's glowing mounds and mushrooms still stand at the brink, by the last bed and at the foot; the level page wants them off.
- Tests: 165 in the files it touches and their neighbours pass. Not run: drawcheck, frame time on a phone.

## The breath is learned at the first tree (8:58 PM)
W8-PITCH-2 on d942d3072: not yet. The second tree lets him on only if he goes while they breathe out, and nothing had taught him that; both whole flights lost four in a row there. The lead's cure, built. Pictures: `breath-seen.webp`.
- **The first tree sets him down on its rim,** so he sees them breathe before he goes. The crown behind it is out of reach without the breath (none of 21 dives gets there against it), and whatever goes wrong there costs nothing.
- **What is seen first is the reason:** their chests fill, their heads come up, the leaves of the rim stand up for half a second. Then the breath; its light comes 0.2 s after that.
- **Who sets off while they breathe out has the whole breath before him,** however late in it he was.
- **At the second and third tree, sent back once, they breathe out as he sets off.** At the first after three times, where it costs nothing. Sent back twice, he may slide up the whole of the high crown's near side.
- **Letting go a little before the edge is a dive too now:** he is pushed off outwards. Before, he fell on the crown's shoulder, and that was most of what went wrong there.
- **The lead's test:** set on the rim at any moment of the breath, a hand that never looks loses at most 2 at the second tree (0.15 and 0.3 s late, 120 flights each; 3 at 0.5 s), none at the first, 1 at the third. A hand that looks loses none at any of the three on its way through the whole flight (30 flights each in the test). From the rim it still loses one now and then, to the dive and not to the breath: 8 of 120 at 0.15 s, 4 of 120 at 0.3 s.
- **On the page in real time,** two seeds, both hands, both ways up: 79 to 98 s, one to four tries lost.
- **The price:** the help lets some steady beats through. 11 of 289 now get to the end within three minutes, with 3 to 19 tries lost on the way, none in under 100 s. Before the cure it was none. At random: none of 100.
- The find is in the picture 2.7 s before he lets go turned and 1.8 s upright; at the worst 2.0 and 1.3 s.
- Tests: swoop 32, all pass (four new; the one about arriving in flight now asks of the first tree that it sets him down).

## The way on and off, in gray (8:45 PM)
On the switch: "With the way on and off" (`#fixture=swoop-level`, 8-66). Pictures: `on-and-off-upright.webp`, `on-and-off-sideways.webp`. Code: `swoopEnds.ts`. The other ways are as they were.
- **On:** he runs over the roof of the wood on his own feet, a step up and a dip to hop. One great leaf grows at the brink; he takes it, and the picture opens to the flight's width in 0.9 s. On foot he has every level's usual size.
- **The first step is over solid ground,** 300 px down: hold, and he comes down slowly; let go, and he drops. Whatever the thumb does there, nothing is lost (a test tries five hands).
- **The thumb he ran in with means nothing till it lifts,** however still it lies. Tried with real touches on the page: held down for 1.8 s, trembling, he stood; lifted and pressed, he flew.
- **Off:** the other shadow is gone; he lays the leaf over the smallest one, up to its chin. In at the great trunk, dark for a moment, out at the foot of the wood. From behind the trunk twelve pairs of orange eyes come out and go the way he goes. The door.
- **Time, played on the page:** from the start to the door 1:40 with two tries lost; without a loss about 1:27.
- **Hardness:** 40 flights a hand over all 19 waves, all there: 0.3 s 1 lost in the middle and 3 at most in 9 of 10, 0.5 s 1 and 5.
- **Not there yet:** Dot on his head with both wings over her beak; tiptoe at the end (he runs as always); any sound of the leaf going over the small one but a rustle. If he never lifts his thumb at the brink he stands there, and only the toy's line tells him what to do.
- Tests: two new, swoop 29; twelve test files with their neighbours 154 pass, 0 fail. The lock for Worlds 1 to 7, run on d942d3072: 72 stages, two layouts, both settings, unchanged. The engine has two new lines since (how near the picture is, only where a piece asks for it).

## The joined flight (8:33 PM): the three trees are in the whole flight, 18 waves
Pictures: `breath-upright.webp`, `breath-sideways.webp` (new). They stand after the two dips with sleepers and before the bed between two families. The switch "The tree that breathes" has them alone.
- **Time:** without a loss about 1:13 (0.3 s) in the fast runs; on the page in real time, two seeds, both hands, both ways up, 76 to 93 s with one to four tries lost.
- **Hardness:** 40 flights a hand, all 160 there. Lost: 0.3 s 0 in the middle and 3 at most in 9 of 10; 0.5 s 1 and 4. That is one try more than before the trees. 289 steady beats and 100 at random, three minutes each: none gets there.
- **Floating is no way on, at any of the three trees.** The breath over, the leaf spills (a third faster for a second) and the crown behind the first tree stands 120 px higher. Who only floats comes down short, and the wind takes him back to the tree: no try lost, about six seconds from leap to leap.
- **In the picture together:** he and the edge of the next crown, from when he lets go: all the time in the middle flight, 87 % at the worst, on four sizes of phone. The bare bottom of the dip may leave the picture for it. (`tools/inspect/swoopBreathSeen.ts`)
- **The find is seen in time:** the dead top stands over the valley now, nearer. It is in the picture 2.0 s before he lets go upright, 2.9 s turned; at the worst 1.4 and 2.3 s.
- **The third tree has two good answers.** Let go early he gets on. From the top he can come up on the dead top, with 0.2 to 0.3 s to open in. A hand that does not mean to comes up there in 26 of 120 flights.
- **One breath out,** two seconds, low and soft, made for it (`sleepersBreathe`). I have not heard it: there are no ears here.
- Tests: swoop 27, sounds 224, all pass.

## The treetops, a trial from our own leaves (8:16 PM)
`treetops-one.webp` (one still upright), `treetops-upright.webp`, `treetops-sideways.webp`: real stills of the toy's painted flight. Only the sky behind it is still laid in outside the game.
- **The leaves:** World 5's wood seen from its roof (`w5crown-near`), its purple turned to moonlit blue, made into one long hem (`tools/art/w8/treetops.py`, 33 KB) that is laid along any hill, leaves pointing out. Inside, tree stands behind tree and it gets darker. Nothing bought.
- **It is in the toy now** ("The whole flight, on the painted wood"), not in the gray one. Baking all of it takes 0.2 s here, once, at the start; a phone will take longer, not measured.
- **The sky:** the gold stars and the broken white ones are out, the two rocks no longer mirror themselves (`sky/strip.webp`), and no green lights fly about in this level.
- **For a painter's eye:** a fine comb of lines on the very steep side before the last bed, and in the bottom of the dips. The trunk, the sleepers and the bat are still stand-ins.

## Idea 1, the tree that breathes, in gray (8:02 PM)
(Its numbers are from before the joined flight, above, where they differ.)
(The toy's menu is ENG-W6LIGHTS's: Normal/Easy and Sound first, and it scrolls on a turned phone.)
On the toy page's switch: "The tree that breathes" (`#fixture=swoop-breath`, 8-65). Code: `swoopBreath.ts`. The whole flight is untouched: 160 flights and 90 cheats give the same numbers as d69899dad, to the letter.
- **What he does:** an open leaf over a hollow crown goes up as long as they breathe out, 2 seconds, 400 px. Then the breath ends and he drifts out over the edge. Letting go there is the longest fall there is. Seven waves, three such trees, about 0:29.
- **Never against him:** whenever he comes flying they begin to breathe out as he comes over them. Standing on the rim he has to go with the breath: breathing in it does not carry him. Thrown back there he waits less than half a second for it.
- **Never a hang:** at the top he stands still for 0.1 s, not half a second (test).
- **It turns the button round and is needed:** the crowns behind the second and third tree stand 290 and 200 px higher. With the breath he gets there from anywhere he lets go; without it from nowhere (a test tries about 200 ways for each).
- **The find, the mast:** three scratches on a dead top, 450 px over the last tree. Only a deep fall from the very top reaches it. 17 of 80 flights came up there without meaning to; who means to has about 0.2 s to open in. He sees it as the breath lifts him.
- **Not harder:** 40 flights a hand, all there, none lost in the middle; in 9 of 10 at most one (0.3 s) or two (0.5 s). On the page in real time, 12 flights, both ways up: 28 to 35 s, none or one lost. In the ones I looked at it was the landing at the end, not a tree.
- **Steady beats:** 10 of 289 get over in 90 s. Holding on, never holding, 40 at random: none.
- **Not fun yet, or not known:** no thumb has flown it. He can also float from the top of a breath almost across to the next crown without diving; the last bit he rolls on. Turned, the next crown goes up behind the bar at the top while he falls. No sound of breathing yet. Seven crowns in a row have nobody to land beside.
- Tests: five new, swoop 25, all pass.

## New since b25db80a5 (7:45 PM): the lead's two notes
Pictures: `last-bed-light-upright.webp`, `last-bed-light-sideways.webp` (opened early and carried in, three stills; the light calling him to let go; calling him to open; the ninth wave).
- **Over the last bed the open leaf carries him into the light.** Once he has let go, it bears him to the middle of the gap, slowly if he opened early. A test lets go at 7 places and opens after 6 different times: 42 of 42 come down in the light. Still a miss: never letting go (he sails past), and not opening (a thump).
- **After two tries lost there the light calls** (`light-calls.webp`; the two stills of it in the older pictures are out of date). W8-PITCH-2 on the first try of it: it said "here", not "now". So now it is dim till it is time, swells once for 0.6 s where he should let go, is dim again, and swells once more low over the bed if he is still folded. Never before the second miss; a test counts the swells.
- **The ninth wave, measured.** Its top was in the picture 4.6 s before he lets go with the phone turned, but only 0.4 s upright (the middle of 60 flights). Waves 3, 5, 7 and 10 were worse upright: 0.0 to 0.3 s. Upright the picture is 720 px wide now, not 660, and he stands a little further left: 0.8 s at the ninth, at least 0.4 s everywhere. He is 8 % smaller upright for it. A test keeps it.
- **On the page in real time:** the last bed, 80 landings, none lost. Whole flights, seeds 5 and 23, both hands, both ways up: 54.7 to 73.5 s, one to four tries lost, none at the ninth wave in 80 fast flights.
- In the fast runs, 40 flights a hand: 0.3 s 0 in the middle and 2 at most in 9 of 10; 0.5 s 0 and 4; the same behind the shadow. All 160 there.
- Tests: swoop 20 (three new; one line added to the "never blind" test, because the tool behind it now also measures the next top, which has its own test), seven files 67 pass, 0 fail. tsc clean, generalitycheck PASS.
- **The wide sweep's four long files** (code of 874195194): stageQuality, dark, zones green; darkBots still running.

## New since 4c7d941ff: the last bed (the lead's four)
- **The last crest is a place to rest:** however high he comes, the leaf sets him down on it. So he always starts from the same height and sees the bed itself, both ways up, till he is down: at worst 1.8 s before he lets go.
- **The bat never lies over the bed:** as he comes to that crest she goes up the great trunk, folds and waits, a pale shape, till her edge catches the moon.
- **The gap is the brightest thing down there,** as wide as it is, a shaft of moonlight over it.
- **More time from "now" to the ground:** the drop is 470 px (it was 520), but warm air holds him, so it takes about a second.
- In real time on the page, seeds 1 to 20, 0.3 and 0.5 s, both ways up: **80 landings, no try lost.** That is easier than asked ("at most one"). One number (`SWOOP.warm`) makes it harder.
- **Nobody hangs there for ever:** one person in 40 (seed 23) aimed past the gap, never let go, and the gust took him back 51 times. After three misses the leaf now sets him down over the gap by itself; a test keeps it. All 160 flights get there.
- Whole flights sideways in real time: seed 5, 66.4 s and 3 lost (0.3 s), 73.4 s and 4 (0.5 s); seed 23, 54.7 s and 1, 60.2 s and 2.
- Tries lost now, 40 flights a hand, middle and 9 in 10 at most: 0.3 s alone 0 and 2, 0.5 s alone 0 and 4: easier than the target of 2 and 5.
- With the easier end one steady beat crossed the whole level without a miss; waves 1, 2, 6 and 7 were changed till none of 289 does.

## A MISTAKE OF MINE, put right
**The turned picture is 780 px high, not 900.** The engine draws nothing smaller than half size (`ZOOM_RANGE.min`); I had asked for 900 and measured the section below with it. Its times sideways were too good. Measured again at the real size, at worst of 80 flights and in the middle:
- the fifth dip's family: in the middle 4.0 s before he lets go; when he comes in very high not before he lets go, but its shadow on the mist 2.8 s before
- the seventh's: 5.7 s in the middle; its shadow 2.4 s before at worst (that dip is shallow now, 360, it was 500)
- the bare bottoms of dips 3 to 12: at worst 0.1 to 0.6 s before he is lowest. Nobody sleeps there.

## New since 7054257b4: never blind, the phone turned (its times are the ones put right above)
W8-PITCH-2 woke the family in the fifth dip seven times running and never saw it. `tools/inspect/swoopSeen.ts` measures it now: every sleeper, bed and dip's bottom, how long it had been whole in the picture, without a break, when he let go and when he was lowest; the worst of 80 flights.
- **Before, sideways, seen under a second before he was lowest, 14 of 20 things:** who sleeps in dips 5 and 7, the last bed and its sleepers, and the bottoms of dips 3 to 12. Upright on an ordinary phone only the last bed's far sleepers, beyond the picture's right.
- **The cure:** from a little before each crest the picture goes down over the next dip, he and his leaf high in it; the deep dips are shallower (500 px at most under his crest, they went to 620; the fifth 365), and the last fall is 520, not 600. Who sleeps under the picture throws a shadow on the mist, as the beds do.
- **Now, sideways:** the fifth dip's family 5.9 s before he lets go, the seventh's 0.3 s before he lets go and 1.1 s before he is down there (its shadow on the mist 2.2 s before he lets go). The last bed: its shadow 5.6 s before; the bed itself, when he comes very high, only 0.6 s before he is down.
- **Still under a second, sideways, named:** the bare bottoms of dips 4, 9, 10, 11 and 12, 0.3 to 0.4 s before he is lowest, in his highest flights. Nobody sleeps there. It would take a view that widens as he rises.
- A test keeps it (swoop.test, 16 now). Hands: 0.3 s alone 1 lost in the middle, 6 at most in 9 of 10, following 0 and 4; 0.5 s alone 2 and 5, following 1 and 2. All 160 there.
- In real time, sideways, on the built page: 0.3 s alone 57.3 s, 2 lost; 0.5 s alone 68.3 s, 5 lost; 0.5 s following 79.7 s, 5 lost.

## New since a0dd950fc
- **The big shadow is a bat:** pointed wings, a scalloped edge between the fingers, two ears; folded, a slim bat with its head down the slope; at the end it hangs by its feet.
- **The gray sketch is the default:** the same shapes and the same play on a flat night, a plain disc for the moon.
- **Over the last bed the shadow is 0.7 s ahead of him, not 0.5:** it folds a beat earlier there, so the picture says "wait", then "now".
- On the page in real time, 0.3 s alone, upright: 48.5 s, none lost. Tests: 60 pass, 0 fail in the six files this touches.
- Drawing, counted over a whole painted flight: 5.3 screens of picture a frame in the middle, 8.1 at the worst single frame, by the great trunk (the gate's limit is 7.5, on the average of a spot). To be trimmed when it is painted. drawcheck on 8-60 itself: PASS, but it only stands him at the start and the end.

## New since 874195194 (the lead's list and W8-PITCH-2's)
- **The big shadow is one whole winged shape,** lying on the slope and tilted with it, its edge moonlit, a slow beat every 2.4 s. When he should let go it folds to a slim dart, head down the slope. Where the leaves lie under the picture it lies on the mist: never out of sight.
- **The last bed missed: up again in 2.8 to 3.1 s from leap to leap** (it was about 9). The bed lies close under the last crest now; past the gap a gust has him back at once. From the leap to letting go: 1.3 s in the middle.
- **The slide** takes 0.2 s in the middle, 0.6 s at most; a thumb lifted and set down on the way is a hop.
- **No glowing strands** in this level (engine.ts, one line, only where a level has a flight). The live World 8 levels still have them.
- **The night sky runs on.** The picture over the strip was another painting, its clouds cut off level, with a second moon in it. `tools/art/w8/skyon.py` grows it out of the strip. IT IS A SHARED PICTURE: World 8's levels without a sky of their own (8-4, 8-6, 8-10) change with it, upright only.
- **The ending:** hardly there, only its edge catches the moon, once, then gone.
- **DIRECT-59's freshThumb.ts is not in it:** this flight owns his thumbs, and thrown back with the thumb down he already stands till it lifts. Now a test says so.

## Not fun yet
1. **No real thumb has flown the whole of it.** W8-PITCH-2 played the first look (six waves). Everything after that is my hands made of numbers, by real touches.
2. **The last fall undoes what 12 waves teach** (W8-PITCH-2): "fold just past the crest" is wrong there, he must wait till the gap is under him. A child finds it in two or three tries.
3. **From wave 9 on the big shadow does the thinking.** Who follows it misses nothing, as the pitch asks. Whether that is a wonder or a relief only a person can say.
4. No sound of its own: the snap, the leaves and the thump are borrowed.

## The flight, 13 waves, about a minute
Taught by doing: hold, and he sails into the first hill; let go, and he dives. Two empty waves. A family asleep to come down beside (a thump, their eyes open, they shove him off). A bough that throws him to the high crowns, sleepers at the bottom of two dips. By the highest crown the lit window, seen from the wave before, and only from high up. A bed between two families. Then the second shadow, half a second ahead of his place, four waves; the last fall, nine asleep, room for one; it hangs itself up beside his, and is gone.

## Tries lost (40 flights a hand)
| | there | in the middle | 9 in 10 at most | time |
|---|---|---|---|---|
| 0.3 s, alone | 40 of 40 | 2 | 5 | 54 s |
| 0.3 s, follows the shadow | 40 of 40 | 0 | 4 | 50 s |
| 0.5 s, alone | 40 of 40 | 3 | 5 | 61 s |
| 0.5 s, follows the shadow | 40 of 40 | 1 | 4 | 56 s |

That is a little easier than the target (2 and 5). Holding on, never holding, 289 steady beats, 200 at random: none gets over in a minute. Given longer some beats do, because the leaf is kinder after misses.
On the built page in real time, by touch: 0.3 s following, sideways 48.3 s, none lost; 0.5 s alone, upright 76.6 s, 6 lost.

## Changed in the idea, and why
- **The leaf is a parachute** (Matt). Upright he hangs under it; furled it is in his hands. Sideways the picture is 15 % wider, or the leaf went out of the top.
- **Opened early he slides up over the hill** (the lead). But a fold under about a third of a second is no dive and still throws him back: with it let through, taps of 0.2 s got a held thumb over the whole level without a try lost.
- **A crown's edge counts** (the lead): gently down within 130 px of it he rolls on.
- **The six waves were searched for, not drawn:** with the slide 24 % of steady beats got over them; now 16 % (47 of 289; the lead's limit is 20 %).
- **Being set down he is as good as landed.** Lifting the thumb in the last moment used to drop him.
- **Over the last bed the leaf always sets him down,** from any height. Before, who followed the shadow perfectly swooped past the bed about once a flight.
- **Missed the same crown twice, the leaf is kinder:** the window is wider and he falls slower there.
- **The second shadow keeps its wings.** I had said it should have a leaf like his; the picks say it is the Monarch, only a shadow until 8-10.

## Checked
tsc clean. Nine test files (swoop, openWater, w6Swim, and the backdrop and picture ones, for the new sky): 79 pass, 0 fail (swoop.test 15). generalitycheck and artcheck PASS. Lock, Worlds 1 to 7, run on 874195194's code, before this hash: 72 stages, two layouts, both settings, against 944b38d48: 72 unchanged; since then no layout code was touched. The 453 test files that touch the shared code are running on 874195194: 128 done, 0 red.
**Not run:** frame time on a phone, paintcheck, clipcheck. The planner takes 0.3 to 1 s here for the shadow's way at the start of the level; the baked treetops take memory. Easy plays like Normal.
**Tests changed:** the beat test now flies all 289 beats, not 81 (stricter); chance is measured on 200 runs, not 40, at the same limit of 1 in 20.
**Stand-ins:** leaf, treetops, sleepers, window, trunk, both shadows, his poses (rope sheet, 6-7's swim).
