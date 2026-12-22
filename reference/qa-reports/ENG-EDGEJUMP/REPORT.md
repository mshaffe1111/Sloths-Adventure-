# ENG-EDGEJUMP: the eaten jump (ENG-BOTS2, 12-22)

**STATUS:** BUILT; engine code complete at **17170c72a** (one commit, engine.ts and its test; no bot file, no level data). Handed to REL-50 as **1515cb701** (10:41 AM ET), green on its bar.
**Exact next step:** none here; 3-1's still pair is done (ENG-VAULT/3-1-x207-upright.jpg, -sideways.jpg).

## The rule
For the late-jump grace he is still a jumper on the ledge he left, so beside a climb that tops out at that ledge his press is a jump, and the
climb leaves him alone on the way up. He is plainly reaching for the climb only with Down, or where it goes on up past the ledge, or once the
grace is over: there it takes him as before.

## The fault
Past the ledge's end he is in the air, and in the air any jump press asks for a climb (engine.ts `upIntent`, `wantGrab`). "At a climb's very
top a jump is a jump" held only while he stood. The climb took the press, dropped it, and gave him the little vault off its top; he fell.
The same place ate a second jump, found on the way: from the ledge itself, where it lies 10 to 13 px under the climb's top, a plain jump
was caught on its way up (up 29 to 32 px, not 98). Level with the top, or 6 px under it, was fine.

## What changed (src/game/engine.ts at 17170c72a)
- `lipY`: the height he last stood at, kept with the grace (:1322, set :3210, on the moss :9110; cleared once he holds on to anything, :2674).
- `lipJumpY`: the same height while he rises off a jump made from it (:1323, set in `groundJump` :9189, cleared as he stops rising, :2675).
- The climb search passes over a climb whose top is at that ledge (within the 14 px the standing rule already used) for that press and that
  rise (:2676, :2696). No stage id, seed or x: generalitycheck PASS.

## The bar
| Bar | Result | Log |
|---|---|---|
| Keys, touch, Pad, both settings: every frame of the grace, six places for the climb, each beside the same run with no climb there | 12 of 12 tests, 0 jumps lost | logs/edgeJump-head.txt |
| 3-7, x 10,024 | takes the root at 0, 1, 2 and 3 frames past the end, both settings (before: lost at 0 and 1) | the same |
| Down, a climb that goes on up, a press after the grace | the climb takes him, as before | the same |
| Plants, on the same 12 tests | last night's engine: 10 red. The press not kept: 8. The way up not kept: 8. Every climb passed over: 2 | logs/plants |
| Lock, 102 stages x 16 layouts x both settings | 102 of 102 unchanged | logs/lock |
| Bots, 20 levels, seeds 1-12, both settings, beside a8eb035e5's rows (the bot held at 9b8f32205's on both, as last night) | below | logs/castbots |
| The bot that ships (4547ea988), a8eb035e5 beside this: 4-9, 3-7, 4-2 | 4-9 108 of 108, no row moved; 3-7 104 -> 106; 4-2 108 -> 108 | logs/shipping-bot |
| Test files that touch climbing or controls (162, and the new one) | 162 green, 1 red, INHERITED: tools/validate/validate.test.ts (39 pass, 4 fail), the same four names on main db5991b36 run alone (logs/validate-on-main.txt) | logs/tests/summary.txt |

## The bots
| Level | Pass | Rescues | Strands | Lives lost | Rows moved | Rows worse |
|---|---|---|---|---|---|---|
| 3-7 | 104 -> 106 of 108 | 4 -> 2 | 0 -> 0 | 0 -> 0 | 7 | 0 |
| 4-2 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 51 | 0 |
| 1-5 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 18 -> 17 | 15 | 0 |
| 3-1 | 0 -> 0 of 108 | 474 -> 476 | 0 -> 0 | 101 -> 101 | 10 | 2 |
| 1-4 | 107 -> 107 of 108 | 1 -> 1 | 0 -> 0 | 2 -> 2 | 0 | 0 |
| 2-6 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| 3-9 | 108 -> 108 of 108 | 0 -> 0 | 0 -> 0 | 3 -> 3 | 0 | 0 |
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

- **3-7:** the two rescues at x 10,300 (kid Easy 2, last night's; expert Normal 5) are gone. That was this jump.
- **3-1, two rows worse** (logs/3-1-two-rows.txt): child Normal 1 (1 -> 3 rescues) and middle Normal 8 (4 -> 5). In each the rule acted once. He
  had run off a ledge and jumped; the climb used to catch him by luck and leave him where he could climb down it; now he gets his jump, misses, and
  lands on a floor 520 to 630 px lower, no life lost. The rest of the run then goes another way. The child's two extra rescues are at x 695, where 43 of the 60 Normal
  runs were already rescued before this change; the middle's is one more "fell back down", at x 583, a kind 5 Normal runs already had.
  Every bot needs rescues on 3-1 (its own job on the lead's list). One row there got better (middle Easy 11, 3 -> 2).
- **4-2, 51 rows moved in time only:** its climbs top out level with their ledges, and the bots do jump just past them. Traced on 4-2, 1-5 and 3-7:
  every one of the 92 times the rule acted, the climb's top was exactly level with the ledge he left (logs/where-the-rule-acts.txt).

## The count for the lead: climbs with a bare side, Worlds 5 to 10 (layout 1; logs/bare-side-worlds-5-10.txt)
The same on Normal and Easy: **282 climbs, 81 with a bare side**, and only 1 where he can come back to the climb from under its ledge (8-1, x 7,523
Normal, 7,551 Easy). They are in three worlds: World 6, 16 (6-1 6, 6-6 8, 6-7 2); World 7, 16 (7-3 8, 7-5 1, 7-7 6, 7-9 1); World 8, 49 (8-1 7, 8-4 5, 8-5 23, 8-9 14).
Worlds 5, 9 and 10: none.

## Not covered
- Nets and swinging lianas: whether a late press beside one is eaten the same way was not looked at.
- Up still held from an earlier jump as he runs off the end, with no new press: a climb's top still takes him, as before.
- Bots by the recorded fake input only, not touch; 1-10, 2-3, 2-10, 3-10, 4-10 and Worlds 5 to 10 not swept.

## Learned
- On 1-1 to 3-4 the first stages' help makes the grace longer than physics.ts FORGIVE says (`ASSIST.coyote`): a test must take both.
