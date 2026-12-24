# 7-6 "Falling Floors", in gray (DIRECT-58, 12-23)

STATE: whole from the first step to the door, gray, no words, not in World 7's list (its number is 7-56). CHECKED by DIRECT-58 unless it says REPORTED.

**Play it:** `python3 tools/testlink/build.py --toy palm`, the switch top left: "Whole level" or "Last floor". In dev: `?fixture=level76`, `?fixture=palm`.
**Laid in:** `src/game/direct/level76.ts` (the last floor's numbers: `direct/palmHarness.ts`). **Tests:** `directLevel76.test.ts`, `palmToy.test.ts`, `greatHand.test.ts`.
**Played by:** `tools/difficulty/level76Hand.ts`, the last floor alone by `palmHand.ts`. **Stills:** `first-gray-played-*.jpg` (one run on the built page), `last-floor-*.jpg`.

## The beats
1. An empty hall, 3 s. 2. The four-row dig, hall 1. 3. The second dig, hall 2. 4. Three tiles over a drop under a low roof; two storeys of the roof he knocks on.
5. The rest: three tiles, a petal on each. 6. The deep dig, hall 3. 7. The last floor: finger, four tiles, the flat palm.

## The last floor, and what was tried
- Running straight on is always a miss. A light climbs the hole ahead of the palm, faster up its walls: at his feet, he may fall. Without it a miss taught nothing.
- He drops to the finger down a shaft. From a bank beside it he stepped on, stepped back and waited in safety (10 times of 12).
- After the third miss the palm comes as soon as on Easy, till he is through. Before: 20 of 40 of the worst hands never got out on Normal. Now 0 of 40 on both settings, held by a test.
- TRIED AND OUT: one tile and one cracked stone together over the drop (beat 4). Once the stone was gone no leap got him up.

## Numbers (40 runs a line, `tries-40-runs.txt`; the thumbs are guesses)
Ordinary hand 1.4 tries a run if he runs straight on the first time and uses his leaf, 2.9 without the leaf, 0.4 if he knows the place. Sure 1.0. Child 4.7, 2.5 of them catches in the digs, which cost
no heart. Time 121 to 168 s for the ordinary hand. That he runs straight on the first time is an assumption nobody has measured.

## Open
- Walks of up to 8 s with nothing to do in his own tunnels, about a quarter of the level (rule: 4 s, a fifth). ENG-W7DIG builds lumps of what fell.
- Words: "What I dig in there falls out here." and "I hold it up. Then I go." wait for ENG-W7DIG's moments; IS for ENG-W6HERD's word.
- The shared bots cannot cross beat 4's low roof (ENG-W6LIGHTS knows).
- NOT RUN: drawcheck, clipcheck, paintcheck, the whole suite, a finger on glass.

## Learned
- Fly the hard place alone, and then ask what a clever child does to get round it, before showing it.
- A miss that shows nothing teaches nothing: put what he was waiting for in the picture as he falls.
- The headless play replaces the losing of a life: a hand that can die must use the engine's own (`delete e.loseLife`), or its last heart falls for ever.
