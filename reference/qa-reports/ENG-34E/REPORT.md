# ENG-34E: the builder's phrase check + the plain bots (new player, careful player, both with the child's thumb) on 3-4's toys

**NEXT STEP:** NEXT_STEP

Branch t-eng-34e from fc3980127. Every commit [skip ci]. Every claim CHECKED by me (ENG-34E) unless marked. Logs: `logs/` beside this file.
Rulings by the lead on the way (9:43, 9:51, 9:55, 10:04, 10:09, 10:11, 10:13, 10:18, 10:20, 10:25, 10:27 PM ET, 12-08) are named where they apply.

## What changed (file:line)
- `src/game/phraseCheck.ts` (new, engine, pure): `phraseFaults`, called by `src/game/direct/lay.ts` right after `layBar` (throws by name).
  - **Every note on its beat**: each note of each phrase (crept, walked, a hum climb's grab and knots) is reached at full pace by a sloth who
    sets off ON the ONE no later than its beat (+33 ms) and inside its bars. Paces `REACH`: run 285, creep 85, catch 0.4 s, knots a beat.
    A note it cannot place (never met, a change of root, no floor to catch a root from) is a fault: it never credits.
  - **0b, a crept note is met only hanging** (natural approaches): refused if a standing body on a floor within `STAND_SHORT` (half his body,
    `narrowBank.ts BODY_W`/2, + a frame of his run: 31.5 px) of its line meets it, or a floor under its root ends, on its approach, within the
    ON-TIME running jump's flight (`flightShort` = `REACH.carry`, flown over every phase: 69.2 px Normal / 55.3 Easy, + a frame).
    A late or double-jump scramble past it is not refused: it earns a soft note.
  - **No hazard he can fail by design** ahead of a ledge within (bars + 1) x bar at a full run (liana, pad/cap row, soft-water gap, fall gap).
  - **No rule 0** (a comment says why): a floor under the root moved the child's walk-off, it did not end it.
- **The put-back field (3 lines):** a ledge row may name `putBack: [{x0, x1}]`, the stretches ahead where a put-back to it is the INTENT; a
  hazard there is allowed and the bots' put-back share leaves it apart. A name outside the phrase's reach is refused as stale.
  `putBackFaults(DIRECT_LEVELS)`: TOYS ONLY: a shipped stage that names one is refused (a registry test, planted).
- `src/game/direct/lay.ts`: the import; `Beat.ledges` takes `putBack`; `checked` ledges; `phraseFaults` after `layBar`.
- `src/game/direct/barHarness.ts`: ONE data field, the 'start' ledge names the pool `putBack` (no geometry; the pit row shares it).
- `src/game/threadFixtureStage.ts` (shared with 34C/34D; every line): `import { STAND_SHORT }`; a comment line on HUM_TOY; new `humToyWater`
  (the far bank starts at `HUM_TOY.water[1]` or a standing reach past the last creep note: Normal 2500 unchanged, Easy 2529.0); in
  `humToyLayout`: `water = humToyWater(setting)` on its const line, beat A floor `x1: water[0]` (= 1700, as before), creep floor
  `x0: water[1]`, creep softWater `x0: water[0], x1: water[1]`. Everything else as at fc3980127.
- `tools/inspect/plainBots.ts` (+ `.test.ts`, a line in `tools/engine/rolled.units.json`), `tools/engine/creepshoot.mjs` (the still).
- Not touched: thread.ts, firsttimer.ts, phrase.ts, barRows.ts, hum.test.ts, any stage.

## The toys this took (the lead asked for one short list)
TOYS

## Proof table
PROOF

## Found, not mine / for the lead
FOUND

## Learned
- A bot that "knows nothing" still has numbers, and a number can be a bias: the new player's first let-go window never reached Easy's
  forward swing. And a flown reach has a PHASE: the on-time carry was 51.8 px at one lip and 69.2 at another (9.5 px a frame).
- Before moving a toy to cure a bot's failure, find where the failure comes from: the child's walk-off followed its LIP AIM, so every lip
  moved it and none ended it (four geometries). Fix the measure (the put-back share), not the floor.

## Hours and cost
Started 9:35 PM ET (session created 02:34 UTC), report REPORT_TIME. get_session gives no dollar figure; not known to me (Opus 5.5 high).
