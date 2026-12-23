# Kept here until each has a branch of its own (12-23)
REL-52 may push to this branch alone, and 0.10.20 is out, so two finished pieces of work are kept here as patches. Nothing of the game on this branch changes.

| Patch | Cut on | What | State |
|---|---|---|---|
| linkpack-on-2aefee463.patch | J8 `2aefee46341bb50ef3b40d19e34e78059fab1ea7` | the test page packed: 438 files to 371; the What's New draft for 0.10.21 | tested; waits for Matt's word on `t-eng-linkpack` |
| validate-on-77d355947.patch | `77d355947a9ae5624541beb40ecff486f5ebfad0` | the route takes only ways the game allows; validate.test.ts run by CI; the padding reader reads every kind of stage | rolled levels and the calibration keep their proven line by name; lock 102 of 102, tierBots, seedlist, libstage green; the rest of the route's test files still running; for the release after 0.10.21 |

To take one: `git checkout -b <branch> <cut on>` and `git am <patch>`.
