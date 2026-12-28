# 9-2 Rising Heat: where it stands and what is open (ENG-W5G, Mon 12-28)

**It stands in its real place** on t-eng-w5g (`src/game/direct/level92.ts`, one line in `direct/world9.ts`): painted by ART-W6, under its own noon sky (w9noon), with the lead's words of 12-28. The old rolled 9-2 is gone. The night before's list of open things is at 08bb8c75a6 of this file; all of it is done but what stands below.

## Its words (the lead, 12-28; each looked at in the level)
| Where | Words |
|---|---|
| Map | Hole by hole (icon `ascent`) |
| Goal on the map card | Break the pale floor, climb through. The heat follows up every hole. |
| Card at the start | This stage: up, hole by hole |
| Dot, till his first hole | Every hole lets the heat in! |
| Dot on the balcony (**my proposal**) | I'm a small bird. That was a large oven. Write that down. |
| Journal | Climbed a tower by breaking its ceilings. Every hole let the heat up after me. Somebody up there keeps one window open. |
| Hint of the note (**my proposal**) | Rising Heat. Look around where somebody keeps a window open. |

## The find (my proposal)
World 9's note, "Through the door", belongs to 9-2 since finds.ts was written. It lies on floor 36, under the ocelot's window, at the far end from the only way through that floor. He sees it from floor 34 on, all the while he works the room out. A sure hand never has it (directLevel92.test.ts asks it, both settings); nothing hurts there, and whoever stands by it 20 s still gets on.

## What only the real page showed (12-28), all cured
- The note was drawn UNDER the piece's painted wall (`paintsOver` was not said).
- Dot's line was laid and never said: a line's `band` is asked of the foot of his box, a body lower than where he stands. A test asks the engine now.
- Upright the hearts and the bar cover 140 px of the picture: the roofs of the four tall rooms and the ocelot's face lay behind them. The picture goes up to them once, clear of the HUD (cameraFollow.ts HUD_BAND), as it did sideways.
- The level check knew no way up: `riseReach.ts` tells it, from the row alone.

## Play it
`BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir X`, then `node tools/testlink/riseplay.mjs OUT --game X --hand sure|slow|child|never [--easy] [--split]`: Continue on the title, 9-2, one finger, both ways up. `--lines`: are Dot's lines said, and is the note to be had. Without a page: `npx tsx tools/inspect/wayHands.ts --stage 9-2`.

## Open
1. **Length, for the lead's yes:** the sure hand has 92 s on the stage's clock (110 with the ten looks up, while that clock stands). Two tests ask 120 and 95 s of the quick player. By the ruling "what counts is wayPace's typical player at 120 s or more" 9-2 is the one name in `tools/inspect/riddles.ts`: there the typical player must have 120 s in each of 8 runs, both settings.
2. No ear, no child and no phone has been at it.
3. ART-W6's 9-1 lane uses toy number 9-92 too: one of the two needs another at the join. The toy stays: 5 test files play its single rooms.
