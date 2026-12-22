# ENG-VAULT: off the top of a climb, he goes to its ledge (REPORT)

**STATUS (9:04 PM ET):** rule and tests DONE. Lock, the 162 test files and the bot sweep: RUNNING, see the table. Ships with 4-9 at the
earliest, never in 0.10.17. On t-eng-bots2, after the bot's work; no bot file touched. First vault commit **0db5cf22f**, code complete at
**40d30b4c5** (base of the pair: the bot at 4547ea988, whose game files are 9b8f32205's).

## The fault
At the top of a climb the vault went the way a side was held, with no look at the ledges (engine.ts, Natural Exit A). A child with two
thumbs down, the left one still running him left as the right one flicked up, was thrown off the side with nothing there, even from straight
up. A single thumb could do it too: 40 px or more sideways near the top, or just over 16 px and it steered him back off in the air.
Found by ENG-BOTS2's trace of the kid bot on the tower's moves toy.

## The rule
- Where only one side of the top has a ledge, and the other has nothing to catch (vineTop.ts `bareTop`), he goes to the ledge, whatever side
  he has held since before the top (engine.ts `vaultDir`).
- "Nothing to catch" is read from the engine's own reach: how far the vault carries him before he is back at the top's height, flown on the
  engine's air step (32.0 px), plus a grab (GRAB_REACH, 54 px) = **86.0 px**. 3-7's next climb (40 px) and 1-10's (60 px) are inside it, so
  they go exactly as before. So do climbs with ledges on both sides or none, and vine fields.
- The side AWAY from the ledge, held since before the top, does not steer him, in the air or on the ledge, until it is let go or pressed
  anew (`offTop`). A thumb that only leans that way does not start a run either: the anchor comes to the thumb (touchGestures.ts, padControl.ts
  `bareTop`). Landing does not end it: with that, he walked back to the climb and vaulted again every 0.4 s (traced; the lead's ruling).
- A side held toward the ledge runs him on along it, no stop.
- A push or a flick away made at the top or in the air is meant, and takes him that way. So is running into the climb at its very top.
- A jump, a climb, a vine, a hit, a respawn or a new stage ends it.

## The proof
| Bar | Result | Log |
|---|---|---|
| 1. The three thumb cases, upright and sideways, both settings | on the ledge, 12 of 12; RED 12 of 12 with the old rule | logs/vaultLedge-head.txt, logs/plant-old-rule.txt |
| 2. A deliberate leap away | works: a slide in the air; a thumb let go and pressed again; 3-7's petal over the bare side at x 7,924, taken on touch, both settings | the same |
| 3. Keys and Pad the same as touch | tested, both settings. A gamepad shares the engine's rule and is NOT tested on its own | the same |
| 4. Straight up always climbs | tested; the vine and control tests green | logs/tests |
| The whole file | `# pass 22 # fail 0`; old rule back: `# pass 10 # fail 12` | the same |
| 5. Lock, 102 stages | RUNNING | logs/lock |
| 5. Test files touching climbing or controls (162) | RUNNING | logs/tests |
| 5. Bots, bot held at 9b8f32205's, seeds 1-12 both | RUNNING: World 4, 3-9, 3-7. The other levels with a climb: NOT RUN YET | logs/castbots |
| 6. 2x strips of case 1 on the real page | before-upright.jpg, before-sideways.jpg, after-upright.jpg, after-sideways.jpg (the tower's moves toy, x 4,141) | logs/strips.txt |

A door relies on the respawn's check (moved 100 px in a frame) and has no test of its own.
In the after strip he faces left as he lands on the right-hand ledge: the vault does not turn him, as before this change.

## The bare sides, Worlds 1-4, layout 1 of each level, both settings (310 climbs by the rule)
- The way on: only 3-7 x 544, a next climb 40 px off, unchanged by the rule.
- 1-5: every petal, heart and relic there is reached from below: over a ledge with its own climb, over the floor he walks, or in the arc of a
  small hop on the low road.
- 3-7 x 7,924 and x 10,024: petals under the shimmy root, which is the way on.
- Secrets: every object in the stage with a place of its own was searched (logs/bare-side-everything.txt). Lights, falling rocks, signs,
  wind and landing spots; no secret, note, door or snail.
- World 4: no pickup and no way on, on any bare side.

## Learned
- A thumb's lean reaches the engine as a fresh push the moment he leaves a vine, so a rule about "held" sides must also be told to the
  touch layer and the Pad.
