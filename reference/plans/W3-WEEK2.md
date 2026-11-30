# World 3, re-planned from counts (11-30, R-165.627): this week makes the pieces, next week runs 2-hour levels

Written by the lead 11-30 from today's audit (AUDIT-W3-c1 t-audit-w3c1 b458fce3b, AUDIT-W3-c2 t-audit-w3c2 293f1a745: every level rolled on
the landed line t-eng-w3 0060fbd26, 8 seeds x both settings) and the roadmap's hours. It replaces W3-WEEK.md (11-28), whose two levels a
day were never hit: every date on it through 11-30 was missed.

## What the counts said (11-30 morning)
- No World 3 level from 3-2 to 3-9 rolls clean (0/16 each). They are first blocked by the SAME missing World 3 level pieces, not by
  level work: the floating ledge f and bounce ledge b (R-165.629), rising/falling climbs and ground (R-165.630), find sockets and the
  lure, spore, fern-hide, ocelot-ground bricks (R-165.505), and the teach lines in the data (R-165.632).
- Then engine chains: 3-4 the moonlight stair (R-165.503) + rising tower bricks (R-165.504) + the moonflower art (R-165.507); 3-5 and
  3-8 the thorn vine (R-165.514), 3-8 the sleepers (R-165.510, after the vine); 3-6 and 3-9 the light (R-165.508), 3-9 the Great Ring
  (R-165.511, after the light); 3-7 the singing ferns (R-165.509) and its find's art (the Golden Fiddlehead).
- R1 clean is not READY for 3-6, 3-7, 3-9: their signature is played by the bots (R6), not asked by the code.

## The lanes (cap 4; 5 on 11-30 only, R-165.631)
| Lane | Job |
|---|---|
| K1 kit | 3-1 to READY, then each level's own kit (its row, its lines, its own bricks) in the order below |
| K2 kit | 3-2 to READY, then the next level's kit |
| K3 World 3 bricks | the shared level bricks, built once for the world (R-165.629, .630, .505, .504's shared down ground and bounce) |
| E engine | one piece at a time in chain order: the 3-1 look + glowworm sky (R-165.634) -> the vine -> the light -> the sleepers -> the ferns -> the Great Ring -> the moonflower draw |
| B build (when a level is READY) | the 2-hour clock; it takes a kit lane's slot for its 2 hours |
Tails (gates of a frozen head, looks, audits) are not lanes. Every landing re-rolls the audit (go.sh, about 100 s for four levels).

## Dates (each is a landed hash or a link to Matt, not a plan)
| Day (ET) | READY (kit) | BUILT in 2:00 + on Matt's test link | Pieces landed (engine + shared bricks) |
|---|---|---|---|
| Mon 11-30 | 3-1 (about 6 PM) | 3-1 by 9 PM | the moonlight stair; thorn shelves; World 3 bounce + climbs; 3-1's look fixes |
| Tue 12-01 | 3-2 | 3-2 | the glowworm sky; the floating ledge with its sockets; the lure toys' frozen row |
| Wed 12-02 | 3-3 (spore + lure level bricks, R-165.593) | 3-3 | the thorn vine (R-165.514); the shared down ground + bounce |
| Thu 12-03 | 3-5; 3-4 (rising tower bricks + moonflower art) | 3-5 | the light (R-165.508); the moonflower draw |
| Fri 12-04 | 3-6 | 3-4 | the sleepers (R-165.510); the ferns (R-165.509) + the fiddlehead art |
| Mon 12-07 | 3-7 | 3-6, 3-7 | the Great Ring (R-165.511) |
| Tue 12-08 | 3-8, 3-9 | 3-8, 3-9: WORLD 3 DONE | |
NEXT WEEK IS THE 2-HOUR WEEK: from Mon 12-07 every World 3 level left has every piece landed before its clock starts, so the build lane
only assembles. World 4 is set up the same way during 12-03..12-08: its designs (the two-lens pitch round), then its audit on the line,
then its pieces numbered and queued, so World 4's levels run at 2 hours from 12-09.

## When a date drifts (standing moves, the same hour)
1. A shared brick late: every level it gates waits; the build lane takes the next READY level. A level is never patched around a
   shared brick (one-offs stay in a level's data; repeats go in the world's bricks or the engine).
2. A box stuck: replaced at its line from its EXACT NEXT STEP; two boxes lost to the same cause get an xhigh box on that cause only.
3. Gates run long: more tails on the same frozen head.
4. A clock over 2:00: the clock sheet names the phase; that phase's fix is the next retro rule, the same day (level.md).
5. The weekly limit (resets Wed 2:00 AM ET): tails cut to the minimum first, never a lane's gates.

## Measured, every level (LEVEL-LOG.md)
Boxes, helper-hours and dollars per level, split into pieces ahead / kit / build / gates; the build's clock against 2:00. The goal the
log must show: each level's kit and build faster than the one before, at the same bar.
