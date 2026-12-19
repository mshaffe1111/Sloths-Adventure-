# DIRECT-45P REPORT: 4-5 "Together" gets its petals (and 4-6's wall gap, job 2)

Branch t-direct-45p. Base origin/release-0.10.15 at 60e9d8e5a (REL-45 M3). Start 11:51 AM ET, this report 12:32 PM ET (from `date`):
41 min (budget 1 h). Cost: get_session shows none for this session. Data only: `src/game/direct/level45.ts`, `src/game/direct/level46.ts`.
Commits: 940f2e0b0 (4-5's 23 petals), 891ae49b2 (petal B moved onto the net edge the bots climb), 54f1f155c (4-6's three); the head the
checks ran on is 54f1f155c (the castBots 4-5 rows on 891ae49b2, whose 4-5 is the same file).

## What changed
- **4-5**: `X.petals` [x, how many, floor] and one `petalsIn()` per beat (4-6's way, apart 170). 23 petals: A 500 x2 (start), B 1650 on N1's
  right edge just under the rock lip (where every bot climbs to vault), C 2000 x2 (rock), D 3250 x2 (L2), E 3900 on N4's near top corner,
  F 5700 on N5's far top corner, G 6050 x2 (L3), H 7550 x2 (L4), I 8900 x2 (L5), J 10100 (trips' floor), K 10970 (L6's lip), L 12440 (the
  rest), M 13450 x2 (L8), N 15480 (L8 under the last net), O 16830 + 17090 (the top). Largest gap 1,860 px (limit 2,080). Kept off the
  cascade's basin, the rock's lane, the gust lane, N14 (the tangle), the catch shelf, every torn hole. Easy the same (moved E and O off
  Easy's flag hearts: levelCheck said 'heart #7 and flower #11 overlap').
- **4-6** (the lead's job 2): `X.petals` gains [7600,1] H3, [8260,1] H4, [9060,1] H5: its 6300 -> 9900 stretch (3,600 px, red on the base
  too) is now four steps of 1,300 / 660 / 800 / 840.

## Checks (logs in `logs/`)
| check | result |
|---|---|
| tsc | clean (54f1f155c's tree) |
| petals.test (all 3, fresh process) | 3 pass 0 fail on 54f1f155c (`petals2.log`); the base: 'spread out' red for 4-5 (17070) AND 4-6 (3600) (`base-petals.log`) |
| pickupCheck / levelCheck, 4-5 and 4-6, both settings | [] and ok, both (scratch petal45.ts) |
| the 21 test files naming 4-5 or 4-6 (w4RealReach apart), one run | 187 pass 7 fail; the base, same files: 187 / 7, the same 7 by name and error text (`tests46*.log`): climbTime #37, realPlay #70 #71, stageQuality #74 #75, stillSpot #101 (4-6 seed 8 has a floor under a puzzle room), w4Runtime #117 (Dot's knot 'bottomY'). None is mine |
| w4RealReach 4-5 | RED ON THE BASE (realReach does not climb nets: shrine never reached, stranded at p1, p2; `base-rr45.log`). Not re-run as proof |
| castBots 4-5 seeds 1-12 both | identical to the base run for run (0 of 108 differ). The base is red: adult 0/12 n+e, child 0/12 n 2/12 e, middle 0/12 n 1/12 e, expert 0/12 n, kid 12/12; every fail 'rescued' at the step down x 9400..9900 (reported 12:09 PM; REL-45 bisects) |
| castBots 4-6 seeds 1-12 both | identical to the base run for run (0 of 108 differ); every tier 12/12 both settings |
| petals the bots take (FT_MISSED=1) | 4-5: all but N (15480) in 108/108 runs, J (10100) missed in 2 child-easy runs; 4-6: every petal in every run (`cb2.err`, `cb46-*.err`) |
| lockall --layouts 16 --check, base record 60e9d8e5a vs head 54f1f155c | 100/102 unchanged; only 4-5: collectibles and 4-6: collectibles (`lock-mine.log`) |

## Reach findings (the lead: one engine job, ENG-NETREACH)
1. levelCheck counts a pickup only beside a reachable LEDGE (levelCheck.ts nearReachable, :1214); it reads nets for links (:1074), not for
   pickups. So a petal on a net counts only where a ledge is beside it (B, E, F are). The last net's climb (14100..16788) has none: its
   petal N stands on L8 under it, off the bots' route (a player who drops from the net lands by it). Move N onto M1 when nets count.
2. realReach does not climb nets: w4RealReach 4-5 was red before this job and cannot prove 4-5's petals; castBots' FT_MISSED did.

## Stills (`stills/`, the real game, 2x, upright 390x844 and sideways 844x390, Normal, from 891ae49b2 / 54f1f155c)
Pokey pinned just short of each group, so the petals show untaken; Dot's net card tapped away first, a later queued card tapped away.
- `4-5-*-B-n1-climb`: B at the top of N1's right edge, by the rock lip; C on the rock past the flag.
- `4-5-*-D-l2`, `4-5-*-E-n4-below`: D on L2; E on N4's top corner by L2's end, the cascade behind.
- `4-5-*-M-l8`: M with L8's heart.
- `4-5-*-N-m1-climb`: climbing M1; N is NOT on screen (L8 is far below). Named, not hidden.
- `4-6-*-H3-7600`, `4-6-*-H5-9060`: the new wall petals on their calm ledges.

## Polish check
- B: clear in both shapes once he is two cells under it (sideways with him low on N1 the camera put it under the progress bar; in play
  the camera follows him up). E: reads well over the falls. D, M: clean, on the grass. 4-6 H3: against pale stone its glow is fainter,
  still plain. N: not seen from the route (above).

## Learned
- Teleporting Pokey for a still picks up what he lands on and queues every teach line he skipped: pin short of the group, tap cards away.
- castBots `FT_MISSED=1` is the quick proof of which petals a route really takes; it caught B (all 108 runs passed 50 px under it).
