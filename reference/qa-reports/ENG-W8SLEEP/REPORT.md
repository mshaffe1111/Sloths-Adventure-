# ENG-W8SLEEP: both thumbs off, and he falls asleep (12-23)

Built by DIRECT-59 on t-direct-59, code at 4b74261ba5d8b8de109b796bd19a6b0d6e555a60 (from t-eng-w7face 9a26b5470f). Brief: t-w6-scout 321a4d536c,
eng-w8sleep.txt. All three blooms play to the way out at every length, both ways up, by real touches. **Nobody but the lead has played it, so the
question (does a person lift both thumbs by himself, with no words?) is still open.** CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy sleep`, then serve `tools/testlink/dist-toy-sleep/` (64 files, 21 MB). Built only, not put
anywhere. The three dots, top left: 1.5, 2.0, 2.5, 3.0 on Normal and Easy, "Rest a thumb to sleep", sound, and the plays written down.

## Worst first
1. **Nothing here says whether a child lets go.** My players know the rule. What to read in the plays written down: "both off after", and whether
   bloom 2 took under half of bloom 1's time.
2. **The sounds have not been heard by me.** The bloom's note, the five lights and his breath are new, made in code (src/audio/sfx.ts). The breath
   matters most: in the black it is what says the phone is not off.
3. **A player who falls into a gap and never turns round** was found by the plain bots, who jump at the far wall for good. Ruled by the lead, 1:45 PM, and
   built: after 3 s at the bottom three of the loose lights drift down to him, wait on the bloom's side of him in view, lead as he walks back, and stop at the
   bloom's rim. No words (the-way-back.jpg). The plain bots cannot see it, so whether a child follows is open. The plays written down count each time.
4. **The hop between the holes was not tried with a real child's jump.** The stair's steps and the way back out of a gap are 80 to 82 px, a plain
   jump is about 97: a tight one. Two jumps always do it.
5. **The picture is gray stand-in art** and the dream is black with five lights, as the brief asks.

## What it does
| When | What | Still |
|---|---|---|
| near, thumbs resting | the bud leans over him; a ring lifts off under each finger, never over him or the bloom | bloom1, 1 |
| 0.0 s, both off | open on the next frame, one soft note | 2 |
| 0.6 s | eyes half shut, the dark starts in from the far edges | 3 |
| 1.0 s | the yawn | 4 |
| 2.0 s (Easy 2.5) | black. Five lights breathe with him, his breath is heard, a warm spot where he lies. Nothing moves until a finger comes down | 5 |
| a finger down | the light nearest it answers on the next frame, then the rest outward from it, 2 s | 6 |
| awake | the lights go out to their places in 0.6 s as the dark lifts; he can walk after 0.5 s | 7, 8 |
| a thumb back too soon | all of it back in 0.2 s, the count from nothing | |

Never lets go (from a finger resting 1 s): eyes once at 5 s; at 6 s the bloom bows once, low, with two thumbprints fading and no words; Dot's line at
9 s; asleep at 14 s all the same. The bow and the line are at the first bloom only, once (never-lets-go stills).

## Flown against the brief's sums
| Brief | Flown, both settings |
|---|---|
| with the leaf he goes about 640 across | 601 on Normal, 609 on Easy, off the floor. The gap of 900 is over by about 290 |
| up: under 200 | 182 Normal, 189 Easy. The wall of 400 holds |
| the double jump alone 409 to 411 (the scout's correction) | not flown: the toy needs only the leaf's number |

Swept from the floor, both steps, the hollow's floor and the wall's foot: nothing gets over. A test holds it.

## My choices (the lead agreed to the first three)
- Upright only about 650 px show, so the pale light stands at the picture's edge while he is by the bloom.
- In the black the five lights stand close enough to be seen together, beside the warm spot, then go out to their places as he wakes.
- He keeps the leaf; gaps 900 (the scout's corrected brief).
- "Walk him to the light." at the start: MY WORDS. It says where, never what to do with his thumbs.
- After the page was away, the game paused or the phone turned, he is awake and a finger must come down once before the count can start again:
  whoever comes back has not let go of anything.
- A touch the phone itself takes (a call, its own gesture) is not a lift.
- Two steps back out of each gap, 82 px each; the brief's one step needed two jumps.

## Checks
| Check | Result | Where |
|---|---|---|
| The built page by real touches, both ways up | CHECKED on 4b74261ba5: Normal 2.0 to the way out, and a thumb that never lifts to the way out, no page error. The other seven lengths and "Rest a thumb" on 59a526987 (the version before the bow, the dots and the start line): all to the way out | tools/testlink/sleepplay.mjs |
| Its tests, on the real engine and the real input | 43 of 43: each MUST NOT (away from a bloom, running past, pause menu, hidden page, blur, a call, a turn), three fingers, a tap between two frames, keys | src/game/sleepBloom.test.ts |
| Planted faults | 21 of 21 red | planted.txt |
| Hands | 1,280 of 1,280 plays to the end: a sure, an ordinary and a child's hand and one that never lets go, 40 each at all eight. On Normal at 2.0 s, late thumbs, thumbs back too soon and 35 falls by the child's 40, none stuck | hand.txt |
| The lock | 816 of 816 builds, 102 of 102 stages unchanged against 9c81fa891c | lock.txt |
| Whole test files of what I touched | 510 of 510 on 4b74261ba5: input, touch, idle clips, direct levels, audio, pieces, fixtures, hands, 5-9, the door | |
| tsc, generality, known lists, the ship build, chunkcheck | PASS | |
| Draw limits (drawcheck) | PASS on 4b74261ba5, 58 of 58 asked. The live stages only, the toy is not among them | drawcheck.txt |
| The toy's own drawing | at most 147 fills, 21 strokes, 56 pictures, 8 round gradients a frame, sideways at 2x | |
| clipcheck, kbdcheck, paintcheck, the slow bots | NOT RUN: no menu, no block and no level changed | |

## What changed outside the toy
inputEngine.ts counts touches begun, where they are, and the times whoever plays was taken from the glass. engine.ts gives a piece the glass, and holds
his thumbs while a piece says it holds him. heroClips.ts lets a piece choose his idle clip. lay.ts knows `nightBlooms`; a bloom's row is a list of
places, and nothing in it knows World 8. A live stage has none, so none of it runs there but the counting.

## The level bots (the lead's second job, e0a8337a10)
Without the skill: 0 of 9 get to the door. They climb out of the gap by themselves and leap into it again. With it (tools/inspect/sleepBot.ts, one
line in firsttimer.ts): **540 of 540** to the door with no rescue, five bots, both settings, seeds 1 to 20, by the fake pad, by the touch layer and
with the phone upright. **Never stuck: 0 of 690.** Put down on every floor he can get to, every 60 px, with none, one, two or all three blooms slept by,
he gets to the door by himself; the longest way home is 51 s.

| Part | What he does | Planted off |
|---|---|---|
| stop | walks to a bloom on his floor and stands. The kid and the child, every other seed, run past the first one and fall once | red |
| off | both thumbs off, after a wait of his own | red |
| wake | looks at the lights, then his thumb comes down the way he is going | red |
| cross | walks the lights where they are level, hops them where they climb | red |
| back | turns round at the far wall and climbs out by the near side | red |

**The waits are guesses.** At his first bloom: expert 0.6 s, middle 1.2, adult 1.6, child 3, and the kid's thumb rests until the bloom has bowed (8 s in all).
Nobody has been watched. They say what a wait costs a level; they do not say a child finds it. Correct them from Matt's plays.
The older bots are unmoved: all 200 calibration runs replay exactly as committed, 71 of 71 in the bot tests (tierBots, firsttimer, castBots, plainBots).
The skill's own test (sleepBots.test.ts, 7 of 7, 28 s) is a new unit in tools/engine/rolled.units.json, so CI will run it.
He reads the row, never a stage, so it works on any World 8 level laid with `nightBlooms`. **Not covered:** a bloom in a dream that is more than lights, and
anything of 8-1's sleepwalk: those are not built.

## Found, not mine
Nothing.

## Learned
- A planting script must not run under a time limit in the tree I commit from: cut off, it left a planted fault in engine.ts. Caught by git status
  before any commit. Now it runs in a side copy.
- A browser's scripted touchEnd names the finger that ENDS. My first player lifted the wrong one and looked right.
- Never edit a file while the tests that load it are running: one red was my own half-made edit.

## Hours and cost
The bots' skill: 1:17 to 1:44 PM ET. The toy: 12:26 to 1:15 PM ET, with about 6 minutes of it on release B's door test. Cost: the whole session, 5-9 included, stood at $135 at 12:53 PM; I have no
figure for the toy alone.
