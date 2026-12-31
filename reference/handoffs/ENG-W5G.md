# ENG-W5G, turnover note (Wed 12-30)

**Where it stands:** 9-2 is in its real place on this branch, painted, with its words, its note and its own test (`src/game/directLevel92.test.ts`). **Read `reference/qa-reports/ENG-W92/OPEN.md` first.** REL-52 joins it to World 9's one tree (release-0.10.20); my World 9 lines have the shape of theirs (W9_MAP, FIRE_ROWS, OWN).

**9-2 is final: 78528b7a22 and two commits on it, c413d8ff20 and b93b5bb073** (12-29): the hop loop of floor 23 and the ring in the room of the jaws. Lock 99 of 99, draw check, tsc, its own tests are green; the whole list runs on REL-52's joined tree. After the release: the solid roof beside the cat (y 7135) gives a knock and dust when he butts it, no word (the lead). World 3's w3Tower and w3TowerDark never finished here.

**4-10, WHO'S HIGHER?** is the real 4-10 on this branch since 12-30, painted, on the one guardians' base 20061a4507: read `reference/qa-reports/ENG-W410/OPEN.md`. The lead played it on 12-30 and said yes; after DIRECT-65's cold read six points more (round two's end, what rings blows, the egg twice, words off her back, the chick after it: OPEN.md). **In the closed join ad3754b181 (12-30): 87727207cd, fa282dcc14, ae728d1411.** **FIRST COMMIT OF 12-31, on top of ad3754b181: bb25e11a6eafc50204276f1b77a95cbb11fa7386.** It cures a dead loop: who kept steering back on to her after a landing was thrown off every 0.35 s for good (190 s on the page, ENG-W6LIGHTS's lost hand). And Dot's lines of round two take turns (`Sky.speaks`, `full`).
**12-31, morning, asked by the lead: round two for a small hand.** Child and lost miss about ten times there and end with 2 hearts of 5 (one play each); aim: about five misses, three hearts. A PROPOSAL FIRST, then build. Measure with `node tools/testlink/guardreal.mjs <dist> 4-10 <out> who=child,lost ways=... fresh seed=1..4` (several plays: one number says nothing); a miss there is also every wind that blew without him, and costs nothing. With it, small (ENG-W5H): upright, as she gives in, her line lies 0.3 s over her own face while she still flies to her place (inside the lead's 0.5 s); say it 0.4 s later. **The lead, 12-30, 10:10 PM:** count by hearts, not misses; once round two is easier the test's bar goes back to "never over three" (WHAT SHE COSTS in whosHigher.test.ts: now two of 60 may lose four). And tell ENG-W5H in the morning: stubborn hands (always to her, always to the wind, to and fro, leaf held) belong in EVERY guardian's test (guardianFair).
Her collar is ART-W6's one iron band (0a5c01db14); `puppet.py` needs scipy since then; after it `npx tsx tools/art/w4-410/small.mts` (the story's pictures, she on her stone) and `tools/art/journal/pack.py`. ENG-W6MUD joins it from ONE commit on the base (its hash: the lead's and ENG-W6MUD's messages of 12-30; it is merged into this branch). On the join: `NOT_DIZZY` in bossArt.ts is {4, 10} here and {3, 10} there, both belong in it.

**Start here**
- `reference/qa-reports/ENG-W92/LEVEL.md`: the level, the seconds, what I do not trust. `WISHES.md`: for ART-W6 (1, 2, 3 may start; the lamp waits). Pictures in `level/`.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`, the level `src/game/direct/level92.ts`; tests `src/game/riseHeat.test.ts`, `riseRooms.test.ts`, `directLevel92.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> [--way ...] --hand sure|slow|child|never [--paint] [--easy] [--split] [--log]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts level normal 60 900` (its imports are absolute paths).

**Rulings that bind (the lead)**
- Nobody loses for mashing; the line is what feels best; help counts tries, in every room. Never more than two floors down. Hearts on Normal only, in the last chimney (and, if wanted, the timing place), for carelessness after the lesson; on Easy never. The glad cat as a cork stays exactly as it is.
- A flick ends every stop at once and is never lost, the newest one only.
- Black and flat holds, everywhere in World 9; what does not hold is cracked, thin, warm.
- Another question before a longer floor. A child under about 4:00, by smaller misses, not by easier answers.

**Learned on the last evening:** a hand that fails after 20 s without a new floor or hole (riseplay.mjs, riseHand.ts) found a second dead stop at once. The plays before it only had to finish, and help gets nearly everybody out in the end, so nobody saw it. Give every world's hand that alarm. And lay the state by hand (`lay` in riseRooms.test.ts), then ask it from every floor and column: a room is only as safe as the state nobody happened to play.
`riseplay` stops at 240 s of wall clock by itself: give child and slow `--cap 360`.

**Not run through here:** `w3Tower.test.ts` and `w3TowerDark.test.ts` (World 3's generator, longer than my 25 minutes a file; I touched nothing of it, and the lock shows its stages unchanged). No ear, child or phone has been at 9-2.

**Shared files I touched, small:** engine.ts (`room.land`, `room.far`, the kept flick), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts.
