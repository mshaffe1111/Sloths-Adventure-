# ENG-44C: a soldiers' hanging line takes the liana rule. Branch t-eng-44b, base b8a64c78e (ENG-44B, accepted by ruling)

**CODE HEAD: b477acac6** (bot code and its test only). **State: DONE.** The change, its test (RED on b8a64c78e, GREEN, the plant bites), touched green on base b8a64c78e, lock 102/102,
castBots 360/360 on a merge with t-direct-44 (rows below).

## The cause (ENG-44B's trace, accepted 7:52 PM ET)
4-4 kid Normal 3: on the hanging line past L24 he let go on the backswing onto L24, then went west to a rescue at x 17,482
(ENG-44B logs/trace-kid-normal-3.txt). tools/inspect/firsttimer.ts:3179 on b8a64c78e, my ENG-44A shortcut in pastLiana: for a
soldiers' hanging line, the first route point 90 px from his place, which stays at the last line's end while he swings, so it lay
BEHIND him on the forward swing. The spot is fair to a person: the forward end of the swing is 15 px short of L25.

## The change (firsttimer.ts on b477acac6, pastLiana)
- The shortcut goes. A soldiers' hanging line takes the liana rule: his way on is the first route point past its swing.
- `on()` for a `line` vine reaches ROPE_RISE under its foot: the route's points along the soldiers' lines lie at the ledges' height, 110
  px under the swing's foot, where the liana rule's 60 px never counted them (why ENG-44A took the shortcut).

## Proof (logs/ under this folder)
| bar | counts | log |
|---|---|---|
| the test (hopJudged.test.ts, 'on a soldiers' hanging line his way on is past its swing'): the lines toy (4-70), every tier, both settings, seeds 1-3: while he swings on the hanging line, what he means never steers back; his let-go goes out forward (vx > 0); he next holds line B; he reaches the shrine unrescued | RED on b8a64c78e: `# pass 0 # fail 1` (27 lines: every tier steered back on the swing, ~30 frames) / GREEN on b477acac6 with ENG-44B's deck test: `# pass 2 # fail 0` | red-base.txt, green.txt |
| plant: the shortcut back | `# pass 0 # fail 1` (27 lines) | plant-shortcut.txt |
| touched on b477acac6, base b8a64c78e (1 changed source file, 56 test files), header `# touched b477acac6 base b8a64c78e1b6...` | `# tests 611 # pass 610 # fail 0 # todo 1`, EXIT 0 | touched.txt |
| lock on b477acac6 | `lock: 102/102 stages unchanged` | lock-head.txt |
| castBots 4-4 seeds 1-40, every bot, both settings, on the merge t-direct-44 db6baaa8f + b477acac6 (38e3b0938) | **360/360**, none under the floor 120 s (fastest 143.0 s). Lives: kid N 14, child N 8, child E 10, middle N 1, middle E 3, expert N 1 (ENG-44B's merge: 14, 9, 10, 4, 3, 3) | castbots-1-40.txt / .jsonl |
| NAMED for DIRECT-44, its stage times move: Normal medians drop as the swing's let-go now goes forward on the first good swing (kid 179.8 -> 170.0, adult 179.8 -> 169.8, middle 173.7 -> 153.9, expert 154.7 -> 152.5; child 185.0 -> 183.2); Easy within 2 s. Every run still over 2 minutes | the medians above vs ENG-44B logs/castbots-1-40.txt | castbots-1-40.txt |
| tsc, generalitycheck | 0 errors; PASS (26 literals, 26 known) | (run at the commit) |

## Learned
- A shortcut past a shared rule needs the reason the rule exists read first: pastLiana's own comment named this exact fault (ENG-16F),
  and ENG-44A went round the rule instead of widening its one number that did not fit the soldiers' lines.
