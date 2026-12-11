# ENG-37B report: 3-7's pieces, half B (the hum, the door's glowworms, Dot's help when lost) + P7 (a line on a loop)

Base t-eng-36r FINAL 3aa4ebf5c, branch t-eng-37b. Final CODE head: the follow-up commit 1c565c010 ([skip ci]; its report line names it); the CI run is on 5eb99d669 (code d4a026445), DIRECT-37's whole suite covers the follow-up. Toy 3-85 "the door" (`?fixture=door`, `window.__play('3-85')`, DEV only).
Started Fri Dec 11 11:17 AM ET; report written Fri Dec 11 12:44 PM ET (both from `TZ=America/New_York date`).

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
- **Dot's flight at rung 2** (found on my own sideways still): sideways, rung 2 perched on the floor by the arch, found no room for its card
  and came back beside him: her flight never showed. Fixed for DOT'S LOST HELP ONLY (the lead's narrowing, 12:46 PM): `dotGuidePerch.ts`
  `noRoomPoints` / `lostPointHolds` (a key starting `struggle:lost`); `DotGuide.tsx` `pointBy`: such a line hovers by the place when its perch
  has no room, and is held there (Plan.point). Every other pointing line (stuck help, death help, puzzle nudges) is exactly as on the base:
  the general version is for the engine list, judged on live stages' pictures. The lost lines' code path is unchanged by the narrowing, so
  the sideways rung 2 still re-shot on d4a026445 stays valid.
- **The hum row's reach** (the lead, 12:28 PM): `hum: {x, y, reach?}` (default HUM.reach 2600) through `humGain(d, easy, reach)` / `humAt`;
  lay check: a reach over 200 px.
- Toy `src/game/direct/doorHarness.ts` (registered in `threadFixtureStage.ts` TOYS as `door`); tools `tools/inspect/doorBots.ts`,
  `tools/engine/doorshoot.mjs`. Tests `humPoint.test.ts`, `riverDoor.test.ts`, `lostWatch.test.ts`, `loopSay.test.ts`.

## The bar (every log's first line names its head)
| bar item | counts line (copied) | log |
|---|---|---|
| tsc | `TSC OK` (exit 0) on d4a026445 | (run before each commit) |
| generalitycheck | `97 engine files ... 26 literals, 26 known` `PASS` `EXIT 0` | logs/generality.txt |
| touched list (36R's tool vs 3aa4ebf5c) | `# 373 test files` | logs/touched-list.txt |
| touched run | STOPPED at 12:31 PM by the lead's word (critical path): `2363 ok, 4 not ok` = 1 marked `# TODO R-165.312` + 3 INHERITED (stumps.test.ts, support.test.ts, petals.test.ts: the same 3 fail alone on the base, `# tests 8 # pass 5 # fail 3`). The rest: CI on this head and DIRECT-37's whole suite | logs/touched-tests.txt, logs/inherited-base.txt |
| my tests + tests importing DotGuide.tsx, after the follow-up | `# tests 179 # pass 179 # fail 0` (humPoint 5, riverDoor 4, lostWatch 4, loopSay 2 among them) | logs/dot-tests.txt |
| follow-up planted | 2/2 RED: the narrowing undone (the d4a026445 rule) RED on lostWatch d; the hum's reach ignored RED on humPoint a2 | logs/planted-followup.txt |
| castBots on 3-85 (doorBots: kid, adult, child, middle, expert; seeds 1-12; both settings) | `doorBots: PASS (0 failing lines)`, 132 PASS lines: every bot 12/12 to the exit, 0 heard the lost help, 12/12 the same run with the hum row taken out | logs/doorBots.txt |
| wanderer (P6) | `wanderer normal: 12/12 heard rung 1 then rung 2 toward the arch; rung 1 at 22 s`; `wanderer easy: 12/12 ...; rung 1 at 14 s` (rows with t, x, key, the point) | logs/doorBots.txt |
| planted faults | 12/12 RED: P3 x4 (level ignores distance; voice off the effects bus; not let go when muted; the hum moves him), P4 x2 (line over the reach up; line past the reach ahead), P6 x4 (new ground never restarts; rung 2 past the place; Tips drops it; stuck watch not told), P7 (beforeX not passed), art (door floor check gone) | logs/planted.txt |
| lock vs base (lockall --layouts 8) | `lock: wrote 1632 builds of 102 stages` (base) / `lock: 102/102 stages unchanged` (head 2bb2244cb; later commits are drawing, the Dot component, the toy and tools only: nothing a stage build reads). NOTHING LIVE moved; 3-85 is in no world's list | logs/lock-base.txt, logs/lock-head.txt |
| drawcheck 3-85 alone | `✓ 3-85 port` `✓ 3-85 land` `PASS (65 s)` | logs/drawcheck-3-85.txt |
| stills | `PASS: 12 stills, normal` (0b96dc0e3) + sideways rung 1/2 re-shot on d4a026445 | logs/doorshoot-normal.txt, logs/doorshoot-land-reshoot.txt |
| art | catalog +3 rows; inventory cast.json +3 rows, 0 removed, other keys equal; art tests 17/17 | (this report) |

## Stills (normal; upright 390x844 and sideways 844x390 at 2x; `stills/`)
`door-normal-{port,land}-N.jpg`: 1-mouth (the painted arch at the hall's end), 2-tunnel-waking (3 of 10 lit, nearest first), 3-tunnel-lit
(the whole line on the wall's specks), 4-river (the glowing river room), 5-lost-rung1 (Dot's card names the arch), 6-lost-rung2 (she flies
toward the arch with rung 2's words). The lost shots wind the watch's quiet clock to just under the rung (doorshoot.mjs says so); the rung,
its words, the queue and her flight are the game's. Code-drawn stand-ins: none (all three door pictures are the lead's painted cut).

## Polish check
- Tunnel band top edge: a hard straight line across the cave on the first still -> feathered at the bake (port/land 3-tunnel-lit).
- Tunnel band left edge sticking up over the arch -> its first tile fades in from behind the mouth (port 2-tunnel-waking).
- The line at 215 px up hung under the HUD's bar sideways -> band drawn 300 tall (the README's), line 179 px up (land 2, land 3).
- River still dimmed (my script held the frame before the dark faded) -> script holds after the scene settles (port/land 4-river).
- Sideways rung 2: Dot never flew and sat under her card -> DotGuide fix above (land 6-lost-rung2; her box 228,157 -> 463,114 css).
- Left as is, named: the dark's own teach card ("Too dark? Stand still...") comes up at the lip (the engine's stage teach, not mine);
  Dot's first card offers "Skip tips" (the game's once-a-device offer). Both are the game's, both tapped away for the scene stills.

## Found, not mine
- 3 inherited reds on the base (mixer/stumps "a log on a stump is thin...", mixer/support "a stone step seated on a deep bank...", petals
  "spread out ... at most 2 screens without a petal"): `# tests 8 # pass 5 # fail 3` alone on 3aa4ebf5c.
- One touched test file runs ~25 min (it held the whole run's count still); the touched run is ~3 files a minute for 373 files.
- Merge note: ENG-37A's branch also edits `threadFixtureStage.ts` TOYS, `CATALOG-MASTER.csv`'s tail and `cast.json`: expect small
  conflicts there (both add rows; keep both).

## HOW A LEVEL LAYS IT (DIRECT-37: rows only, no code)
```ts
// layout-level rows
hum: { x: 9800, y: 700, reach: 3200 },             // at the door; reach = how far off it is heard (default 2600): set it past the spawn's distance so the start line is not said in silence
places: [                                          // in the order he MEETS them (any number: 3-7's six fit); Dot names the first not yet reached
  { x: 5200, y: 700, say: "The humming's this way. Past the sleepy vines. Quietly." },   // rung 1 = say; rung 2 = fly, or say again without it
  { x: 3100, y: 700, say: "Can't go across. So... around? The long way? West?" },        // r (default 220) = how near counts as reaching it
  ...                                                                                      // reaching a later place counts every one before it
],
// in the door's beat
riverDoors: [{ x: <mouth middle>, floor: <its floor y>, tunnel: <x where the tunnel wall ends>, river: <x of the river's middle> }],
dark: [{ x0: <mouth x>, x1: <tunnel end>, floor, glows: [ /* sleeping, y = floor - 179 (the wall's specks: doorArt TUNNEL.speckUp), every x within 1050 ahead of the lip */ ] }],
// a line for a place WEST of the start on the loop
says: [{ x: <its x>, beforeX: <x a little east of it, >= x>, text: '...', story: 'Dot' }],
```
Checked at lay time (lay.ts riverDoorFaults): a floor under the mouth, the tunnel not backwards, mouth/tunnel/river inside the world, the hum
and every place inside it, every place with words, beforeX >= x. The level needs nothing else for P3/P4/P6/P7.

## Learned
- `globalCompositeOperation = 'destination-in'` clears every pixel the fill does not cover: a feather mask must fill the whole canvas
  (the gradient holds opaque past its last stop). The first lit-tunnel still showed it at once.
- A stills script that HOLDS the frame must hold after the scene settles (the dark's fade, the camera), not on the first frame there.

## Hours and cost
Session start 11:14 AM ET (get_session created_at), final follow-up 12:48 PM ET: about 1 h 35 of the 2 h 15 budget. Opus 5.5, high. Dollar cost is not reported by get_session; the lead's ledger has it.
