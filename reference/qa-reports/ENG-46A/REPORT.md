# ENG-46A REPORT: 4-6 "Mid-Dive"'s engine pieces

**NEXT STEP:** __NEXT__

Branch t-eng-46a, base 6f4d441e9e0bf1f0058bc5964bce5ac08dd597df. **Code head aadbd3c3c093ebb26a9d9c7e04dc19df095d442b** (nothing outside
reference/ after it). GO 5:55 PM ET; this report __NOW__ ET.

## What changed (file:line on the code head)
- `src/game/dive.ts` (new): the rules. `divePhase` her clock (tell, dive, wake, quiet; a great dive waits, goes, is gone), `diveBody` her
  body down the line, `underLip` the rock lip's cover, `bodyMeets` the hit, `wakeShift`/`wakeAt`/`wakeGust` the lean with a gust,
  `wakeRide` the time a wake must blow, `DIVE` (with `again`: a missed great dive comes again), `DIVE_EASY`. `DiveRow.fall` the tall fall.
- `src/game/pieces/divePiece.ts` (new): runs and draws it (step, respawn, hurts, `lifts`, `wakeMiddle`; layers under/world/front/screen).
  Dot's row line by `host.say` (dotGuide.ts untouched). Drawn only from the lead's paintings (diveArt.ts); the spray screen from the falls
  set's own mist (none was painted).
- `src/game/diveArt.ts` (new): the eight paintings (src/assets/w4-46/, the lead's hf46 cut, copied unchanged), each named by its inventory
  id (`DIVE_INV`), drawn at half its pixels; the lane and the tall fall baked once with faded edges (`DIVE_FADE`).
- `src/game/engine.ts:3093` one term: `|| piecesLift(this.pieces, p.x, p.y - 32)` (false on every stage that lays no dives).
- `src/game/pieces/index.ts` the kind registered, `piecesLift`; `src/game/stagePiece.types.ts` `lifts?`.
- `src/game/direct/lay.ts` `Beat.dives`, `diveEasy` (Easy in ONE place: tell x1.5, wake +60 px and x1.5, cycle x1.5 from the same start),
  `diveFaults` (tell >= 1 s, a quiet spell, a wake long enough to ride and clear of solids, the spire and the tall fall in the world).
  Each wake goes into `stage.updrafts` for the level check only, never `w4.updrafts` (the engine lifts only while it blows).
- `src/game/stageManifest.ts` key `dive-art` for a stage with dives; `src/game/plainSheets.ts` loads and decodes her pictures before the
  first frame. `src/game/stageGenerator.ts` `GeneratedStage.dives`.
- `reference/art/CATALOG-MASTER.csv` 8 rows `w4-46#...` appended; `src/game/art/inventory/w4.json`, `cast.json` re-emitted (exactly those
  8 rows added, checked by a row diff).
- `src/game/direct/diveHarness.ts` (new), `src/game/threadFixtureStage.ts` the five toys (DEV only): 4-90 her line and the lip, 4-91 the
  wake (a feather rides it first), 4-92 let go early, 4-93 crosswind, 4-94 her great dive. Placeholder words marked `// toy words`.
- `tools/inspect/firsttimer.ts` `DIVE_SKILL`, `inLift` (reads the piece's lift), `diveStep` (step out / tuck, wait the tell, wait at the lip
  for her wake and go as it blows), `wakeSteer` (seek the leaning column, ride over its middle, let go when her told line crosses the way
  up). New rules only. `tools/inspect/diveBots.ts` (new, `--input fake|touch|pad`), `tools/inspect/diveshoot.mjs` (new).
- `reference/qa-reports/ENG-46A/tools/pagebot46.mjs`: REL-41's page bot with two additions (the toy's config for the bot's own model; a
  one-time `__play` restart if the bot has not taken over after 15 s, a start race seen under load).

## Proof table (logs under reference/qa-reports/ENG-46A/, all on the code head unless named)
__TABLE__

## Pictures
- `stills/sovereign-frames-upright.png`, `-sideways.png`: Q2, her old painted frames at the fight's size: soft and blocky (the lead painted E).
- `stills/toys/*.jpg` and `stills/toys/SHEET-upright.png`, `SHEET-sideways.png`: every toy, both shapes, real game at 2x, her paintings in:
  4-90 tell, dive, under the lip; 4-91 her dive, the wake with its feather; 4-92 her second line told, her second dive; 4-93 the leaning
  wake; 4-94 her great dive told, its spray, her pull-up.
**Rough, said plainly:** (1) in a still the wake reads like a second white waterfall beside the falls; it reads as rising only in motion.
(2) Her second line on 4-92 is faint against the white falls. (3) The great dive's spray screen is the falls set's mist bits, flat grey
bands (D was not painted). (4) Her lane at full strength read as two hard light beams; it is drawn at 70% with faded edges and ends now.
(5) Pokey blinks in the stills: the shoot script holds him invincible.

## Found, not mine
- engine.ts:3093 still names World 9 (`worldIndex === 9`) for the vents' lift: generality debt from before (in its known list), untouched.
- REL-41's page bot can start late under load (its hook after the page's engine): my copy restarts the toy once.
- darkBots.test.ts is slow on every head (the lead's note): __DARK__ in my touched run.
- The lock prints "gen2 gained verdicts and drops (not hashed)" for many stages on both the check and the record: informational, not a change.

## Learned
- Prove a toy NEEDS its skill: run the bots with the skill switched off. My first line toy let every bot walk past her unseen, my first
  let-go test passed with the release planted out (the rider steered out instead), and only the control run (124/270 vs 540/540) showed it.
- Run the bots through the touch driver too (`--input touch`): the fake driver hid a crosswind miss the page bot found.
- A once-only event must come again if it can be missed without dying, or a player is stranded (her great dive).

## Hours and cost
__COST__
