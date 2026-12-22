# DIRECT-56: 5-6 "No Tea, Thank You"

**STATE:** the level is laid whole (beats 1 to 9) and harder as it goes. Waiting on three pieces: hot tea and the pour over the second ride (ENG-W5G), the Butler's voice
and the timed hint (ENG-W5T).
**EXACT NEXT STEP:** merge them, set `HOT` (src/game/direct/level56.ts) to the row field, lay the pour on ride 2, add the two lines, then the bar below on that head.

## What changed
- `src/game/direct/level56.ts` (new): the level, data only. `src/game/directLevel56.test.ts` (new): its nine tests.
- `direct/registry.ts`, `protoStage.ts` (StagePlan, HAND_STAGES, its seconds: 5-6 was asking for five animal sheets it never draws), `stagePlan.ts` (its row).
- Words: `dotLinesData.ts` (11 rows `say.5-6.*`), `pokeyJournal.ts`, `components/stageClue.ts`, `finds.ts` (the pin's hint). Gone: `way.5-6` and its row in `wayside.ts`.
- Old 5-6 pinned by id, re-found: `bufferedJump.test.ts` (no stage lays a web now, so the engine's own web zone is laid on a floor), `stageSheets.test.ts` (the web rule asked of 5-8
  as if it were no climb), `stageQuality.test.ts` (its 0.10.7 row kept in ROWS_0107). `reachMemo.test.ts` passes as it is.

## Harder as it goes (HARDER.txt)
See the numbers in logs/ and the lead's table in the messages of 11:07 and 11:18 AM. Tools: `tools/tries56.ts` (tries lost, by bot and place), `tools/plain56.ts` (plain runs),
`tools/window56.ts` (each dash's safe starts), `tools/drawer56.ts` (the drawer between pours), `tools/hop56.ts` (the hop by how long the thumb stays down).

## Found, not mine
- `sfxGame.test.ts` "twelve puzzle sounds": the event 'roll' has no sound of its own. RED on ENG-W5G 28e1a4fef too.
- `artUse.test.ts`: `doilyLong` and w10b `crate` (ENG-W5G's stand-ins) are drawn but still on the allow-list. RED on ENG-W5G 28e1a4fef too.
- A ground step under about 220 px wide with a drop beside it is painted as a sawn-off trunk (the engine's art). My ledges are 230 px.
- A square hole shows at the foot of some steps (ENG-STEPFOOT's).
- A bot that lets go of the jump early falls at every gap of 150 px or more; a held thumb opens the leaf and lands (logs/hop-window.txt). For ENG-BOTS2.
