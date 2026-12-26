# Turnover: 8-2 "Night Blooms" (DIRECT-65, Fri 12-25, 5:42 PM ET)

**No person has played it.** Every play below was by my scripted thumb (0.3 s slow), on this machine.

## What to join
- Branch `t-direct-65`. **The last hash of the game: 1056cce0963b00f4e5d6418ff761e225da769411.** What comes after it there: tests that named the old 8-2, this note and the tools beside it. **Join the branch's last hash.**
- In it: main 0.10.25 (f4ea3b3b5), World 8's list (9720453e4), ENG-W6MUD's stars (e823ab22f), ART-W6's mountain (1de4dbfde).
- 8-2's place in the game alone: a61012fee. The two paint commits after the full tests' hash: 25e565017 (the stems) and 1056cce09 (the line across the bark).
- LEAVE OUT, when World 8 is joined: 8-9's piece and what hangs on it (woodVoice.ts, its piece, test and harness): ENG-W6BASKET's count. The boss toy is 8-73 there, not 8-70.
- In `inputEngine.ts` `resting.see(...)` stands first in `countTouches`; a test in restingFinger.test.ts goes red if anything returns before it.
- gen2/curate.test.ts and gen2/doubleTaught.test.ts want at least three World 8 stages still rolled: in the tree with all nine they need another answer.

## What is green, and where
**On 1056cce09 (the last hash of the game):** tsc; generalitycheck; artcheck; drawcheck for 8-2 alone, in the real game, both ways up (5.6 screens a frame at the most, limit 7.5; 0 gradients); 225 of 225 art and hero tests; dream, dreamCheck, directLevel82, monarch, fonts, pieceSounds, ciTests; finds and flowerReach.

**The full list, on 61d827919 (before the two paint commits): NOT THROUGH, and stopped.** My two-hour limit for one background command ended it at 6:29 PM. 1,818 tests passed; the last file it reported is src/game/gen2/worlds/w3Tower.test.ts, about number 290 of the 969 files of its first part. **Most of src/game from g to z has no result on this hash, nor on a8ba60895**, and the second part (344 files: audio, src/game a to f) did not start; on a8ba60895 that part gave 3,277 passed and four red, mended since.
Tomorrow: run it in pieces of under two hours, the slow src/game/gen2 files (222 of them, most of the time) apart from the rest, on the last hash.

**Red in it, all of them tests that named the old rolled 8-2, none about the level:**
| Test | What I did (this hash, after 1056cce09; tests only) |
|---|---|
| gen2/w8Game, the list of rolled stages | asks those not laid by hand, as w6Game does. Green |
| gen2/walkedPath D | its sample is another World 8 stage still rolled. Green |
| gen2/worlds/w8, the gates of each stage | only those still rolled. Green |
| rootCreep, ropeCatch (six tests) | they borrow a stage as an empty stand: another one now. Green |
| petals, two screens without a petal | 8-2 is no longer let off. Green, and stricter |
| **gen2/worlds/w8Fair (the whole file)** | **RED, and left red: it needs the lead's ruling.** Its three tests are fairness rules of the old rolled 8-2 (fungus stairs, one seed). World 7's such files were taken out when its levels got their places (5365910268). 8-5 still has fungus steps, so the first test could go on there till 8-5 is laid |

(`R-165.312` shows as "not ok" and is a known TODO, not a failure.)
I searched every test that names '8-2' and ran each; one that takes 8-2 out of a list by some other way could still turn up. Known list in /src: `grep -rnE "'8-2'" src --include=*.test.ts`.

## What is not checked
A phone, a real thumb, the sounds by ear, the slow gates for the whole game (drawcheck was asked for 8-2 alone; clipcheck and paintcheck not at all), the new pictures in the master catalog, a whole play by touch since a8ba60895 (after it only the level check and paint changed).

## Where Matt's page stands
The lead has 8d02e9995 (ten of ten plays won), if it has not been changed since. Everything after it: the words, the stars, the lighter drawing, the lost child's lines, the stems.

## Open
0. **The ruling on w8Fair** (above). Then the full list to its end on the last hash; the lead: 8-2's join is among tomorrow's first.
1. **Help for who is stuck: one rule for all levels.** ENG-BOTS2 builds it once, after the lead's go (their count: reference/qa-reports/ENG-BOTS2/unseen-help/README.md on t-eng-bots2). In the same commit my `now` goes out, and a `struggle:lost` line its piece asks for again is no repeat. The gap and the busy limit must be off for `struggle:lost`, or 8-2's first help comes at 30 s again; dream.test.ts holds it. `helped` stays. I read it before it joins.
   **It is built, and waits for me to read it (NOT READ YET):** t-eng-bots2 3e03ef2d28a22bbd9cc8c55fbe0497a4ae14e29e, reference/qa-reports/ENG-BOTS2/unseen-help/1-help-for-who-has-just-failed.patch (made on 0949a72e1c), README beside it. Look hardest at dotGuide.ts `failedWaits` (two lost lines closer than 6 s wait) and `played` (reading time counts only while he plays), and `waterWarned` in dotGuideWatch.ts. As it joins, `now` goes from engine.ts, dotLines.ts, stagePiece.types.ts and dream.test.ts, that test's numbers unchanged; nobody has run dream.test.ts with the rule yet.
2. 8-10: DIRECT-62 paints it from this branch; the play is frozen.

## To go on
`$S/push.sh` was only in my scratch folder. It ran tsc, then dream, dreamCheck, directLevel82, fonts, monarch, pieceSounds and ciTests, then finds and flowerReach (3 minutes), then generalitycheck. `tools/` here has the scripts I played and looked with (SCRATCH is any folder): `realplay` a whole play in the real game to the end card, `lost` the three lines and the stars, `spots` stills of any place, `stress` the lost-finger hunt, `count4` the drawing count.
Rebuild the page: `python3 tools/testlink/build.py --toy w82`. The rest of the story: REPORT.md.
