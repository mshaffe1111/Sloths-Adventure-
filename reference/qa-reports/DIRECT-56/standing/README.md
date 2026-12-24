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
**Not changed:** the broken boards slung between 6-2's stumps still show a cut end in the gray.
