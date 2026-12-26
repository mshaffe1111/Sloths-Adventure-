# DIRECT-53: 5-3 "Not One Crumb"

**STATE:** laid, played and looked at on ENG-W5JOIN's J3 (d5867ccb2). The lead played it both ways: yes, as a preview for Matt's link. NOT FINAL: three
faults in the pieces are with ENG-W5D (below), and the bar runs once more, whole, on the head that carries its hash.
**EXACT NEXT STEP:** merge ENG-W5D's hash into t-direct-53, run w5RealReach and tools/held-thumb.mjs, then the bar, then send the lead the final hash.

## What he plays (31,007 px, about 2 min 20 s for the grown-up bot)
1 the carving and the vine. 2 the card, the first sniff, sugar steps, the hill, the snail's hollow. 3 jellies. 4 cookies, and cookies over jelly: the accident that
throws him up. 5 beetles as steps over a drop, cream at the edge; THE BRAVE WAY over it (a bough, three crumbling shelves, a stump with the best find). 6 the stump
among crumbs, then jelly stairs. 7 THE TURN: let it break, twice; then three cookies with nothing under them. 8 the climb. 9 the icing slide and the ribbon.
The first third teaches: a miss lands on a low cloth and costs the climb. From beat 5 a drop is a drop on Normal (one heart, back on the ledge he left). On Easy every
drop has a floor under it. Gold light all the way.

## HARDER (Matt, 12-22), before and after
| | first version | now | asked |
|---|---|---|---|
| straight running (levelcost, the adult's cleanest play) | 87 s, 58% | 15 s, 11% | under 15% |
| tries lost, kid, Normal, median of seeds 1 to 12 | 0 | 2.5 (0 to 5) | 2 to 3 |
| tries lost, adult, the same | 0 | 1 (0 to 3) | 1 |
| plays that reached the door with nobody carried | all | 24 of 24 | all |

**Runs over 700 px still there:** 746 px over the bridge of three jellies (every play); 805 px round the second cookies (6 of 12 plays); the slide and the ribbon home
(2,784 px, the easy way out). The lead has said yes to the first two.
**Where tries are lost** (kid and adult): the cookie run over nothing, x 20970 to 21315, 72% of the way: 10 tries in 24 plays, 4.7 s after the flag or the ledge he is put back
on. Then the shells over the drop (x 10359), the platter's shells (x 22259, 23432) and the last edges of the climb (x 27111). No spot holds half of a bot's tries.
The middle and the expert bot lose most on the climb's two shells and on the cream's edge.
THE NUMBERS COME FROM levelcost on J3, seeds 1 to 12. Easy is not measured on this layout yet: it is in the final bar.

## The old 5-3's tests, gone with it (ruling A), and where each rule lives on
| test | rule | lives on |
|---|---|---|
| w5Order "the first orchid is alone on clear grass" | a first orchid is taught | NOWHERE until 5-7's own test: orchids stand first there now |
| w5Order "a row of orchids crossed with plain jumps" | rows are crossable | w5QA6's single orchid (hop, cup, shut), on 5-7 and 5-9; a ROW is untested |
| w5Order "waiting at a row its first orchid is in view" | he sees the next one | NOWHERE for a row |
| w5QA6 "5-3's first row: a running hop" | crossing on the beat | NOWHERE for a row |
| w5Stages "the closing orchids: a harvest" | closing sooner as it goes on | NOWHERE |
| w5Sway.test.ts, whole | Matt's swaying orchid (10-31) is crossed by waiting | NOWHERE: that bloom stands in no stage now |
What a single orchid does (holds him, gives its petals, shivers, shuts; Dot's ring on it; no silk while he waits) is tested on 5-7 and 5-9 now.
**For the lead:** Matt's swaying orchid has left the game with the old 5-3. And gen2/worlds/w5.ts still says 5-3 teaches the orchid; I left it for whoever lays 5-7 and 5-9.

## Found, not mine
1. **OPEN, ENG-W5D: after a sniff, a thumb still held is lost** (src/game/engine.ts:11842). Pokey stands still until the child lifts and presses again. tools/held-thumb.mjs
   shows it with a real held touch; logs/held-thumb-after-sniff.log.
2. **OPEN, ENG-W5D: w5RealReach is red on 5-3**: the reach player cannot stand on a cookie until it breaks (src/game/realReach.ts). logs/w5RealReach-5-3.log. The test stands as it was.
3. **OPEN, ENG-W5D: a far thing's foot hangs in the air over a real drop** (farFoot, src/game/w5Feast.ts:356). stills/fault-foot-in-a-drop-upright.jpg.
4. The recesses' back walls are flat boxes with a hard edge (the lead's note, with ENG-W5D).
5. The bots' rescue could set a bot inside a block: ENG-BOTS2 has cured it, in the next join.
6. Sugar, cookie, fork and spoon are stand-in pictures: the painter's.

## Moved from the brief, with the lead's yes
"It's a whole country of cake." on top of the first hill; "They just had one. Just one." at the first shell, so Dot's cream line is in time for the first cream (moved again at 11:52 AM
after the page showed the cream line late); way.5-3 at 85%, the narrator's; "Not one crumb." as he slides off the cake.
