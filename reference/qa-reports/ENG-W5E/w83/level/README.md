# 8-3 as a whole level, in paint (ENG-W5E, Fri 12-25, 2:58 PM ET)
`python3 tools/testlink/build.py --toy w83p`, the way "The whole level". upright-whole.jpg and sideways-whole.jpg are THE BUILT PAGE, played start to door by real touches at 0.3 s; the others are from the dev page.

- **Time, start to door, standing still about 4 s for the smallest one:** sideways 129 s with nothing lost (dev page, 0.25 s hand, before the last changes); on the built page 153 s upright and 142 s sideways, each with one fall.
- **By hands in the engine, from the start to the light (without the way out, about 8 s), before the last change to the tug:** quick 122 s, ordinary about 132 s, slow about 189 s; Easy ordinary about 111 s.
- **Frame time, middle / p95 ms:** chain 13.8/15.6 and 13.3/16.5 upright, 14.7/17.2 and 20.1/26.2 sideways; his turn 10.6/12.1 upright, 18.7/28.3 sideways. 4-3 was not walked again (earlier today 21.3 and 22.3 upright, 30.8 and 30.0 sideways). A software renderer: no phone has measured it.
- **Pictures a frame, the worst of a whole play:** 269 upright, 292 sideways, of 400 (my own count, not drawcheck).
- **He is never smaller than** 52.9 px upright, 41.9 px sideways.

## The next hash (3:19 PM ET)
- **The dash beside the trunk** was a sliver of the kit's next piece in the trunk's own cut, repeated up into the sky: cut off in parts.py. first-screens.jpg: the built page, both ways up, the start and a little on.
- **The theft** (theft-upright.jpg, theft-sideways.jpg, dev page): for 0.18 s she still holds him while the one above shoots out her arms to his paws, one and then the other, and the pale one's arm shoots out to her feet; only then is she pulled out and he is drawn up. A test holds the rule.
- **The built page again, start to door, 0.3 s hand, standing still for the smallest one:** 155.6 s upright, 175.4 s sideways, each lost over the dark twice. Smallest 52.9 and 42.3 px; most pictures 270 and 289.
- **ways-normal.txt** (on 5d71a3696, before the theft change): 50 places, none without a way to the end. Easy was not run.
- **The full test list on 5d71a3696:** see the message to the lead; on this hash only the troop, chain, babies, sounds, art and artUse tests.
- **flag-8-4-before-after.jpg:** the soft light (FLAG_SOFT) in 8-4, before and after. In 8-4's dark the unlit flag is faint.

## After READ-1 (3:49 PM ET): the three before the page
- **No drawn thumb** (words-not-a-thumb.jpg): it was troopPiece's own help. Now "Hold to a side: wider!", while he only hangs there, and at once if he has fallen. The same picture was in the gray toy of his two hands (10-81 to 10-83): out, words there too. noThumb.test.ts reads every piece, level, toy and picture sheet; World 7's stone hands and Pokey's own thumbs-up pose are named as the exceptions. The white shake lines beside him are out in paint.
- **The four fly on** (farewell-upright.jpg, farewell-sideways.jpg, dev page): up over the log, each along the way of the one before, waving, out of the picture. The log and the boughs stay, the pale ones look on.
- **The tug answers** (tug-answers-upright.jpg, a flick at each call; tug-answers-sideways.jpg, mashing; dev page): every flick yanks him 46 world px at once, the pale one's arms stretch, and she draws him back slowly. Of a flick at the call the friend keeps some; a wrong one costs nothing any more. Nobody flicking: still about 10 s.
- **Built page, start to door, 0.3 s hand, standing still for the smallest one:** 145.9 s upright, 147.0 s sideways, one fall each. Smallest 52.9 and 42.1 px, most pictures 271 and 292.
- **Hands in the engine, to the light:** quick 118.8 s (119.5 before), ordinary 132.6 s, slow about 177 s and still falling: 3.0 in the high climb, 1.6 and 1.9 in the next two.

## 4 to 7, and her shadow (4:30 PM ET)
- **The slow hand** (hands.txt, 20 plays each, 0.5 s; before and after with the same corrected test hand): third climb 0.9 falls to 0.1; the high climb 3.0 to 0.7; two at once 0.8 to 0.7, hardly better; far over them 0.9 to 0.1. Ordinary: 1.4 to none in the high climb. Quick: none before or after. All 20 slow plays get home (19 before).
  THE OLD NUMBERS WERE TOO HIGH in the last two climbs (1.6 and 1.9): my tool counted one landing in each as a fall. It also walked back under the monkey it had just left. Both cured (troopHands.ts; the walk in troopplay.mjs too).
  What helped: her first call as he begins to lean came 0.24 s before the moment, and now nobody calls so late; the chimney is wider (0.27 s a leap, now 0.31); the last long leap is higher and nearer (0.27, now 0.38); who has fallen once is swung slower at once, not after two; a quick flick is kept till her moment, however slowly they swing.
  The price: a slow thumb may now hang up to 5.8 s in one pair of hands (4.8 before).
- **Trunks** (trunks-*.jpg): behind every log; a test holds it. Their bark slid with the picture before; it stands still now. Most pictures in a frame: 272 upright, 300 sideways.
- **Her shadow** (her-shadow-a-bat.jpg): herShade.ts of cccee92f4, baked soft once for each beat; it falls over the trunks and under everybody. The butterfly is off the sheet.
- **Words and door** (words-and-door.jpg): "Hold to a side!" again after the second short throw; no line at the door; the toy's white sheet comes 1.8 s later.
- **Built page, start to door, 0.3 s hand:** 138.8 s upright, 149.5 s sideways, no fall. Smallest 52.9 and 42.5 px.

## The random thumb, and the real 8-3 in the game (6:27 PM ET)
- **A thumb that flicks at random and never leans** was lost at the first of the high climb for good. Thrown into nothing twice by the same one where only a lean gets him on, she now leans out for him at once (troop.ts `twice`). By the program's hand: the end 4 of 4 on the toy, 3 of 3 on the level, about 3 falls in that climb. By touch on the built toy page (4f20c3825), upright: the end after 249 s, 4 times lost over the dark. It still drops about 11 little ones in his own turn.
- **The real level, by touch in the game, 0.3 s hand** (game-upright-443.jpg, game-sideways-443.jpg, game-end-sideways-443.jpg; dev server, one to three commits before 443aed332): 2:08 upright, 2:06 sideways on the card, no fall. Smallest 52.9 px upright, 40.6 px sideways. Two stars: a little one dropped. A hand of 0.12 s: 1:59, none dropped, three stars (the last card in game-upright-443.jpg).
- **Pictures a frame:** 300 sideways at the chain, now 265 in a whole play: the monkeys are laid in fewer strips from a view of 1300 px on (strips-before-above-after-below.jpg).
- **On 443aed332:** drawcheck of 8-3 both ways up, paintcheck of 8-3, pace (124 s on both settings) pass.

## The full test list and three plays to the end (Fri 12-25, 11:55 PM ET)
Not good yet, first: 8-3 has no petals at all (15,309 px, Matt's rule of 10-30 allows about 2,080), one stretch of 3,480 px without a flag (20 to 22 s to play again), and it stands beside 8-2 under the same sky. Each waits for the lead.
- **The whole list on a99c626f4**, in eight parts: 10,080 tests, 10,056 pass, 23 red, 1 known to-do. Cured since, each run again by itself and green: the seed table (levels.test), walkedPath.test, the night's row for 8-3 with two planted reds (zones.test).
- **8-3's own, red till the lead rules:** levels.test (flags; "vine-swing stages have swing vines"), petals.test, stageBackdrops.test.
- **Red before 8-3 came, and lower with it:** stageQuality.test (147 neighbouring flowers, now 141, more than 150 wanted). platformPlan.test: 19 stages, 20 wanted (19 already without 8-3).
- **Played by touch to the end on Normal, in the test browser** (cards-final.jpg): upright 0.3 s 2:12, sideways 0.3 s 2:09, no fall and no hit; upright 0.5 s 2:42, one fall, one heart. Two stars each time: a little one was dropped. Smallest 52.9 px upright, 40.6 px sideways.
- **Not run:** the lock, clipcheck, all stages through paintcheck and drawcheck, a real phone, ears; Easy by touch.

## Turnover: stopped Sat 12-26, 12:10 AM ET, on the lead's word
**Where it stands:** the level is df9a50efebe4337d87a1681b306b3995acd3fcd4, laid on ENG-W6MUD's 4eae0f6527821e53774807b8489b35dcf5dc5017. Not to be joined yet: rulings 1 to 3 are not built. The lead's rulings (12:10 AM; they stand in reference/STATUS.md on claude/practical-hopper-ddpvwh):
1. **Flags** (levels.test): judged by seconds, 30 at most, measured with the slowest hand that gets through and counting the time after a fall, both settings; red when a flag is taken out. So far only 20 to 22 s, Normal, 3 plays a hand, no fall in that stretch: the slow hand with a fall, and Easy, are still to be measured.
2. **Vines** (levels.test): the monkeys' arms count, by the property, as many as the test asks of vines.
3. **Petals** (petals.test): 8-3 is not let off. On the arc of the good throw, one or two on each bough, at most 6 on a screen, none that only a bad throw reaches. Then by touch again, both ways up. (directLevel83.test.ts says today that the level holds only the door and the find: that line changes with it.)
4. **Sky:** 8-3 keeps w8night; 8-2 gets its own.
5. **Hint:** the built one stays: "Long Swings. Pale one, twice! Let go late. She throws high."
6. **The sampling floors** (stageQuality's flowers, platformPlan, climbTime): no number goes down; the test reads a second layout. They are on ENG-W6MUD's list.

**Checked since the section above:** zones.test 24 of 24. The lock, 4eae0f652 against df9a50efe, 16 layouts, both settings, 3,264 builds: 101 of 102 stages unchanged, only 8-3 moved.
**Not run:** clipcheck (begun and stopped on the lead's word, no result), all stages through paintcheck and drawcheck, Easy by touch, a real phone, ears. The full list has not been run again since a99c626f4.

## Sat 12-26: petals, and four cures of the throws (level 1f97fe0a8e8ffe495eacf065bf140f2bcd03f96f)
Not good yet, first: on Normal a second flick 0.75 s or more after the first still throws him to nobody in the climb without a floor (28 of 88 tries at 23, 25, 26 and 28). Nobody has played it on a phone, and nobody has heard it.
- **Petals:** 40. 28 hang on the way of the good throws, where at least 79 % and mostly all of the recorded flights come by (tools/difficulty/troopPetals.ts), 12 on the boughs. No throw knows of one: the same hand is in the same place at every frame with them and without. One that hangs on no good throw is red. He takes what he comes by while they have him (StagePiece.picks). Stills: petals-whole-level-first-lay.jpg (three then still sat on the ends of logs; a second one by the moon is gone), petals-climbs-1f97.jpg (as it is).
- **The first wrong flick at a wide gap is never a fall** (SCOUT-W7): those of the climb below, and a pale one too tired to catch, were counted as somebody who would have him.
- **Who is promised a catch gets it** (ENG-BOTS2): past 900 px/s he was given up about 0.1 s over the bough.
- **The second half of a double flick does nothing where nobody would have him** (ENG-BOTS2): 0.75 s, on Easy 1.15 s.
- **A flick too early, for a moment that then does not come, does not drop him.** And once she has held on to him the words how to lean are there at once.
- **Flags:** the stretch by the moon is judged by what a fall there costs, 30 s at most: about 24 s for the slow hand on both settings; 46 to 58 s with the flag taken out, red.
- **Third star** on the card: card-three-stars.jpg (0.12 s thumb, 40 of 40 petals). Easy by touch to its end both ways up (before the throw cures).
- **Changed test:** "one on the way back is held on to, once, and the second goes": the second flick now comes 0.75 s later, and one after 0.1 s must do nothing (the lead's yes, 2:41 PM).

## TURNOVER: stopped Sat 12-26, 3:59 PM ET, on the lead's word
**Where it stands:** 8-3 is joined for 0.10.28 by ENG-W6MUD. My last hash is 946647046712d8b1157a0afe81f133a42b54f35c; their joined trees are 88d1f5391af3eaa6856242bdf7cb0bd733e48109 and, with 0.10.27's head, 6d4eb1ef8a62d87a467585292a354db61ddf5dd1. The toy w83p for Matt's page with the last cure: 42d65b07f2d63dac42b81098e9cd74e4d86419f5 (the lead puts it up with the release; the page had 6aecc590d before).
**New since the section above:** a pale one of the climb below counts as nobody (SCOUT-W7's last spot; a stricter test found it at 18 and 43 as well); on Easy the second half of a double flick does nothing for 1.3 s.
**Checked on the joined trees:**
- Read: no file of the monkeys' own differs from 946647046; every line I added to a shared file is there or rightly combined.
- By touch to the end card, no fall in any: Normal upright 0.3 s and sideways 0.5 s on 88d1f5391 (joined-88d1f5391.jpg); Easy sideways 0.3 s, three stars, 40 of 40, and upright 0.4 s, in the SHIPPING build of 6d4eb1ef8, in by the title and Continue (card-easy-shipping-build.jpg).
- 8-3's own tests and those round the join on 6d4eb1ef8: 82, 80 pass. The 2 red are not 8-3's: levels.test, "8-2 has water below the spawn", and stageBackdrops.test, whose list does not know 'w8rise' yet. 8-2 and 8-3 no longer stand under one sky.
- By others (reported): ENG-W6MUD the lock and 8-3's draw check on the joined tree; SCOUT-W7 960 first flicks upright on 946647046, none lost, and the whole level upright on Normal (their first count on 1f97fe0a8, none of 1,392, was wrong: the same trial, made stricter, finds 24 of 960 lost there, at the three places cured since); ENG-BOTS2 yes; the lead sideways on the joined tree, 121 s.
**Not run on the joined trees:** clipcheck (begun, stopped on the lead's word, no result; it passed on aa66d126f with 46 known), the full list, a real phone, ears.
**For later, none of it tonight:**
0. **DONE the same evening, c1f934223132931ffa09affb3529c68595703c8f on 9433c005b0e60e46e1f0277f0d7d7a8d983ece88 (the lead, 4:15 PM):** the chain did not say what it wanted (READ-2: 80 s, a dozen flicks, not a word). Now who hangs in the same hands about 10 s, or has flicked twice for nothing, hears Dot, "Flick when her hands open!": again 20 s later, three times at most, gone as he gets on (pieces/longHold.ts); his turn with the little ones too; not the tug, where every flick counts. On the page, never flicking: up after about 10.7 s, both ways up, Normal and Easy (her-hands-open.jpg; put on the chain by the script, not played there). Two whole plays by touch that fly on never saw it. Small: sideways, in his turn, her card can lie over the top of a mother's head.
0b. **Also done in it:** the joke of the old 8-3 is out (SCOUT-W6: Flicker is not there to answer). **For 0.10.29:** the same rule (DotGuide.tsx `voiceless`) drops Flicker's lines at two places in World 9 and in 10-6: his card without him.
1. One shared piece for the second flick (ENG-W5F's secondFlick.ts), with 8-3's rule: only a flick that would throw him to nobody is dropped.
2. A slow hand that holds wide falls at 33 now and then (ENG-BOTS2: 4 of 32 on Normal): the first wrong flick is only forgiven from 300 px on.
3. On Normal a second flick 0.75 s or later can still drop him in the short leaps (28 of 88). The lead: leave it, Matt calls them good.
**Tools:** troopPetals.ts (where petals hang, off flights that troopHands.ts writes with FLIGHTS=), catchHand.ts (plays the level whole; `again` measures a fall).
