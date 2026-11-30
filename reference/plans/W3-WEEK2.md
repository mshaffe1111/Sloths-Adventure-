# World 3, re-planned from counts (11-30, R-165.627): this week makes the pieces, next week runs 2-hour levels

Written by the lead 11-30 from today's audit (AUDIT-W3-c1 t-audit-w3c1 b458fce3b, AUDIT-W3-c2 t-audit-w3c2 293f1a745: every level rolled on
the landed line t-eng-w3 0060fbd26, 8 seeds x both settings) and the roadmap's hours. It replaces W3-WEEK.md (11-28), whose two levels a
day were never hit: every date on it through 11-30 was missed. Revised the same morning after an advisor check (the first draft gave one
engine lane more hours than a day holds).

## What the counts said (11-30 morning)
- No World 3 level from 3-2 to 3-9 rolls clean (0/16 each). They are first blocked by the SAME missing World 3 level pieces, not by
  level work: the floating ledge f and bounce ledge b (R-165.629), rising/falling climbs and ground (R-165.630), find sockets and the
  lure, spore, fern-hide, ocelot-ground bricks (R-165.505), the teach lines in the data (R-165.632).
- Then engine chains: 3-4 the moonlight stair (R-165.503) + rising tower bricks (R-165.504) + the moonflower draw and art (R-165.507);
  3-5 and 3-8 the thorn vine (R-165.514), 3-8 the sleepers (R-165.510, after the vine); 3-6 and 3-9 the light (R-165.508), 3-9 the
  Great Ring (R-165.511, after the light); 3-7 the singing ferns (R-165.509) and its find's art (the Golden Fiddlehead).
- R1 clean is not READY for 3-6, 3-7, 3-9: their signature is played by the bots (R6), not asked by the code.

## Capacity (the assumption every date rests on)
- About 100 helper-hours remain for World 3: engine about 38 h (the look + sky 5, vine 5, light 6, sleepers 7, ferns 3, Great Ring 4,
  moonflower draw about 3, plus 60-90 min of gates per landing), kit about 50 h (R-165.505 10, .629/.630 about 5 left, .504 8, .632 4,
  each level's own kit about 3 x 7), art about 3 h, builds 2 h x 8.
- Lanes: the cap is 4 (R-165.547; 5 was today only, R-165.631): K1 kit, K2 kit, K3 World 3 bricks, E engine (ONE engine lane). A
  build takes a kit slot for its 2 hours. A lane does about 10 helper-hours on a full working day (boxes back to back); the working
  day is Matt's to set.
- The weekly limit is at 'warning' until it resets Wed 12-02 2:00 AM ET: Tuesday runs under it.
- MEASURED so far: none of these hours past Tuesday; every date from Wednesday is re-dated from LEVEL-LOG after 3-2 is built.
- A SECOND engine lane would buy the engine chain in 2 days instead of 4 (World 3 done Mon 12-07). MATT 11-30 (R-165.635): 'Keep the
  cap at 4'. So one engine lane from 12-01, and World 3 done Wed 12-09.

## The lanes
| Lane | Job |
|---|---|
| K1 kit | 3-1 to READY, then 3-3, 3-5, 3-6, 3-8 (each level's own row, lines, own bricks) |
| K2 kit | 3-2 to READY, then 3-4, 3-7, 3-9 |
| K3 World 3 bricks | the shared level bricks, built once for the world: f/b + sockets (.629), climbs and rising ground (.630), R-165.505's lure/spore/fern-hide/ocelot ground, R-165.504's rising tower bricks and the shared down ground + bounce |
| E engine | one piece at a time, chain order: the 3-1 look + glowworm sky (.634) -> the vine (.514) -> the light (.508) -> the sleepers (.510) -> the moonflower draw (.503/.507) -> the ferns (.509) -> the Great Ring (.511) |
| ART (a box in the Hugging Face environment, rides a free kit slot, Tue 12-01) | R-165.507: the moonflowers x3 (bud, open, droop) + the beam (3-4), the puffball (3-3); the Golden Fiddlehead (3-7); inventory first, Hugging Face only where it has none; logged in HF-SPEND.md (balance about $50; about $10 kept in reserve) |
Tails (gates of a frozen head, looks, audits) are not lanes. Every landing re-rolls the audit (go.sh, about 100 s for four levels).

## Dates (each is a landed hash or a link to Matt; at cap 4, one engine lane)
| Day (ET) | READY (kit) | BUILT in 2:00 + on Matt's test link | Engine landed (E) | Shared bricks / art landed (K3, ART) |
|---|---|---|---|---|
| Mon 11-30 | 3-1 (about 6 PM) | 3-1 by 9 PM | the moonlight stair; thorn shelves; the look fixes 1-4 | bounce + climbs; the floating ledge + the toys' frozen row |
| Tue 12-01 | 3-2 | 3-2 | the glowworm sky; the vine (evening) | lure + spore + ocelot-ground bricks; the art batch |
| Wed 12-02 | 3-3 | 3-3 | the light (evening) | shared down ground + bounce; rising tower bricks begin |
| Thu 12-03 | 3-5 | 3-5 | the sleepers (evening) | rising tower bricks; fern hide; finds sockets |
| Fri 12-04 | 3-4 | | the moonflower draw (morning); the ferns (evening) | |
| Mon 12-07 | 3-6, 3-7 | 3-4, 3-6 | the Great Ring | |
| Tue 12-08 | 3-8 | 3-7, 3-8 | | |
| Wed 12-09 | 3-9 | 3-9: WORLD 3 DONE | | |
NEXT WEEK IS THE 2-HOUR WEEK: from Mon 12-07 every World 3 level left has its pieces landed before its clock starts, so the build lane
only assembles. World 4 gets NO date yet: its designs start when a kit lane frees (about Thu 12-03), then its audit on the line, and
World 4's dates come from that audit, the way these came from today's.

## Checkpoints for tonight (CI #90: every prerequisite of 3-1's build, with its state)
- BASE: t-eng-w3 with the thorn beds, flag fallback, clock (LANDED 0060fbd26) + the look fixes and glowworm sky (ENG-W3LOOK-a: first sky
  stills by 2 PM, FROZEN by 4 PM) + the moonlight stair and thorn shelves (landing today; not needed by 3-1 but on the line).
- KIT: KIT-W3a-ac: beats 2 and 3 laid as the design asks (wrong bricks today: stone hops for the glowing caps; roots for the soft
  shelves), the 8 dark-test reds of its own, READY-31.md (by 5 PM).
- ART: the glowing fungus cap for beat 3 (does a lit cap brick with art exist? KIT-W3a-ac answers in step 2); the sky's lights.
- LINES: all three laid with their distances (DONE, w3Teach31 3/3); a still of each teach card ON SCREEN (owed: TAIL-31-a's frames
  did not draw the card).
- BOTS: castBots x40 on 3-1 (TAIL-31-b, running).
Any checkpoint that slips moves 9 PM the same hour, told to Matt.

## When a date drifts (standing moves, the same hour)
1. A shared brick late: every level it gates waits; the build lane takes the next READY level. A level is never patched around a
   shared brick (one-offs stay in a level's data; repeats go in the world's bricks or the engine).
2. A box stuck: replaced at its line from its EXACT NEXT STEP; two boxes lost to the same cause get an xhigh box on that cause only.
3. Gates run long: more tails on the same frozen head.
4. A clock over 2:00: the clock sheet names the phase; that phase's fix is the next retro rule, the same day (level.md).
5. The weekly limit: tails cut to the minimum first, never a lane's gates; if Matt reports 90%, the order lanes stop in is ART, K3,
   K2, K1, E (the engine chain is the long pole; it stops last).

## Measured, every level (LEVEL-LOG.md)
Boxes, helper-hours and dollars per level, split into pieces ahead / kit / build / gates; the build's clock against 2:00. The goal the
log must show: each level's kit and build faster than the one before, at the same bar.
