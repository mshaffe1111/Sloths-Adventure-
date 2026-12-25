# ENG-W5G, turnover note (Fri 12-25, 5:25 PM ET)

**Where it stands:** 9-2 Rising Heat, gray sketch, second pass, is done and pushed on `t-eng-w5g`. The game code is commit adab8696bd31feebfda3502e704262d22c57c4e4; this note is the only thing after it. No pull request. Nothing is half done, nothing uncommitted, no program running.

**Next, not mine:** SCOUT-W7 reads 9-2 cold tomorrow, first thing; then Matt's page. Ask SCOUT-W7: did they see that two holes in one line is the idea, and do the stops annoy?

**Next, mine, when the cold read is in:** its send-backs. Later the real level: at least 2:00, by new chimneys with an idea of their own, never by more floors (the lead).

**Start here**
- `reference/qa-reports/ENG-W92/REPORT.md`: the rule, the level, what I do not trust, what was checked. Pictures beside it.
- Rules `src/game/riseHeat.ts`; the piece `src/game/pieces/risePiece.ts`; the look `src/game/riseArt.ts`; the layout `src/game/direct/riseHarness.ts`; tests `src/game/riseHeat.test.ts`.
- Page: `python3 tools/testlink/build.py --toy w92`. Finger: `node tools/testlink/riseplay.mjs <dir> --hand sure|late|child|never [--easy] [--eager]`. Hands that see nothing: `reference/qa-reports/ENG-W92/blind.mts <way> <normal|easy> <how many> <cap s>`.

**Rulings that bind (the lead, 12-25)**
- Nobody loses for mashing; the line is what feels best. Help after three short lifts.
- The first answer lies before his feet. The ocelot frowns only while stuck, and at the end sits down by himself in the hole he hated.
- A flick ends every stop at once and is never lost; the newest one only.
- Never more than two floors down. No storey where hopping beside is always quicker, the first two excepted. He sees the high roof before his first hole.

**Not run on this branch:** the full suite, the lock, the draw check. No ear, child or phone has been at it.

**Shared files I touched, small:** engine.ts (ENG-W5D's `room.land`; the kept flick in stepTravel), lookAlong.ts (`keeps`, `quick`), lay.ts, stageGenerator.ts, heatArt.ts (`drawStoryPose`), realPlay.ts (a kept flick for the test input). Whoever merges ENG-W5D and this branch meets the same `room.land` lines twice, word for word.
