# ENG-BAT job 7: a want's body calmed off its floor (t-eng-cub-calm)

Code head **881e5fc875d030913b812712940dd2218d8147e5** on base eba45cbb1 (t-eng-cam39). Written 8:28 PM ET 12/13. Jobs 1-4 + 4b: t-eng-bat (e9ad5b76e);
jobs 5 + 6: t-eng-bat-56 (ee47a6465); each has its own REPORT.md there.

accept.ts (b70dfd33d, --lane ENG-BAT --base eba45cbb1): `accept: PASS ENG-BAT engine head 881e5fc87: touched logs/j7/touched-eba-881e5fc875d030913b812712940dd2218d8147e5.txt (6 files, # tests 60 # pass 60 # fail 0); lock logs/j7/lock-881e5fc875d030913b812712940dd2218d8147e5.txt (lock: 102/102 stages unchanged)`

## The fault (DIRECT-39, the lead looked)
3-9 upright: the jaguar cub's want was won on round 4 while its body still climbed back up its trunk from the fruit (y 1046 -> 836); it lay
down where it was (y 892), frozen through 'lie' and 'collar' on the slab's face under the bough top, then jumped down at 'go'.

## The rule chosen (the lead accepted it)
src/game/wantPlay.ts: a body calmed OFF ITS FLOOR (|y - its post's y| > 1: climbing back, dropping) is `homing`: it goes back to its post
first at its kind's own way-back pace (predators/core.ts 'rest': speed.rest, else half its act's, times the setting's speed), drawn walking
as its climb back always was (wantArt.ts cubPose), and its lie / collar / go clock starts the step it is home (WantRun.homeAt; the collar's
art reads homeAt). Its calm moment (`want:<id>:calm`) and its calmed line fire at once; `want:<id>:lie` waits until it lies (wantMoments).
Y only, because along its floor a body is on it: a lane roller (the pangolin mum) calmed mid-lane stays where it is calmed.

**Test change, on the lead's ruling:** wantRow.test.ts:304's setup now waits for the cub on its post and rests it through the sit before
the last round, as its own comment says (given at once, it calmed the cub at y 767.7, 207 px under its post: the case the rule now takes
home first). Its assertion is untouched. wantCalmHome.test.ts covers what it used to reach: a STAY body calmed off its floor goes home
first, then keeps still there, its wall lifting at once.

## Proof
| Bar item | Result | Log |
|---|---|---|
| planted RED (wantCalmHome.test: the round won with the cub 150 px under its post; its lie/collar y on its post) | eba45cbb1 `# fail 3` (normal, easy, the STAY case); 881e5fc87 green | the touched log |
| want tests (wantCalmHome, wantCamera, wantCore, wantLines, wantRow, wantTries) | `# pass 58 # fail 0` | run inline |
| touched from eba45cbb1 | 6 files, `# tests 60 # pass 60 # fail 0`, EXIT 0 | logs/j7/touched-eba-881e5fc87...txt |
| tsc / generalitycheck | EXIT 0 / PASS | run inline |
| lock vs db2b3351a | `lock: 102/102 stages unchanged`, EXIT 0 | logs/j7/lock-881e5fc87...txt |
| drawcheck 3-9 (scratch merge d2a3de5a7 = t-direct-39 4f7a65ba2 + 881e5fc87) | port and land PASS, EXIT 0 | logs/j7/drawcheck-3-9-d2a3de5a7...txt |
| castBots 3-9 seeds 1-12, both settings | base 4f7a65ba2 and head d2a3de5a7: every line PASS 12/12, under the floor 0, EXIT 0; medians moved a little (adult N 170.7 -> 171.7 s, middle E 199.5 -> 202.5 s) | logs/j7/castBots-3-9-*.txt |
| real page, upright and sideways (DIRECT-39's pagebot-cards, adult Normal, on d2a3de5a7) | calmed ON the bough (14880, 836) at 128.0 / 128.1 s. Lie at 836 and collar at 836: card-17-x14786 shows it lying on the bough top, both orientations. Go: down to its floor, 1046. Lift: 15357, 1046. Done: 15365, 1046. All on floors. **This run calmed it on its post, so the page did not hit the mid-climb case: that case stands on the unit test only** | logs/j7/cards-upright/, cards-sideways/, cards-run-*.txt |

Not run: the 240-file touched from 1c3043be7 (stopped at the 9:00 limit on the lead's word; REL-1213 runs the full set on the release head).

## Learned
- A test whose comment states a precondition ("calmed on its post") should assert it: wantRow:304 silently calmed the body off its floor and pinned the fault as correct.

## Hours
8:07 PM to 8:28 PM ET 12/13 (about 25 min of the 45 min budget); one Opus 5.5 session at high.
