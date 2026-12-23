# Kept here until each has a branch of its own (12-23)
REL-52 may push to this branch alone, and 0.10.20 is out, so two finished pieces of work are kept here as patches. Nothing of the game on this branch changes.

| Patch | Cut on | What | State |
|---|---|---|---|
| linkpack-on-2aefee463.patch | J8 `2aefee46341bb50ef3b40d19e34e78059fab1ea7` | the test page packed: 438 files to 371; the What's New draft for 0.10.21 | tested; waits for Matt's word on `t-eng-linkpack` |
| validate-on-d9f4d8650.patch | 0.10.21's head `d9f4d86501a1b1b388415d2a08f3b6daf543b54f` | the route takes only ways the game allows, two lines by name; validate.test.ts run by CI; the padding reader reads every kind of stage; the meter's table of the hand-made levels | tested on its old base 77d355947 (lock 102 of 102, tierBots, seedlist, libstage and every other file that stands on the route green, world1 the known red); with it a new check for rooms that make him wait; the same files run on the new base since 3:47 PM; for the release after 0.10.21 |

To take one: `git checkout -b <branch> <cut on>` and `git am <patch>`.
