# FREEZE 0acfb2df5 (R-165.604 (b), the hurt shelf's mechanics): ENG-THORN-i (box 9), 12:41 PM Mon 11/30 by `date`
All run on a clean full tree at 0acfb2df5 (`git status --porcelain` empty), `npm ci --legacy-peer-deps`. Totals files beside this one.
| gate | totals | file |
|---|---|---|
| suite shard 1/3 | `# tests 1383 # pass 1382 # fail 0 # todo 1` EXIT 0 | suite-shard1.txt |
| suite shard 2/3 | `# tests 1385 # pass 1384 # fail 0 # todo 1` EXIT 0 | suite-shard2.txt |
| suite shard 3/3 | `# tests 1492 # pass 1491 # fail 0 # todo 1` EXIT 0 (envW2.test.ts inside it: ok 294-296, no hang) | suite-shard3.txt |
| CI tool line (gates.yml:157) | `# tests 355 # pass 354 # fail 0 # todo 1` EXIT 0 | ciline.txt |
| tipwalk --layouts 4 | `tipwalk: PASS` EXIT 0 | ciline.txt |
| registrycheck | `PASS (14 stages ...)` EXIT 0 | ciline.txt |
| drawcheck | `PASS (1792 s)` EXIT 0 (one page OOM-crashed under load, retried by drawcheck itself) | drawcheck.txt |
| clipcheck, ALONE (0 other runs at its start) | `PASS (83 known) (569 s)` EXIT 0 | clipcheck-alone.txt |
| paintcheck 0-2 | h's, on 8c191a071 (src = 0acfb2df5): PASS x3 (1882 / 2028 / 1928 builds), the lead's word | t-eng-thorn-read-late 3600a4971 REPORT |
| the 16 ciTests.known.json files | candidate `# tests 114 # pass 100 # fail 14`, base 0060fbd26 `# tests 114 # pass 100 # fail 14`; the 14 red names IDENTICAL (diff empty): INHERITED | dark16-cand.txt, dark16-base.txt, dark16-files.txt (16, guarded) |
| buildcheck | the lead's ruling (a): R-165.106, inherited flake; h's 8 runs alone (base 1 of 3 red) | 6b7d6254b REPORT |
| tsc, generalitycheck, lock pair, tierBots, build/chunk/art/seedlist/kbdcheck | box 7's on 0acfb2df5 (lock byte-identical, sha 72222d9b; tierBots 9/9) | 8c191a071 REPORT |
The 3 todos: R-165.312 (roost boa), 4-3's boulder fixer, the chase bots' child fork (all marked # TODO in their files, on the base too).
NEXT on 'your turn': merge t-eng-w3 b3c361eee by hash (dry run: 0 conflicts; both sides touched pipeline.ts and types.ts), then on the
merged tree tsc, generalitycheck, the suite's 3 shards (each naming a file it holds), the lock vs b3c361eee, buildcheck on base AND head;
push t-eng-w3 once; the landed hash to the lead.
