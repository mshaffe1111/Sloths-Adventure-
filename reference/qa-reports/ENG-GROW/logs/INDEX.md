# ENG-GROW logs (each ends `EXIT n` where it was run in the background)

| Log | Ran on | What |
|---|---|---|
| tsc-f4d3e084.txt | f4d3e084 | `npx tsc --noEmit -p .` |
| stageQuality-f4d3e084.txt | f4d3e084 (on c5d66fd1a) | stageQuality.test.ts whole, the GROWTH lines as played |
| stageQuality-merge-f4d3e084+b87e0333.txt | local merge 97dca863, never pushed | the same on the merge with t-direct-34 |
| stageQuality-b87e0333-alone-RED.txt | b87e0333 | the old read's red this replaces |
| stageQuality-merge-26974f8d+b87e0333-DROPPED-A.txt | local merge 773755b3 | brief A's green, dropped (ruling B) |
| climbTime-f4d3e084.txt | f4d3e084 | climbTime.test.ts whole, route vs chain |
| importing-80-files-f4d3e084.txt | f4d3e084 | the 80 test files importing protoStage.ts / extraStages.ts |
| lock-record-c5d66fd1a.txt / lock-check-f4d3e084-vs-c5d66fd1a.txt | c5d66fd1a / f4d3e084 | lockall 16 layouts, both settings |
| generalitycheck-f4d3e084.txt, knowncheck-f4d3e084.txt, ciTests-f4d3e084.txt | f4d3e084 | the gates |
| castBots-{3-4,4-1,4-3,4-6,4-7}-c5d66fd1a.txt | c5d66fd1a (played stages are the same on f4d3e084: lock 102/102) | the bots on the played climbs and 4-7 |
| castBots-5-8-b87e0333.txt | b87e0333 | the bots on an old-builder climb the game plays |
| growth-as-played-checkpoint-b-*.txt | c5d66fd1a, b87e0333 | checkpoint (b)'s scratch read, climbs not yet timed |
