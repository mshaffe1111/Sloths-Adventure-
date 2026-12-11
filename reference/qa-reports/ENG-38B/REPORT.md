# ENG-38B: 3-8's pieces, half B (the cradle, the ledge a landed bead shows, the eye pairs, the shaft and cradle bot skills)

Base t-eng-38a 34aa5e276 (ENG-38A's final, code e308f42f1). Branch t-eng-38b. **Final code head e143ed46e** (engine code as of
bf5151b02; after it only the toy's data and the stills tool). b86576263 was the first code head (the one push without [skip ci], so CI
ran there); the cradle camera framing (bf5151b02) and the toy's dark rows and eye pair came after the first stills. Every log's first line
names its head and time. Lock and touched base 98be3f7e7. Hours: 12:19 PM - 2:25 PM ET (budget 2 h 15 to 2:34). Cost: $14.60 by get_session at 2:26 PM (its usage figure looked stale; the true cost is that or more).

## What changed (file:line on b86576263)
- **P4 the cradle** `puzzleKit.ts:150` kit piece `'cradle'`, `:76 CRADLE` (80x48 drawn, mouth ±30 px at 34 px over its foot, light 150).
  `puzzlePlay.ts:1091 cradleAt` (set down / landed in its mouth), `:1097 cradleUnder` (a glowing thing falling through the mouth line
  within ±30), `:1107 latch` (latched for good, `output()` on, a glow-bead leaves it and rolls home: 38A's `rollStep`, mode 'roll');
  the landing latches in the same frame (`:1256`, and the rest branch). `setDown` snaps a tap in reach onto a cradle on his ground as onto
  a plate. The gate is the KIT's gate with `latch: true` wired to the cradle (`GateRun`, the gates loop "a latching one stays open").
  Laid by `direct/lay.ts:178` bead row `cradles: [{x, floor, gate: {x, floor?, h?}}]` (`:507`); the room's way on is the last gate.
  A miss rolls home as before (38A's `lose()`).
- **Never out of reach** `puzzleKit.ts:73 BEAD.high 230 / wait 2`, `puzzlePlay.ts:1330`: a bead lying more than 230 px over the room
  ground he stands on for 2 s rolls home (a toss from the shaft's foot can come down two ledges up, past his double jump: a dead end
  without it).
- **P3** the behaviour was 38A's (a landed bead keeps its ledge lit). Mine: the lead's painted light-only ledge drawn in glow-bead rooms
  (`puzzlePlay.ts:2666`, every other room keeps the kit's stone plate), proven up the shaft (`shaftHall.test.ts` P3).
- **P5** `eyes.ts:39` `EyePair.lit`, `:95 eyeLitBy`, `eyeStep` leaves (narrows, slides `EYES.away` 140 px away from the light, gone)
  when a kit light comes within `lit` px; `pieces/eyesPiece.ts` reads new `PieceHost.kitLights` (`stagePiece.types.ts`,
  `engine.ts` pieceHost: `kit.lights()`; a carried bead gives no light). No hit box (unchanged).
- **(c) the 'roll' line** `puzzleKit.ts:194 RoomTips.roll`, `puzzlePlay.ts:1056`: said once, the first time a bead he THREW is lost;
  bead row `rolled` lays it. Never a latch's, a respawn's or an out-of-reach roll.
- **Painted art** (the lead's c04d0d25b): `src/assets/w3-38/cradle-dead|cradle-lit|light-ledge|shaft.webp`, `src/game/beadRoomArt.ts`
  (each baked once), catalog rows `w3-38#cradle-dead`, `#cradle-lit`, `#light-ledge` (w3.json), `#shaft` (cast.json); emitted by
  catalog_master.py, only those 4 rows added. **The shaft backdrop** `backdrop.ts:21` kind `'shaft'` (600 wide at its aspect, foot on
  the floor line), drawn by `pieces/backdropPiece.ts:30`.
- **P6 the bot** `tools/inspect/firsttimer.ts`: the next dark ledge is the LOWEST within his double jump over his ground, either side
  (`:6070`), else the next a throw reaches; throws predicted with every room ledge solid (`:1452 beadSolid`: a toss lit and landed on the
  ledge over its target); a follow hop may be a DOUBLE (`:1460 hopDblLandsOn`, the engine's secondJumpV) up a shaft or across a gap with no
  room to run; sent on, never back down and well inside the ledge; the cradle step (`:6147`: to it, facing it, a fresh tap); a bead room
  is no puzzle to be put past while the skill is on (`:3825`). `beadBots.ts --toy 3-82|3-83`.
- **Toy 3-82** `direct/shaftHarness.ts`: drip; cradle + gate taught flat; the shaft: 8 light-only ledges 140 up / 150 across (left four,
  right four), the painted shaft behind; the shelf; a second cradle + gate; two eye pairs on the shaft's dark side.

## How a level lays it (for DIRECT-38; the toy 3-82 `direct/shaftHarness.ts` is a worked row)
- One `beads` row per bead room (ENG-38A's: `drip`, `x0`, `x1`, `up`, `down`, `ledges`, `say`) plus, from me:
  `cradles: [{ x, floor, gate: { x, floor?, h? } }]` (up to 6; the cradle sits on the floor at x; its gate is the kit's latching root gate,
  door on `gate.floor` (default the cradle's floor), wall `h` (default KIT.gateH 330)). The room's way on is its LAST cradle's gate.
  `rolled: '<Dot line>'`: said once, the first time a bead he threw is lost and rolls home. `up` must reach the top of the climb (3-82:
  `up` 1460 for a shaft 1260 px tall plus room).
- The cradle: set in (a tap within his reach in front of him on its floor snaps to it) or thrown so it falls through its mouth within
  **±30 px** of its middle (34 px over its foot). Latched for good; the bead rolls home to his feet in 0.9 s.
- **Never out of reach (piece rule):** a bead lying more than **230 px** over the room ground he stands on for **2 s** rolls home.
- **The shaft that the bots climb** (3-82, both settings, 108/108): light-only ledges **140 px rise** each (his single jump climbs
  ~117-123, his double ~212-214 flown, DOUBLE_RISE 185: 140 is a double, 45 px under it), **150 px across** between middles, **140 wide**,
  left four then right four, the shelf 140 over the last. Tossed up, a bead lands ~114-150 px ahead of him, so 150 across is the most
  a toss reaches from a ledge's far side. Keep two steps up out of the toss's fall (the bot throws with every ledge solid and refuses a
  throw that comes down on the wrong one; the engine's 230/2 s rule catches a player's).
- Eye pairs: `eyes: [{ x, y, lit: 100 }]` on a beat: `lit` px is how near a kit light must come; the pair slides 140 px away from it.
- Painted shaft: `backdrops: [{ kind: 'shaft', x, floor }]` (600 wide, 1545 tall, foot on `floor`, a floor laid under its middle).
- **Dark up a shaft:** a `dark` row covers 320 px over its floor line and 260 under it: stack rows every 580 px up a shaft (3-82: floors
  1800, 1220, 640), or its upper ledges show in full light.
- A latched cradle frames him, the cradle and its gate for 2.2 s (no far-gate pan): keep gate and cradle within about 300 px of each other
  so an upright screen holds all three (3-82: cradle 760, gate 1000, him 70 px short of the cradle).

## Proof (counts lines from the logs, reference/qa-reports/ENG-38B/)
| bar item | counts line | log |
|---|---|---|
| tsc | `EXIT 0` (b86576263 and every head after it) | (run inline, no log file) |
| generalitycheck | `97 engine files (309 exempt ...), 26 literals, 26 known` `PASS` | (inline) |
| touched (tools/team/touched.ts from release-0.10.10, 98be3f7e7..b86576263, 283 files, run BESIDE the lock, the lead's yes) | `# tests 2324` `# pass 2315` `# fail 5` (+4 todo); the 5 are all tools/validate/validate.test.ts (chase outrun, 3 route, 1 beats), INHERITED: alone on 98be3f7e7 `# tests 43` `# pass 38` `# fail 5`, alone on e143ed46e the same 5 (validate-alone.txt; ENG-38A found the same). Run on b86576263 BESIDE the lock (the lead's yes, 1:12 PM); the 5 fails re-run alone as the lead asked | touched-list.txt, touched-run.txt |
| own tests + puzzlePlay's direct importers on the final head | `# tests 313` `# pass 313` `# fail 0` (every touched test file that imports puzzlePlay, the toy, beadRoomArt or backdrop) | own-tests.txt |
| shaftHall.test.ts (12: cradle set in; thrown in 28 px / just outside 34 px; shaft ledges lit; out of reach rolls home; eye pairs; the roll line) | `# tests 12` `# pass 12` `# fail 0` | planted.txt (unplanted run) |
| castBots 3-82, seeds 1-12, both settings, final head | `bead toy 3-82, skill on: 0 bot/setting lines FAIL`, every line `12/12 PASS`; 108 rows: 108 pass, 0 put-pasts, 0 rescues, 0 lives lost; per run fetch 11, toss 9 (1 from the floor + 8 up the shaft), cradle 2; times 36-101 s | beadbots-3-82-final.txt |
| castBots 3-83, seeds 1-12, both settings, final head | `bead toy 3-83, skill on: 0 bot/setting lines FAIL`, every line `12/12 PASS`; 108 rows, 0 put-pasts, 0 rescues, 0 lives lost (ENG-38A's toy, re-proved on my bot changes) | beadbots-3-83-final.txt |
| planted P4 latch off | 4 of 6 P4 tests RED (the "just outside" ones stay green: correct) | planted.txt |
| planted P4 mouth 30 -> 40 | the "just outside 34 px" test RED both settings | planted.txt (second block, ee668906e) |
| planted P3 (BEAD.high 9999) | P3 RED both settings | planted.txt |
| planted P5 (eye pairs read no light) | P5 RED both settings | planted.txt |
| planted (c) (roll line never told) | (c) RED both settings | planted.txt |
| planted P6 (bead skill off) | `bead toy 3-82, skill OFF (planted): 9 bot/setting lines FAIL` (every line 0/12) | planted.txt |
| lock vs 98be3f7e7 (recorded by me, --layouts 16) | b86576263: `lock: 102/102 stages unchanged`; final head e143ed46e: `lock: 102/102 stages unchanged` (only toys move: 3-82 and 3-83 are in no world's list, NOTHING LIVE) | lock-base.txt, lock-check.txt, lock-check-final.txt |
| drawcheck 3-82, 3-83 | e143ed46e: `played 4 of 4 asked` `PASS` | drawcheck.txt |
| stills, upright 390x844 and sideways 844x390 | `no page errors`, 13 shots each way | shaftshoot.txt, pics/ |

## Polish check (my look at the stills, as on a phone)
- Cradle, gate and Pokey in ONE upright screen as the gate lifts (pics/2b-gate-lifting-upright): fixed in the engine (the far-gate pan
  showed only the gate, him off screen); the painted pot reads dead (grey bands, 1) and lit (teal bands, 2a-3), the bead rolling to him.
- The shaft (9-shaft-from-below, 8-climb): the painted rock wall behind, the painted slabs show only in the bead's pool; the climb is dark
  to its top (the toy needed dark rows stacked up it: a dark row covers 320 px over its floor, 260 under).
- The dark ledge then lit (6, 7): from the shaft's foot, ledge 0 dark over him; tossed, the bead lies on it and lights it and the next.
- Eye pairs, upright (4, 5a-5d): it narrows, slides left away from the light and fades over ~1.1 s, gone at 1.35 s: no pop.
- **Rough spot, named:** sideways, the low pair does not show in the 4/5a-5d frames (I could not find it even brightened; sideways the
  pairs DO show elsewhere: 1-cradle-dead at the top, 8-climb over his head). Cause not found in the time: likely drawn under the HUD's
  progress bar by the far-back parallax. Not fixed.
- The eyes are small by design (EYES.w 24, "about a third of his head"); on a phone they read as two amber dots.

## Found, not mine
- tools/team/touched.ts is not in the repo at any ref: the touched list is made by an import-graph script (changed source files and every
  test that imports one directly, the engine card's rule 7): touched-list.txt; it holds all 272 of ENG-38A's files.
- ENG-38A's follow run-up runs off a narrow ledge when no standing single hop reaches (3-83 kid Easy seed 11 once my target order moved
  the random path onto it): fixed by letting the follow take a standing double.

## Learned
- A toss up a shaft lights the ledges it passes and comes down on the HIGHEST lit top it crosses: predict a bead's throw with every
  light-only ledge solid, never only the target.
- A bot's double hop must be flown with the steer it really sends: a "thumb up" mid-air is not airStep(0) in the engine (the touch
  layer's let-go lags); keep the steer held, and give the layout room for it.

## Follow-up (the lead's GO 2:27 PM; accepted at 58385dfe0)
- **(2)** `direct/lay.ts` `BEAD_LEDGE_IDS` 24 -> 32 (exported; plain words; a room's other ids drip, bead, cradle1-6, gate1-6):
  `beadCheck.test.ts` lays 32 ledges + a cradle, every id distinct, a 33rd refused. Planted back to 24: RED. (followupA-planted.txt)
- **(3)** `stageDrawKeys.ts:18` hum-grotto only for a 'grotto' backdrop; a 'shaft' keys nothing (backdropPiece.ts:43 bakes it at the piece's
  start). `stageSheets.test.ts` new test; planted (the old any-backdrop line): RED. registrycheck (whole gate) PASS; touched.ts
  e143ed46e..c18794439, 36 files: `# tests 345 # pass 345 # fail 0`; lock `102/102 stages unchanged`.
- **(1)** `firsttimer.ts` the bead bot throws into an unlatched cradle ACROSS a gap ahead from the nearest spot on his ground whose
  throw drops through the mouth within 26 px, before crossing. Toy 3-82's top: a 220 px deadly pit, a light-only ledge by its near lip,
  the cradle on the far lip, the gate past it. castBots 3-82 and 3-83 seeds 1-12 both settings: 108/108 each; planted (the across-throw
  off): `9 bot/setting lines FAIL`; 8 of those 108 planted runs still latch it without the skill (all Normal; not traced; accepted as named).
- **On 3-8's own island shape** (side branch t-eng-38b-cradlegap 918dfd059, not merged): the bots latch beat 6 with or without the skill:
  a bead sent on to the ground ahead lands on the island in the cradle's mouth. A forward throw reaches ~263 px out at mouth height.
