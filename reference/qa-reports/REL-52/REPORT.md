# REL-52: the 0.10.20 candidate (4-9 rebuilt, 5-1 to 5-4 repaired)

**STATE (12-23, night):** candidate `4f2bc17107e68a3a81bffe6f2932220d0468a828` on `release-0.10.20`; its full run 51244576384 "completed success", 31 of 31 jobs, 7,549 tests, 0 fail.
Later commits hold reference/ only. This lane's own list is green, clipcheck (green in CI) being repeated here; floorsee is red on 4-9 at 18 places, ruled the tool's.
**Next step:** Matt's "push", then the PR with PR-BODY.md, by the lead, not a draft; "Create a merge commit".

## On the way to the candidate
| Head | What | Result |
|---|---|---|
| a08ebd98e | M1: the four lanes | tsc clean; every file one lane touched is byte for byte that lane's |
| 81731f7e2 | M2 with the version and the words | the lock 99 of 102; the short gates green |
| b55860112 | the buttress, the last line of What's New | 461 test files, each alone: 459 green, 0 red, 2 only long (gen2/game 709 s, gen2/darkBots 1,853 s on CI) |
| 07696ff4e | the armchair; the flag's glow | flagGlow.test.ts red on World 5 without the cure, red on the other nine with the fault planted |
| 4f2bc1710 | World 5's light laid once, 4-9's far cloud, floorsee | THE CANDIDATE |

Logs: logs/final. The frame figures that count are the PR's table; logs/D-*.txt are the first ones, read in one shared browser and thrown away.

## Owed
- floorsee's cure for 4-9 (a floor that shares its top line with another; her ledge) before it goes into CI: ENG-W5D.
- 5-4 upright, 1.42 times 4-3's middle frame. 5-4's decoded pictures, over the 300 MB rule on live too.
- REL-51's pairwalk (e3d276853, each side its own browser) is not on this branch; the one here shares a browser.
- The test page has no room for one more file.
- roadmapcheck needs every branch: red in this clone, green in CI.

## Mistakes, mine
- I installed the packages with `--no-package-lock`: 141 were newer than CI's (Vite 8.4.5 for 8.3.8). It cost drawcheck and clipcheck their first runs. Use `npm ci --legacy-peer-deps`.
- I replaced a queue script and left the old one alive: it ran beside a timed walk. Look for the old one's process before starting the new.
- My first timer put three games in one browser and reported the machine's long frames as the levels'. REL-51 found it.
- Three messages carried guessed times. Read `date` first.
