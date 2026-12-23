# DIRECT-68: 6-8 "Stilt Climb"

STATE, 11:47 AM: beats 1 to 5 of 10 laid and played, on a scratch join of base c820d7ff4 and the brushstroke 05666eaaa (never pushed). The level's file is kept in `wip/level68.ts.txt`: it compiles
only where the brushstroke is. NEXT: beats 5b to 8 with the claw roots of 71059be16.

## Beats 1 to 5, bots by touch, seeds 1 to 12, the last lay
| Bot | At the door | Seconds | Runs that lost a try |
|---|---|---|---|
| child, Normal | 12 of 12 | 33 to 49 | 2 |
| grown-up, Normal | 12 of 12 | 33 to 49 | 1 |
| middle, Normal | 12 of 12 | 40 to 55 | 3 |
| child, Easy | 12 of 12 | 36 to 48 | 0 |

No rescues, no lives lost. The bots' tide planner is switched off for these runs (fault 1). Not run since the last change: expert (6 of 6 just before it), grown-up and middle on Easy (12 of 12 on the lay before the turn).

## What a miss costs, flag by flag (Normal; Easy: only the way back)
| From the flag at (height) | A miss |
|---|---|
| 28, 750, 1140 (beats 1 to 3) | seconds: there is wood under every hop |
| 1140 to 1568: the first liana | seconds: a floor 42 px under, and a plain hop back up |
| 1900: the long curve | one heart, and back on an earlier root. The gray catches him. By the price's rule: no bot fell here |
| 2030: behind the roots | one heart, the same; the creaking branch has a root under it this once |

Seen in the engine: all six losses were at the last hop of beat 5 (x 1610 to 1750). Four were traced: each took one heart, and put him back at x 1140, 1140, 788 and 510, so 470 to 1,100 px BEHIND the
ledge he left, not on it. That is more road to do again than the price promises; why is not known yet. The gray stands 440 under his best height, and never nearer than 90 under his last flag, so nobody falls storeys here.

## The tree
READ-1, shown the picture cold: "TREE", about 80% sure upright, 60% sideways. Worst: the trunk left the crown at one corner. So the crown is turned round: `look/a2.jpg`, `look/b2.jpg`. Nobody fresh has seen those.

## Faults found, not mine to patch
1. `tools/inspect/tideWay.ts`: a tide with no moves takes over the bots' way and loses it at the first climb.
2. `src/game/levelCheck.ts:1348`: a chain of lianas is read only on made-by-rule stages, so beats after the long curve count as out of reach. `isChain` (physics.ts:115) also reads only to the right.
3. Brushstroke: its pictures may load after the start; until then he stands on nothing (seen once, on the first stage opened).
4. Brushstroke or tide: at the foot the forest floor shows through the gray water, with a ruled line for its top.
5. `src/game/speaker.ts`: Flicker is no speaker yet. His lines go under Pokey's name for now.
