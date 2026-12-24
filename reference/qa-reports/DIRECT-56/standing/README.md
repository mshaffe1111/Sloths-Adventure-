# Nothing stands on nothing (DIRECT-56, 12-23, 9:02 PM ET)
READ-1's three drawing faults of World 6 (8:33 PM), each cured in its painter. Commit b13f2663b42bff4167273ebe4a293e7e3075ae04 on World 6's join a605098607f834649a24c803a3618f23a46a5664.

| Fault | Cause | Cure |
|---|---|---|
| Roped stumps cut at the water line or hung in the gray with a sawn foot (6-1, 6-2, 6-5) | One painted post, two painters, neither knew the water | postInWater.ts: its wood goes on down and is gone 60 px under the top; both painters use it |
| Trunks end in a dark box before the earth (6-7 x 2,380 to 2,900) | The trunk pales from the water's height, also where it stands before earth that hangs lower | It pales where that earth ends, softly, and only if there is earth on both sides of it (clawRoot.ts earthFoot) |
| Hung roots end in a stub (6-7) | A slim bank in open water was closed with a round foot | It grows thin to a tip that hangs 36 px under the wood he meets (protoArt.ts rootTip) |
| Blocks in the second channel ended over its floor (READ-1's "piers", 6-7 x 11,150 to 12,300) | The planks are no bank, so the painter took the block for a hanging one | It goes down to the planks |

**What it touches,** read off all nine levels: posts in 6-1, 6-2 and 6-5, four trunks in 6-7, eleven hung roots and six blocks in 6-7. No other World 6 level.
**CHECKED:** postInWater.test.ts (three tests, one planted) and the painters' own tests, 159 of 160; the red is artUse, World 5 pictures, red on the join without this too. Draw check on 6-5 and 6-7: PASS. Every place looked at, both ways up. Frame time and the whole suite not run.
## Two more, at the lead's word: commit 8751697849dc1119e010eef0314df4747638c0f5, on b13f2663b
| Fault | Cause | Cure |
|---|---|---|
| 6-2's broken boards ended on a sawn end in the gray | The same as the stumps: the painter did not know the water | They run on along their own line and are gone 46 px under its top |
| 6-7 x 2,740: thin pale posts stood before the dark trunks and ended there in a straight cut | The boards' posts were drawn after the trunks; and every such post ended on a sawn edge on the turf | They are drawn before the trunks; their feet end behind blades of grass |

Only 6-2 (two boards) and 6-7 (30 posts, 14 under the channels) have these. Painters' tests 127 of 127, draw check on 6-2 and 6-7 PASS. Picture: posts-and-boards-before-and-after.jpg (left before, right after).

**Frame time of 6-7 on 8751697849dc1119e010eef0314df4747638c0f5,** ENG-W6MUD's roadwalk, start to door as the middle bot plays it (seed 2, 4,128 frames, every wheel turned, never put back), beside 4-3 on the same build; the bar is 1.2:

| | middle frame, 6-7 / 4-3 | slowest twentieth | worst single frame |
|---|---|---|---|
| upright | 22.0 / 23.5 ms = 0.94 | 0.87 | 94 ms, x 2,569 |
| sideways | 29.0 / 28.7 ms = 1.01 | 0.94 | 98 ms, x 3,906 (the start); 93 ms, x 3,122 |

ENG-W6MUD read 0.93 and 0.96 on bde669307, before these cures: one walk each on two machines, so the difference proves nothing either way. A first walk here was refused by the tool: it was recorded from a play that falls once.
