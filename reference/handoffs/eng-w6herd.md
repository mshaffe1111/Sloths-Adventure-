# Turnover: ENG-W6HERD (the guardians' base, 3-10 in gray), Tue 12-29

All on `t-eng-w6herd`, on main 0.10.29 (4b212821e).

## What stands
- **3-10, He's a cat, all three rounds in gray, for playing:** `lightCat.ts` (rule), `lightCatArt.ts` (gray picture), `direct/catHarness.ts` (hall, words, hand). `python3 tools/testlink/build.py --toy cat`. What is gray: `reference/qa-reports/310-cat/GRAY-LIST.md`.
- **The guardians' base:** `guardian.ts`, `pieces/guardianPiece.ts`, `guardianPlay.ts`; how to: `reference/methods/guardian.md`.
- **Nearer, sideways:** `FocusBox.near` (`bossCamera.ts` NEAR, commit e70c1795f), for any room.
- **One touch player for every guardian's page:** `tools/testlink/guardplay.mjs` (its header says how).

## Next
1. The lead plays 3-10; what he finds comes first.
2. Not run on this tree: the whole suite, drawcheck, clipcheck, a real phone.
3. The words are the builder's, but "He's a cat. Throw it!". They need a yes.
4. Paint (ART-W6), then the level itself: his scenes before and after stay as built; `storyBosses.ts` `won` for World 3 must say GOOD NIGHT, or the row another word (`guardianFaults`).

## Learned
- A hand that stands still while the guardian is busy hides faults. Real people walk meanwhile: made so, it threw at a wall for ever, with the mushroom at its back.
- Every dead end I had was found by a clumsy hand, none by the one who knows it.
- The art check takes any word in the code for a picture's name: a mood called "proud" counted as River King's picture.

## 12-29, after noon: 3-10 IN PAINT
- The cat: `reference/art/w3-cat/pack.py` (needs opencv, scipy, pillow) carves him from the Prowler's fight frames and the freed jaguar into `src/assets/w3-310/light-cat.webp` + `cat-hall.webp` and writes `src/game/lightCatData.ts`. `lightCatArt.ts` puts him together every frame: body, tail (a stroke), ears, face, eyes (code), collar, paw. $0.
- The rules after DIRECT-62's cold play: every cap catches the light; the great one is a bud till round three; `CAT.aloof` no wait twice; from the third pounce of round one he sits where the throw comes down (`CAT.waitsThere`, `CatHall.knows`); `CAT.tires`; `CAT.teases`; `CAT.onHisWay`.
- Base: `GuardianRow.helpAgain`; a touch that turns him is no tap (`guardianPiece.ts` thumbs).
- If a test hand loses hearts, look at `knows` first: twice on 12-29 it was the adviser turning to and fro on one spot, not the level.
- Sheets for the lead: `reference/qa-reports/310-cat/310-in-paint-upright.jpg`, `-sideways.jpg` (guardplay `stills=1.5 sharp`).
- NOT RUN: whole suite, drawcheck, clipcheck, a real phone, sound.

## Wed 12-30: THE REAL 3-10
- `direct/level310.ts` (hall, row, words), `lightCatCast.ts` (cast), `level310.test.ts`; the toy (`--toy cat`, 8-76) plays the same level. The old fight is out; his old frames lie in `reference/art/w3-cat/src/`, for `pack.py` carves him from them.
- In the story: `catSmall.ts` (sits, horn, after; his eyes alone in the arrival). Made by `reference/art/w3-cat/small.html`, `small.cjs`, `small.py`; after that `tools/art/journal/pack.py`.
- The collar on its own neck is ART-W6's (`lightCatArt.ts` WORN).
- The words have the lead's yes (12-30); the story text on his creature card goes to Matt with the pictures.
- The ending's card is ART-W6's (reference/art/w3-cat-card/). Open: The word "Settled" under him in the creature book: SETTLED in `journal.ts` on ENG-W6A's branch.
- Learned: never move a folder's files while tests run in it, not even to a newer hash (I lost a run so); say no time that was not read from the clock.
- After the lead's NO to his body (12-30, 3:17 PM): ART-W6 made every body from clean paint and a rounder head. The six steps of the walk, `leap`, `stalk`, `lifts`, `sit`, `sit1`, `flat`; which one when: `bodyOf` in `lightCatArt.ts`.
- HIS RUN has one beat, the rule's (`CAT.steals.bound`, `CatHall.bound`, `airs`): the drawing only follows it. Two beats added together made him float, and nobody saw it in single stills: look at eight pictures of ONE run.
- ROUND THREE begins only with him and Pokey in one picture: `CAT.far`, `apart`, `shown`; Dot says to go to him (`GuardRound.notYet` holds her help back meanwhile).
- LOOK AT HIM with: `reference/art/w3-cat/frames.cjs` (all his frames, both facings, enlarged; needs vite on 5199) and `guardplay.mjs ... sharp watch=reference/art/w3-cat/strips.js` (a run and a strike out of a real play). The sheets: `reference/qa-reports/310-cat/310-all-frames.jpg`, `310-strip-run.jpg`, `310-strip-strike.jpg`.
- THE CHILD'S HAND sideways missed in round two because it never threw: it ran to and fro past the exact spot (`knows`, now it throws after 1.4 s of holding). That mends the test hand, not the fight.
- DIRECT-62's smaller points, still open: after two misses in round three Dot could say something of her own; upright the picture is tight; a violet cap looks gray in Pokey's light; once a tap did not throw.
- 12-30, evening, for every guardian: `guardianAll.test.ts` (each level found by its piece; `winds` is a must, `outOfReach` for who sits behind lava), a line past the frame is red, Dot's words last by her flight (`GUARD.reads.flies`), her card leaves his face free (`wants`). `reference/art/w3-cat/words.mjs` reads each of her lines off the real screen.
- Learned: I told the lead "it was the load" about a clip check; it was my own `timeout 900` round it. A guess about a check is proven or it is not said. And never cut a check's output to its last line: the reason stood above it.
- After DIRECT-63's cold read (12-30, 6:14 PM, the lead's four points): round one has THREE rings; for the third he posts himself before Pokey (`CatHall.posts`, `holds`, `past`), sits, does not go for him, and has every light till Pokey is past him ("Go past him! Then throw!"). A throw through under the tall one has her line at once (`low`). The mushrooms bear him, from above only (thin floors in `level310.ts`, `steps` in the cast takes away those that are not up). Upright nobody is alone in the picture for more than 2 s. Who only holds the light is told what to do, thumb on the glass or not (`CAT.dawdles`).
- Ruling (the lead, 12-30, 6:48 PM): a guardian stands outside the two-minute rule; an ordinary hand takes about 75 to 130 s.
- THE LIGHT IN HIS PAWS: 8-3's own Pokey who carries a jar (jarHero.ts, `setJarHero` with `over`: painted on him as he is turned and squeezed), the light where the jar is (`JAR_AT`). `carries` in lightCatArt.ts.
- PAST HIM (round one's third ring): Pokey went from one side of him to the other, wherever he sits or stands (`posts`, `crossed`). THE BUDS hold Pokey like stools and lift him as they open (`shape`; the cast's `steps` moves the floors).
- NEVER OVER 4 S WITH NOTHING TO DO, on Easy too (ENG-W5H's handMadePace.test.ts): on Easy the light is home sooner and he runs 330 px with it, not 400. At 280 the test hand turns the other way and it is 5.3 s: measure again if a number there moves.
- Found, not mine: the landing squeeze never ends on the ground, in every level (engine.ts "Squash on landing"); ENG-W5T has it.
- HE THROWS WITH HIS ARM (12-30, evening): `REACH` and `reaches` in `lightCatArt.ts`, `CAT.throw.leaves`. A tap a piece takes ends his blow, so until then he stood there and it leapt from his nose. Every step of six throws out of a real play: `guardplay.mjs ... sharp watch=reference/art/w3-cat/throws.js`; the picture: `310-he-throws.jpg`.
- Learned: his player takes a still right after a tap, so a still shows the very step a hand would never pause at. That is how the throw was found: keep `stills=1`.
- The disk of the container fills with whole copies of the game in `/tmp/clipcheck-*` when a check is cut off (nine of them, 450 MB each): the next check then dies with "No space left on device". Clear your own before a long check.
- A MISS COSTS A HEART (the lead's yes, 12-30): `mercies: 'hers'` in his row, `CAT.dear` [2, 1, 0] round by round, so who only runs after the light keeps two and gets home; `CAT.warns`: no second one until Dot's "Let him chase it! Not you!" was read. On the real page: `words.mjs <out> up chase` tells how long it stood between two hearts (3.1 s). Easy costs none, as before.
- 3-10 on the joined frame of 0.10.32: merge 8d4953b576 and what comes after it on `t-eng-w6herd`.
- 90e75b332a (a round given on Easy goes over softly) has the lead's yes for the morning of 12-31, on top of the closed ad3754b181; ENG-W6MUD takes it. The toy page builds here again only once main's 0086639ac is in this branch.

## Thu 12-31
- e8c01b0ab7 has the lead's yes, for the noon round of 0.10.32 (ENG-W6MUD joins it): nobody hears nothing for more than 15 s (`CAT.mute`, `CatHall.quiet`), he waits with his leap till Dot's help is read (`CAT.hears`), his post turns to the side with room. Asked by ENG-W5H's stubborn hands (guardianFair.test.ts, 269ace1554).
- Play him in the REAL game with `tools/testlink/guardreal.mjs` (ENG-W6LIGHTS): the toy page does not see a line of Dot's that is cut off. About five minutes a play; four side by side go well.
- The first lesson that cut in on 12-30 was `gap`: the chooser takes the room between two low steps for a gap though the floor runs through. Counted for all levels: `reference/qa-reports/gap-lesson/REPORT.md`. The lead: 1-1's lesson is the first thing of the next release, this count is its start.
- A test hand that cannot be hurt (RealPlay `safe`) never hears a lesson that waits for a safe moment: `sim.safe = false; sim.p.invincibleTimer = 0`.

## Thu 12-31: 1-1's first words, and taps in vain
- **1-1, "jump" is said only where the way on needs a hop:** `31399fd1c5876a4c79aaba2f3c4f1aecbe368ab8` (`hopAhead.ts`, `lessons.ts`, `touchCoach.ts` coachSpot). Taken by the lead for the release after 0.10.32. The layouts stay as they are. Pictures and numbers: `reference/qa-reports/gap-lesson/REPORT.md`.
- **Taps in vain:** `23d47f98290a100c7991e39425d262ff1c7506d9`, on top of it (`GUARD.vain`, `Guardian.inVain`, `vainly`; `guardianVain.test.ts`; how to: `reference/methods/guardian.md`). What is not good yet: `reference/qa-reports/taps-in-vain/REPORT.md`.
- **Said only with the guardian in the picture:** `742209a5d03f3c5e36629780eb93aa59fdff9822` (`Guardian.sight`), on top of that. 8-10 stays without the line (the lead, 12-31).
- **The cure for a fault in both of these** (5-10: said three times on end): `257133b50548df79a9c23d24e279a870a33b10b0`, on ENG-W6MUD's 3520372cad. Take this one.
- ENG-W6LIGHTS places Dot's card (DotGuide.tsx, dotGuidePerch.ts, dotGuideView.ts) and lays theirs on mine.
- Learned: a RealPlay hand cannot be hurt, and a lesson that waits for a safe moment is never said to it: `sim.safe = false`.
- Learned: count it with a hand that PLAYS, not only with one that stands still; and play every level it is in again on the last hash. I left 5-10 out, and that was the one.
