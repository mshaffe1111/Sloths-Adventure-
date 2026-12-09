# ENG-33V: no giant stretch can be skipped (3-3, live in 0.10.7)

**EXACT NEXT STEP:** the lead reviews t-eng-33v@HEAD (base bdd0b772); the integration head runs the full gate set once. Nothing open in
this job beyond "Found, not mine".

## The cause (CHECKED: headless real engine, the bare player with the page bot's 0.25 s reaction, no thumb lag, reproduced the lead's page run, 83.1 s)
1. In body 1's follow stretch a quick player walks under it and on ahead of it (probe t 20.7: x 4242, its lead 4208).
2. Once none of its body is in his view it hears nothing (gait.ts hushOf -> 0; a stop's miss needs `!outOfView`), so he ran its last stops free.
3. Body 1 then had 26 strides of walk home. Body 2 waits for it (gait.ts `wait`: prev not rest/asleep/settle -> return); he crossed
   6050-8610 in 9 s, and when it rose he was past its stretch -> home -> gone. The under stretch was held while body 1 was about, and skipped the same way.
4. Why the length check passed at 88 s: directLevel33.test.ts:213-220 asserts >= 120 s only for BOTS, the careful followers; no
   quick player ever ran it. Engine-side fix: the quick bare player's >= 120 s is asserted in gaitBare.test.ts (below).

## What changed (file:line at HEAD)
- **HE KEEPS BEHIND IT** (the way held): gait.ts:498 `behindOf`, gaitPiece.ts:450 `keepBehind` (called :380). A giant walking his way,
  with path still to walk (script, getting up, walk home), is not walked through: he stops a pace (FOOT_HALF*tall + 12 + one frame
  at top speed, 48 px on 3-3) behind its hindmost foot ON THE GROUND, so he stands against its leg, not at a print the lifted foot
  left. A jump does not carry him over its hind legs; over its back, a set-down (respawn, put-back) or at its path's end he passes.
  Closings and walk-ins out of the dark never hold. Dot's rule as the player reads it: when it walks, he walks after it; when it stops, he is stopped behind it.
- **ONE WHO OBEYS IS NEVER TROD** (the lead's (B), 8:36 PM), gait.ts walk case, a giant walking TOWARD him (`towardHim` :488), he having
  had no miss in its last stop (`obeyed`, set :754 from `stopMiss` :725/:706):
  1. the foot in the air due down within his reach holds high (HOLD_U = 0.6 of its step, 95% of its lift, :486) while he comes
     through moving, or will be under it before it lands (GaitLink.lands, gaitPiece.ts:301);
  2. a pause under it is waited out a step's time at most (`paused` :691), then it lands: no wait without end (ENG-33U);
  3. frozen under the walk's LAST foot for the announced stop: the stop starts on its own time with that foot raised (`upNext` :689,
     `up` :700), drawn held high (gaitDraw.ts:158), and the foot finishes its step when it walks again (nextBeat :1036).
  Moved in the stop: stamped, and trod, exactly as before.
- **The honest bot** (the lead's leave, 9:06 PM): tools/inspect/firsttimer.ts:5290. Before: `if (left > 0.1 && this.gaitOff(gap.x,
  gap.d).go) return side(gap.d);` After: on only while `on.s + 0.1 <= left` (it can still be at rest there before the listen, as when
  it chose the plan). A plan made before a back-step off a shadowed print ran on into the listen (EXPERT toy seed 8, heard 1).

## Proof (logs in the session scratchpad; counts lines copied)
| Bar item | Result (counts line, log) |
|---|---|
| 2a quick bare player (0.25 s reaction, no thumb lag), 3-3, 4 shapes: every run met walking on its stretch, half-step on Normal | RED on base: `# pass 0 # fail 1`, 10 failures (normal up 83.1 s, runs 2+3 NO, half NO; normal side 85.7 s; easy up 107.8 s run 2 NO; easy side 85.7 s). GREEN at be48b34: all 4 runs yes, half-step yes; normal 156.2/156.1 s, easy 158.5/158.3 s; never stuck (StillWatch) yes. logs8/gaitBare.txt |
| 2b 3-3 >= 120 s, quick bare player, 4 shapes | 156.1-158.5 s (same test) |
| 2c why the length check passed | directLevel33.test.ts:213-220 times only BOTS (careful followers); the quick player's >= 120 s is now in gaitBare |
| 2d whole files, be48b34 (clean worktree) | directLevel33 16/16; gait 32/32; gaitBare 8/8; gaitBots 12/12; gaitCamera 4/4; gaitDark 25/25; gaitDraw 14/14; gaitFlight 5/5; gaitFollowCam 4/4; gaitKeep 12/12; gaitLearn 3/3; gaitNose 30/30; gaitRest 6/6; gaitRow 13/13; gaitTime 7/7; giantBoss 53/53. All EXIT 0 |
| (B) obey rule, step level | gait.test.ts 'ONE WHO OBEYS...' and '...the walk's last foot': RED on 2cc9209's engine, GREEN now |
| (B) played | gaitBare '3-3 bare: 320 runs, 320 clean' (was 6 rescued at 2cc9209); 'seeds 1-4: 80 runs; feet on him in all 1; on one who obeyed ... 0' |
| Feet on the bare player, 3-3, seeds 1-4 x upright/sideways, by tier (base -> now) | ADULT N 9->0, ADULT E 32->0, KID N 15->0, KID E 0->0, CHILD N 5->1, CHILD E 1->0, MIDDLE N 22->0, MIDDLE E 25->0, EXPERT N 19->0, EXPERT E 29->0; all 157 -> 1; rescues 0 both |
| Held time per giant (quick bare, seed 1) | body 1: walk 4.9 s + stop 23.2 s (Normal); body 2 rhythm: walk 3.2 + stop 19.4; its walk into the dark 0.1 s at most (held only to its path's end); body 2 under and the closing: never. Longest unbroken hold 3.9 s (StillWatch bound 7.4 s) |
| Held thumb (presses into its leg through stops) | 'THUMB HELD' 4 shapes: stamped 9-15 times, put back 9-15: being held is never a way through |
| 3 page, final build 22ff0efc (the game code of HEAD), bare33 NAIVE_S=300 x4, play33b (timeout 420) x4 | all 8: done (at the exit), 0 deaths, 0 hits, 0 knocks, 0 trod, 0 page errors. bare33 163.1 / 164.6 / 166.9 / 167.0 s (N up/side, E up/side); play33b 179.7 / 184.1 / 183.8 / 189.0 s. bare33 traces show "[run 2] ... walk" and "[run 3] ... walk" (e.g. N up 69.1 s x 6537 [run 2] asleep,walk; 117.5 s x 9726 [run 3] gone,walk) |
| 4 lock vs base bdd0b772 | `lock: 102/102 stages unchanged` (only 3-3 and the toy rows lay giants; the gait engine changes no layout) |
| tsc, generality | tsc EXIT 0; `generality check: ... 26 literals, 26 known PASS` |
| drawcheck (gaitDraw.ts pose change) | `played 48 of 48 asked ... PASS (1298 s)`, 3-3 upright and sideways included, EXIT 0 (run on the game code of 22ff0efc; HEAD adds only the bot line and docs) |


## Tests rewritten to the new truth (old -> new), none loosened
- directLevel33 "flown: beats 2-5's every stop": he was set 300 px ahead of where the walk BEGINS, so on Easy stop 2 a foot knocked him
  back and he ran on under it (base too). -> 300 px ahead of where the walk ENDS, its stated premise "no foot reaches him", + `knocks 0`.
- gaitRow "a miss": he ran past the next print under the walker inside the stop. -> held a pace behind its hind foot through the stop,
  pressing to the stamp; "a print passed inside a stop is not won" stays proven at gait.test.ts:167.
- gaitBots "keeping off a shadowed print removed": base 6 feet on 4/7 tiers following. -> following: 0 feet on every tier (the hold);
  under the one walking toward him the shadow skill still bears weight (>= 1).

## Pictures
reference/qa-reports/ENG-33V/stills/ (page, final engine; Normal and Easy, upright and sideways). The hold at its leg:
`*-a-held-walk` (pressed at its hind leg as it walks), `*-b-held-stop` (just behind its claws, the freeze sign on), `*-c-jump-air` /
`*-c-jump-down` (a jump into its hind legs comes down at the leg), `*-d-meet-run2-later` (the quick player meets body 2 getting up and
walking). One who obeys, staged on the under stretch (set down short of the landing as its foot lifts): `easy-upright-e-run3-hold`,
`normal-sideways-e-run3-hold` (he walks over the shadow, the foot held high above him), `*-e-run3-after-hold` (down behind him once he
is clear), `easy-upright-e-run3-up`, `normal-sideways-e-run3-up` (he froze under the walk's last foot: it stops with that foot raised beside him; `easy-upright-e-run3-stand-before-up` the moment before, the freeze sign growing in). Judged at phone
size: no foot drawn on him in any; Pokey reads against a leg, not air.

## Found, not mine
- A bot standing still on a landing print longer than a whole step while it walks is still trod (CHILD normal 3-3, run 3: 1 foot
  in 80 runs). By the bar: not waited for without end.
- My 9:07 PM message said no hold fired at the toy's under giant for EXPERT seed 8: wrong. The hold did fire (foot held 57.47-57.73);
  the bot then stepped back off the shadow and its stale plan ran into the listen. Corrected here; fixed in the bot.
- My first commit (f31ff21d) carries the lead's session id in its Claude-Session trailer by mistake; later commits carry mine.

## Learned
- A hold on the player must be against what is DRAWN (the grounded foot), not the landed print list: the stills caught it.
- Any "never trod" rule needs a bound and a pose: a foot that waits must be drawn up, and must not wait for one who stands.

## Hours and cost
Started 8:12 PM ET, report 9:37 PM ET: 1 h 25 m. Cost: get_session gives no figure mid-turn (the lead reads it at the finished turn).
