# 9-5 LAVA STEPS in gray (ENG-W5H, Fri 12-25)

**State:** the whole sketch runs on its own page, both ways up. `python3 tools/testlink/build.py --toy w95`; under `•••` each wall can be tried alone. Base main f4ea3b3b5.
**Next step:** SCOUT-W7 reads it cold. Then a real child's thumb; then paint. The lead's five words of 12-25 are in it (below).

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
Walls 3, 4 and 5 are SCOUT-W7's, and so are the boulder's rules. A miss: a heart, and this wall again. After three misses the boulder is cold for five beats, not three, so the jump stays his to find; in wall 3, which does not need the jump, it comes three beats later instead.

## The lead's five words (12-25)
1. Wall 2 stays as it was.
2. **The lava lizard shows him that he may jump on it.** In wall 3, on a ledge he cannot reach: the boulder comes down, a beat later the lizard is on its back, both go black, eyes shut; it hops home and looks at him. At every try, till he has done it himself. In wall 4, after two hearts lost and the jump not found, Dot: "It can't bite its own back!"
3. **Wall 5, after 40 s without the far step turned:** beside that step the boulder stays a beat longer. First its eyes go down to the step it is wanted on, then it leans the way it will hop.
4. **Sideways the view moves in** (`FocusBox.close`, a small marked piece in the engine; nobody else asks for it, so nobody else's view changes). The room over the wall is the hearts' and the menu's.
5. **The boulder has eyes.** Open they look where it means to hop; asleep they are shut. In the last picture it sleeps on the last step, and the others on theirs. Upright the view opens on his whole way down; sideways on about half of it.

**A fault of mine on the way:** with the lizard first built plainly (the boulder cold for three beats, as for him) a child's hand was through wall 3 before the boulder had hunted it once, 9 plays of 10. Now the boulder comes a beat sooner there and sleeps one beat, and its first hop falls on the same beat as without the lizard (in the test).

## Files
`src/game/flipStep.ts` the rule (FlipStep: one step alone; FlipWall; the boulder; the thumb) · `src/game/pieces/flipPiece.ts` · `direct/lay.ts` Beat.flips · `direct/lavaHarness.ts` · `src/toy/LavaToyApp.tsx` · `tools/engine/flipwall.mjs` SCOUT-W7's tool · `tools/engine/flipkids.ts` · `tools/testlink/w95play.mjs`. Drawn in flat shapes: a named stand-in.

## Checked
| What | Result |
|---|---|
| flipStep, pieceSounds, gaitCamera, bossCamera, ciTests tests; tsc; generalitycheck | 23 of 23; 0; PASS |
| Walls 2 to 5 through SCOUT-W7's tool (in the test), also with each wall's help, with the lizard, and with the longer stay (a search of my own on the tool's rules); wall 6 by the same, once, by hand | each can be done, stuck 0 |
| The running boulder against the tool, 1050 plays by chance, beat by beat, the lizard and the longer stay in them (in the test) | the same, but where the last step goes black a moment before the boulder would land: here he has won |
| The built page, touch, upright and sideways (plays-on-the-page.txt) | all home: good 42 s; a finger that never lifts 43 s; late 73 s (4 misses); a child's 169 s (3 misses), Easy 99 s upright (2) and 269 s sideways (7 misses and a life: 196 s of it in wall 5) |
| The last heart lost at a later wall, on the page, both ways up (wall 6's shape) | back at his wall, a flick still hops |
| The toy's smoke | OK, 18 MB, 0 problems |

## What the programs' hands say (hands-normal.txt, hands-easy.txt; 400 plays a wall)
They put walls in order. They know nothing of fun, or of what a child understands; they see neither the lizard nor the boulder's eyes. Normal, a child's hand that jumps on the boulder: walls 1 to 6 half are done in 4, 9, 10, 29, 39 and 6 s; in wall 5 one in ten needs more than 1 min 48, and 2 in 100 do not get through in 3 minutes. One that has not found the jump: 23 in 100 do not.

## What I do not trust
- **Wall 2 is settled by its first hop.** After it the rest follows by itself. A child's hand that does not plan went round it for 24 s. It is short, and it teaches looking; the boulder's walls ask at every hop.
- **Wall 5 can still take long.** One child's play stood in it for 196 s. The longer stay lets him SEE where it is wanted; a hand that does not look is not helped by it (the numbers are as they were). If a real child is there past a minute and a half, more is needed.
- **The lizard is quick:** from its leap to home again about a second and a half, while he may be busy with his own hops. It does it again at every try, but who wins wall 3 at the first try has one chance to see it.
- **Its ledge** may look like a place to go. A flick towards it does nothing but tick.
- **The lean** says where it will hop, for 0.5 s before each leap. Whether that is long enough for a child nobody knows (BOULDER.lean).
- Sideways a wall fills the height that is left under the hearts, no more: he is bigger, not big.
- A flick level to the side, with a step over and one under, does nothing but tick.

## Learned
- A thumb that never lifts slides home after each flick: read plainly, that is a hop back. Only the player with a finger that never leaves the glass showed it.
- `StagePiece.places` returning true spares him every lost life; it may place him and still say false.

- A thing that shows also helps: measure what it does to the wall. The lizard's sleep of three beats took the hunt out of wall 3, and the pictures all looked right.

## Hours
2:52 to 3:35 PM ET; the five words 3:47 to 4:25 PM ET.
