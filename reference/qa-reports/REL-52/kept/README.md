# Kept here until each has a branch of its own (12-23)
REL-52 may push to this branch alone, and 0.10.20 is out, so two finished pieces of work are kept here as patches. Nothing of the game on this branch changes.

| Patch | Cut on | What | State |
|---|---|---|---|
| linkpack-on-d9f4d8650.patch | 0.10.21's head `d9f4d86501a1b1b388415d2a08f3b6daf543b54f` | the test page packed: 417 files to 362, 118 free of its 480 (tools/testlink only; ENG-W5JOIN's data packs kept) | build.test.ts 13 of 13; 5-9, 5-5 and 1-1 opened in a browser, no error, no missing file; waits for Matt's word on `t-eng-linkpack` |
| validate-on-d9f4d8650.patch | 0.10.21's head `d9f4d86501a1b1b388415d2a08f3b6daf543b54f` | the route takes only ways the game allows, two lines by name; validate.test.ts run by CI; the padding reader reads every kind of stage; the meter's table of the hand-made levels | READY: on 0.10.21's head 194 of 195 test files green (world1 the known red), lock 102 of 102; its report is ROUTE-42/REPORT.md inside it; for the release after 0.10.21 |

To take one: `git checkout -b <branch> <cut on>` and `git am <patch>`.

## The after-list: goes in later, each on its own, by the lead's word

| What | From | When | Watch |
|---|---|---|---|
| the route change (patch above) | REL-52 | after 0.10.21 is live | validate.test 46 of 46 with it |
| the packed test page (patch above) | REL-52 | after 0.10.21 is live, and Matt's own yes for the branch t-eng-linkpack | |
| the bots' default press becomes the phone's touch | ENG-BOTS2, `reference/qa-reports/ENG-BOTS2/bots-w6/3-real-input-default.patch` on t-eng-bots2 (833ce06cc875b718212d2df226549c4138545ca3) | once World 6 is out, NOT with its join | four tests go red: softRow 6, hopJudged 35, riverRide 22 (2-1), padRide 24 (2-2). The lead wants each looked at first; nobody writes the old press into a test. Until then every new count is run with `--input touch` |
| the bots' way down from 6-7's high wheel (tideSkill.ts, 10 lines, no level) | ENG-BOTS2, `reference/qa-reports/ENG-BOTS2/bots-w6/4-way-down.patch` on t-eng-bots2 (84ec139fb8d9b5d885a6709c26b1cf576a038bf7, its SECOND version) | once World 6 is out, together with the touch above, NOT in the join | the 200 recorded runs were not run with it, they must be |
| World 7's level list | SCOUT-W7's ten cards, reference/design/v2/w7-cards.md at 64f790d284bf7809982a7a335fbd74f35ed495a4 (t-w7-scout); REL-52 puts them in | each card only together with its new level, as the levels get their places in the registry | THREE NAMES WAIT FOR MATT (7-2 The Same Three Stones, 7-7 Heavy Sleeper, 7-8 See You at the Top): until his yes the old name stays (Brown Vines, The Photograph, The Upper Temple). Words marked DRAFT wait for the lead. The goal types of 7-3, 7-5, 7-7 and 7-9 no longer fit: exit only. Two things to check then: other places that say a name aloud, and 21 letters on the smallest map card. 7-10 (DIRECT-65, toy 7-76): the start card says "7-76, The Open Door, reach the shrine" and must say "7-10"; its goal, the lead's words: "Find out what the big one wants"; no bar at the top on a level one screen wide (it lies over the giant's eyes; DIRECT-59's StagePiece.far() may be the way) |
| 7-10 in its place: the Golem without a fight | DIRECT-65, 1fbfd10aee439ef5054f4159a0465dd465efd138 on t-direct-65 (golemRingLayout into the registry; won by PieceHost.wins(); its card by LevelConfig.goal, DIRECT-59's field, the one way for all ten cards) | when the lead has played it and says so | takes the old boss out: bossEasyBar, giantBoss, bossAI, stageBackdrops and the badge still speak of the old fight |
| carved statues, urns and the monkey over World 7's old pictures | ENG-W6LEAF, one commit to come | may stand in the working base; in NO release before Matt has answered on it (the lead, 12-23) | |
| bosses' names cut on the map's card (390 px, every world, live since long) | the lead, 12-23 | look first whether ENG-W6MUD's new map card cures it | |
