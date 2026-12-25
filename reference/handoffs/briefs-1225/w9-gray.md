# World 9, the gray sketches (the lead, Fri 12-25). One builder, one level.

**Read, in this order:** `reference/RULES.md` and `reference/cards/engine.md` (branch ccr-30301e37-pzupmq); `reference/design/v2/w9-picks.md` (branch claude/practical-hopper-ddpvwh): your level, the line above it, the last two sections; `w9-ground.md` and `w9-pieces.md` (branch t-w7-scout): your level's part, traps included. The pitch your level comes from, if you want more.
SCOUT-W7's hard read of the choice comes about 3:20 PM; if it changes your level, I write to you. Start with what is right whatever it says.

**Base:** main f4ea3b3b5d093c174d96db1c55388dc966ad3fb5 (0.10.25), your own branch t-<your name>. Push there only, `[skip ci]` in every subject. No pull request.

**What it is:** 60 to 90 seconds of plain gray on a toy page of its own (`python3 tools/testlink/build.py --toy w9N`), played with one thumb, upright and sideways. It answers ONE question: **does a child find the turn without being told, and is it fun?** Easy start, the rule, the turn, one hard place, the ending in its simplest shape. No paint, no story lines but the one rule line. Gray on gray, never a gray thing on a painted background.

**Order of work**
1. The one thing the level lives on, on 10 seconds of ground. Play it. If it isn't fun there, stop and tell me: that is a good result.
2. If you build a shared piece (fire along a line: 9-4; the one behind him: 9-8; the crust: 9-5; heat and shade: ENG-W7DIG), hand its hash to whoever waits as soon as it runs in gray, before your own level is good. A shared piece names no level.
3. The rest of the sketch.

**Never:** a drawn thumb, ring, arrow or flight line; a still thumb over 4 s; a blind leap; somebody stuck (from everywhere he can stand there is a way on or back; whoever falls loses at most 30 s); a meaning told only by color or only by sound. A flick thumb LIFTS after 0.1 to 0.25 s. Heat costs time, lava a heart. A second finger never needed.
**Two traps:** every picture the toy swaps must be on `tools/testlink/toyblank.json` or it is missing on the page; and your eyes go on the BUILT page, not the dev server, both ways up.
`engine.ts`, `stagePiece.types.ts`, `direct/lay.ts`: small marked blocks. Rows of your level go where ENG-W7DIG's `direct/world9.ts` says.

**Checks for a sketch:** tsc 0, your rule tests, `npx tsx --test src/game/pieceSounds.test.ts`, the toy's smoke, a touch player that wins the built page with three thumbs (late, a child's, one that never stops). Not the full suite.

**To me:** a line at step 1 (is it fun, in your own hand's words), then the whole sketch by about 5:30 PM: full hash, four pictures (two each way up), seconds, what a child will not see, what you do not trust. Rough work comes back.
