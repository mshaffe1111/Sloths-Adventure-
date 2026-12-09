# ENG-34D: 3-4's exit plays his song back, and the card counts it (the exit replay + the per-phrase tally)

**NEXT STEP:** STATUS_LINE

Branch t-eng-34d from fc3980127 (t-eng-34's code head). Every commit [skip ci]. Logs: `reference/qa-reports/ENG-34D/logs/`.
CHECKED = I ran it here (clean worktrees: head, base fc3980127). Rulings by the lead: 9:45 PM (the card WAITS for the replay, at
most 6 s, any tap ends it; the whole performance spread evenly, a short rest between phrases) and 9:51 PM (camera stays on Pokey: (a)).

## What changed (file:line on the head)
- `src/game/humReplay.ts` (new, pure): the record = his LAST take of every phrase note, in his order (`lastTakes`); the replay plan
  (`replayPlan`: from the first stage beat after the door, notes a space apart, one space of rest between phrases; a space is half a
  beat at most and less to fit `REPLAY.most` = 6 s); the tally (`humTally`, `isGold`); the saved best per phrase (`mergeHumBest`).
- `src/game/pieces/threadPiece.ts` (ADDS only): `replaying`, `replayLook(id)`, `exit(host)`, `skip()`, `stats()`, `exitHolds()`,
  `lightReplay`, `stepReplay`; `step` runs the replay instead of the hum once at the door (1 line changed: `stepHum` behind `else`);
  `draw` gives a phrase thread its replay look (gold, pale, dark) (3 lines added, 1 changed: `s.reach`). Each replayed note is emitted
  through `emitHum` as a `HumNote` with `replay: true` (t = due = its replay time; how/off/verdict the take's) for 34C's voice.
- `src/game/thread.ts`: +3 lines, `HumNote.replay?: true` (a field added, nothing else touched).
- `src/game/engine.ts` (ADDS + 4 changed lines): imports exitPieces/skipPieces/piecesHold/piecesStats; fields `exitOn`, `exitTap`,
  `exitHeld`; at the open door `exitPieces` (the `exitTotemReached = true` branch); at the top of `update` a NEW tap (punch, jump or
  kick press; a still tap on the glass is a punch, touchGestures.ts) ends it; before the win, `piecesHold` holds the card and him at the
  door; stars, the finish time and `StageStats.timeSec` subtract `exitHeld` (0 on every stage without a holding piece: the base's numbers);
  `buildStats` merges `piecesStats` (adds nothing on a stage whose pieces add nothing). `exitTapDown()` added.
- Generic hooks, no stage id: `src/game/stagePiece.types.ts` (`exit`, `skip`, `exitHolds`, `stats` on StagePiece), `src/game/pieces/index.ts`
  (`exitPieces`, `skipPieces`, `piecesHold`, `piecesStats`). (`holds` was taken: PacerPiece has a private field of that name, so `exitHolds`.)
- `src/game/badges.ts` `StageStats.hum`; `src/game/stageBest.ts` `StageBest.hum` + mergeBest keeps it; `src/App.tsx` passes the run's
  tally to mergeBest (2 lines). An old save: no `hum` key in, none out (test).
- `src/game/threadArt.ts` `ThreadShow.pale` (a soft replayed note: the lit look at 0.42 of its light).
- `src/components/HumTally.tsx` (new) + `StageCleared.tsx` (+4: the row under the chips) + `hud/cleared.css` (+11): "6/6" gold pill with a
  glowing bead, "2/4" pale pill. Numbers only; its aria-label numbers only. No row without a hum.
- Tests: `src/game/humReplay.test.ts` (9), `src/components/humTally.test.ts` (2) + `humTally.base.json` (the BASE card's markup).
  Stills tool: `tools/engine/replayshoot.mjs`.

**Why the tap is a new punch/jump/kick press and not "any fresh input" (input.moves):** at the door the bots (and a thumb) let go of the
steer; the gesture layer counts that change of direction as a fresh input, so every replay was skipped on its first frame (seen in my
first engine run: the card came 33 ms after the door). A still tap on the glass is a punch (touchGestures.ts), so a new press is the
player's tap. A press still buffered from the run in is not new (read at the door), so it cannot end the replay either.

## Pace (the lead's ask; CHECKED, the test's printed line, logs/new-tests.txt)
`PACE: toy (10 notes, 2 phrases) Normal 0.475 s a note, 5.22 s, Easy 0.545 s a note, 6.00 s; 5 phrases 25 notes Normal 0.207 s a note,
6.00 s, Easy 0.207 s a note, 6.00 s`. On the toy the card came 5.50-6.63 s after the door (the wait to the first beat included).

## Proof
PROOF_TABLE

## Stills (pics/, the real page at 400x880 and 880x400, 2x; logs/replayshoot.txt, no page errors; the lead opened them, 9:59 PM)
Creep set off half a beat late (6 SOFT), climb on ONE (4 TRUE), then to the door.
`1-replay-door-*`: mid-replay as the player sees it (8 of 10 replayed). Sideways: the climb thread gold with its beads at the left
edge. Upright: no thread in view (the camera stays on Pokey; ruling (a)). `2-replay-creep-*`: the same moment with the view put over the
creep (the engine's own render, clock held): six PALE threads, each with its soft ring. `3-card-*`: the tally `0/6` pale, `4/4` gold.
Polish check: my first pills were light-on-dark and nearly invisible on the parchment card; restyled (cleared.css), re-shot, readable both
ways, nothing cut, no wrap.

## Found, not mine
- The replay lights threads off screen: only threads near the door are seen. Ruled (a) by the lead; the camera back along the path
  belongs to the later "Dot flies the lit cave" job.
- With a rushed bot (HUM_SKILL.rush) the climb is rushed too, so a gold-and-pale card on the toy comes from the stills' own play.

## Learned
- A tap at the end of a level is a new PRESS, not a fresh input: letting go of the steer is a fresh input.
- React's useId values change when a sibling is added: compare card markup with the ids read in order, and asset urls with the repo root
  written out.

## Hours and cost
HOURS_LINE
