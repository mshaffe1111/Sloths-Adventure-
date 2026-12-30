# 7-4's two friends, in gray (ENG-STEPFOOT, 12-23)

**The palms no longer move: read the last section first, it replaces points 4 and 5 of "What happens".**

**DO NOT MERGE THE BRANCH t-eng-stepfoot WHOLE.** Take the commit: **a460025844764d9a5b86b041823d3a59366101b5** (on b7e2e91b0, which World 7's base has: three commits of its own).

Matt's pick "Two heads, one sloth", SCOUT-W7's page `w7-4-two-heads` as the lead ruled it at 7:12 PM. Picture: `two-friends.jpg`.
**Play it:** `python3 tools/testlink/build.py --toy bodies`, then open `tools/testlink/dist-toy-bodies/index.html` through any small web server. Dev build: `window.__play('7-97')`.

## What happens
1. Headless they wait, a finger going round on a knee, one hand open on the floor. A head comes to lie in its own hand, rolls up the arm, sits. The three-cornered one sits crooked and has to turn once more (0.8 s). A breath (2.0 s, Easy 2.5), it opens its eyes.
2. Alone it looks at the empty shoulders beside it, pats them twice, looks round at him, and again.
3. Both home: they look at each other, the three-cornered one stands up.
4. **Palm one**, the round one's, on the floor: he treads on it, a breath later the round one stands up and it goes 16 to 176. **Palm two**, the other's: 266 to 426. A petal over each.
5. **The vine**, green and leafy, is curled up with its end at 680. As palm two goes up the round one holds its free hand out under it; it comes down in 0.8 s, the hand closes round it, its end is at 500. Once he climbs, the other lets its palm go and takes hold too.
6. He climbs it himself, about 2.5 s with a thumb held up, to the edge. They sit down close together, heads leaning, asleep.
He falls or goes back: no heart, their floor; a breath later they let go and it begins again.

## Three things that are not word for word SCOUT-W7's page
- **"Both stretch their free arms" is one arm first, then the other.** With ART-W6's arms (204 px from shoulder to wrist) only the two inner hands reach the middle, and the three-cornered one's is under him. So the round one draws the vine down, and its friend takes hold as soon as he has left its palm.
- **Nobody reaches up to 680.** The round one's hand gets to 508; the vine uncurls down into it.
- **The vine hangs 26 px right of the middle, and is caught from up to 86 px beside it** (a climb's own reach is 54). From the palm's outer end a flick straight up went past it; straight up must climb. One new field in the engine, `Vine.wide`, unset everywhere else.

## For the level (DIRECT-58)
Row: `twoBodies: { x, floor, sky }`. The floor in one piece from x - 394 to x + 394; `sky` 1010 to 1070 over it; the edge begins 20 to 40 px beside the vine (x + 26), on either side; no other floor between the two within 590 px. The lay refuses anything else, in words. No body, arm or vine is solid; their knees are a floor only once both heads are home, so a rolling head meets nothing.

## For the drawing (ART-W6)
Its sizes are in (`TWO` in `src/game/twoBodies.ts`: neck, sits, stands, shoulder, reach), and a test holds every pose inside its arm's length. Asked of it: the hand lying flat on the floor (palm at 16, the wrist beside it, not under it); a fist round the vine; an open hand held up; the head's way up the arm.

## Checked
| What | On | Result |
|---|---|---|
| Its own 16 tests | a46002584 | green |
| 21 planted faults | bac5fffc8 | 18 red at once; 2 green ones were lines that did nothing, taken out; 1 had no test, it has one now and is red |
| 156 neighbouring tests (climbs, vines, faces, tiles, the first door) | bac5fffc8 | green |
| Level lock, 34 stages, 1,088 builds | bac5fffc8 | moved 0 |
| Draw limits, 7-97, 7-81, 1-4, both ways up | bac5fffc8 | 6 of 6, PASS |
| Hands: sure, ordinary, child, both settings, 40 plays each, either head first | 096f37e85 | 240 of 240 out, no fall, no hurt; from the palms to the edge 10 to 12 s |
| The built page, by touch, upright and sideways, start to end; the vine by a real thumb: one flick up, held | 096f37e85 | out both times |

bac5fffc8 differs from 096f37e85 by one word in when they let go as he stands on the edge; a46002584 from bac5fffc8 only by the knees.
The hands know the way; no person has played it.

## Rough or missing
- The heads are my stand-ins, lying still on the road. ENG-W6BASKET's real ones come about 9 PM; then mine go.
- All gray but the vine. ART-W6's drawing is not in.
- Sideways the phone shows 390 px of height: on the vine and from the edge he does not see their faces, nor them asleep. Upright he does.
- Asleep, their inner arms lie over one another and look tangled.
- The sounds are borrowed ones (stone, crumble, vine); no voice of theirs.

## The nine old World 1 tests
Red before my work and after it: `tools/validate/validate.test.ts` 4 and `world1.test.ts` 5. The lead: nobody runs them and World 1 is not gone back over. Left alone.

## The last look and the snores (aee0cdc4c834b11c80c8acdc2ba31c32b16919b3, on t-direct-58's 8b4c09a93; 7:57 PM)
The lead's and SCOUT-W7's wishes. Picture: `last-look.jpg`, in DIRECT-58's own level.
- **From his first step on the edge the view draws back** till both friends are seen down there. They now sit down after 0.5 s and not after a breath, so sideways he sees them asleep even when he runs straight on to the door (tried: 760 px away). Upright, a runner sees them sitting down; who stands sees them asleep. At most 6.5 s.
- **It is not "a little" sideways:** 1,040 px have to fit on a phone held flat, so the view opens about three times as wide, and he is about 20 px tall on the glass for that moment. The wide view is not in the draw check, and 7-4 has no paint yet: **its cost on a phone is NOT CHECKED.**
- **Asleep, the round one's arm lies round its friend's shoulders.** The tangle is gone.
- **They snore,** the low one, then the high one (ENG-W6BASKET's sounds), heard from the edge to the door. Nobody has heard it on a phone.

**Checked:** 51 tests (the friends, 7-4's level, the heads, the tiles) green; DIRECT-58's child hand plays 7-4 whole, out by the door, with the real heads. Draw limits 7-97 both ways and 7-54 upright pass; **7-54 sideways fails by one**, in the hall before the slide, not mine: `w7SlideArt.ts` drawHallLight, 3 gradients a frame, limit 2. The level lock was NOT RUN on this commit.
**Still to do:** the painted heads and bodies. Until then the face on the neck is mine and the rolling one ENG-W6BASKET's, so the look changes a little as a head comes home.

## Cured after that (2f149bd3ca56ffaaa29843f96e3421a8349e7d55, on t-direct-58's 2396056573; 8:05 PM)
**In aee0cdc4c the last look did not show in real play.** The heads' piece went on asking for the view after both heads had their bodies, and its box won; my pictures were from before the real heads were joined, and I had written that it worked. Now that piece stops asking once both are taken (one line in `headPiece.ts`). Played whole by DIRECT-58's child hand before and after, reading the view; a test in 7-4 itself is red without the line.
- Sideways the wide view now ends 500 px from the vine, about halfway to the door, and eases back to its normal size from there (SCOUT-W7's wish). They sit down after 0.3 s.
- **The two petals bloom on the vine.** Over the palms he missed the first from half of the palm and the second from either end, and then for good. On the vine he always passes them: tried from 32 starts.

37 tests green before the petals (friends, 7-4's level, heads), 26 after them (friends, level). Draw check and lock NOT RUN on it.

## Painted (7320ec7a3e16759f01838ff9f846b78b05c49e52, on t-direct-58's 7600ca10d; 8:31 PM)
ART-W6's carved friends and green vine, ENG-W6BASKET's painted heads (d77d36dc9), one picture for all. Picture: `painted.jpg`; the level's floors are still gray.
- The round one's arm round its friend's shoulders, asleep: kept, in ART-W6's parts.
- If the picture does not come: plain shapes, palms and vine; he can still climb out (looked at with the picture blocked).
**Checked:** level, heads, friends and art tests green on it. On 7b722a7ee, before the last join: played whole by two scripted hands, Normal and Easy, out both times; draw limits 3 of 4, 7-54 sideways fails by the same one gradient in the hall before the slide. **Not checked:** frame time on a phone; the lock.

## The palms stay still (ab64a2d862e6b54b7c31f27ed9d157736da269b1, one commit on t-direct-58's 314e8f975a; 9:22 PM)
SCOUT-W7's new rule, yes by the lead at 8:57 PM. Picture: `still-palms.jpg` (the real 7-4, both ways).

1. **Palm one** is held out at 120 as soon as both are home, the round one sitting. It waits as long as he likes.
2. **Palm two** is held out at 260 as he stands on palm one (0.5 s).
3. **The vine** comes down as he lands on palm two: the round one stands up, now that he is off its palm, and takes hold; the end is at 400, in 1.7 s at the most. The fist stays at 508.
4. Out. The way up takes 8 s, and it is less code than before.

Everything else is as it was: the pat, the head's last turn, two fists, the petals on the vine, the arm round the shoulders, the snores, the view that draws back.

**Two small things I changed when I saw it:** the vine keeps a small curl at its end, or the end was lost before the round one's elbow; and the round one's hand goes up close by its own head, not past Pokey's face.

**Flown, as SCOUT-W7 asked**
- 240 plays by hand (sure, ordinary, child; Normal and Easy; either head first): 240 out, no fall, no heart.
- The highest he gets hold of a vine over his feet, in steps of 20: 180 on Normal, 200 on Easy. A step is 140. From palm one past palm two to the vine is 280: nobody, by at least 60 px.
- From the floor nobody reaches palm two or the drawn vine; from palm two nobody reaches the curled one.
- 150 random plays, treading and leaving at will: nothing is ever taken from under him.
- 7-4 whole, from the hall to the door: a child on Normal, a sure hand on Easy, an ordinary one on Normal. All out, no heart lost.

**Tests:** 18 of the friends', 35 of 7-4's and the heads', green. The ones about rising palms were rewritten, because the rule changed. Of 9 faults planted 8 were caught; the ninth (the curled vine at 560 instead of 680) is no fault, he can't reach that either.
**The other levels:** 34 levels built 32 ways each, before and after: nothing moved.
**Draw check:** passed, 4 of 4: the friends' toy and the real 7-4, both ways up.

**Rough in this hash:** a pale band under the round one's fist, and the open palm reads as a bowl (SCOUT-W7). ART-W6 has painted both anew (207532dc8 on t-art-w6); DIRECT-58 has the files. I have not seen the two together. **Not checked:** a real phone, a real thumb.

## The goodbye (15acc90ad3941812b1b04a81d315d18508a4c6b0, one commit on t-direct-58's f771a0050f; 10:33 PM)
The lead, after READ-1's cold play: "let the view hold them until he is at the door." Picture: `goodbye.jpg` (upright, he runs at once: at 0.5, 1, 2, 3, 4, 4.5, 5 s, and at the door).

- From the last of his climb till 90 px before the door both friends and he are in one picture, on four phone sizes, also when he runs at once or stops on the way. Upright the whole house he came down comes into view over them.
- At the door the view comes home to him, for his cheer.
- They used to wake up again once he was 900 px off. Now they sleep on.
- **He is small then:** about 22 px high at 390 x 844 just before the door, 17 px at 320 x 568. There is nothing to do on that road but walk.
- **Cost:** drawn frame by frame, 388 pictures at the worst (limit 400) and one gradient. For that, lamps, posts and the vine are drawn in fewer pieces while the view is so far back.

**Checked:** 18 tests of the friends', 38 of 7-4's and the heads'; four faults planted, all caught; draw check 4 of 4. **Not checked:** a real phone.
