# ENG-W9FIRE: turnover (Tue 12-29, 11 AM ET)
Branch t-eng-w9fire. The newest commit holds both levels (`--toy w94p`, `--toy w93p`). The end of REPORT.md beside this says what was checked on it.

**Open, in this order:**
1. FINAL is the newest commit (after bae87d046 only the heart from her changed; there: lock 102 of 102, no red of mine). REL-52 takes it when the lead has played it; the whole list runs on their joined tree.
2. READ-1 and READ-2 read it: the rows (READ-1's blind thumb, their own hand timed), the 24 px hop (READ-2: hit at 0.16 s; not reproduced here). The lead plays it.
3. Settled by the lead: 9-3 stays 146 to 148 s long; the heart from her after a whole row stays; two of 40 blind on their last life is accepted.
4. REL-52 has the sky list, the zones' kind, the count of vine levels and liftAgain. ENG-W5D builds on `quickDown`.

**Paint for 9-3:** the list is `reference/design/v2/w9-3-paint.md`. **Paint wanted for 9-4 (ART-W6):** the Drake's eyes and claw, the lanterns by the way, the black claws in the sky at the start, the cut smoke.
**Tools:** `fireplay.mjs` says what cost each heart, and with `log` when each piece did what; the draw check on 9-4 needs `PERF_BOOT=/tools/engine/lampsboot.ts`.
**To play 9-3 by touch:** `python3 tools/testlink/build.py --toy w93`, then `node tools/testlink/fireplay.mjs w93 <out folder>/p who=child ways=upright stills=0.33 secs=240` (first word `easy` after the folder for Easy; who: child, late, never; ways: upright, sideways).
**The draw check on 9-3:** `tools/engine/canopyboot.ts` and `canopyspots.ts`.
