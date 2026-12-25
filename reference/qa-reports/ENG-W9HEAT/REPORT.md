# ENG-W9HEAT: hot ground with shade (World 9's first shared piece), Fri 12-25, 3:15 PM ET

Base: main f4ea3b3b5. Gray. In no level yet. `python3 tools/testlink/build.py --toy w9heat`, or `?fixture=w9heat` (stage 9-90).

## What is not known, worst first
1. **Nobody has heard the hiss.** It is a new sound made in code (`hiss`: a small "tss" for a hot foot, a long "pssh" when he is cooled). The sound tests pass; no ear has judged it.
2. **No real child, no real phone.** The three thumbs are programs. Speed on a phone was not measured; while he is hot he is drawn on a small canvas of his own first (one, always the same).
3. **The fan is not a painted pose.** He sits in his painted "slump" with a leaf drawn in front. World 9's paint needs a real one: sitting, fanning, face up.
4. The full test list was not run. Run on this code: see "Tests" at the bottom.
5. A finger's play of the page knows where the shade is: it proves a thumb can do it, not that a child will.

## The rule (src/game/heatGround.ts, HEAT)
- On hot ground he goes pink, hops from foot to foot, gets slower (from 20% on, down to 40% of his pace), and at the top sits and fans himself 1.5 s. 2.3 s running, 6 s standing; Easy 1.5 times as long. He gets up cool. Sat twice and nothing cooled him between: the next cool place shimmers, once. Never a heart.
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
| never stops, only runs | 32.2 s | 0 |
| hops when his feet are hot | 31.5 s | 0 |
| late (stops 0.9 s anywhere), 6 plays | 57 to 63 s | 0 to 2 |
| child (to and fro, stands, hops), 6 plays | 52 to 65 s | 1 to 4 |
| Easy: never / late / child | 31 / 54 to 56 / 51 to 62 s | 0 / 0 / 0 to 2 |

The lead's ruling (3:27 PM): a child sat 6 to 10 times, too often. Standing time alone changed almost nothing (3 to 7 s: 5 to 10 sits): it was his slow running that sat him down, so running got longer, too. **The price: who only runs now loses 1 s to the heat, where he lost 6.** The test holds the lead's numbers (child 4, late 5).
Not one heart lost in any play. (**Corrected:** until 3:42 PM the headless thumbs could not be hurt at all, a RealPlay is `safe` unless told, so their "no heart" proved nothing; the finger on the page could be. Since then they can be hurt, and lose none: the same numbers.) Built page, a finger on the glass, to the door: upright and sideways, Normal and Easy (49 s; Easy before the last change of numbers); at each of about 500 to 670 looks on hot ground something cool was in the picture.
Each cure taken out turns its test red: the slower pace, the sitting, getting up cooler, ending at once.

## World 9's list
`src/game/direct/world9.ts`: a place for each of the ten levels' two lines, empty, so nothing in the game changes. Joining World 8's list, registry.ts will clash in two places: keep both lines.

## Heat and shade that come, go and move (the lead, 2:49 PM: 9-1's shade grows, 9-4's look slides, 9-6's mud and sleepers)
`host.heat?.()` in any piece's step (heatGround.ts HeatDoor). What is said holds for ONE step; say it again each step; stop, and it is gone.

| | |
|---|---|
| `hotNow(x0, x1, y)` | this ground is hot now; the glow is drawn here (9-4's look) |
| `coolNow(x0, x1, y, own?)` | shade here now, as wide as it is by now; a dark patch on the ground is drawn here, the crown or the sleeper by whoever says so (9-1, 9-6); `own`: he draws his own shadow, too |
| `coolHim()` | nothing warms him this step (9-6's mud, 9-9's sock) |
| `warmHim(by)` | he is this much hotter, once: 9-1's landings (the lead, 3:29 PM: a hop is the way over everywhere, but where a level's own piece says otherwise) |
| `isHot(x, y)` | is this spot hot now, shade counted (9-1's stick) |
| `heat`, `sits` | 0 to 1; he sits and fans himself |

- Plain ground never warms him. A level with only another piece's heat lays `hot: []` in a beat.
- `kind: 'earth'` in `cools`: soft ground where he can MAKE a shade. It is not cool and draws nothing, but it counts as a cool place in sight: 9-1's turn ("no shade is in sight") could not be laid without it. The lead: only where he can make the shade himself and has learned it. No check sees that; it is the level's own to keep.
- **The check cannot see what is said in play.** That a cool place is in sight from 9-4's look, and that its heat never lasts, is that level's own to test.
- Looked at on the built page, both ways up, with a stand-in that slides and one that opens. Not yet used by a real level.

**Shade is dark, not blue (the lead, 4:02 PM: blue read as water):** in the shape of the leaf, the rock, the cloud or the wing that makes it. The two stills here show the first look, in blue.

## Still not built
- Hot ground laid on a floor that moves or falls (9-5, 9-9). A piece can say it with `hotNow` each step.

## Tests, on this code
- With the numbers of 3:33 PM: this piece's 21, the piece-sound and piece-hook tests, tsc, the generality check; the built page, a finger, Normal, both ways up.
- Just before them: levels.test.ts 16 of 16; the piece, sound, hero and every direct level's tests, 767 of 767; the page on Easy.
- Not run: the full list, the draw check, the lock.
