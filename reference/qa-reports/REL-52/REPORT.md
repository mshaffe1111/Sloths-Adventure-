# REL-52: the 0.10.20 candidate (4-9 rebuilt, 5-1 to 5-4 repaired)

**STATE:** the candidate is the commit this line came in with, on `release-0.10.20`; its full run and this lane's own list are running beside each other.
**Next step:** read both. A red is cured at its root and the run is made again. The PR is the lead's, on Matt's "push" alone; its text is PR-BODY.md.

## On the way to the candidate
| Head | What | Result |
|---|---|---|
| a08ebd98e | M1: the four lanes | tsc clean; every file one lane touched is byte for byte that lane's |
| 81731f7e2 | M2 with the version and the words | the lock, 3,264 builds against 88d80496d: 99 of 102 the same; 4-9, 5-4, and 5-3 for one drawing mark on its cookies (accepted by the lead). paintcheck, greencheck, artcheck, knowncheck, coveragecheck, registrycheck, generalitycheck, timecheck, build, chunkcheck green |
| b55860112 | the buttress, the last line of What's New | 461 test files, each alone: 459 green, 0 red, 2 over an 8-minute limit (gen2/game, gen2/darkBots), run again alone |
| 07696ff4e | the armchair; the flag's glow | flagGlow.test.ts: red on World 5 without the cure, red on the other nine with the fault planted |
| 822b6f0de, 369f9deac | World 5's light laid once; 4-9's far cloud | tsc, generalitycheck |

roadmapcheck is red in this clone, the same 13 lines on 88d80496d: it lacks the branches of 10 commits GitHub has. The candidate's run settles it.

## Times
logs/D-table-81731f7e2.txt and logs/D-walks-81731f7e2.txt: live beside the candidate beside 4-3, whole walks, every frame at full size (tools/perf/pairwalk.mjs).
