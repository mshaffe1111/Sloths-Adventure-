# How long a rolled stage takes to start (ENG-W6A, Wed 12-30)

Measured on f0f7c66c3f (0.10.31). Nothing is built; `cuts-prototype.patch` is a throwaway for measuring. The scripts are beside this file; their paths are the scratch folder's.

## The longest freeze after the tap on Continue, built game, upright (play.mjs, one run each)
| stage | no slowdown | CPU x4 (buildcheck's phone) |
|---|---|---|
| 1-6 | 2.7 s | 15.4 s |
| 2-1 | 1.8 s | 7.3 s |
| 3-1 | 2.1 s | 7.3 s |
| 1-7 | 1.2 s | 4.8 s |

Live main 4b212821e6 spends as long building these four stages (stages.mjs; the freeze after the tap was not measured on it), so it is not new in 0.10.31. `buildcheck` looks at 1-1 only. Not measured on a real phone.

## Where it goes (profs.mjs)
- 1-6: 86% in `pressWindow` (every liana swing flown step by step): 62% in the level check, 36% in the lay.
- 2-1: 92% in `pressWindow`, 84% under `lianaBand`, in the lay.
- 1-7: 91% in the level check, nearly all liana swings.
- 3-1: the tower's catches 57%, the dark's glow 23%. No lianas.
- 1-1 (one.mjs): 58% check and repair (landings 35%, level check 23%), 29% the lay, 7% the verdicts. Its slow builds are the first few, while the browser still compiles the code; the very first one (107-120 ms with no slowdown) is buildcheck's warm-up and is not judged.

## The cuts (cuts.mjs; same-level.txt: every part of the stage compared, 776 builds over the 18 rolled stages)
A. No verdicts at play. Level identical in all 776.
B. No repair and no level check at play; the proven plan carries what they take out or move. Without that record only the collectibles differ, on 9 of the 18 stages.
C. The plan also carries the liana bands (about 64 a build on 2-1, 18 on 1-6).
