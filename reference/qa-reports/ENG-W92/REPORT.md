# 9-2 Rising Heat (Ice Climber), the gray sketch, second pass (ENG-W5G, Fri 12-25)

Page: `python3 tools/testlink/build.py --toy w92` (its switch also has "One chimney", and Easy). Finger: `node tools/testlink/riseplay.mjs [dir] [--easy] --hand sure|late|child|never`. Base: main f4ea3b3b5 and ENG-W9HEAT's 2ec5a47af; ENG-W5D's `room.land` lines taken word for word.

## What I do not trust, worst first
1. **It is short.** A sure thumb is up in about 40 s, 5 s sooner than the first pass. Two minutes comes in the real level, by new chimneys, as ruled.
2. **The world stops for him three ways.** 2.5 s at the first answer; sideways 1.8 s at each of four chimneys, as the picture goes up to the high roof; about 1 s at the end. A flick made then is lost. I would watch a child there first.
3. **Nobody has to understand it.** Hands that see nothing all come out too, in about 85 s (the middle one). What a line gives over a short hole is the whoosh, the petals, the burst and the cheer, not the way out.
4. **After the first answer the others can still be missed**, as ruled.
5. **No ear has judged a sound; no child and no phone has played it.** The thumbs are programs, and the finger knows where the holes are.
6. Small: thrown at the last floor he can lean a few px over the left wall; "+100" stands over his face for a moment as he takes petals (the game's own).

## The lead's five, as built
1. **A line feels best.** It lifts him with a whoosh through seven petals, rising notes, bursts the roof, light flies off him, and he cheers. A short hole is a burp: one floor. Petals ride only in a line that goes through, once for each roof. Mashing still loses nothing; help after three short lifts, as before.
2. **The first answer cannot be missed.** After his first hole he stands and looks up, his round puff goes; a sausage comes down and lies before his feet. The heat waits for it. Once.
3. **The ocelot** is cross only while he is stuck, then startled, then glad.
4. **Sideways** the chimney with its walls is about half the picture (was a quarter). He does not see the high roof from the floor, so the picture goes up to it once at each chimney before he can make a hole.
5. **Length:** left for the real level.

## Whoever he grows fond of, the level answers
Hot steam still blows out of the last hole, over Pokey. **The ocelot, who hated to be stuck in a hole, comes up and sits down in it by himself, smiling.** It is quiet, and he waves. Pokey stands and watches; nothing to do, nothing to lose. The one above answers with the ring that carries him out.

## Found and cured in this pass
- **Every other burst through a high roof was taken back**: he came up 1 px short, had his cheer, and fell down the hole again (or was thrown twice and skipped a floor). It was in the first pass, too. 432 of 1080 bursts were right; now 1080 of 1080, and a test holds it.
- Once out, the ordinary heat could take him again and throw him 639 px over the roof. A test holds it.

## Checked
- **Built page, one finger**, upright and sideways: sure 40 and 38 s, child 61 and 62, late 148 and 124, never stops 90 and 110; child on Easy 55 and 64. No heart lost, never out of the picture. The late thumb's time is my program running past the middle and back, not the level.
- **Hands that see nothing** (blind.mts, headless, the real engine): 600 of 600 at the top, 400 Normal and 200 Easy; the slowest 205 s; no fall over two floors.
- riseHeat, pieceSounds, heatGround, ceilingStone: 45 of 45. Five new rule tests; each was seen red with its fault planted or not yet cured. The older rule tests now start with the look up at the roof already shown (it holds the world, and they press during it); the blind hands keep it. tsc 0, generality PASS, smoke OK.
- **Not run:** the full suite, the lock, the draw check.

## The rule (src/game/riseHeat.ts)
His head breaks thin crust at once. One hole a floor: a new one shuts the old one. A second later the heat is in it: one hole floats him to a low crust, two in one line throw him through a roof he can never knock (320; his second hop reaches 278). A high roof shuts behind him. He falls two floors at most. No hearts anywhere.

## The level (direct/riseHarness.ts): four chimneys, one new thing each
1. Make a line. 2. Make it THERE: the roof is thin only on the right. 3. The ocelot sticks in it; pop; he opens the roof. 4. Both at once, under a floor too thick: he only cracks it; a round ring comes down on the crack, and the heat lifts both.

## Learned
- Let a hand that sees nothing play every sketch a few hundred times: it finds where somebody is stuck. **It does not find a reward taken back:** it got up anyway. Read the timeline of one good play, too: "thrown at 6, 7" had stood in my own log since the first pass.
- A height worked out from v²/2g comes out half a frame's fall short (11 px here).
