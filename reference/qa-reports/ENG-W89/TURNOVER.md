# 8-9 "Come!": where it stands (ENG-W89, Sat 12/26, 4:44 PM ET)

Branch `t-eng-w6basket`. The level page: `reference/design/v2/w8-9-level.md` (its first part is today's).

- **The real level is laid:** `src/game/direct/level89.ts` on 0.10.28's joined tree (9433c005b). Goal "Through the Monarch's wood. Don't wake Dot.", no clock, third star "Dot has slept through".
- **The toy pages:** `python3 tools/testlink/build.py --toy w89p` (paint), `--toy w89` (gray). They are the same way as the level.

## How to play it by a script
- In the game: `npx vite --port 5261`, then `PORT=5261 node tools/testlink/woodplay.mjs 8-9 <up|side> <SECONDS behind, 0.35> <normal|easy> [stills]`: to the end card. Not while a full test run eats the machine: the hand then loses little ones.
- On the built toy: `PAGE=tools/testlink/dist-toy-w89p node tools/testlink/woodplay.mjs 8-92 ...`; `WRONG=1` rides the wrong moth first; `FROM=pair` begins at the trunk.
- The clock: `npx tsx tools/inspect/wayPace.ts --stage 8-9 --setting normal|easy`; the hand is `tools/difficulty/woodHand.ts`.

## Cured after the first readers (DIRECT-58, DIRECT-53, ENG-BOTS2, 12-26)
She of the trunk always sits on his side of it; the moths of the last place stay behind; Dot says "...hop on her back, Pokey..." when she has flown home without him twice, and "...go to her, Pokey. Carry her..." when he has called the littlest twice on her last bed; the last picture holds the den, and he steps aside from it; the littlest stays on his back at a ledge; no shadow on the moth's head; a petal up on the near moth's bough; one rule for the second flick (`pieces/secondFlick.ts`).

## Next
1. A second cold hand at the trunk and at the last bed: do the two hints come in time?
2. DIRECT-58's older points: no "...hm?" while her bubble has the turn; the cubs' heads at the lower edge sideways before the trunk; a cub's face at the edge over another cub.
3. Two cubs on one spot in the grass: cured where two arrive; DIRECT-58's own case was not found again.
4. The net line with the bow in `wayside.ts` (8: 9) is ENG-W5F's for 8-5.
5. Rows for the new pictures in the inventory (cubs, slate-*, moth-*, bigone*, lidfur).

## Not checked
A phone. A person's hand on this hash. The whole test suite (the joined tree runs it).
