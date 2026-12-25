# 9-5 LAVA STEPS in gray (ENG-W5H, Fri 12-25)

**State:** the whole sketch runs on its own page, both ways up. `python3 tools/testlink/build.py --toy w95`; under `•••` each wall can be tried alone. Base main f4ea3b3b5. All ten of the lead's words of 12-25 are in it.
**Next step:** SCOUT-W7 reads it again. Then a real child's thumb; then paint.

## What it is
One flick, one hop: up or down, to either side. Red holds him 1 s (Easy 1.7), sags, ticks, and sinks. Black holds. All black: his step carries him up, the next wall comes up round it, and the lava after him.

| Wall | Steps | What it asks | Best |
|---|---|---|---|
| 1 | 3 | nothing: any way does it | 3 hops |
| 2 | 6 | which one first? Up to the right, where everybody goes, costs 9 | 5 |
| 3 (new) | 8 | the boulder comes after me, and undoes what I did | 9 beats, 14 without the jump |
| 4 | 8 | jump ON it. Without that it can't be done | 11 beats |
| 5 (new) | 7 | all black but one, and that one he can't reach. Lead the boulder there | 10 beats |
| 6 | 3 | a step short: turn round, jump on it, up from its top | |

End: he is on the ledge. The boulder he came up by wakes, looks up, and comes after him one last time, onto the ledge; he steps back; it only wanted to sit there, and goes to sleep beside him. Then the lava goes down, and the whole way he came stands there in black, a boulder asleep on every wall that had one.
A miss: a heart, back to this wall's foot, **every color as it was**. After three misses the boulder is cold for five beats, not three. In wall 5 two of its steps are stone when he comes back from his third miss, two more after his fifth, two more after his sixth, those that have no foot yet, and he had left red, first: black for good, whatever lands on them; they have grown a foot, and nobody says a word. **Its two outermost steps have a foot from the start** (SCOUT-W7's second read: he has to wait there for the boulder, and sank for the right idea): they turn like any other, but red too they hold him as long as he likes. Whichever two or four are stone, it can be finished from every coloring, stuck 0 (in the test). Who misses less never sees it.
Wall 4 and the boulder's rules are SCOUT-W7's; walls 3 and 5 I found by a search on their tool.

## The lead's first five words
1. Wall 2 stays as it was.
2. **The lava lizard shows him that he may jump on the boulder.** As wall 3 stands there, before he has hopped: the boulder comes down, the lizard hops on its back, both go black, eyes shut; it hops home, the boulder wakes and waits for his first hop. At every try, till he has done it himself. In wall 4, after two hearts lost and the jump not found, Dot: "It can't bite its own back!"
3. **Wall 5, after 40 s without the far step turned:** beside that step the boulder stays a beat longer. First its eyes go down to the step it is wanted on, then it leans the way it will hop.
4. **Sideways the view moves in**, and a wall in the middle may use the room up to the progress card (`FocusBox.close` and `band`, small marked pieces in the engine; nobody else asks for them, so nobody else's view changes). A step of wall 4 is 83 px wide now, was 70; of wall 5 64, was 58.
5. **The boulder has eyes.** Open they look where it means to hop; asleep they are shut. In the last picture it sleeps beside him, and on the far step he led it to. Upright the view opens on his whole way down; sideways on about half of it.

## The second five, from SCOUT-W7's cold read
1. **A hop he can't make:** he leaps, falls back and shakes his head (he turns left, right, left: a stand-in for a drawn shake). The next flick is heard at once. The ledge at the end hangs two steps up, not one and a half.
2. **The colors stay.** From every coloring of walls 2 to 6 it can be finished, stuck 0 (in the test). His own first step is black again, or he would only sink.
3. **The boulder never goes through him.** It hangs over him, looks down, trembles, and falls when he goes.
4. **Wall 3 teaches that it hunts.** It sits on a step that is black already. Its first hop is always toward him, and always turns a black step red. Nobody can finish the wall before its third hop (all plays of six beats tried, in the test). It can be done without the jump, however he has colored it.
5. **Wall 5: all black but the far step, from the start.** Nothing moves till he hops. On the old wall the boulder was down there by itself after six beats in at least half the plays of a model hand that does not jump; here that takes sixteen beats, and can never come before the sixth. On the shortest way its turning ends the wall.
Also: he took the wall's thumb only within 38 px of its foot (their seven lost flicks sideways); now 96, and he walks the rest.

## Who he grows fond of (the lead's rule for World 9)
The boulder. It has hunted him for four walls, and the best moment is standing on it. At the end it comes to him by itself, and lies down. It costs nothing, nothing can be lost by it, and not a word is said. (6-upright-it-comes-to-sleep-beside-him.jpg)

## Files
`src/game/flipStep.ts` the rule (FlipStep: one step alone; FlipWall; the boulder; the lizard; the thumb) · `src/game/pieces/flipPiece.ts` · `direct/lay.ts` Beat.flips · `direct/lavaHarness.ts` · `src/toy/LavaToyApp.tsx` · `tools/engine/flipwall.mjs` SCOUT-W7's tool · `tools/engine/flipkids.ts` · `tools/testlink/w95play.mjs`. Drawn in flat shapes: a named stand-in; the lizard is the painted one (`w6to10/creatures/lavalizard-anim`).

## Checked
| What | Result |
|---|---|
| flipStep, pieceSounds, ciTests; tsc; generalitycheck | 23 of 23; 0; PASS |
| Every camera test, atlasLoader, pictureHold, sheetWarm (before the last visit and the stone, which touch no camera code of the engine) | with the above 134 of 134 |
| The running boulder against the tool, 1350 plays by chance, beat by beat (in the test) | the same, but where the last step goes black a moment before the boulder would land: here he has won |
| The built page, touch, upright and sideways (plays-on-the-page.txt) | all home: good 50 and 45 s; a finger that never lifts 52 s; late 66 s (2 misses); a child's 168 s both ways up (8 misses and a life, 83 s of it in wall 5), Easy 97 s (1 miss) |
| The last heart lost at a later wall, on the page, both ways up (wall 6's shape) | back at his wall, a flick still hops |
| The toy's smoke | OK, 0 problems |



## What the programs' hands say (hands-normal.txt, hands-easy.txt; 400 plays a wall)
They put walls in order. They know nothing of fun, or of what a child understands; they see neither the lizard nor the boulder's eyes. Normal, a child's hand that has not found the jump: walls 1 to 6 half are done in 4, 7, 10, 24, 29 and 9 s. Wall 5: 9 of 10 in 53 s; 23 in 100 were not through in 3 minutes on the old wall, now none. The help was measured three ways, for those who miss four times (1500 plays): no help 65 s, two steps red 77, two steps black but still turning 59, two steps stone 51. And when it comes (4000 plays each, over 60 s and over 100 s in wall 5): never 15.1% and 3.8%; after the 4th and 6th miss 9.4% and 1.1%; after the 3rd and 5th, as it is now, 7.9% and 0.8%; after the 2nd and 4th 4.9% and 0.4%.

## What I do not trust
- **Wall 2 is settled by its first hop.** After it the rest follows by itself. It is short, and it teaches looking.
- **Wall 5 is still the long one:** one play of the child's hand on the page is luck: 101 s without the help, 79 with it after the 4th miss, 106 with it after the 3rd. The thousands of plays above are the measure, and there one in twelve still takes over a minute. Whether it feels like a try or like a wall, only a child can say.
- **The head shake** is him turning about. It wants a drawn one.
- **The lizard shows before he does anything.** A child who flicks at once may look at his own feet. It shows again at every try.
- **The lizard's ledge** may look like a place to go. A flick towards it, and he shakes his head.
- **The lean** says where it will hop, for 0.5 s before each leap. Whether that is long enough for a child nobody knows (BOULDER.lean).
- Wall 3 has four rows now, so sideways he is a little smaller there than in wall 4.

## Learned
- A thumb that never lifts slides home after each flick: read plainly, that is a hop back. Only the player with a finger that never leaves the glass showed it.
- `StagePiece.places` returning true spares him every lost life; it may place him and still say false.
- A thing that shows also helps: measure what it does to the wall. The lizard's first version (the boulder cold for three beats) let a child's hand through wall 3 before the boulder had hunted once, 9 plays of 10, and the pictures all looked right.
- "It happened to me by itself" can be counted: when does the thing happen in plays that do not aim at it?

## Hours
2:52 to 3:35 PM ET; the ten words, the last visit and the stone steps 3:47 to 5:16 PM ET.
