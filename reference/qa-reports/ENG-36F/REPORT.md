# ENG-36F: THE FERNS (3-6's pieces 2-5) — report

**EXACT NEXT STEP:** the merge box with ENG-36L: in `src/game/engine.ts` `startFerns()` replace the default light
(`this.fernLight = ringLight(...)`) with 36L's `PieceHost.lightAt(x, y)` (0..1; the glint reads it in the frame's own value: move the
glint's read into the 'glow'-layer draw if 36L's value is last frame's in step), then re-run `src/game/fernPiece.test.ts`,
`src/game/fernBots.test.ts`, `tools/inspect/fernBots.ts --seeds 1-3` and the stills (`tools/engine/fernshoot.mjs`). Nothing else waits on it.

Branch `t-eng-36f` from main `717888b01`, forward only, every commit `[skip ci]`. Started 10:07 AM ET (session created 10:04 AM).
Times below are ET, 12-10.

## How a level lays it (data only: `src/game/direct/lay.ts`)

```ts
// a beat of a direct level
searchFerns: [
  { x: 780,  floor: 770, holds: 'wrong', say: 'Not that one.' },          // dew flashes as a light comes over it; crouch: a leaf puff + the line once
  { x: 1010, floor: 770, holds: 'rude',  say: 'Bless you, fern.' },       // the same, and a warm sneeze puff
  { x: 1236, floor: 770, holds: 'thing', thing: 'locket', door: true },   // GLINTS while lit; found: the fern parts and its hollow opens
],
hollows: [
  { x0: 1300, x1: 1900, floor: 770, top: 580, roof: 330, way: 'fern' },   // the door's pocket room (the way on): mouth at x0, 64 px past the door fern
  { x0: 2600, x1: 3200, floor: 770, top: 628, roof: 610, way: 'curtain', shut: true, mouth: 'right' }, // behind a moss curtain row at its mouth
],
// and on the layout: count: { one: "Grandma's thing", many: "Grandma's things" }   (the counter's chip and the end card)
```
A `'thing'` fern is a hidden relic (the relic_hunt goal counts it as before); `door: true` needs a hollow whose mouth is
`FERN_DOOR.gap` (64) px past it. The lay refuses, by beat name: a door fern with no hollow, a fern hollow with no door fern, a curtain
hollow with no curtain at its mouth, a room under 142 px inside, a fern on no floor. The words in `say` and `count` are the level's
(Matt's); the toy's are test words.

## What changed (file:line)
- `src/game/fernPiece.ts` (new): the pure step. `stepFern` :116 (glint a, dew b, part c, puffs d, help a), `FERN` :63 (litAt 0.5, reach 64,
  passes Easy 1 / Normal 2), `stepCover`/`inHollow` :151-158, `LightQuery` :57, `ringLight` (the default light) :165.
- `src/game/fernArt.ts` (new): the painted fern/mouth/puff/small hollow (hf36, baked once; nothing drawn until loaded), glint, dew, parting,
  soft cover.
- `src/game/direct/lay.ts`: rows `searchFerns` :167, `hollows` :175, `count` on the layout, `FERN_DOOR` :179, `fernRooms` :409 (the rock,
  the kit room per door), kit platforms laid only when a fern door exists :358.
- `src/game/puzzleKit.ts`: piece `{ kind: 'fern', find }` :125, gate look `'fern'` :70. `src/game/puzzlePlay.ts`: the fern's output (its
  find collected) :564, its build :395, `drawFernPassage` :2140. `src/game/puzzleCheck.ts`: the fern's output (on his ground) :352.
- `src/game/engine.ts`: `startFerns` :10474, `stepFerns` :10488, `drawFerns` :10530, calls :1225 / :3757 / :8400, cover :8633,
  `countChip` :7676, stats `found` (end card), the guide view's `fernHelp`.
- `src/game/dotGuidePerch.ts` :160 (the 'fern' help perches ON the right fern), `src/game/dotGuideView.ts` (`fernHelp`).
- Count: `VineHud.tsx` chip :435, `hud.css` `.vh-count-chip`, `GameHUD.tsx`, `App.tsx` (prop; the dev `__win` card carries a count chip
  so the screen check judges it), `StageCleared.tsx` :177, `badges.ts` `StageStats.found`.
- Types: `stageGenerator.ts` (`searchFerns`, `hollows`, `countWords`), `types.ts` (`Collectible.searchFern`).
- Toy: `src/game/direct/fernHarness.ts` (3-88, `?fixture=ferns`), registered in `threadFixtureStage.ts` (its own relic_hunt goal).
- Bots: `tools/inspect/firsttimer.ts` `FERN_SKILL` :334, `fernPlan` :3490, fern-door rooms not skipped :3733; careful player
  `tools/inspect/plainBots.ts` :202; runner `tools/inspect/fernBots.ts`; stills `tools/engine/fernshoot.mjs`.
- Art: `src/assets/w3-36/{fern,hollow-mouth,leaf-puff,hollow-small}.webp`, rows `w3-36#*` in `reference/art/CATALOG-MASTER.csv`
  (inventory re-emitted).

## Proof (CHECKED by ENG-36F unless marked; logs in `reference/qa-reports/ENG-36F/logs/`)
| bar | counts line | log |
|---|---|---|
| 1 tsc | clean (no output) | — |
| 1 tests a-e green on head | `fernPiece.test.ts`: "# pass 8 / # fail 0"; `fernBots.test.ts`: "# pass 3 / # fail 0" | fernPiece-test.txt, fernBots-test.txt |
| 1 RED on 717888b01 | "# tests 2 / # pass 0 / # fail 2" (the pieces do not exist there) | red-on-base.txt |
| 1 every check bites (planted) | 11 plants, each RED: glint off, help Easy 2, perch off, dew off, door never opens, cover never fades, lay check off, no line, rude as wrong, no chip, bot skill off | planted.txt |
| 2 toy, castBots every tier both settings, seeds 1-3 | every row "3/3 passed to the door (no rescue), 3/3 through the path fern door, 0 strands"; careful both settings "3/3 ... 0 strands", never stuck | fernbots-1-3.txt |
| 3 lock vs 717888b01 | "lock: 102/102 stages unchanged" (16 layouts x 2 settings, 3264 builds) | lock-*.txt |
| 3 drawcheck, 3-88 alone, both orientations | "played 2 of 2 asked ... PASS" | drawcheck-3-88*.txt |
| 3 artcheck / generalitycheck | "PASS" / "92 engine files ..., 26 literals, 26 known PASS" | — |
| 3 clipcheck | see below | clipcheck.txt |
| 4 stills | see Stills | stills/ |

## Found, not mine
- The toy's first stop at its spawn wakes every sleeping glowworm 1,050 px ahead (zones.ts GLOW_REACH), so on a real stage a wrong
  fern's dew can flash out of view before he gets there. A level that teaches the decoy should put its wrong ferns past that reach, or
  36L's light (which moves with Dot) makes it moot.

## Learned
- The bots pass a kit room by being PLACED past it (firsttimer puzzleWait); a door they must open themselves has to be exempted, or the
  bots "pass" a door they never opened.
- A literal piece name in code reads as "drawn" to artUse.test.ts ('sneeze' was the flour sneeze): name beats so they cannot collide.
