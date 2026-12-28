# ENG-W9FIRE: turnover (Mon 12-28, 5:35 PM ET)
Branch t-eng-w9fire. The newest commit holds both levels (`--toy w94p`, `--toy w93p`). The end of REPORT.md beside this says what was checked on it.

**Open, in this order:**
1. The whole test list to its end, the lock, the draw checks (9-55 with lampsboot, 9-58 with canopyboot) on the newest hash.
2. The join: `w9-join.patch` lies on it. REL-52 has the sky list, the zones' kind and the count of vine levels.
3. The quick pull down for the whole game is ENG-W5D's; they build on `quickDown` (pullThumb.ts, engine.ts).
4. 9-4: a table's near legs are half see-through at the edge of the light. The black bar in the first second is caught (`93-black-at-start.jpg`): the ground, as its painted sheets come in; the lead leaves it.

**Paint for 9-3:** the list is `reference/design/v2/w9-3-paint.md`. **Paint wanted for 9-4 (ART-W6):** the Drake's eyes and claw, the lanterns by the way, the black claws in the sky at the start, the cut smoke.
**Tools:** `fireplay.mjs` says what cost each heart, and with `log` when each piece did what; the draw check on 9-4 needs `PERF_BOOT=/tools/engine/lampsboot.ts`.
**To play 9-3 by touch:** `python3 tools/testlink/build.py --toy w93`, then `node tools/testlink/fireplay.mjs w93 <out folder>/p who=child ways=upright stills=0.33 secs=240` (first word `easy` after the folder for Easy; who: child, late, never; ways: upright, sideways).
**The draw check on 9-3:** `tools/engine/canopyboot.ts` and `canopyspots.ts`.
