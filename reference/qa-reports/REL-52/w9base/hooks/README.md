# World 9's hooks in shared files, each switched off alone (12-28 and 12-29; as of 12-29, 11:05 AM ET)

The lead, 12-28: for each hook of 9-1, 9-2, 9-3, 9-4 and 9-8 in engine.ts, touchGestures.ts, inputEngine.ts and TouchController.tsx one test through the real engine that is red when its line is dead.
102 hooks: **66 a test had noticed; 33 no test had noticed and has one now; 3 cannot matter. None is left that nobody notices.** Asked on the trial tree (9-2 6212df71ea, 9-1 50ca62bfd, 9-3 and 9-4 d2405d43c5, 9-8 7bd9e99880).

- `w9Hooks.test.ts.txt`: 25 tests, each seen red with its own line dead. `touchWiring.test.ts.txt`: 2, what the screen hands the game. Both stand in the trial tree and go into the base with the levels they ask.
- `list.py`: every hook, its line, and what is put in its place; `run.py <k> <of>` asks them in small copies of the tree and goes on where it stopped (`out-0.tsv`); `one.py <tree> <test file> <hook>...`: is that file red with this hook dead?
- **The other shared files** (level check, sky, backdrop, ground, view; `list2.py`, `run2.py`, `two-0.tsv`): 21 hooks. 7 a test had noticed; 14 none had: 9-8's way out at the right has a played test now (w9Hooks 24), and the 13 that only draw are read as code, comments taken out (w9Hooks 25): how they look is the lead's play.
- No fault of the game was found by it.

| Level | Hook | File | Which test notices |
|---|---|---|---|
| 9-1 | heat door on the host | engine.ts | red: stick |
| 9-1 | heatP is found | engine.ts | red: stick |
| 9-1 | hot ground slows his feet | engine.ts | red: heatGround |
| 9-1 | nothing grows on hot ground | engine.ts | no test had noticed; now w9Hooks 1 |
| 9-1 | nor is anything laid there | engine.ts | cannot matter: no level with hot ground has dressing |
| 9-1 | open rock is set | engine.ts | no test had noticed; now w9Hooks 2 |
| 9-1 | host.oldPush | engine.ts | no test had noticed; now w9Hooks 3 |
| 9-1 | host.hands: takes the pull | engine.ts | no test had noticed; now w9Hooks 4 |
| 9-1 | host.hands: his thumbs are its own | engine.ts | red: stick |
| 9-1 | host.hands: down held is no new pull | engine.ts | no test had noticed; now w9Hooks 4 |
| 9-1 | handsFull is asked each step | engine.ts | red: stick |
| 9-1 | hands full: no leaf | engine.ts | red: stick |
| 9-1 | hands full: no mega punch | engine.ts | no test had noticed; now w9Hooks 5 |
| 9-1 | hands empty when the pieces are made anew | engine.ts | cannot matter: called from the constructor alone (read, not tried) |
| 9-1 | upright feet | engine.ts | no test had noticed; now w9Hooks 6 |
| 9-1 | land up | engine.ts | no test had noticed; now w9Hooks 6 |
| 9-1 | hills come down behind open rock | engine.ts | no test had noticed; now w9Hooks 7 (the code read, not played) |
| 9-1 | glass: a thumb is down | TouchController.tsx | no test had noticed; now touchWiring |
| 9-1 | glass: it moves | TouchController.tsx | no test had noticed; now touchWiring |
| 9-1 | glass: it lifts | TouchController.tsx | no test had noticed; now touchWiring |
| 9-1 | glass: only those that are there | TouchController.tsx | no test had noticed; now touchWiring |
| 9-2 | a look he ended: the picture goes home | engine.ts | red: directLevel92 |
| 9-2 | ... and the camera walks it | engine.ts | red: riseHeat |
| 9-2 | ... and is forgotten at a new stage | engine.ts | cannot matter: stands in the constructor, every level gets a new engine (read, not tried) |
| 9-2 | a flick that ended a look is made | engine.ts | red: riseHeat |
| 9-2 | a room with a balcony: so much further | engine.ts | red: riseHeat |
| 9-8 | ... the room knows where he is | engine.ts | no test had noticed; now w9Hooks 12 |
| 9-3 | a tap is the branch's | engine.ts | red: branchThumb |
| 9-3 | ... taken back, it is none | engine.ts | no test had noticed; now w9Hooks 8 |
| 9-3 | host.turning | engine.ts | red: branchThumb |
| 9-3 | host.pressing | engine.ts | red: branchThumb |
| 9-3 | branchHot | engine.ts | red: w5Joined |
| 9-3 | branchComes | engine.ts | red: w5Joined |
| 9-4 | duckComes | engine.ts | no test had noticed; now w9Hooks 11 |
| 9-3 | the lava swallows him | engine.ts | red: emberBranch |
| 9-3 | last words keep clear of a branch | engine.ts | no test had noticed; now w9Hooks 10 |
| 9-3 | what a thumb asks is taken | engine.ts | red: branchThumb |
| 9-3 | a tap on a step is a hop | engine.ts | red: branchThumb |
| 9-3 | kept on top while an ember is there | engine.ts | red: starAndEmber |
| 9-3 | kept under while an ember is there | engine.ts | red: starAndEmber |
| 9-3 | ... and he knocks | engine.ts | no test had noticed; now w9Hooks 9 |
| 9-3 | a tap before he is on the branch is kept | engine.ts | red: starAndEmber |
| 9-3 | a new Down takes him under at once | engine.ts | no test had noticed; now w9Hooks 14 |
| 9-3 | he lands on the branch below | engine.ts | no test had noticed; now w9Hooks 13 |
| 9-3 | no claws in what is not there | engine.ts | red: stickInsect |
| 9-3 | it moves, and he with it | engine.ts | red: stickInsect |
| 9-3 | a tap from below waits till he is round | engine.ts | red: w9Hooks |
| 9-3 | never mind: it was a flick | engine.ts | no test had noticed; now w9Hooks 15 |
| 9-3 | one asked while he goes round is kept | engine.ts | red: branchThumb |
| 9-3 | he lets go by one pull down | engine.ts | red: branchThumb |
| 9-3 | ... or walking on at its end | engine.ts | red: w9Hooks |
| 9-3 | down is only onto something | engine.ts | red: branchThumb |
| 9-3 | no way up through a hole | engine.ts | red: emberBranch |
| 9-3 | clawSafe while he turns | engine.ts | red: stickInsect |
| 9-3 | a flick up under low leaves means the other side too | engine.ts | red: emberBranch |
| 9-3 | the glass is told his side, under | engine.ts | red: branchThumb |
| 9-3 | the glass is told his side, on top | engine.ts | red: w5Joined |
| 9-3 | hurt halfway round he goes on round | engine.ts | red: stickInsect |
| 9-3 | touch: under, any flick is over it | touchGestures.ts | no test had noticed; now w9Hooks 16 |
| 9-3 | touch: the finger goes down | touchGestures.ts | red: branchThumb |
| 9-3 | touch: comes | touchGestures.ts | red: branchThumb |
| 9-3 | touch: it moves | touchGestures.ts | red: branchThumb |
| 9-3 | touch: its stroke is spent | touchGestures.ts | red: branchThumb |
| 9-3 | touch: it lifts | touchGestures.ts | red: branchThumb |
| 9-3 | touch: it has turned him, no tap besides | touchGestures.ts | red: branchThumb |
| 9-3 | touch: a thumb that lies, tick | touchGestures.ts | red: branchThumb |
| 9-3 | touch: calm | touchGestures.ts | red: branchThumb |
| 9-3 | touch: a tap that lasts is no mega | touchGestures.ts | red: branchThumb |
| 9-3 | input: pressing | inputEngine.ts | red: branchThumb |
| 9-3 | input: his side turns with the word | inputEngine.ts | no test had noticed; now w9Hooks 17 |
| 9-3 | glass to input: branch | TouchController.tsx | red: touchWiring |
| 9-3 | glass knows: branch | TouchController.tsx | red: touchWiring |
| 9-3 | glass knows: calm | TouchController.tsx | red: touchWiring |
| 9-3 | glass knows: comes | TouchController.tsx | red: touchWiring |
| 9-3 | input knows: pressing | TouchController.tsx | red: touchWiring |
| 9-4 | host.pulled | engine.ts | red: pullThumb |
| 9-4 | host.pulling | engine.ts | red: pullThumb |
| 9-4 | a pull ducks him | engine.ts | red: pullThumb |
| 9-4 | ... and stays while a coal comes | engine.ts | red: pullThumb |
| 9-4 | ... till his thumb lifts | engine.ts | no test had noticed; now w9Hooks 18 |
| 9-4 | a duck by a pull is a duck | engine.ts | no test had noticed; now w9Hooks 18 |
| 9-4 | touch: a pull down | touchGestures.ts | red: pullThumb |
| 9-4 | touch: a pull seen as it lifts | touchGestures.ts | no test had noticed; now w9Hooks 19 |
| 9-4 | touch: a short quick flick is a hop | touchGestures.ts | red: pullThumb |
| 9-4 | touch: up from a duck as quick | touchGestures.ts | red: pullThumb |
| 9-4 | touch: it runs him and never holds him down | touchGestures.ts | red: pullThumb |
| 9-4 | touch: pullHeld | touchGestures.ts | red: pullThumb |
| 9-4 | touch: pullBegins | touchGestures.ts | red: pullThumb |
| 9-4 | glass to input: pull | TouchController.tsx | red: touchWiring |
| 9-4 | touch: ducks | touchGestures.ts | no test had noticed; now w9Hooks 19 |
| 9-4 | glass knows: ducks | TouchController.tsx | red: touchWiring |
| 9-4 | glass knows: pulls | TouchController.tsx | red: touchWiring |
| 9-4 | input knows: pullHeld | TouchController.tsx | red: touchWiring |
| 9-4 | input knows: pullBegins | TouchController.tsx | red: touchWiring |
| 9-8 | host.upHeld | engine.ts | no test had noticed; now w9Hooks 21 |
| 9-8 | a vine that ends in the air ends the climb | engine.ts | red: behindHimPlay |
| 9-8 | held to the side on a vine it goes on | engine.ts | red: behindHimPlay |
| 9-8 | ... counted anew each time | engine.ts | no test had noticed; now w9Hooks 20 |
| 9-8 | no leaf where a piece says so | engine.ts | no test had noticed; now w9Hooks 21 |
| 9-8 | a tap a piece takes is no punch | engine.ts | no test had noticed; now w9Hooks 21 |
| 9-8 | no letters where nobody says a word | engine.ts | no test had noticed; now w9Hooks 22 |
| 9-8 | a room sideways: its own width | engine.ts | no test had noticed; now w9Hooks 23 |
