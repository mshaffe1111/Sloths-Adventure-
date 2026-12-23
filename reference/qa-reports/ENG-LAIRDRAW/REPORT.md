# ENG-LAIRDRAW: report

**State, 12-22, evening: 5-8's frame is DONE. Hash `e73124f92e969a2ac867d4e959b82315a185a767`** (one commit of mine on J6.1 `d314d640e` with ENG-LIGHT's `953fa9228` merged in, whose stamp it uses). Given to ENG-W5JOIN.
This branch's tip only carries that commit and this report: **do not merge the tip**, the files of line A in it are J6.1's.

**12-23: one more commit, `f6bf2c2d0182904b4e9f50101f382a6046c6fe21`, on the join's `7d381621b`, for J7.1.** The Seamstress's small knitting sheet (f307c9e29) had no name the stages knew, so it stayed for the rest of World 5 and animalsGo.test b was rightly red. It has a name now (`creatureAnim.ts` makeCreatureAnim `key`), and goes two stages after her. The test asks about that sheet, and is red again with the name taken away.

**FIRST THING TO WATCH AT THE JOIN: memory.** 5-8 upright, coming from 5-6 and 5-7, holds 594 MB of the 650 ceiling (578 without my commit). Whatever else is joined, measure 5-8 upright again after it (`held.mjs`, 5-6,5-7,5-8, sharpness 2; my two runs are `logs/frame/held-before.txt` and `held-after.txt`). If it must come down: the flowers' three kept pools of light are the 16 MB (`w5MoonLook.ts` POOLS).

**State of the hash (the lead, 12-22):** it waits for release B, with two notes: ENG-LIGHT's 953fa9228 is inside it, and the eight red 5-5 test files are J6.1's own.

**Next step:** none. Release B rests, and so do I until the lead calls.

## What changed, by hash
| Hash | What | State |
|---|---|---|
| 0b3987507 | the ten boss lairs' drawing | accepted by the lead for J6 |
| a6644cdce, bf46a49f1 | World 5's picture memory; the memory-only cut for J5 | handed over |
| e41333b3d | the last two stages' animals stay, the rest go | in; proof owed, below |
| 4334504db | World 5's light: fewer full-screen pictures | in line A |
| f307c9e29 | the Seamstress in 5-4 | accepted by the lead |
| e73124f92 | 5-8's frame: `w5MoonLook.ts` (shine, put, the dark ahead), `w5MoonStamp.test.ts` | given to ENG-W5JOIN |

## 5-8 against 4-3 (bar 1.2)
| | Before (J6.1) | After | 4-3 itself |
|---|---|---|---|
| Sideways, the whole stage walked | 1.38 | **1.03** | 1.00 |
| Upright, the whole stage walked | 1.24 | **0.84** | 1.00 |
| Sideways, standing at 6 places, flowers open: middle / worst | | **0.87 / 0.98** | 1.00 / 1.37 |
| Upright, 8 places, two of them opening: middle / worst | | **0.86 / 1.16** | 1.00 / 1.57 |
- Walked: every 8th moving frame's drawing written down and played back, best of 4, beside a fixed job (`scripts/walk3.mjs`, `logs/frame/walk/`). It leaves out the game's own thinking. While the camera changes zoom (about a fifth of the frames sideways, two fifths upright) a stamp cannot be kept: 1.17 sideways, 1.06 upright there.
- The look, old and new flowers on the same frozen frame, 13 of them, both ways up, opening, open and closing: at most 11 of 255 where nothing moves by itself, but for one upright place (x 25343, 31 of 255 on a few hundred scattered pixels of outlines). `stills/frame/5-8-J6.1-*.jpg`: I see no difference. ENG-LIGHT's own part of the look is theirs, not compared here.
- Memory upright, coming from 5-6 and 5-7: 5-8 holds 594 MB, 578 without mine (ceiling 650).
- Gates: tsc, generality, drawcheck 5-1, 5-4, 5-7, 5-8, clipcheck (83 known) PASS. 63 of 71 touched test files pass; the other 8 are red on J6.1 alone under the same names (5-5's). New test 5 of 5, its 8 planted faults red. ENG-LIGHT's stamp is covered by the same runs.

## J6 edf699622, all five stages (`logs/frame/J6-table.txt`, stills in `stills/frame/`)
Middle place against 4-3, sideways / upright: 5-5 1.14 / 1.06, 5-6 1.06 / 0.83, 5-7 1.62 / 1.63, 5-8 1.75 / 1.28, 5-9 0.96 / 1.05. (That run had no fixed job beside it; the machine drifts, so 5-8's "before" reads 1.48 to 1.57 in the better runs.)
- 5-5 x 2269 is over its bar place: the tall bank of ground, the teapot's steam, the sun's beams.
- 5-9 x 4921: the light laid twice where it changes, and 14 pieces of ground.
- This machine paints in software. No phone was timed.

## Owed
1. (5-8: done, above)
2. ENG-W5G's cd8fe50b1 (5-7's tree): READ, not measured by me. Their own numbers are 10.8 to 13.8 ms upright against 4-3's 8.5 to 9.6.
3. 5-9's shrunk pictures: cured by others on `t-eng-w5join` (11.75 a frame, limit 32; REPORTED by the lead).
4. Toy 5-49 sideways, the same count comes and goes with the steam particles (`drawFx`): a smaller cut for small ones. Not started.
5. Animals e41333b3d: touched tests, clipcheck, drawcheck, lock; 5-1 to 5-10 sideways under 650 MB; 5-6, map, 5-6 on a save that stands at 5-6.
6. Named, not to start: 1-10's picture count, shrunk sheets of 3-10 and 4-10, 7-10's debris.

## Found, not mine
- World 8's fruitbat-fly, w8roost (both) and w8c sheets have no such name either (`batArt.ts`): by the code they stay until the world changes. READ, not measured.
`engine.ts:1387` and App.tsx both set `window.__engine`; `w5Backdrop.ts` names 5-4's set by its number; stageSheets loads every genFoe for an unknown stage.

## Learned
- Standing still flattered the first number: the same build read 0.87 standing and 1.03 walked. Measure in motion, over the whole stage, before saying it passes.
- One walk of plain frame times says nothing here: 4-3 varied threefold against itself.
- A cost in ms drifts by up to half on this machine. Time a fixed job beside each frame and compare in that (`ratio2.mjs`), and throw the first place away.
- A small picture enlarged on the game's canvas pays for 'high' smoothing. Soft lights look the same on 'low'.
- A still taken after a replay with nothing drawn is black: draw the frame again first.
- An empty part of a big soft picture costs as much to lay as a lit one.
