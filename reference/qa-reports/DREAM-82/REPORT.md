# 4:30 PM, 12-24: 8-2, A LINK TO THE PAST, GRAY: THE WHOLE ROAD

**35934815f1c2d86960e023774d0160995d8cd1a7** (on t-eng-w6a 944b38d48c). The toy's code stands on t-direct-59 itself now. Play it: `python3 tools/testlink/build.py --toy w82`, serve `tools/testlink/dist-toy-w82/`. The three dots: the whole road, the first door, the last dream.
**Where the old sleep toys are** (8-1's sleepwalk, the first letting go): no longer in this branch's files, whole in its history at a5b94aec2e27b4c151d566ea0ce1d591d31cbe6e.

## What is not fun yet, first
1. **It may be too easy.** My hands that know the road lose nothing at all. The aim is 5 tries lost by a child, 2 by a grown-up. What could cost tries is not knowing, and only a person can show that.
2. **There is one real choice in it,** the two flowers over the gap. The first is the wrong one, and the thin lines say so beforehand. It costs about 8 s to put right. A second such place, harder, is what I would add before anything else.
3. **From the second flower to the third he only runs,** 3 s over a flat bough, awake. It is there so that nobody glides past the second flower.
4. **On himself he only hops,** ten footholds, 5 to 8 s for a hand that knows. The picture carries it, not the thumb.
5. **Easy is the same as Normal.**
6. **I have not heard the sounds.** They are other pieces' own, borrowed.

## How it goes
| | What happens | Stands on |
|---|---|---|
| 1, 2 | He hangs over a drop, nobody's thumb on the glass, and sleeps by himself. Two boughs on, a flower wakes him on the far side | the thing alone |
| 3 | The tapir lies in the only way through a trunk. Asleep it is up, looks at him, and he goes by. It swims after him through the air | a wall |
| 4 | He wakes at a ledge too high, and it lies under him | a step |
| 5, 6 | A gap with a stump in it, too low. Two flowers: under the one a twig that leads nowhere, under the other the stump | a bridge, and the choice |
| 7 | A beetle sleeps on the last flower's stem. In its dream the hill is himself. Up his hand, his bag, his back, his cheek; he stands on his own eyelid, and it opens. He is awake, three steps from the door. The beetle looks at him | |

## What I changed in the idea, and why
- **The ring shows the tapir where it WILL lie,** before he lets go for good. So he can see what a flower gives him, and put a thumb back if it is the wrong one.
- **The first flower keeps him till he has slept once.** A thumb that only flicks jumped off it and fell about 60 times in 5 minutes without ever seeing the dream.
- **A leap over a flower catches it too.** My upright hand sailed over the fourth one 48 times.
- **In the beetle's dream there is no flower:** his eyelid is the only way out.
- **The tapir takes notice of him only once he has come by it asleep,** or it was gone from its place before he had ever seen it lie there.
- **Whoever never lifts his thumb** nods off after 14 s all the same. MY NUMBER, and the two words after 6 s, "Let go.", are mine too.

## Played, with real touches
| | time to the door | falls |
|---|---|---|
| the built page, upright, 0.3 s hand | 41 s | 0 |
| the built page, sideways, 0.5 s hand | 44 s | 0 |
| the built page one commit earlier, upright 0.5 s, sideways 0.3 s | 43 s, 41 s | 0 |
| dev server, upright: a thumb left on the second flower for 8.5 s, then the wrong flower | 61 s | 0 |

A new player should take a good deal longer than 41 s; how much I do not know. The hands are scripts that know the road. Nothing to do for the thumb: 2.0 s once, then 1.2 s at each flower, about 9 s in all, and about 2.4 s at the eyelid.
**Can he get stuck?** Blind thumbs, 24 plays of 5 minutes in the engine, a commit before the last: 10 got out by the door; the other 14 were still falling and hopping about when the time was up, none of them quiet for more than 4 s. That is a search, not a proof.

**CHECKED:** types; its own 5 tests; generality; the CI list of tests. **NOT RUN:** the whole test set, the draw check, the pixel check of Worlds 1 to 7. What they have of it is one new reading (is a thumb on the glass) and one new pose, both asked for by no stage of theirs.
**Stills:** `road-upright.jpg`, `road-sideways.jpg`, `the-flower-asks.png`.
**Learned:** let a hand that does NOT know the trick play the first ten seconds. Mine knew it, and hid that a restless thumb never sees the level at all.
