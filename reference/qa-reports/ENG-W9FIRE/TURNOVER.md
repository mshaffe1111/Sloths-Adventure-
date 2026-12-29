# ENG-W9FIRE: turnover (Sun 12-27, 10:29 PM ET)
Branch t-eng-w9fire, on release 0.10.29. The hash for both levels is d1f32c53f (`--toy w94p`, `--toy w93p`). The end of REPORT.md beside this says what was checked on it.

**Open, in this order:**
1. 9-3: READ-2 on this hash (their NOT YET was on 19b9da60f). The rock under the first flag is its own mirror image (w9Paint.ts, ENG-W6LEAF's).
2. 9-4: a table's near legs are half see-through at the edge of the light (`legs()` in lampRoadPiece.ts): a black shape of the leg under them. The end: 3.8 s of still thumb, wanted 3.5.
3. The toy page's check: main has a new one (toyblank.mjs, blanks.mjs); not looked at yet whether it watches a whole play, and names every missing picture. Then tell the lead, for ENG-W5D, ENG-W6LEAF, ENG-W5G.
4. 9-4's join, only on the lead's word: `9-4-join.patch` lies on 6a97c5c77. On this hash five files clash (level94.ts, helpVoice.test.ts, stageBackdrops.ts and its test, stagePlan.ts): lay it again by hand. On 6a97c5c77 the joined tree passed build, chunkcheck, artcheck, clipcheck. ART-W6's last pieces for 9-4 first.
5. The whole test list to its end: three parts, each its own two hours.

**Paint for 9-3:** the list is `reference/design/v2/w9-3-paint.md`. **Paint wanted for 9-4 (ART-W6):** the Drake's eyes and claw, the lanterns by the way, the black claws in the sky at the start, the cut smoke.
**Tools:** `fireplay.mjs` says what cost each heart, and with `log` when each piece did what; the draw check on 9-4 needs `PERF_BOOT=/tools/engine/lampsboot.ts`.
**To play 9-3 by touch:** `python3 tools/testlink/build.py --toy w93`, then `node tools/testlink/fireplay.mjs w93 <out folder>/p who=child ways=upright stills=0.33 secs=240` (first word `easy` after the folder for Easy; who: child, late, never; ways: upright, sideways).
**The draw check on 9-3:** `tools/engine/canopyboot.ts` and `canopyspots.ts`.
