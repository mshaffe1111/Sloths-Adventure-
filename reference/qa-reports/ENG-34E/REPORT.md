# ENG-34E: the builder's phrase check + the new-player and careful bots on 3-4's toys (report)

**NEXT STEP:** NEXT_STEP

Branch t-eng-34e from fc3980127 (ENG-34M's code head). Commits [skip ci]. Every claim below is CHECKED by me (ENG-34E) unless marked.
Logs: `reference/qa-reports/ENG-34E/logs/`.

## What changed (file:line)
- `src/game/phraseCheck.ts` (new, engine, pure): `phraseFaults` and its paces `REACH` (run 285 px/s, creep 85, catch 0.4 s, slack one step).
  - Rule 1, EVERY NOTE ON ITS BEAT: each note of each phrase (crept from a root, walked, a hum climb's grab and each knot) is reached at
    full pace by a sloth who sets off ON the ONE (the worst case; he may always wait) no later than its beat (+ 33 ms), and inside the
    phrase's bars. A note it cannot place (never met; a change of root; no floor to catch a root from) is a fault: it never credits.
  - Rule 2, NO HAZARD HE CAN FAIL BY DESIGN IN A PHRASE'S REACH: ahead of a ledge, within (bars + 1) x bar at a full run, no liana, no
    pad/cap row, no soft-water gap, no fall gap, unless named (below) or the soft water's own back spot is on the ledge. Behind is not held.
- **The put-back field (the lead's ruling 9:43 PM, (A)):** a listening ledge row in a direct level may carry `putBack: [{ x0, x1 }]`,
  the stretches ahead where a put-back to it is the INTENT; a hazard there is allowed. A named stretch must lie ahead inside the ledge's
  phrase reach in time, or it is refused as a stale name. (`src/game/direct/lay.ts` Beat.ledges; stripped before the engine's ledges.)
- `src/game/direct/lay.ts`: imports the check; `checked` ledges kept with their `putBack`; `phraseFaults` called right after `layBar`
  (throws `direct level <id>: ...` by name, as the bar's other faults do).
- `src/game/direct/barHarness.ts`: ONE data field (the lead's 9:43 ruling): the 'start' ledge row names the pool as its intended
  put-back, `putBack: [{ x0: BAR.pool.x0, x1: BAR.pool.x1 }]`; no geometry moved; the pit row shares it. Header line added.
- `src/game/phraseCheck.test.ts` (new): the toys green, the plants red by name, the paces flown (InputEngine, real engine).
- `tools/inspect/plainBots.ts` (new, test helper) + `plainBots.test.ts` (new; a line in `tools/engine/rolled.units.json`): the NEW PLAYER
  and the CAREFUL PLAYER (rules in the file's header), through `RealPlay.useRealInput` (InputEngine), phone sideways, real harm, NO
  rescue; the NEVER-STUCK GUARD (8 s with neither him nor any piece within 700 px changing); every put-back counted by place and by phrase.
- Not touched: thread.ts, firsttimer.ts, phrase.ts, barRows.ts, any stage's data, the hum toy.

## Proof table
PROOF

## Found, not mine / for the lead
FOUND

## Learned
- A bot that "knows nothing" still has numbers, and a number can be a bias: the new player's first let-go window (0.3-1.6 s) never
  reached Easy's forward swing and looped 3 of 16 Easy runs. Draw a naive timing over the WHOLE cycle the screen shows, never a guess.
- A check that cannot judge a case should refuse it by name rather than credit it: the level line then asks for the case, not a pass.

## Hours and cost
Started 9:35 PM ET, report REPORT_TIME. Cost: get_session gives no dollar figure; not known to me (Opus 5.5 high).
