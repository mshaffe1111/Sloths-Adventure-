# ENG-W5H: turnover (Sat 12-26)

**State:** 9-5 stands whole on t-eng-w5h: seven walls, four roads, both settings, gray (`9-56`) and paint (`9-57`); page `--toy w95l`. All about it: `reference/qa-reports/ENG-W5H/9-5/REPORT.md`, its first part.
**Next step:** SCOUT-W7's cold read; then the join to World 9's list (`direct/world9.ts`, on t-eng-w9fire) as 9-5.
- Level `src/game/direct/level95.ts`; roads `src/game/plateRoad.ts`; piece `src/game/pieces/flipPiece.ts`; tests `src/game/plateRoad.test.ts`, `flipStep.test.ts`.
- Played whole: with no screen `npx tsx tools/engine/play95.ts 300 child [easy]` (a second a play); by touches `node tools/testlink/w95whole.mjs <out> [--child] [--easy]`. One hand for both: `tools/engine/hand95.ts`.
- One play in 300 found the real faults (he beside the boulder on one plate). Run hundreds, and trace each that does not come home.

# Before it: the sketch (Fri 12-25, 5:41 PM ET)

**State:** 9-5 Lava Steps in gray is done and proven: **3b4a96d06c0de37e3c25c3313de4a6e4f1251b51** on t-eng-w5h (base main f4ea3b3b5). The lead takes it, or 6d8215301 (the last one SCOUT-W7 has played, YES), for Matt's page tonight.
**In paint too:** ART-W6's 4ffacfb83 and 7bcfe09aa are joined on this branch (their page is `--toy w95p`, stage 9-97; my 9-95 stays gray). A step that holds him has its foot when it is red too. Play it: `w95play.mjs <out> --toy w95p`. Not run on the paint: drawcheck, a phone. Seen: a thin upright seam in the lava, sideways, about every 507 px (told ART-W6).
**Next step:** the lead reads `reference/design/v2/w9-5-plan.md` (five questions at its foot). Then lay the real 9-5 in gray on World 9's ground.

## Where things are
- The sketch, all numbers, what I don't trust: `reference/qa-reports/ENG-W5H/9-5/REPORT.md`. Build: `python3 tools/testlink/build.py --toy w95`. Play it by touch: `node tools/testlink/w95play.mjs <out> --thumb good|late|child|never [--easy] [--only upright|sideways] [--shots]`; two at a time at most, more starve the browser. All thumbs take about 7 minutes.
- Rule `src/game/flipStep.ts`, piece `src/game/pieces/flipPiece.ts`, walls `src/game/direct/lavaHarness.ts`, proofs `src/game/flipStep.test.ts`.
- Tools: `tools/engine/flipwall.mjs` (SCOUT-W7's, one boulder), `flipwall2.mjs` (two), `flipkids.ts` (model hands).
- Engine, small: `FocusBox.close` and `band` (bossCamera.ts, engine.ts, stagePiece.types.ts, cameraFollow.ts). Nobody else asks for them.

## Open
- Not seen by SCOUT-W7: wall 5's two steps with a foot (3b4a96d06). Not played by them: sideways, Easy.
- ART-W6 paints the six walls; told on 12-25 what moved up to 3b4a96d06, the foot too. Asked of them: a pose for the head shake.
- SCOUT-W7 would bring the stone after the 2nd miss; the lead ruled the 3rd and 5th. Counted: REPORT.md.

## Worth knowing
- One play of a model hand is luck: compare settings over thousands (flipkids' way), never by one run on the page.
- Any change to a wall or a time goes through the test's search first: from every coloring, stuck 0.
- World 5's part of this lane is closed; its reports stand in `reference/qa-reports/ENG-W5H/`.
