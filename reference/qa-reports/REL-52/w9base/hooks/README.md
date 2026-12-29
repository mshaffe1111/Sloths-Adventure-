# World 9's hooks in shared files, each switched off alone (12-28, stopped at 8:14 PM ET, unfinished)

The lead, 12-28, 7:42 PM: for each hook of 9-1, 9-2, 9-3, 9-4 and 9-8 in engine.ts, touchGestures.ts, inputEngine.ts and TouchController.tsx one test through the real engine that is red when its line is dead.
Asked on the trial tree w9next12. **43 of 99 asked: 22 were noticed by a test, 21 stayed green.** Of the 21: 12 have a new test now, seen red with the line dead; 5 have a test begun that is not right yet; 3 are lines that cannot matter; 1 was asked of the wrong level. **56 are still to be asked.**

- `list.py`: every hook with its line and what is put in its place. `run.py <k> <of>`: asks them in small copies of the tree and goes on where it stopped (its results: `out-0.tsv`). `one.py <tree> <test file> <hook>...`: is that file red with this hook dead?
- `w9Hooks.test.ts.txt`: 10 tests, 6 green, 4 red (5, 6, 8, 10): MY scenarios are not right yet; no fault of the game is known from them. `touchWiring.test.ts.txt`: 2 tests, green. Both stand in w9next13 and go in with the levels, not before.
- Not looked at yet: the other shared files the five change (realReach, clawRoot, groundPaint, protoArt, skyHours, scenery, realPlay, cameraFollow, levelCheck and the rest).

| Level | Hook | File | A test that notices |
|---|---|---|---|
| 9-1 | heat door on the host | engine.ts | red: stick |
| 9-1 | heatP is found | engine.ts | red: stick |
| 9-1 | hot ground slows his feet | engine.ts | red: heatGround |
| 9-1 | nothing grows on hot ground | engine.ts | stayed green; NOW red: w9Hooks 1 |
| 9-1 | nor is anything laid there | engine.ts | stayed green; cannot matter: no level with hot ground has dressing (asked of all nine levels of World 9): the line has nothing to do |
| 9-1 | open rock is set | engine.ts | stayed green; NOW red: w9Hooks 2 |
| 9-1 | host.oldPush | engine.ts | stayed green; NOW red: w9Hooks 3 |
| 9-1 | host.oldThumb | engine.ts | stayed green; NOW red: w9Hooks 3 |
| 9-1 | host.hands: takes the pull | engine.ts | stayed green; NOW red: w9Hooks 4 |
| 9-1 | host.hands: his thumbs are its own | engine.ts | red: stick |
| 9-1 | host.hands: down held is no new pull | engine.ts | stayed green; NOW red: w9Hooks 4 |
| 9-1 | handsFull is asked each step | engine.ts | red: stick |
| 9-1 | hands full: no leaf | engine.ts | red: stick |
| 9-1 | hands full: no mega punch | engine.ts | **stayed green; test begun, not right yet: w9Hooks 5** |
| 9-1 | hands empty when the pieces are made anew | engine.ts | stayed green; cannot matter: called from the constructor alone (read, not tried) |
| 9-1 | upright feet | engine.ts | **stayed green; test begun, not right yet: w9Hooks 6** |
| 9-1 | land up | engine.ts | **stayed green; test begun, not right yet: w9Hooks 6** |
| 9-1 | hills come down behind open rock | engine.ts | stayed green; NOW red: w9Hooks 7 (the code read, not played) |
| 9-1 | glass: a thumb is down | TouchController.tsx | stayed green; NOW red: touchWiring |
| 9-1 | glass: it moves | TouchController.tsx | stayed green; NOW red: touchWiring |
| 9-1 | glass: it lifts | TouchController.tsx | stayed green; NOW red: touchWiring |
| 9-1 | glass: only those that are there | TouchController.tsx | stayed green; NOW red: touchWiring |
| 9-2 | a look he ended: the picture goes home | engine.ts | red: directLevel92 |
| 9-2 | ... and the camera walks it | engine.ts | red: riseHeat |
| 9-2 | ... and is forgotten at a new stage | engine.ts | stayed green; cannot matter: the line stands in the constructor, and every level gets a new engine (read, not tried) |
| 9-2 | a flick that ended a look is made | engine.ts | red: riseHeat |
| 9-2 | a room with a balcony: so much further | engine.ts | red: riseHeat |
| 9-2 | ... the room knows where he is | engine.ts | **stayed green on 9-2's tests; the hook is 9-8's (its room has the way in and out): ask 9-8's tests** |
| 9-3 | a tap is the branch's | engine.ts | red: branchThumb |
| 9-3 | ... taken back, it is none | engine.ts | **stayed green; test begun, not right yet: w9Hooks 8** |
| 9-3 | host.turning | engine.ts | red: branchThumb |
| 9-3 | host.pressing | engine.ts | red: branchThumb |
| 9-3 | branchHot | engine.ts | red: w5Joined |
| 9-3 | branchComes | engine.ts | red: w5Joined |
| 9-3 | the lava swallows him | engine.ts | red: emberBranch |
| 9-3 | last words keep clear of a branch | engine.ts | **stayed green; test begun, not right yet: w9Hooks 10** |
| 9-3 | what a thumb asks is taken | engine.ts | red: branchThumb |
| 9-3 | a tap on a step is a hop | engine.ts | red: branchThumb |
| 9-3 | kept on top while an ember is there | engine.ts | red: starAndEmber |
| 9-3 | kept under while an ember is there | engine.ts | red: starAndEmber |
| 9-3 | ... and he knocks | engine.ts | stayed green; NOW red: w9Hooks 9 |
| 9-3 | a tap before he is on the branch is kept | engine.ts | red: starAndEmber |
| 9-3 | a new Down takes him under at once | engine.ts | **not asked yet** |
| 9-3 | he lands on the branch below | engine.ts | **not asked yet** |
| 9-3 | no claws in what is not there | engine.ts | red: stickInsect |
| 9-3 | it moves, and he with it | engine.ts | **not asked yet** |
| 9-3 | a tap from below waits till he is round | engine.ts | **not asked yet** |
| 9-3 | never mind: it was a flick | engine.ts | **not asked yet** |
| 9-3 | one asked while he goes round is kept | engine.ts | **not asked yet** |
| 9-3 | he lets go by one pull down | engine.ts | **not asked yet** |
| 9-3 | ... or walking on at its end | engine.ts | **not asked yet** |
| 9-3 | down is only onto something | engine.ts | **not asked yet** |
| 9-3 | no way up through a hole | engine.ts | **not asked yet** |
| 9-3 | clawSafe while he turns | engine.ts | **not asked yet** |
| 9-3 | the glass is told his side, under | engine.ts | **not asked yet** |
| 9-3 | the glass is told his side, on top | engine.ts | **not asked yet** |
| 9-3 | hurt halfway round he goes on round | engine.ts | **not asked yet** |
| 9-3 | touch: under, any flick is over it | touchGestures.ts | **not asked yet** |
| 9-3 | touch: the finger goes down | touchGestures.ts | **not asked yet** |
| 9-3 | touch: comes | touchGestures.ts | **not asked yet** |
| 9-3 | touch: it moves | touchGestures.ts | **not asked yet** |
| 9-3 | touch: its stroke is spent | touchGestures.ts | **not asked yet** |
| 9-3 | touch: it lifts | touchGestures.ts | **not asked yet** |
| 9-3 | touch: it has turned him, no tap besides | touchGestures.ts | **not asked yet** |
| 9-3 | touch: a thumb that lies, tick | touchGestures.ts | **not asked yet** |
| 9-3 | touch: calm | touchGestures.ts | **not asked yet** |
| 9-3 | touch: a tap that lasts is no mega | touchGestures.ts | **not asked yet** |
| 9-3 | input: pressing | inputEngine.ts | **not asked yet** |
| 9-3 | input: his side turns with the word | inputEngine.ts | **not asked yet** |
| 9-3 | glass to input: branch | TouchController.tsx | **not asked yet** |
| 9-3 | glass knows: branch | TouchController.tsx | **not asked yet** |
| 9-3 | glass knows: calm | TouchController.tsx | **not asked yet** |
| 9-3 | glass knows: comes | TouchController.tsx | **not asked yet** |
| 9-3 | input knows: pressing | TouchController.tsx | **not asked yet** |
| 9-4 | host.pulled | engine.ts | **not asked yet** |
| 9-4 | host.pulling | engine.ts | **not asked yet** |
| 9-4 | a pull ducks him | engine.ts | **not asked yet** |
| 9-4 | ... and stays while a coal comes | engine.ts | **not asked yet** |
| 9-4 | ... till his thumb lifts | engine.ts | **not asked yet** |
| 9-4 | a duck by a pull is a duck | engine.ts | **not asked yet** |
| 9-4 | touch: a pull down | touchGestures.ts | **not asked yet** |
| 9-4 | touch: a pull seen as it lifts | touchGestures.ts | **not asked yet** |
| 9-4 | touch: a short quick flick is a hop | touchGestures.ts | **not asked yet** |
| 9-4 | touch: up from a duck as quick | touchGestures.ts | **not asked yet** |
| 9-4 | touch: it runs him and never holds him down | touchGestures.ts | **not asked yet** |
| 9-4 | touch: pullHeld | touchGestures.ts | **not asked yet** |
| 9-4 | touch: pullBegins | touchGestures.ts | **not asked yet** |
| 9-4 | glass to input: pull | TouchController.tsx | **not asked yet** |
| 9-4 | glass knows: pulls | TouchController.tsx | **not asked yet** |
| 9-4 | input knows: pullHeld | TouchController.tsx | **not asked yet** |
| 9-4 | input knows: pullBegins | TouchController.tsx | **not asked yet** |
| 9-8 | host.upHeld | engine.ts | **not asked yet** |
| 9-8 | a vine that ends in the air ends the climb | engine.ts | **not asked yet** |
| 9-8 | held to the side on a vine it goes on | engine.ts | **not asked yet** |
| 9-8 | ... counted anew each time | engine.ts | **not asked yet** |
| 9-8 | no leaf where a piece says so | engine.ts | **not asked yet** |
| 9-8 | a tap a piece takes is no punch | engine.ts | **not asked yet** |
| 9-8 | no letters where nobody says a word | engine.ts | **not asked yet** |
| 9-8 | a room sideways: its own width | engine.ts | **not asked yet** |
