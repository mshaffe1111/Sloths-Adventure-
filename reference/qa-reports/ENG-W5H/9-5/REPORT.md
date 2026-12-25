# 9-5 LAVA STEPS in gray (ENG-W5H, Fri 12-25)

**State:** the whole sketch runs on its own page, both ways up. `python3 tools/testlink/build.py --toy w95`; under `•••` each wall can be tried alone. Base main f4ea3b3b5.
**Next step:** a real child's thumb. Then: the lead's word on wall 2 and wall 5 (below); then paint.

## What it is
One flick, one hop: up or down, to either side. Red holds him 1 s (Easy 1.7), sags, ticks, and sinks. Black holds. All black: his step carries him up, the next wall comes up round it, and the lava after him.

| Wall | Steps | What it asks | Best |
|---|---|---|---|
| 1 | 3 | nothing: any way does it | 3 hops |
| 2 | 5 | which one first? Up to the right, where everybody goes, costs 9 | 5 |
| 3 | 6 | the boulder: it flips too, and it comes after me | 5 beats |
| 4 | 8 | jump ON it. Without that it can't be done | 11 beats |
| 5 | 9 | one step he can't reach. Lead it there | 10 beats |
| 6 | 3 | a step short: turn round, jump on it, up from its top | |

End: he is on the ledge, the lava goes down, and the whole way he came stands there in black.
Walls 3, 4 and 5 are SCOUT-W7's, and so are the boulder's rules. A miss: a heart, and this wall again. After three misses at a wall the boulder comes three beats later.

## Files
`src/game/flipStep.ts` the rule (FlipStep: one step alone; FlipWall; the boulder; the thumb) · `src/game/pieces/flipPiece.ts` · `direct/lay.ts` Beat.flips · `direct/lavaHarness.ts` · `src/toy/LavaToyApp.tsx` · `tools/engine/flipwall.mjs` SCOUT-W7's tool · `tools/engine/flipkids.ts` · `tools/testlink/w95play.mjs`. Drawn in flat shapes: a named stand-in.

## Checked
| What | Result |
|---|---|
| flipStep.test, pieceSounds.test, ciTests.test; tsc; generalitycheck | 17 of 17; 0; PASS |
| Walls 2 to 5 through SCOUT-W7's tool (in the test), also with the late boulder; wall 6 by a search of my own, once, by hand | each can be done, stuck 0 |
| The running boulder against the tool, 450 plays by chance, beat by beat (in the test) | the same, but where the last step goes black a moment before the boulder would land: here he has won |
| The built page, touch, upright and sideways (plays-on-the-page.txt) | good 42 s; a finger that never lifts 44 s; late 74 s (4 misses); a child's 103 and 111 s (1 and 2 misses); all home |
| The last heart lost at a later wall, on the page, upright (wall 6's shape) | back at his wall, a flick still hops |
| The toy's smoke | OK, 18 MB, 0 problems |

## What the programs' hands say (hands-normal.txt, hands-easy.txt; 400 plays a wall)
They put walls in order. They know nothing of fun, or of what a child understands. Normal, a child's hand that jumps on the boulder: walls 1 to 4 and 6 half are done in 4, 9, 9, 30 and 6 s; wall 5 in 34 s, one in ten needs more than 1 min 46, and 4 in 100 do not get through in 3 minutes.

## What I do not trust
- **Wall 2 is settled by its first hop.** After it the rest follows by itself. A child's hand that does not plan went round it for 24 s. It is short, and it teaches looking; the boulder's walls ask at every hop.
- **Wall 5 may be won by luck.** A hand that never thinks of leading it there gets through too, in about a minute. So whether the turn is FOUND only a child can show.
- **Jumping on it** is told by nothing but need. In wall 3 it can be tried for nothing; in wall 4 it must be found. Some will take the boulder for death and lose three or four hearts first.
- **The help after three misses gives wall 4's lesson away** (SCOUT-W7, by the tool): with the boulder late, walls 4 and 5 can be done without the jump (18 and 15 beats). Then wall 6 is the first place that needs it. Another help may be better: a longer cold, or a slower beat.
- **The lean** says where it will hop, for 0.5 s before each leap. Whether that is long enough for a child nobody knows (BOULDER.lean).
- Sideways he is small (the wall needs the height).
- A flick level to the side, with a step over and one under, does nothing but tick.

## Learned
- A thumb that never lifts slides home after each flick: read plainly, that is a hop back. Only the player with a finger that never leaves the glass showed it.
- `StagePiece.places` returning true spares him every lost life; it may place him and still say false.

## Hours
2:52 to 3:35 PM ET.
