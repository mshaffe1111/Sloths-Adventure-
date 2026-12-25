# ENG-W9HEAT: hot ground with shade (World 9's first shared piece), Fri 12-25, 3:15 PM ET

Base: main f4ea3b3b5. Gray. In no level yet. `python3 tools/testlink/build.py --toy w9heat`, or `?fixture=w9heat` (stage 9-90).

## What is not known, worst first
1. **Nobody has heard the hiss.** It is a new sound made in code (`hiss`: a small "tss" for a hot foot, a long "pssh" when he is cooled). The sound tests pass; no ear has judged it.
2. **No real child, no real phone.** The three thumbs are programs. Speed on a phone was not measured; while he is hot he is drawn on a small canvas of his own first (one, always the same).
3. **The fan is not a painted pose.** He sits in his painted "slump" with a leaf drawn in front. World 9's paint needs a real one: sitting, fanning, face up.
4. The full test list was not run. Run on this code: see "Tests" at the bottom.
5. A finger's play of the page knows where the shade is: it proves a thumb can do it, not that a child will.

## The rule (src/game/heatGround.ts, HEAT)
- On hot ground he goes pink, hops from foot to foot, gets slower (from 35% on, down to 45% of his pace), and at the top sits and fans himself 1.5 s. 1.45 s running, 3 s standing; Easy 1.5 times as long. Never a heart.
- Shade, a puddle, ground that is not hot, water, a vine: over at once, in that step.
- In the air he gets no hotter and has his full pace. **So a hop is the way over**, and nobody has to say so.
- He gets up with enough left to go on: the longest stretch a level may lay costs one more rest at most.

## For a level (direct/lay.ts)
    hot: [{ x0, x1, y }]
    cools: [{ kind: 'leaf' | 'rock' | 'cloud' | 'wing' | 'puddle', x, w, y, goes?: { to, s, rest, back?, from? } }]
`goes` with `back`: there and back. Without: over him one way, then gone for `rest` s. Leaf, cloud and wing may move. Moments for a line: `heat:sat`, `heat:cooled`.
Laid wrong, the level does not build and says why (heatFaults): no cool place in an upright view from some hot place, at any time, whichever way he looks; a flag or the start on hot ground; a shade too fast to walk in, or too narrow.
**What that means for a designer: about 350 px of hot ground at most between two cool places** (upright he sees 308 px ahead and 125 behind), and about 520 px under one moving cloud.

## Measured on the toy (Normal unless it says)
| | time to the door | sits down |
|---|---|---|
| the same ground with no heat, never stops | 31.1 s | |
| never stops, only runs | 36.8 s | 2 |
| hops when his feet are hot | 31.3 s | 0 |
| late (stops 0.9 s anywhere), 6 plays | 75 to 81 s | 10 to 14 |
| child (to and fro, stands, hops), 6 plays | 57 to 71 s | 6 to 10 |
| Easy: never / late / child | 31 / 57 to 63 / 52 to 71 s | 0 / 0 to 3 / 1 to 6 |

My first numbers let him run through it all for 0.3 s: the heat was only paint. Now running costs 6 s.
Not one heart lost in any play. Built page, a finger on the glass, to the door: upright and sideways, Normal (51 s) and Easy (49 s); at each of about 500 to 670 looks on hot ground something cool was in the picture.
Each cure taken out turns its test red: the slower pace, the sitting, getting up cooler, ending at once.

## World 9's list
`src/game/direct/world9.ts`: a place for each of the ten levels' two lines, empty, so nothing in the game changes. Joining World 8's list, registry.ts will clash in two places: keep both lines.

## Heat and shade that come, go and move (the lead, 2:49 PM: 9-1's shade grows, 9-4's look slides, 9-6's mud and sleepers)
`host.heat?.()` in any piece's step (heatGround.ts HeatDoor). What is said holds for ONE step; say it again each step; stop, and it is gone.

| | |
|---|---|
| `hotNow(x0, x1, y)` | this ground is hot now; the glow is drawn here (9-4's look) |
| `coolNow(x0, x1, y)` | shade here now, as wide as it is by now; the blue on the ground is drawn here, the crown or the sleeper by whoever says so (9-1, 9-6) |
| `coolHim()` | nothing warms him this step (9-6's mud, 9-9's sock) |
| `isHot(x, y)` | is this spot hot now, shade counted (9-1's stick) |
| `heat`, `sits` | 0 to 1; he sits and fans himself |

- Plain ground never warms him. A level with only another piece's heat lays `hot: []` in a beat.
- `kind: 'earth'` in `cools`: soft ground where he can MAKE a shade. It is not cool and draws nothing, but it counts as a cool place in sight: 9-1's turn ("no shade is in sight") could not be laid without it.
- **The check cannot see what is said in play.** That a cool place is in sight from 9-4's look, and that its heat never lasts, is that level's own to test.
- Looked at on the built page, both ways up, with a stand-in that slides and one that opens. Not yet used by a real level.

## Still not built
- Hot ground laid on a floor that moves or falls (9-5, 9-9). A piece can say it with `hotNow` each step.

## Tests, on this code
- This piece's 20, green. levels.test.ts 16 of 16. tsc and the generality check pass.
- The piece, sound, hero and every direct level's tests: 581 green, none red, still running at 3:28 PM.
- The built page, a finger, to the door: upright and sideways, Normal (51 s) and Easy (49 s).
- Not run: the full list, the draw check, the lock.
