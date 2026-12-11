# ENG-37B report: 3-7's pieces, half B (the hum, the door's glowworms, Dot's help when lost) + P7 (a line on a loop)

Base t-eng-36r FINAL 3aa4ebf5c, branch t-eng-37b, final head FINAL_HEAD. Toy 3-85 "the door" (`?fixture=door`, `window.__play('3-85')`, DEV only).
Started Fri Dec 11 11:17 AM ET; report written REPORT_TIME (from `TZ=America/New_York date`).

## What changed (file:line)
- **P3 the hum compass.** `src/game/humPoint.ts` (pure `humGain(d, easy)`: silent past 2600 px, loudest inside 160, Easy x1.35, never over 1);
  `src/audio/humPointVoice.ts` (ONE looping hum from the game's own synth, no sound file: two soft triangles on G3 and a sine on D4, low-pass,
  a slow swell; on `core.sfx`; fades and lets go by itself when its level is not renewed for 260 ms, i.e. a pause or the stage over);
  `src/audio/conductor.ts` `humPoint()` (none made while muted or the context is not running: the app away/hidden); `src/game/audio.ts`
  `humPoint()`; `src/game/pieces/humPiece.ts` (each step his distance -> level -> sound; moves nothing). No fitting sound existed in the
  game's audio (the 3-4 hum is a tune on a clock), so this one is made from the synth.
- **P4 the door's glowworms.** NO new engine code: proven on the toy (zones.ts:147 GLOW_REACH, :153 glowReaches, engine.ts:10187 stepGlowworms).
- **The door's painted art.** `src/game/doorArt.ts` (mouth 260x213, tunnel band 434x360 a tile with its specks 215 px over the floor, river
  1600x914; each baked once; the band's top and first tile feathered at the bake); `src/game/pieces/riverDoorPiece.ts` (layer 'under': river,
  tiled tunnel wall, mouth); assets `src/assets/w3-37/{river-mouth,tunnel-wall,glow-river}.webp` from the lead's cut 9236948325;
  catalog rows `w3-37#river-mouth`, `#tunnel-wall`, `#glow-river` in `reference/art/CATALOG-MASTER.csv`, inventory re-emitted (cast.json +3
  rows, nothing else; art tests 17/17).
- **P6 Dot's help when lost.** `src/game/lostWatch.ts` (pure: grid cells 200x150; Normal rung 1 at 20 s with no new cell, rung 2 12 s later;
  Easy 12 s / 8 s; each rung once a place; rung 2's point 300 px toward the place, never past it); `src/game/pieces/lostPiece.ts`;
  `stagePiece.types.ts` `help?()`; `engine.ts` GuideOpts `lost` + host `help` + guide view `lostWatch`; `dotLines.ts` engineGuideLine: a lost
  line is struggle help in key `struggle:lost:*` with `at`; `dotGuideHelp.ts` Tips says it (Quiet does not); `DotGuide.tsx` StruggleWatch.step
  off where the stage names places (one voice); `App.tsx`, `realPlay.ts` pass `lost` through.
- **Lay rows** (`direct/lay.ts`): layout `hum`, layout `places`, beat `riverDoors`, with `riverDoorFaults` (floor under the mouth, tunnel not
  backwards, art inside the world, hum and places inside it, a place with words). `stageGenerator.ts` fields `humPoint`, `lostPlaces`, `riverDoors`.
- **P7 a line on a loop** (the lead, 11:30 AM): `lay.ts` `Say.beforeX` passed to StageHint.beforeX, refused under its x.
- Toy `src/game/direct/doorHarness.ts` (registered in `threadFixtureStage.ts` TOYS as `door`); tools `tools/inspect/doorBots.ts`,
  `tools/engine/doorshoot.mjs`. Tests `humPoint.test.ts`, `riverDoor.test.ts`, `lostWatch.test.ts`, `loopSay.test.ts`.

## The bar (every log's first line names its head)
PROOF_TABLE

## Stills (normal; upright 390x844 and sideways 844x390 at 2x; `stills/`)
STILLS

## Polish check
POLISH

## Found, not mine
FOUND

## Learned
- `globalCompositeOperation = 'destination-in'` clears every pixel the fill does not cover: a feather mask must fill the whole canvas
  (the gradient holds opaque past its last stop). The first lit-tunnel still showed it at once.
- A stills script that HOLDS the frame must hold after the scene settles (the dark's fade, the camera), not on the first frame there.

## Hours and cost
HOURS
