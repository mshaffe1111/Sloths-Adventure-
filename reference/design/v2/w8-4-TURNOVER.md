# 8-4 "Lights Out": turnover (DIRECT-68, Sat 12-26, 2:23 PM)
**Branch t-direct-68. Game code at 6cb07219fed84f71f11bcb1151d0fd95dd357d01**; it holds main b1670be5f (0.10.26) and World 8's common tree 1556e947f. READ-2 played 822ba845c card to card both ways up: YES. What it is and why: `w8-4-level.md`.

## Not done, worst first
1. **The whole suite on 6cb07219f**: started 2:20 PM, six parts; the lead has the result when it is through.
2. **drawcheck, clipcheck, paintcheck**: no result for 8-4 yet (a drawcheck beside the suite ran the machine out of memory; run them one after the other).
3. **Speed with the arch and the tree's lights**: the one walk (roadwalk.mjs, 127bd15be) needs a road for 8-4; a hand's play is recorded, privately.
4. No child has met the cold one in the dark.

## Done since Friday
- **His jar was missing in the game itself**: `PartSheet.cut` cut parts out of a picture that was not in yet, and kept the blank ones. Mended for all who use it (`partSheet.test.ts`).
- **On Normal Dot taught nothing in the game itself**: Tips drops a piece's `host.tip` line without a sound unless its words are in `dotTips.ts` FIRST_OF. `w8Says.test.ts` holds it for every hand-made level of World 8; a piece names its lines by `teaches()`. "One light left!" goes as a warning, so it waits behind no lesson.
- **Lights out happens**: at the great tree the crown answers his lights, then all go out from the top down (`homeFlowers.ts` BED), 4.8 s.
- **The end card**: both halves of the line held sideways; the dark jar's own picture (`StageClue.pic`).
- **The safe start** (`safeStart.test.ts`): one rule with ENG-W6HERD's; over water that only wets him the ground may end.
- The splash comes from the small sheet; the bosses' 507 KB are no longer fetched for it.

## What this taught (for the next builder)
- **A toy page is not the game.** It has its pictures built in, it shows every line, and it has no other lines to compete with. All three faults above could be seen only in the game itself.
- **Read the card, not what was sent to it**: `homeplay.mjs --game` counts a line of Dot's only when it stands on the screen.

## General files changed for 8-4: look at these first when joining
- `partSheet.ts`; `stagePiece.types.ts` (`teaches`); `stageClue.ts` and `StageCleared.tsx` (`pic`, `both`), `index.css`, `cleared.css`.
- `levelCheck.ts`: a flower's throw is a way on to a bough; a stage that ends by itself and goes nowhere has no shrine to lie past.
- `levels.test.ts`: 8-4 has no flag pole; every place he is put back at has a floor, and none is 2,300 px from the next.
- `lookAlong.ts`: `stays`. `badges.ts`, `stageSummary.ts`: `deed`. `endsSelfStar.test.ts`.

## Hands
The model hands and still scripts are private. In the repository: `tools/testlink/homeplay.mjs` (touch, toy or game) and `src/game/directLevel84.test.ts`.
