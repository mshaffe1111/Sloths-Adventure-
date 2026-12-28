# ENG-W9FIRE: turnover (Sun 12-27, 9:24 PM ET)
Branch t-eng-w9fire. 9-4: 36332ea3d (`--toy w94p`): READ-2's READY, two cures, the star. 9-3, gray (`--toy w93`): 804b37d36. All of today is at the end of REPORT.md beside this.

**9-4:** the lead builds 36332ea3d for Matt. The end card has been seen (94-21). Start card, "Lamplight", journal line and card text are ready (REPORT.md, "9-4 READY FOR WORLD 9'S LIST" and after); not joined.
**9-3, waiting:** READ-2 on 804b37d36 (`--toy w93`), with everything the lead ordered on 12-27 at 7:01 and 7:03 PM. Then paint: ART-W6.
**Not registered:** 9-3 and 9-4 in `direct/world9.ts`. Not run on either: clipcheck, chunkcheck, a real phone.
**Paint for 9-3:** the list is `reference/design/v2/w9-3-paint.md`. **Paint wanted for 9-4 (ART-W6):** the Drake's eyes and claw, the lanterns by the way, the black claws in the sky at the start, the cut smoke.
**Tools:** `fireplay.mjs` says what cost each heart, and with `log` when each piece did what; the draw check on 9-4 needs `PERF_BOOT=/tools/engine/lampsboot.ts`.
**To play 9-3 by touch:** `python3 tools/testlink/build.py --toy w93`, then `node tools/testlink/fireplay.mjs w93 <out folder>/p who=child ways=upright stills=0.33 secs=240` (first word `easy` after the folder for Easy; who: child, late, never; ways: upright, sideways).
**9-4's join** lies ready as `9-4-join.patch` beside this, on 36332ea3d; only on the lead's word.
**The insect:** `stickPose.ts`, and `StickInsectPiece.look()`; ART-W6 wires the paint in stickInsectPiece.ts on 804b37d36: leave that file alone till they say so.
**The draw check on 9-3:** `tools/engine/canopyboot.ts` and `canopyspots.ts`.
