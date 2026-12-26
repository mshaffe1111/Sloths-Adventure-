# 8-4 "Lights Out": turnover (DIRECT-68, Sat 12-26, 4:12 PM)
**Joined into World 8's common tree by ENG-W6MUD: 9433c005b (carried on t-eng-w6mud).** The last commit of 8-4's own is 954240ea93ecca99e62cc676e76906f21d777d9e. Branch t-direct-68 holds it, with this note and the stills. READ-2: YES on Normal (822ba845c) and Easy (6cb07219f), both ways up. What it is and why: `w8-4-level.md`.

## Not done, worst first
1. **`stageQuality.test.ts` whole on 954240ea9**: stopped here, ENG-W6MUD runs it on the joined tree. The numbers it asks of 8-4: quick 124.4 s (95 or more), ordinary 126.3 s (125 or more). The second is close.
2. **The 222 gen2 test files**, on 6cb07219f: 92 passed, 11 were cut off at 4 minutes without a result (chaseLay.test.ts, dark.test.ts, darkBots.test.ts, darkBotsCatch.test.ts, darkBotsLip.test.ts, flagClear.test.ts, game.test.ts, graph.test.ts, hazardAsks.test.ts, judgedDrop.test.ts, lureBots.test.ts), 119 were not run. The release's full run covers them.
3. **drawcheck, clipcheck and the speed walk** passed on 6cb07219f (DIRECT-64: 0.61 of 4-3 upright, 0.55 sideways); not run again with the four slim trees and the slower arch.
4. **The recorded roads** (`qa-reports/DIRECT-84/road/8-4.json`, and DIRECT-64's) fit the level as it was before 954240ea9: the times at the tree and over the arch have changed. Record them again before the next speed walk (DIRECT-64's road84.mts.txt).
5. After the release: Easy sets the slow hand back as often as Normal (about 3 a play). No child has met the cold one in the dark.
6. Small, from READ-2: sideways the next flower sometimes stands behind the lives sign or the progress board.

## Tight numbers: look here before you change a time
- 3.9 s with nothing to do at the great tree, 4 is the most (`homeFlowers.ts` BED); ordinary 126.3 s, 125 is the least (`HOME.arch`, `ARCH.holds`).

## Done on 12-26
- **The jar was missing in the game itself**: `PartSheet.cut` cut parts out of a picture that was not in yet (`partSheet.test.ts`).
- **On Normal Dot taught nothing in the game itself**: a piece's `host.tip` line needs its words in `dotTips.ts` FIRST_OF. `w8Says.test.ts` holds it for all of World 8 (`teaches()`). "One light left!" goes as a warning. The words for him who is lost are true where he stands.
- **Lights out happens** at the great tree; the arch is slower, with a look of 3 s from its top.
- **The end card**: both halves of the line sideways; the dark jar's own picture (`StageClue.pic`).
- **Four landings hung on air**: each has a slim tree of its own; `heldUp.ts` reads the wood from `woodOf`.
- **The safe start** over soft water, one rule with ENG-W6HERD's. **The pace test** has 8-4's own hand (`tools/difficulty/homeHand.ts`) and a reader (`wayMovers.ts` homeFlowers).

## What this taught (for the next builder)
- **A toy page is not the game.** It has its pictures built in, shows every line, and has no other lines to compete with. The jar, the silent Dot and the crowded-out warning could be seen only in the game itself.
- **Read the card, not what was sent to it**: `homeplay.mjs --game` counts a line of Dot's only when it stands on the screen.
- **Run handMadePace, stageQuality, heldUp and realPlay on the FIRST playable day**: a level no bot can read needs its own hand there, and those four asked 8-4 for changes on its last afternoon.
