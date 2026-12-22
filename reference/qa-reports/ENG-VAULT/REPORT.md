# ENG-VAULT: off the top of a climb, he goes to its ledge (REPORT)

**STATUS (10:08 PM ET):** the rule and its tests are DONE and accepted by the lead; 3-1's stills are on the page too (12-22). Vault commits, on t-eng-bots2, no bot
file touched: first **0db5cf22f**, code complete at **a8eb035e5** (0db5cf22f, 40d30b4c5, 3d98eda7b, a8eb035e5). The game under them is
9b8f32205's. Ships with 4-9 at the earliest, never in 0.10.17.

| | Ran | Left for tomorrow |
|---|---|---|
| Lock, 102 stages | all 102 unchanged | none |
| Test files touching climbing or controls (162) | 161 green, 1 red, INHERITED: tools/validate/validate.test.ts (39 pass, 4 fail), the same four names on main c5c433d56 | none |
| Bot sweeps, seeds 1-12, all on a8eb035e5 | 1-5, 1-4, 3-1, 2-6, 3-7, 3-9, 4-2, 3-6, 2-7, 1-6, 1-7, 1-9, 3-2, 3-4, 4-1, 4-3, 4-6, 4-7, 4-8, 4-9 | none |

**Exact next step:** none here. 3-1's still pair is done (12-22): the climb at x 207, two thumbs, before he drops 281 px off the bare side, after he
stands on the ledge with its petal (3-1-x207-upright.jpg, 3-1-x207-sideways.jpg). The eaten jump is built: ENG-EDGEJUMP/REPORT.md.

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
| 3. Keys and Pad the same as touch | tested, both settings; a gamepad on Normal | the same |
| 4. Straight up always climbs | tested; the vine and control tests green | logs/tests |
| The whole file | `# pass 24 # fail 0`; old rule put back (on 40d30b4c5's 22): `# pass 10 # fail 12` | the same |
| 5. Lock, 102 stages x 16 layouts x both settings | 102 of 102 unchanged, Worlds 1 to 10 | logs/lock |
| 5. Test files touching climbing or controls (162) | 161 green, 1 red (inherited), 0 not finished | logs/tests/summary.txt |
| 5. Bots, bot held at 9b8f32205's, seeds 1-12 both | the table below | logs/castbots |
| 6. 2x strips of case 1 on the real page | before-upright.jpg, before-sideways.jpg, after-upright.jpg, after-sideways.jpg (the tower's moves toy, x 4,141) | logs/strips.txt |

A tower's door, a respawn and a set-back each end the held side where they take him; the door (a dead end too) and the respawn are tested.
In the after strip he faces left as he lands on the right-hand ledge: the vault does not turn him, as before this change.

## The bare sides, Worlds 1-4, layout 1 of each level, both settings (310 climbs by the rule)
- The way on: only 3-7 x 544, a next climb 40 px off, unchanged by the rule.
- 1-5: every petal, heart and relic there is reached from below: over a ledge with its own climb, over the floor he walks, or in the arc of a
  small hop on the low road.
- 3-7 x 7,924 and x 10,024: petals under the shimmy root, which is the way on.
- Secrets: every object in the stage with a place of its own was searched (logs/bare-side-everything.txt). Lights, falling rocks, signs,
  wind and landing spots; no secret, note, door or snail.
- World 4: no pickup and no way on, on any bare side.
- Where he can come back to the climb from under its ledge, holding away from it (Normal): 56 of 150: 1-5 23 of 23, 1-4 13 of 19, 3-1 7 of 11,
  2-6 5 of 5, 3-7 3 of 7, and 1 each on 2-7, 3-6, 3-9, 4-2, 4-9. The kid bot was seen thrown off at 3-7's climb x 500 before; now he lands.

## The bots (the bot held at 9b8f32205's; base beside the new rule)
| Level | Pass | Rescues | Strands | Lives lost | Rows moved | Rows worse |
|---|---|---|---|---|---|---|
| 1-5 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 18 -> 18 | 1 | 0 |
| 1-4 | 107 -> 107 of 108 | 1 -> 1 | 0 -> 0 | 2 -> 2 | 34 | 0 |
| 3-1 | 0 -> 0 of 108 | 474 -> 474 | 0 -> 0 | 101 -> 101 | 2 | 0 |
| 2-6 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 27 | 0 |
| 3-7 | 104 -> 104 of 108 | 4 -> 4 | 0 -> 0 | 0 -> 0 | 25 | 1 |
| 3-9 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 3 -> 3 | 32 | 0 |
| 4-2 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 22 | 0 |
| 3-6 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 2-7 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 47 -> 47 | 0 | 0 |
| 1-6 | 105 -> 105 of 108 | 3 -> 3 | 0 -> 0 | 4 -> 4 | 0 | 0 |
| 1-7 | 107 -> 107 of 108 | 1 -> 1 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 1-9 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 3 -> 3 | 0 | 0 |
| 3-2 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 3-4 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 4-1 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 1 -> 1 | 0 | 0 |
| 4-3 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 4-6 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 4-7 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 4-8 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 4-9 | 106 -> 106 of 108 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 | 0 |

- **3-7's worse row**, kid Easy 2: the rule helped him at x 500, which changed the rest of his run; 48 s later he met the eaten jump below. The
  lead ruled that it does not block the vault. Kid Normal 6 went the other way: rescued before, clean now.
- **3-1 is weak evidence.** Every bot reaches 3-1's shrine only with rescues, since 0.10.6 (the lead ran it on the live merges; old, the bot's, its own
  job). Base beside the rule, by row: all 108 at the shrine on both, the same rescues and the same lives in every row, 2 rows moved in time (-2.3 s and
  +14.9 s). Its 7 climbs where he can come back from under the ledge are to be covered on the page: one still pair of one of them, tomorrow.
- 143 rows moved, by bot: kid 120, adult 22, child 1. Each is listed in logs/castbots. Only 3-7 kid Easy 2 was traced; the others were not, and none is worse.
- Not swept: 1-10, 2-3, 2-10, 3-10 and 4-10 (they have climbs, none with a bare side except 1-10's one, which the rule leaves as it was), and every level of
  Worlds 5 to 10, which were not checked for climbs with a bare side.

## The eaten jump (its own job, tomorrow; not built)
A jump pressed just after running off an edge beside a climb's top is caught by the climb: he gets the small vault and falls. 3-7, the let-down climb
at x 10,024, Easy, running right off the ledge at x 10,000, the same on both engines (logs/late-jump-3-7-x10024.txt, logs/tools/lateJump.ts.txt):

| Jump pressed | Climb let down | No climb there |
|---|---|---|
| 0 frames past the edge | jump lost, falls | catches the root |
| 1 frame | jump lost, falls | catches the root |
| 2 frames | catches the root | catches the root |
| 3 frames | catches the root | catches the root |

- Where the press is taken (engine.ts at a8eb035e5): :2720 a press sets upIntent; :2725 upIntent asks for a grab; :2747 the grab, refused at a climb's
  very top only while he is still on the ground; :2767 the press is dropped; :2869 the vault.
- The bar the lead set: a jump pressed inside the late-jump grace after running off an edge is a JUMP; a climb's top may not catch it.
- Climbs within a grab (54 px) of a ledge end he can run off, Worlds 1-4, layout 1: 166 of 197 on Normal (146 at the climb's very top, 3-7's case), 172 of
  204 on Easy (153). Counted by place only; how often a jump there matters was not measured (logs/eaten-jump-count.txt).

## Learned
- A thumb's lean reaches the engine as a fresh push the moment he leaves a vine, so a rule about "held" sides must also be told to the
  touch layer and the Pad.
