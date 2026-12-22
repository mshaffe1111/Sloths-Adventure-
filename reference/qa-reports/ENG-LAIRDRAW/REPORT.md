# ENG-LAIRDRAW: report

**State, 12-22: STOPPED on the lead's order (the week's usage is nearly gone). Everything I have is pushed on `t-eng-lairdraw`.**
5-8's frame is cured in part: sideways 1.48 to 1.22 times 4-3 at the middle place, upright 1.30 to 1.23. The bar is 1.2: **NOT met yet, by a little.**

**Next step, exactly:** on J6 `edf699622ed17a8c368023d8de3fe1a5b0123ff6` run `git am` with `patches/5-8-frame-on-J6-edf699622.patch`, bring in ENG-W5G's `cd8fe50b1c45fc53d48f068139ce207021930299` (it clashes in one line of `w5LightLook.ts` staySky: their `drawOpen` for the whole picture, my bands for the parts), then cut the empty corners off the flower's glow (`w5MoonLook.ts` glows) and run `scripts/ratio2.mjs` again.

## What changed, by hash
| Hash | What | State |
|---|---|---|
| 0b3987507 | the ten boss lairs' drawing | accepted by the lead for J6 |
| a6644cdce, bf46a49f1 | World 5's picture memory; the memory-only cut for J5 | handed over |
| e41333b3d | the last two stages' animals stay, the rest go | in; proof owed, below |
| 4334504db | World 5's light: fewer full-screen pictures | in line A |
| f307c9e29 | the Seamstress in 5-4 | accepted by the lead |
| a patch, `patches/5-8-frame-on-J6-edf699622.patch` | 5-8's frame: `w5MoonLook.ts` (put, glows, allNight), `w5LightLook.ts` (skyBands, staySky) | NOT ready to join: checks owed |

## 5-8, measured (`logs/frame/r3-*.json`, 6 places, flowers fully open where there are any, a fixed job timed beside each frame)
- Sideways, middle place 1.48 to 1.22; worst x 11520, 1.34 (4-3's own worst: 1.44). Upright 1.30 to 1.23; worst x 11520, 1.47 (4-3's own: 1.53).
- The picture, sideways, 7 moments (opening, open, closing): at most 10 of 255 where nothing moves by itself; at x 11520 the picture differs from itself by 38 to 40, so there the sheet decides. `stills/frame/5-8-before-after.jpg`: I see no difference. Upright pictures NOT compared.
- Tests: tsc clean, generality PASS, w5LightOnce 4 of 4, w5Moon 19 of 19, moonRow 7 of 8 ("PLANTED: MOON_SKILL.walk off", red on edf699622 without mine).

## J6 edf699622, all five stages (`logs/frame/J6-table.txt`, stills in `stills/frame/`)
Middle place against 4-3, sideways / upright: 5-5 1.14 / 1.06, 5-6 1.06 / 0.83, 5-7 1.62 / 1.63, 5-8 1.75 / 1.28, 5-9 0.96 / 1.05. (That run had no fixed job beside it; the machine drifts, so 5-8's "before" reads 1.48 to 1.57 in the better runs.)
- 5-5 x 2269 is over its bar place: the tall bank of ground, the teapot's steam, the sun's beams.
- 5-9 x 4921: the light laid twice where it changes, and 14 pieces of ground.
- This machine paints in software. No phone was timed.

## Owed
0. The patch is not a commit you can fetch: this branch stands on line A, and merging J6 into it clashes in 18 files, most of them other people's levels. I did not settle those. It applies cleanly on edf699622.
1. 5-8: under 1.2; a test for skyBands and one for glows, each with its planted fault; drawcheck, clipcheck, the full touched-test bar; upright pictures.
2. ENG-W5G's cd8fe50b1 (5-7's tree): READ, not measured by me. Their own numbers are 10.8 to 13.8 ms upright against 4-3's 8.5 to 9.6.
3. 5-9 sideways x 6715: pictures drawn shrunk 36.75 a frame, limit 32. Not started. Mostly `drawBranchArt` (`protoArt.ts:996`, the 598 x 180 bough on 30 px ledges): bake a copy near its shown size. Ask ENG-STEPFOOT first, they are in that file. DIRECT-59 and ENG-W5JOIN wait for the hash.
4. Toy 5-49 sideways, the same count comes and goes with the steam particles (`drawFx`): a smaller cut for small ones. Not started.
5. Animals e41333b3d: touched tests, clipcheck, drawcheck, lock; 5-1 to 5-10 sideways under 650 MB; 5-6, map, 5-6 on a save that stands at 5-6.
6. Named, not to start: 1-10's picture count, shrunk sheets of 3-10 and 4-10, 7-10's debris.

## Found, not mine
`engine.ts:1387` and App.tsx both set `window.__engine`; `w5Backdrop.ts` names 5-4's set by its number; stageSheets loads every genFoe for an unknown stage.

## Learned
- A cost in ms drifts by up to half on this machine. Time a fixed job beside each frame and compare in that (`ratio2.mjs`), and throw the first place away.
- A small picture enlarged on the game's canvas pays for 'high' smoothing. Soft lights look the same on 'low'.
- A still taken after a replay with nothing drawn is black: draw the frame again first.
- An empty part of a big soft picture costs as much to lay as a lit one.
