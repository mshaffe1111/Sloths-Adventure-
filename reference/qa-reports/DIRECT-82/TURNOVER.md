# Turnover: 8-2 "Night Blooms" (DIRECT-65, Sat 12-26, 3:24 PM ET)

**No child has played it, and no phone has shown it.** The lead played 5fd08ed06 whole by touch, both ways up (136 s, 142 s, no fall); READ-2 read it cold and says YES to f16f2f3f7.

## The hash
**f16f2f3f7a0ed6f899d3bdbe5057c599cf31419f** on `t-direct-65`, joined by ENG-W6MUD for tonight's second release. It stands on the release head b92343b8d; in it ENG-W5F's second flick (9c3c3ad33) and ART-W6's sky (0a1532f49). What comes after it on the branch is notes only.

## New since yesterday
| What | Why |
|---|---|
| A low bough under each of the first two flowers, in the world he comes back to | Who let go once more, as he had just been told, fell into the mist: 4.5 tries a play, now 0.4 (ENG-BOTS2's child thumb) |
| A second flick leaves him in the flower: 0.75 s, on Easy 1.15 s | On Easy it threw him off 8 times a play, now about once |
| THE WALK before the tree: one sleep, one waking (2,590 px, two flowers) | A quick hand came through in 114 s; two minutes is the least. Now 121 s Normal, 128 s Easy |
| Ten flags where there were four; 22 petals, the third star at 17 | A flag every 2,300 px at the most (levels.test.ts) |
| The moon over the jungle, more stars each time he wakes | ART-W6; the lead's pick over my own sky |
| He falls asleep far from the tapir: it comes in from behind, over the edge of the picture | It was left behind on the walk |
| READ-2's finds: the blind log end, the flower that seemed dead, the tapir's face, its turning about, its going off to its bed, the cuts in long logs, Dot's card, the clouds under the giant, the goal's sign off his eye | Each has a test, but the pictures |

`the-last-day.jpg` shows six of these places, both ways up.

## Green on f16f2f3f7
tsc; 104 tests of 8-2 and its neighbours; finds; flowerReach; generality; artcheck; paintcheck for 8-2 (32 builds); drawcheck for 8-2, both ways up. Dot's three lines were seen in the game itself on Normal (on 56ea09fc7).
**The falls** (a0c26d24f1d37d4a52ed2375094451803ea3952b, tests only, on ENG-W6MUD's joined tree 6d4eb1ef8): off both ends of every floor and in every gap of both worlds, both settings, in the real engine, unprotected: he ends on ground, hearts and lives whole (175 drops awake, 185 asleep on Normal). Without the mist it is red. levels.test.ts there: 20 of 20.
**Stopped on the lead's word at 3:54 PM:** the 693 files that never ran or are new. 1,203 tests in about 200 of them passed; nine red, none about the level itself: dressLoad (cured on the joined tree), and eight of 8-7's, because its toy and my boss toy had the same number (cured there: MONARCH_TOY is 8-73, DREAM_TOY 8-20). The rest of the 693 has no result from me; the release's full run has them.
**clipcheck: NOT CHECKED.** My own limit of 30 minutes cut it off; no breach in what it had seen.
Not run by me: the slow gen2 files. The release's full run at GitHub has them.

## Not checked
A phone, a real thumb, the sounds by ear, the new pictures in the master catalog, my own whole touch play on f16f2f3f7 (the last one was on 5fd08ed06: upright 0 falls, sideways 1).

## Open
0. **For 0.10.29 (READ-2 on Easy, 12-26, 3:59 PM; probably on Normal too):** who takes the low road ends at the foot of the wall at x 2741, y 3828. A double jump does not get him up it, and Dot says "Hop up into the flower and hang on.", though the flower is behind that wall. Nobody is trapped: the way is back left and up by the flag's log. Two cures, neither tried:
   - a step: one more low bough in BEFORE (level82.ts) between that floor and the log at [2510, 3653], about 88 px up from the floor. No words needed; I would take this one. Then dream, dreamCheck, directLevel82, finds, flowerReach and the pace test again;
   - words there in place of the flower's, eight at most: "Go back. Up by the log." (READ-2's; the lead decides).
1. While he stands before the giant, a joke of Dot's can lie over his eye (seen only when he was set there by a script). Cure, one line, not in: `guideWants` in dreamPiece.ts calls `this.mustSee(out)` too.
2. The leaps from the tapir's back at x 15740 and 17700 are the hardest in the level: about one fall in four plays of an ordinary hand on Normal, none on Easy.
3. ENG-BOTS2's rule for help that comes too late (t-eng-bots2 3e03ef2d28a22bbd9cc8c55fbe0497a4ae14e29e, unseen-help/1-help-for-who-has-just-failed.patch): I have NOT read it. Look hardest at `failedWaits` and `played` in dotGuide.ts and `waterWarned` in dotGuideWatch.ts; then `now` goes from engine.ts, dotLines.ts, stagePiece.types.ts and dream.test.ts, that test's numbers unchanged.
4. DIRECT-68's w8Says.test.ts (07e8361f8) is not in this branch. 8-2 sends nothing by host.tip, so it has nothing to name there.

## What I learned
- A test hand on a slow machine lies: each touch took 70 ms to arrive, so its flick was too slow to be one, and the level looked broken. Send the moves of one flick together.
- "He knows the rule" hands never repeat a move. The child's thumb, which does again what it was just taught, found in an hour what a hundred plays of mine had not.
- Files that never ran are where the reds are: eight about 8-2 in one day, two of them real faults of the level.

## To go on
`tools/`: `realplay` a whole play in the real game to the end card (closes the note, `at=dream,12240,2900` sets him down and writes a trace), `fall` where an ordinary hand falls, `lost` the three lines and the stars, `spots` stills of any place, `stress` the lost-finger hunt, `count4` the drawing count. The page: `python3 tools/testlink/build.py --toy w82`. The rest of the story: REPORT.md.
