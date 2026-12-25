# 9-2 Rising Heat (Ice Climber), the gray sketch (ENG-W5G, Fri 12-25)

Page: `python3 tools/testlink/build.py --toy w92` (its switch also has "One chimney", step 1 alone). Finger: `node tools/testlink/riseplay.mjs [dir] --hand sure|late|child|never`. Base: main f4ea3b3b5 and ENG-W9HEAT's 2ec5a47af.

## What I do not trust, worst first
1. **Nobody has to understand it.** Hands that see nothing all come out too, in about 78 s (the middle one); a sure thumb needs about 43 s. Mashing costs time and nothing else. If that is too kind, turn `RISE.kind` (3) up.
2. **Whether a child sees that somebody answers.** His round puff goes up; about a second later a sausage, a square, an egg come down. A child who looks at his feet misses it. Only the last ring cannot be missed.
3. **The heat on the floors hardly matters.** A sure thumb is never hot; late, child and mashing thumbs sit down 0 to 4 times. It is a nudge, not a danger.
4. **Sideways he is small** while he sees a whole chimney.
5. **No ear has judged a sound, no child and no phone has played it.** The thumbs are programs; the finger knows where the holes are.

## The rule (src/game/riseHeat.ts)
- His head breaks thin crust at once. One hole a floor: a new one shuts the old one.
- About a second later the heat is in it. One hole floats him to a low crust, and his head opens it: two in one line. Two in one line throw him, through a roof he can never knock.
- A high roof (320; his second hop puts his head at 278) shuts as his feet are over it: a landing.
- Under a high roof one hole's heat lifts him, gives out, and lets him down to where he can put it right.
- He falls two floors at most. No hearts anywhere. After three lifts that fall short, two holes open in line by themselves.

## The level (direct/riseHarness.ts): four chimneys, one new thing each
1. Make a line. 2. Make it THERE: the roof is thin only on the right. 3. The ocelot sticks in it; pop; he opens the roof. 4. Both at once, on the left, under a floor too thick: he only cracks it. A round ring comes down, lies on the crack, and the heat lifts both.
The next high roof is in the picture before his first hole, both ways up.

## Checked
- **Built page, one finger**, both ways up, Normal (logs/plays.txt): sure 42 and 46 s, child 51 and 57, late 93 and 94, never stops 65 and 65. No heart lost, never still over 2.3 s.
- **Hands that see nothing** (blind.mts, headless, the real engine): 600 of 600 at the top, 400 Normal and 200 Easy, the slowest 158 s, no fall over two floors. After those runs only the camera's frame was changed.
- Rule tests, pieceSounds, heatGround and ceilingStone: 40 of 40. tsc 0. Generality PASS. Smoke OK.
- **Not run:** the full suite, the lock, the draw check, Easy with a finger.

## What the blind hands found, all cured
Shut in for good under a high roof (twice, two causes); through a roof before it had shut; the ocelot going solid round him threw him into the wall, where he fell past every floor; his paws pulled him back to an edge two floors down; a hole that waited for him while the heat held him in it. A finger that knew the way met only the smallest of these.

## Found, not mine
The brief wants every picture a toy swaps on `tools/testlink/toyblank.json`. There is no such file at this base. This page swaps none of its own.

## Learned
Let a hand that sees nothing play every sketch, a few hundred times. It takes two minutes, and it finds the places where somebody is stuck.
