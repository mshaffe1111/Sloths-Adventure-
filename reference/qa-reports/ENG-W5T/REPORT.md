# ENG-W5T: World 5's small engine asks, 12-22

**STATE:** every ask built, tested, pushed on `t-eng-w5t`, with World 5's join J3 merged in (0fac7ed22). **NEXT STEP:** read the counts still owed (at the
foot of "The proof"); a red there is fixed first.

## For the level builder
- **A parked trolley** rolls out the first time he sees it, on its own level, so its lesson is always said. Write nothing.
- **What a fall costs:** write nothing in World 5: a heart and back on the ledge he left (Easy: nothing lost), water too. `fall: 'life' | 'rest' | 'heart'` on the layout,
  or on a beat for its stretch. 'rest' is back at his last golden post, flag or the start. He is put back on ground, never on a laid piece or a crumbling
  shelf: a run of pieces over about 15 s needs real ground in the middle. In code: `fallPrice.ts`.
- **An orchid that opens where he can see it:** `shyOrchids: [{ x, floor, opens: 60 }]` (40 to 220). At a run, upright: 60 shows it, 100 hardly.
- **The Butler speaks:** `says: [{ x, text, story: 'Butler' }]` with a butler within an upright screen of it. Tray butler: `trayButlers: [{ x, floor }]`.
- **A hint after a while:** `says: [{ x, beforeX, text, story: 'Dot', after: 8, unless: 'rude:flower' }]`.
- **A figure in the scene:** `figures: [{ name: 'seamstress' | 'butler', x, floor, facing: 1, size: 124 }]`. The Seamstress never under 124.
- **A cup that rocks:** `props: [{ kind: 'cup', x, floor, rocks: true }]`.

## What changed
| ask | commit | where |
|---|---|---|
| the trolley sets out | 8e8812e18, 938d2b557 + 2a2f2b8d3 | w5Kit.ts `TROLLEY.meet`, `.level`, `stepTrolley`; w5Play.ts |
| an orchid's own distance | e9d618b04 | w5Kit.ts `stepShy`, `SHY.pop` |
| what a fall costs | 71d5dc0db, cdbc8da8f, 7bbabe649 | fallPrice.ts; engine.ts `pricedFall`, `ledgeBack`, `restBack`; lay.ts `fall` |
| the trolley's sound | fce58fe58 | sfxGame.ts `roll: 'shift'`; engine.ts's own line gone |
| the Butler speaks | 9b2399787 | speaker.ts; dotGuidePerch.ts `placeSpeaker`; DotGuide.tsx; w5Kit.ts `butlerFaces` |
| the timed line | b0c100d16 | waitLine.ts; engine.ts beside the other lines |
| figures | 64c1d552a, bf8401e24 | figures.ts, figuresLook.ts |
| the rocking cup | 51eb7fbf9 | w5Kit.ts `cupRock`; w5Play.ts `stepCups` |
| the Seamstress knits | 5b428a3a2 | w5Creatures.ts `drawSeamstress` |

Toys: 5-97 what a fall costs, 5-98 the Butler and the figures. Stills: `node tools/engine/w5bshoot.mjs <dir> own|meet|voice|figure|cup|seam`; it now uses a server
already on the port, and `ORIENT=` takes one shape, so the shapes can be shot at once.

## The proof
@@PROOF@@

## A test whose words I changed
`rowsRow.test.ts` "a fall into the pond is a life" held the old price. It now says the lead's new one, and that `fall: 'life'` still costs a life. The lead read it.

## Found, not mine
- The live drawing of the Seamstress "knitting" played her hurt clip. Fixed on the lead's word.
- On a very tall level, a fall with nothing under it lasts until the world's bottom: on 5-7 or 5-9 that can be seconds of falling.

## Not done
- The pouring butler's card on his bough: tested in the engine, no still taken (asked DIRECT-56 to look).
- A drop inside one of ENG-W5H's one-screen rooms: not tested by me.
- I chose the trolley's sound by its meaning; nobody has listened to it.

## Learned
- Look at two stills of anything that should move, and compare them: the frozen Seamstress passed every test.
- Run the new test once more after the last edit, before the push: one commit went out with its own test red for a minute.
