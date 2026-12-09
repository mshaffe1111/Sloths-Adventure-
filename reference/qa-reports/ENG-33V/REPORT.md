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
PROOF_TABLE

## Tests rewritten to the new truth (old -> new), none loosened
- directLevel33 "flown: beats 2-5's every stop": he was set 300 px ahead of where the walk BEGINS, so on Easy stop 2 a foot knocked him
  back and he ran on under it (base too). -> 300 px ahead of where the walk ENDS, its stated premise "no foot reaches him", + `knocks 0`.
- gaitRow "a miss": he ran past the next print under the walker inside the stop. -> held a pace behind its hind foot through the stop,
  pressing to the stamp; "a print passed inside a stop is not won" stays proven at gait.test.ts:167.
- gaitBots "keeping off a shadowed print removed": base 6 feet on 4/7 tiers following. -> following: 0 feet on every tier (the hold);
  under the one walking toward him the shadow skill still bears weight (>= 1).

## Pictures
STILLS

## Found, not mine
- A bot standing still on a landing print a whole step while it walks is still trod (CHILD normal 3-3 seed 4, run 3: 1 foot in 80
  runs). By the bar: not waited for without end.
- My 9:07 PM message said no hold fired at the toy's under giant for EXPERT seed 8: wrong. The hold did fire (foot held 57.47-57.73);
  the bot then stepped back off the shadow and its stale plan ran into the listen. Corrected here; fixed in the bot.
- My first commit (f31ff21d) carries the lead's session id in its Claude-Session trailer by mistake; later commits carry mine.

## Learned
- A hold on the player must be against what is DRAWN (the grounded foot), not the landed print list: the stills caught it.
- Any "never trod" rule needs a bound and a pose: a foot that waits must be drawn up, and must not wait for one who stands.

HOURS_COST
