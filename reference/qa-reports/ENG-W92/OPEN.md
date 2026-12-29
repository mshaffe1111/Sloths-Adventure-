# 9-2 Rising Heat: where it stands and what is open (ENG-W5G, Mon 12-28)

**It stands in its real place** on t-eng-w5g (`src/game/direct/level92.ts`, one line in `direct/world9.ts`): painted by ART-W6, under its own noon sky (w9noon), with the lead's words of 12-28. The old rolled 9-2 is gone. The night before's list of open things is at 08bb8c75a6 of this file; all of it is done but what stands below.

## Its words (the lead, 12-28; each looked at in the level)
| Where | Words |
|---|---|
| Map | Hole by hole (icon `ascent`) |
| Goal on the map card | Break the pale floor, climb through. The heat follows up every hole. |
| Card at the start | This stage: up, hole by hole |
| Dot, till his first hole | Every hole lets the heat in! |
| Dot on the balcony (ENG-W5G's, the lead's yes) | I'm a small bird. That was a large oven. Write that down. |
| Journal | Climbed a tower by breaking its ceilings. Every hole let the heat up after me. Somebody up there keeps one window open. |
| Hint of the note (ENG-W5G's, the lead's yes) | Rising Heat. Look around where somebody keeps a window open. |

## The find (the lead's yes, 12-28)
World 9's note, "Through the door", belongs to 9-2 since finds.ts was written. It lies on floor 36, under the ocelot's window, in the middle of black rock, off the only way through that floor (its left end). He sees it from floor 34 on, all the while he works the room out. Not at the right end: there the ocelot's shadow falls. A sure hand never has it (directLevel92.test.ts asks it, both settings); nothing hurts there, and whoever stands by it 20 s still gets on.

## READ-1's cold read and the lead's list (12-28), all cured
| What | Cause | Now |
|---|---|---|
| one flick does not lift him in an open shaft | with the roof open three holes stand in a line and the rule counted the upper two: the heat began a floor over his head, in every room | all holes of a line count; "ONE FLICK" (riseRooms.test.ts) asks 960 flicks a setting; `riseplay --shafts` asks 100 shafts by finger, each way up |
| the ring says here, the stone opens 9 to 14 s later | the ring only marked; what opened was the help that counts tries | the ring stays; the stone turns warm and cracked over him; after 3.6 s of standing there it gives (ASK.opens) |
| three black cats sideways | his shadow lay on every floor | one shadow; the picture goes up to him till he was seen |
| light over a black slab, ten flicks for nothing | light went through rock | it stops on the first black rock (dayFoot) |
| he never seems to climb | the land sank too little | far 0.42, mid 1, near 1.5 of the view (skyHours.ts w9noon `sinks`); ART-W6 painted the big trees into the middle strip |
| flecks upright; end words over the cat | the picture ends inside the wall's torn edge; too little sky over the last floor | more rock behind the edge; 60 px more sky |
| a heart at floor 43 (the lead's slow hand) | the fire's warning ran out while he still sank back through the line | it warns him on his feet |

## What only the real page showed (12-28), all cured
- The note was drawn UNDER the piece's painted wall (`paintsOver` was not said).
- Dot's line was laid and never said: a line's `band` is asked of the foot of his box, a body lower than where he stands. A test asks the engine now.
- Upright the hearts and the bar cover 140 px of the picture: the roofs of the four tall rooms and the ocelot's face lay behind them. The picture goes up to them once, clear of the HUD (cameraFollow.ts HUD_BAND), as it did sideways.
- The level check knew no way up: `riseReach.ts` tells it, from the row alone.

## Play it
`BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir X`, then `node tools/testlink/riseplay.mjs OUT --game X --hand sure|slow|child|never [--easy] [--split]`: Continue on the title, 9-2, one finger, both ways up. `--lines`: are Dot's lines said, and is the note to be had. `--shafts`: one flick in every open shaft. `--signs`: the ring's stone, the ocelot's shadow, the last words. `--heights`: him on nine floors. Without a page: `npx tsx tools/inspect/wayHands.ts --stage 9-2`.

**Length (the lead's yes):** 9-2 is the one name in `tools/inspect/riddles.ts`: the typical player 120 s or more in each of 8 runs, the quick one, who knows every answer, 90. He has 92 on the stage's clock (110 with the looks up, while that clock stands).

**The heat's own numbers (the lead's decision, 12-28):** 9-2 keeps the heat it was built and played with (HEAT: he sits down after 1.45 s running, 3 s standing), though 9-1's lane made the shared ones gentler on 12-25. On the joined tree they stand as `RISE_HEAT` in riseHeat.ts, given to `newHeatRun(RISE_HEAT)` (REL-52). Do not take them for a leftover.

## Two stops found on the evening of 12-28, both cured
| What | Cause | Now |
|---|---|---|
| the lead's child, sideways, stood 40 s on floors 40 and 41 after the lid had gone | he fell back while the end lifted. The holes healed over his head as in any room, all heat but the end's was off, and the end's line began a floor over him | from the crack on nothing shuts over him any more: the last line's holes open from whatever floor he is on, stay open, and carry him by themselves as soon as he is within 90 px of their middle, as often as it takes (`homeward`). "THE LID IS GONE" (riseRooms.test.ts): 736 starts a setting, only walking and hopping, the slowest out in 15.0 s |
| child, Normal, play 19 of 20, stood on floor 34 under the ocelot | up in a line, a bump, the line spent; only then the roof opened over it and the ocelot sat down there. A spent line blows no more, so nothing threw him out | a roof that opens over a spent line warms it (`copy`). "A ROOF THAT OPENS OVER A SPENT LINE WARMS IT": both mirrors with no middle, every column, asked and unasked |

## The sloppy thumb, 12-29 (it slips up to 40 px, stays 0.2 to 0.35 s, and its second flick comes too late for a double jump)
| What | Cause | Now |
|---|---|---|
| stood more than 20 s on the balcony of floor 23 | the ledge over the sill is 135 px up, one hop is 97 | a hop that fell short, and the oven's breath carries the next one; after 8 s about it, every hop, from anywhere (`ledge`, LEDGE). "THE BALCONY": 60 who go out and back, 60 who go to and fro, all over the sill within 15 s |
| a headless hand with single hops only hopped on floor 19 under an open shaft for good | a lone hole tires of who knocks on the rock over it, and only standing still or going away ended that | three landings end it too (RISE.downs). "HOPPING ON THE SPOT": every lone hole, up within 5 s |

READ-2 played it the same day and found the rest: who only hopped INSIDE floor 23 was taken out by the breath and drawn back in under the rock, for good (now he is out from under the ledge first, and drawn in only over it); and in the room of the jaws (24 to 28) no ring ever came, for help counts tries and he had none (now after 20 s without a new floor, for the next step from where he stands: `lost`, JAWS).

`riseplay --sloppy` plays that thumb, `--sweep` asks 0 to 40 px of slip in 8 directions, `--sill` the balcony 14 times.

Every hand, by finger or without a page, now fails after 20 s without a new floor or hole. That alarm found the second one.

## Rules other people's tests hold it to
`petals.test.ts`: only the chimney petals he is sure to meet count (`risePetals`); under the friend's roof none is promised. `safeStart.test.ts`: walls on both sides count as a safe start (`walled`). `easyMode.test.ts`: the piece says `neverOnEasy`, its hearts are on Normal only.

## Open
1. No ear, no child and no phone has been at it.
2. ART-W6's 9-1 lane uses toy number 9-92 too: one of the two needs another at the join. The toy stays: 5 test files play its single rooms.
