# Kept here until each has a branch of its own (12-23)
REL-52 may push to this branch alone, and 0.10.20 is out, so two finished pieces of work are kept here as patches. Nothing of the game on this branch changes.

| Patch | Cut on | What | State |
|---|---|---|---|
| linkpack-on-d9f4d8650.patch | 0.10.21's head `d9f4d86501a1b1b388415d2a08f3b6daf543b54f` | the test page packed: 417 files to 362, 118 free of its 480 (tools/testlink only; ENG-W5JOIN's data packs kept) | build.test.ts 13 of 13; 5-9, 5-5 and 1-1 opened in a browser, no error, no missing file; waits for Matt's word on `t-eng-linkpack` |
| validate-on-d9f4d8650.patch | 0.10.21's head `d9f4d86501a1b1b388415d2a08f3b6daf543b54f` | the route takes only ways the game allows, two lines by name; validate.test.ts run by CI; the padding reader reads every kind of stage; the meter's table of the hand-made levels | READY: on 0.10.21's head 194 of 195 test files green (world1 the known red), lock 102 of 102; its report is ROUTE-42/REPORT.md inside it; for the release after 0.10.21 |

To take one: `git checkout -b <branch> <cut on>` and `git am <patch>`.
