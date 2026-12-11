# ENG-38A: 3-8's glow-bead, half A (P0, P1, P2, P6's bead skill, the builder's toss check, P7 the camera)

Base 98be3f7e7 (t-eng-36r). Branch t-eng-38a. Final head: see the last line. Every log's first line names its head or tree and its time.

## What changed (file:line on the final head)
- **P0** `src/game/direct/lianaHarness.ts` (new): the liana-over-water toy row **3-84** (one liana over deadly water, its sizes 3-8's
  generated roll 1's own). `helpRungFlight.test.ts:57-90,159` flies its 6 liana tests there, assertions unchanged.
- **P1** `src/game/puzzleKit.ts:33,43-50,60-72`: `ItemVariant 'bead'`, `ITEM.bead` (light 200, `carried: 0`, `rollHome`), `BEAD`
  (roll 0.9 s), `itemLight()`. `puzzlePlay.ts lights()` uses it (carried, the bead finds no ledge). `direct/lay.ts Beat.beads` (a drip,
  its bead, its light-only ledges; a kit room appended LAST, so every live room keeps its index and kit platform ids).
- **P2** `puzzlePlay.ts`: mode `'roll'` and `rollStep()` (a lost bead rolls home to his feet, never to its drip, never gone);
  `lose()` sends ONLY a `rollHome` thing there (every other thing as before). `onRespawn()`: a bead rolls home to him at the flag when
  the flag is inside its room, else drips again.
- **P6** `tools/inspect/firsttimer.ts` `SKILLS.bead`, `beadPlan()`, `beadFollow()`, `beadSpotFor()`, `beadLands()`: fetch, carry to
  the nearest spot the game's own flight lands it on the next dark ledge (else on other ground ahead), toss/throw, follow with a hop
  flown by `hopLandsOn` (a run-up when standing will not reach), set down, refetch. `FTRun.beads` counts. `castBots.ts castRun` carries
  it. `tools/inspect/beadBots.ts`: castRun on 3-83, seeds, both settings, put-pasts counted (a put-past fails the run).
- **Builder's check** `src/game/beadCheck.ts` (new), run by `layDirect`: every light-only ledge in a bead room has a toss or throw from
  the room's ground that the game's flight lands on it, lit by the bead lying there; otherwise the level is refused, naming the ledge.
- **Toy 3-83** `src/game/direct/beadHarness.ts`: drip, carry, two-ledge stair to a shelf, a 640 px pit with two light-only ledges.
- **Art** the lead's painted bead: `src/assets/w3-38/glow-bead.webp`, `src/game/beadArt.ts` (baked once at 2x its 26 px), catalog row
  `w3-38#glow-bead`, `inventory/w3.json` emitted (only that row added). The drip's thread is a thin code line (a small touch).
- **P7** (the lead's ruling 11:09 AM) `puzzlePlay.ts camFocus/beadFocus`: a bead room's exit is its drip, so the room camera leaned to
  the drip all the time and a forward throw landed off the view upright. Now, in a room with a `rollHome` item, the view leans to the bead
  while it is out of his hands (flying, rolling home, lying where it landed; the whole ledge it lit framed) and lets go (null) once he
  holds it; the engine's room blend (0.8 s) eases in and out. Every other room unchanged.
- **Harness** `realPlay.ts useRealInput(holdMs, taps)`: a tap and double tap reach the InputEngine, opt-in (no existing run changes).

## Proof (counts lines copied from the logs, all in reference/qa-reports/ENG-38A/)
(filled on the final head below)

## Found, not mine
- **Upright, a forward throw lands off the view**: the throw lands ~290 px ahead; upright the view is 390 px wide with him left of
  centre, so the landing is past the right edge (`pics/6-thrown-landed-upright.png`). A camera lean toward a flying or landed bead
  would fix it (puzzleCamera.ts). Told the lead at 10:59 AM.
- The dark's light pools sit a little under their source (his own glow too): the engine's dark drawing, the same for every light.
- Set down and refetch are counted but 0 on this toy for the bots (no throw misses; nothing makes a bot set it down): both moves are
  proven on the real engine in beadHall.test.ts, not by a bot run.

## Learned
- The first-timer's route is planned before light-only ledges are lit: a skill that lights a way must also own the hops onto it and
  off it, or the route walks him into the pit.
- `tools/art/artuse.mjs` reads any `` `name${i}` `` template as an art name: give kit piece ids as plain words.
