# ENG-39C: 3-9's last two pieces, the outflow parade (B4) and the friends' chimney (B5). Toy 3-77.

Branch t-eng-39c. Base 21724b52 (ENG-39A's accepted head); ENG-39B's post-revert head e04569e28 merged by hash (the lead's, 7:02 PM) as
1c3043be7. FINAL HEAD: see the last section. Every log's first line names its code hash.

## What changed (file:line by name)
- **B4 the outflow parade** `src/game/parade.ts` (pure: ParadeRow, a fixed pool of runners, paradeStep, paradeFaults; HallRow),
  `src/game/pieces/paradePiece.ts` ('world' runners behind him, 'under' hall mouth far back on eyes.ts eyeDrawn), `src/game/friendsArt.ts`
  (every picture an existing one at its catalog size; one-pose runners bobbed/skewed/rocked in code; the want kit's bloom; the hall mouth: an
  arch baked once from the lair painting's dark passage, rim lit from outside, darker inward). No hit box, nothing reads it; a respawn
  behind its trigger puts a row back. Laid by `direct/lay.ts` Beat.parades / Beat.halls.
- **B5 the friends' chimney** `src/game/friends.ts` (rows, schedule, friendsStep/friendsRespawn, THE SOFTLOCK GUARD friendsFaults,
  friendsSolved), `src/game/pieces/friendsPiece.ts`. The step: the mum's curl with her pup on her back (54 tall, the lead's ruling), a
  platform laid broken, whole when they land. The root: a Rope pushed into the ENGINE's own ropes through the new
  `PieceHost.addRope` (stagePiece.types.ts; engine.ts pieceHost), its look warmed at load (sheetWarm.ts `friends`). The light: an
  addDarkLight hole grown when the salamander is home in its crack (ENG-39B's crack.webp / crack-lit.webp), and the ledge it makes whole
  (THE KEY: drawn as World 3's glow-cap shelf, only once lit). Arrivals bottom to top, FRIENDS.gap 1.2 s; first lands 1.0 s after the foot.
  `PieceHost.wantOut` reads the want kit. validateStage walks it solved (levelCheck.ts `friendsSolved`, as kitSolved).
- **Bot skill** SKILLS.friends (tools/inspect/firsttimer.ts friendsWait/friendsSeen): waits only for the next piece in reach; a piece counts
  as used only on the engine's own contact (grounded on it, or the new `engine.landedOn`, the platform he last landed on). `tools/inspect/
  friendsBots.ts` (castRun; `--plant never:<piece>`).
- **The want kit's SHUT** (the lead's ruling): `wants/check.ts` SHUT.over = DOUBLE_RISE + FORGIVE.mantle + SHUT_MARGIN 15 (was +30: shut by 4
  px against the lip's 26 px hoist). Its planted RED in `src/game/wantRow.test.ts`.
- **Toy 3-77** `src/game/direct/friendsHarness.ts` (`?fixture=friends`): beat 1's crowd; the bat; ENG-39B's mum and salamander; the
  chimney (step / root over soft water / lit ledge over a soft-water well); beat 10's parade; the hall mouth with its eyes.
  Stills: `tools/engine/friendsshoot.mjs`.

## The proof (counts lines copied from the logs; logs beside this file)
(filled at the final head)

## Found, not mine
- **validateStage does not credit the lip's 26 px hoist** (physics.ts FORGIVE.mantle): it under-credits his reach, so its "not reachable
  without X" verdicts (wantFaults, friendsFaults, any gate) are unsound. Only the bots prove a piece is needed. (The lead: on the Next list.)
- **A 38 px step leaves a 6 px window** between his real reach alone (flown double 174.75 + hoist 26 = 200.75) and the check's credit from
  the step; the stacked 54 px step leaves 28 (14 each way, cliff 215). DIRECT-39 sizes its chimney to that window.

## Learned
- A boost of S px gives a window exactly S px wide between "out of reach alone" and "the check credits it": size a step-piece from that.
- A bot's "used" must read the engine's own contact; a buffered jump leaves standingOnId -1 by the step's end (engine.landedOn).
