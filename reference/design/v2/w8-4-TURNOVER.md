# 8-4 "Lights Out": turnover (DIRECT-68, Fri 12-25, 5:55 PM)
**Branch t-direct-68, work in progress.** The level is whole and can be played from end to end; nothing in it is half built. What it is and why: `w8-4-level.md`, "In its place" and READ-2's table.

## Not done, worst first
1. **The whole suite has not run on this state.** Not on 41e7d46ba either. It comes first.
2. **Its first loads** (`stageFiles.json`) were recorded before the arch, the petals and the large jar: `RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>`, then `node tools/perf/recordfiles.mjs <dist> --only 8-4`.
3. **Not played in the game itself since the arch:** only on its toy page (`--toy w84level`), by scripted touch, both ways up. To do: `node tools/testlink/homeplay.mjs <out> --level --game http://127.0.0.1:<port>/ --take low` with the dev server running, to the end card.
4. **Speed not measured with the arch.** Twelve tall heads and their stems are more to draw. ENG-LIGHT offered to walk it once more: send the hash.
5. **No stranger has met the cold one in the dark.** Does a child leave the thumb off by itself? It breathes and glows; after 4 s near it Dot says "It's cold. Sit with it."
6. drawcheck, clipcheck, paintcheck: not run on 8-4.
7. The new sounds (picking up the jar, the bud, the warming) are asked for by name, never heard.

## Two reds on the common tree, not from 8-4 (ENG-W6MUD knows)
- `wayside.test.ts`: wants the line with the bow in 8-8, which is gone.
- `levels.test.ts`: wants flags in 8-6.

## General files changed for 8-4: look at these first when joining
- `levelCheck.ts`: a flower's throw is a way on to a bough; a stage that ends by itself and goes nowhere (`endsSelf`, `stay`) has no shrine to lie past.
- `levels.test.ts`: 8-4 has no flag pole; instead every place he is put back at has a floor, and none is 2,300 px from the next.
- `lookAlong.ts`: `stays`, so long no press ends a look. `badges.ts` and `stageSummary.ts`: `deed`, what the end card names first.
- `endsSelfStar.test.ts`: every level with a star of its own gives two without it.

## The suite for the painted page (033f0b84a)
Parts 1, 2 and 3 finished and green. 4, 5 and 6 were cut off once by the two-hour limit and run again from the start; at 5:46 PM nothing red in them, none finished. They write to a scratch folder that goes with this container.

## Hands
The model hands and the still scripts are private and not in the repository. In it: `tools/testlink/homeplay.mjs` (touch, toy or game) and `src/game/directLevel84.test.ts`.
