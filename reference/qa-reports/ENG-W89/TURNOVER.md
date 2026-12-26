# 8-9 "Come!": where it stands (ENG-W89, Sat 12/26, 3:38 PM ET)

Branch `t-eng-w6basket`. The level page: `reference/design/v2/w8-9-level.md` (its first part is today's).

- **The real level is laid:** `src/game/direct/level89.ts` on World 8's common tree for 0.10.28 (3779b41f0). Goal "Through the Monarch's wood. Don't wake Dot.", no clock, third star "Dot has slept through".
- **The toy pages:** `python3 tools/testlink/build.py --toy w89p` (paint), `--toy w89` (gray). They are the same way as the level.

## How to play it by a script
- In the game: `npx vite --port 5261`, then `PORT=5261 node tools/testlink/woodplay.mjs 8-9 <up|side> <SECONDS behind, 0.35> <normal|easy> [stills]`: to the end card. Not while a full test run eats the machine: the hand then loses little ones.
- On the built toy: `PAGE=tools/testlink/dist-toy-w89p node tools/testlink/woodplay.mjs 8-92 ...`; `WRONG=1` rides the wrong moth first; `FROM=pair` begins at the trunk.
- The clock: `npx tsx tools/inspect/wayPace.ts --stage 8-9 --setting normal|easy`; the hand is `tools/difficulty/woodHand.ts`.

## Next
1. What the cold readers say (DIRECT-58, DIRECT-53).
2. DIRECT-58's older points: no "...hm?" while her bubble has the turn (3), he hides the small door at the end (4), the old one's face alone in the door (5), 3 s till his legs show (7).
3. `pieces/secondFlick.ts` (ENG-W5F) says 1.15 s on Easy; the flower has 0.75 s on both. My own tests let him go sooner on Easy: the lead's word first.
4. The net line in `wayside.ts` (8: 9, "tied shut with a bow") belongs to 8-5 now; with 8-9 laid it is heard nowhere.
5. Rows for the new pictures in the inventory (cubs, slate-*, moth-*, bigone*, lidfur).

## Not checked
A phone. A child, or any person's hand on today's level. drawcheck, clipcheck, paintcheck.
