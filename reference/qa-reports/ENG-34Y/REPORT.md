# ENG-34Y: 3-4's pieces C, D and E on one line (the merge: notes you hear, the exit replay and tally, the phrase check and plain bots)

**NEXT STEP:** the lead reviews the head of t-eng-34 (this report's commit; the code head is b363a8e65) and, if accepted, freezes 3-4's pieces (A to E) for the
level builder. Nothing in this brief is open. Two findings for the lead below ("Found, not mine"); neither is in this job.

Branch t-eng-34, forward from 9c361266a (no force). Every commit [skip ci]. CHECKED = I ran it here (ENG-34Y); REPORTED = a lane's word.
Logs: `logs/` beside this file. Clean worktrees for every long run: base fc3980127, head b363a8e65 (the code head; later commits are
this report and its logs only).

## The three merges (by hash, `--no-ff`, one merge commit each), CHECKED
| merge commit | lane | conflicts | how ruled |
|---|---|---|---|
| 6a4342f95 | t-eng-34c 8248a0b87 (note voices, the band) | none | n/a |
| 9b97643ee | t-eng-34d c6a25015a (the exit replay, the card's tally, the save) | none: engine.ts auto-merged | CHECKED nothing was lost: the merged engine.ts's changed lines from fc3980127 (a sorted set) = the union of 34C's 46 and 34D's 43, exactly (diff of the two sets empty) |
| 5729a7b96 | t-eng-34e 1976982d1 (phraseCheck, plainBots, the toy's far bank) | none | 34E shares no file with 34C or 34D |
All three lanes' merge base is fc3980127 (git merge-base). engine.ts is the only file two lanes touched; thread.ts and threadPiece.ts
were touched by 34D alone. No design choice came up.

## The join (item 2): a replayed note is RUNG, never heard. CHECKED
- **The merged code did not route it.** `engine.ts startHum` sent every onHum event to `HumMusic.hear`, replay notes included.
  Measured unrouted (`logs/join-plant-easy.txt`): Normal sounded the same, because hear rings each note at its time. **Easy voiced only
  5 of his 10 replayed notes** (hear treats weak-beat notes as the band's and drops them), **and Easy's band answered with 5 notes of
  its own**, a whole beat apart, over a replay spaced at half a beat.
- **The fix, one line** (`src/game/engine.ts` startHum, 4984): `e.kind === 'note' && e.replay ? m.ring(e, e.t) : m.hear(e, this.gameTime)`.
  `ring` only sounds a note, so a replayed note never brings a band layer in or drops one, and Easy's band never answers it. The tally
  counts it once, because it is the thread piece's own `played` record, which only `play()` writes.
- **The test** `src/game/humJoin.test.ts` (new, 3 tests, real engine, hum toy, both settings): `# tests 3 # pass 3 # fail 0` (`logs/join.txt`).
  Red without the routing: `# tests 3 # pass 1 # fail 2` ("hear was handed a replayed note"; `logs/join-red.txt`). It covers:
  - the bots to the door: adult and kid clean, and adult rushed half a beat for a soft creep. In every run the replay's ring calls =
    his judged notes' last takes, in the same order with the same marks (TTTTTTTTTT / ssssssssss), at the replay plan's times to 1e-9.
    Hear gets 0 replayed notes. All 10 reach the sound in his voice, and the band answers 0. The band is the same at the door and after
    (2 layers on a clean run, 0 on a soft one). `played` does not grow. The tally = `humTally(judged)`;
  - a stage with no hum thread: the bar toy (a tempo, no threads) and the thread toy (threads, none with a note): no hum music,
    0 ring calls, 0 hear calls, no replay, no tally.
- **One rule made exact in the test, not the code:** on Easy, reaching the door within a bar of finishing the creep, the layer the creep
  earned is still waiting for its ONE (target 1, enterAt 16.5). It comes in DURING the replay, on its own clock, which is 34C's design.
  The test's rule is: what the band has earned never changes during the replay; a pending layer lands only on its ONE; with nothing
  pending, the layer count is the same before and after. Both cases are run. (My first version forbade a pending layer from landing.
  It failed for that reason, and I fixed the check, not the code.)

## Item 3: the bar-late set-off. CHECKED: the replay and the tally count it right; nothing to fix
The case, reproduced on the engine (phrase.ts `step`: taking hold of the root steps him off the ledge, and the phrase starts on the
NEXT ONE): he catches the root a moment after a ONE and creeps at once. Normal: set off on the ONE at 2.850 s, the phrase's ONE 5.700 s.
Easy: 3.300 s and 6.600 s. The creep is judged TTTTTT (bar-relative; off -17 ms Normal, 0 ms Easy) and told clean. The replay rings its
6 notes in order, true as true, at the plan's times. The tally reads creep 6/6, and climb 0/4 for a phrase never played (in the total,
never as true). The replay and the tally read the played record, never the phrase's start, so a late ONE cannot move them.
(humJoin.test test 2, `logs/join.txt` "BAR-LATE" lines.)

## THE BAR
| item | counts line (CHECKED, copied from the log) | log |
|---|---|---|
| 1 tsc | `EXIT 0` (head b363a8e65) | logs/tsc.txt |
| 1 generalitycheck | `generality check: 91 engine files (309 exempt under the engine folders), 26 literals, 26 known` `PASS` | logs/gen.txt |
| 2 whole test files: 304 files in one run, 11:29 PM to 12:09 AM: the union of the three lanes' own lists (34C 221, 34D 283, 34E's touched files), every test file that directly imports a source file any lane changed, the bar's named files, humJoin | `# tests 2545 # pass 2536 # fail 5 # todo 4` EXIT 1. The 5 are INHERITED, all in tools/validate/validate.test.ts. Run alone, the same five names fail on fc3980127, on 34D's head c6a25015a and on b363a8e65, each `# tests 43 # pass 38 # fail 5` (logs/validate-alone.txt); the file is on src/game/ciTests.known.json. The 4 todos are the files' own `# TODO` marks: R-165.312's roost boa, 4-3's boulder (two tests), and the chase bots' child on Normal | logs/tests-summary.txt, tests.txt.gz, testlist.txt |
| 2 hum.test KEEP THE BEAT | `KEEP THE BEAT: 160/160 runs reach the shrine unrescued with both phrases CLEAN (creep 6/6, climb 4/4); the clean tries' worst creep note 73.1 ms off its beat` (34E's own number: the same) | same |
| 2 the lanes' named files, EACH ALONE (one file a run), head b363a8e65 | every one `fail 0` EXIT 0: humMusic 10/10, humSound 2/2, humBus 4/4, hum 11/11, thread 18/18, phrase 10/10, phraseCheck 12/12, plainBots 5/5, barRows 8/8, barBots 3/3, humReplay 9/9, humTally 2/2, stageBest 1/1, composer 20/20, loops 8/8, adaptive 8/8, drum 7/7, drumBus 3/3, drumDouble 2/2, drumEngine 2/2, humJoin 3/3, ciTests 4/4. hum.test alone also prints `KEEP THE BEAT: 160/160` | logs/perfile.txt |
| 3 0.10.7's checks, each alone: gaitBots, gaitBare, gaitLearn, every gait*.test.ts, directLevel33, giantBoss | every one `fail 0` EXIT 0: gaitBots 12/12, gaitBare 5/5, gaitLearn 3/3, gait 30/30, gaitCamera 4/4, gaitDark 25/25, gaitDraw 14/14, gaitFlight 5/5, gaitFollowCam 4/4, gaitKeep 12/12, gaitNose 30/30, gaitRest 6/6, gaitRow 13/13, gaitTime 7/7, directLevel33 16/16, giantBoss 53/53 | logs/perfile.txt |
| 4 the lock vs fc3980127, 16 layouts x both settings, two runs | base `lock: wrote 3264 builds of 102 stages` EXIT 0; head b363a8e65 `lock: 102/102 stages unchanged` EXIT 0 (the "gained verdicts and drops" line is the lock's own note, not hashed: the same 41 stages as ENG-34M's run) | logs/lock.txt |
| 5 drawcheck, alone (nothing else running, 12:10-12:25 AM) | `played 48 of 48 asked (scenario x orientation)` `PASS (891 s ...)` EXIT 0. Its scenarios hold no hum toy; the replay draws through the thread's own look (34D) | logs/drawcheck.txt |
| 5 clipcheck (head b363a8e65; its card screens "cards: stage cleared, with medals", both orientations, three saves) | `PASS (83 known) (694 s ...)` EXIT 0, the same 83 known as 34D's run. Honest limit (as 34D said): its saves play no hum stage, so the tally row itself is not among its screens; the row's fit is checked by the stills, both orientations | logs/clipcheck.txt |
| 5 timecheck (9c361266a..c85e07986, the report commit; full history fetched, the clone was shallow) | `time-stamp check over 9c361266a...c85e07986: 59 commits, 4 files, 381 lines they wrote, 17 stamps` `PASS` EXIT 0. Its first run caught my own slip: the push deadline written as a clock time in the hours line, ahead of the commit; taken out, then PASS | logs/time.txt |
| 6 look at it: the real page, hum toy played to the door, upright 400x880 and sideways 880x400, 2x | 6 stills, `no page errors` EXIT 0 | pics/, logs/joinshoot.txt |
| 6 the ring-call trace beside the judged notes (same play) | `judged notes 10, live ring calls (inside hear) 10, replay ring calls (the routing) 10, replayed notes handed to hear 0, band layers now 1`; `the replay's ring calls = the plan (his judged notes' last takes), same order, marks and times: YES`, both orientations | logs/joinshoot.txt |

## Stills (pics/; `probes/joinshoot.mjs` = 34D's replayshoot.mjs + the ring trace; the play is 34D's)
The creep set off half a beat late (6 SOFT), the climb taken on ONE (4 TRUE), then to the door.
`1-replay-door-*`: mid-replay (8 of 10 played). Sideways shows the climb thread gold with its beads at the left edge. Upright has no
thread in view, because the camera stays on Pokey (ruling (a)). `2-replay-creep-*`: the same moment with the view put over the creep:
six pale threads, each with its soft ring. `3-card-*`: the tally row `0/6` pale, `4/4` gold, under the chips; readable both ways,
nothing cut, no wrap.
**Polish check, named plainly:** the stills match 34D's own, frame for frame (`1-replay-door-sideways` CHECKED against
ENG-34D/pics). Two rough spots, neither made by the merge: (1) the open door's "Touch the door!" label stays up over him for the whole
replay (up to 6 s), when he is already in the door; (2) the creep's threads read faint, because they are still ENG-34B's code-drawn
stand-in until the painted thread.

## The ring trace (logs/joinshoot.txt, upright; sideways identical)
```
RING TRACE upright: judged notes 10, live ring calls (inside hear) 10, replay ring calls (the routing) 10, replayed notes handed to hear 0, band layers now 1
  #  judged (his take: thread:knot verdict @t)          | replay plan (@at)             | replay ring call (@g, game time at the call, layers)
   1 creep 4:0 soft @9.967                          | 4:0 soft @23.750              | 4:0 soft @23.750 (t 23.767, layers 1)
   2 creep 5:0 soft @10.917                         | 5:0 soft @24.225              | 5:0 soft @24.225 (t 24.233, layers 1)
   3 creep 6:0 soft @11.867                         | 6:0 soft @24.700              | 6:0 soft @24.700 (t 24.700, layers 1)
   4 creep 7:0 soft @12.817                         | 7:0 soft @25.175              | 7:0 soft @25.175 (t 25.200, layers 1)
   5 creep 8:0 soft @13.767                         | 8:0 soft @25.650              | 8:0 soft @25.650 (t 25.667, layers 1)
   6 creep 9:0 soft @14.717                         | 9:0 soft @26.125              | 9:0 soft @26.125 (t 26.133, layers 1)
   7 climb 10:0 true @17.100                        | 10:0 true @27.075             | 10:0 true @27.075 (t 27.100, layers 1)
   8 climb 10:1 true @18.050                        | 10:1 true @27.550             | 10:1 true @27.550 (t 27.567, layers 1)
   9 climb 10:2 true @19.000                        | 10:2 true @28.025             | 10:2 true @28.025 (t 28.033, layers 1)
  10 climb 10:3 true @19.950                        | 10:3 true @28.500             | 10:3 true @28.500 (t 28.500, layers 1)
  the replay's ring calls = the plan (his judged notes' last takes), same order, marks and times: YES; replay notes to hear: 0
```

## Found, not mine
- The open door's "Touch the door!" (sanctuaryDoor.ts) floats over Pokey through the whole replay, though he is in the door. The same
  in 34D's stills. A line on screen, so not mine to change here; for the lead (with "Dot flies the lit cave" or the art job).
- Easy, door within a bar of a clean phrase: that phrase's band layer enters on its ONE during the replay (34C's clock, by design). If
  the lead wants the band held while the replay plays, that is a ruling, not a merge fix.

## Learned
- After a merge, check that the lanes' contract is actually wired, not just that the text merged: here every line merged cleanly, and
  the one place the two lanes meet (onHum) was still unrouted. Measure the harm on BOTH settings: Normal hid it completely.
- A check on "nothing changes during X" must name what may still change on its own clock (a pending layer's ONE), or it fails for
  the wrong reason.

## Hours and cost
Started 11:19 PM ET (Tue 12-08, the brief read); this report 12:27 AM ET (Wed 12-09): 68 minutes, inside the 1 h 45 min push mark. Checkpoint 1 sent at 11:28 PM. Most of it was the machine: the 304-file run 41 min, drawcheck alone 15 min, clipcheck 12 min, the lock about 10 min a run. get_session gives no dollar figure for this session, so the cost is not known to me.
