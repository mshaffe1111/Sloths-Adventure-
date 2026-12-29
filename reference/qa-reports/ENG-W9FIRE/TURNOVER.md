# ENG-W9FIRE: turnover (Mon 12-28, 8:20 PM ET)
Branch t-eng-w9fire. The newest commit holds both levels (`--toy w94p`, `--toy w93p`). The end of REPORT.md beside this says what was checked on it.

**Open, in this order (tomorrow, Tue 12-29):**
1. The two red tests, named at the end of REPORT.md; first the 24 px hop at 0.16 s on the built page (`ducktime.mjs w94p`).
2. The sweep of slips on the built page (`presstime.mjs w93p`), READ-1's hand timed (125 to 140 s), both levels by touch.
3. The join (`w9-join.patch`), pace and petals; then the final hash: whole list, lock against main, draw checks 9-58 and 9-55, and "final" to the lead.
4. REL-52 has the sky list, the zones' kind, the count of vine levels and liftAgain. ENG-W5D builds on `quickDown`.

**Paint for 9-3:** the list is `reference/design/v2/w9-3-paint.md`. **Paint wanted for 9-4 (ART-W6):** the Drake's eyes and claw, the lanterns by the way, the black claws in the sky at the start, the cut smoke.
**Tools:** `fireplay.mjs` says what cost each heart, and with `log` when each piece did what; the draw check on 9-4 needs `PERF_BOOT=/tools/engine/lampsboot.ts`.
**To play 9-3 by touch:** `python3 tools/testlink/build.py --toy w93`, then `node tools/testlink/fireplay.mjs w93 <out folder>/p who=child ways=upright stills=0.33 secs=240` (first word `easy` after the folder for Easy; who: child, late, never; ways: upright, sideways).
**The draw check on 9-3:** `tools/engine/canopyboot.ts` and `canopyspots.ts`.
