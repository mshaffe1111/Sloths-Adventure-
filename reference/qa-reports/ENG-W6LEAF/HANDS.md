# ENG-W6LEAF: each thumb is one of his hands (World 10, 10-4), a toy

Branch `t-eng-w6leaf`. Rules `src/game/hands.ts`, piece `src/game/pieces/handsPiece.ts`, drawing `src/game/handsArt.ts`, rows `src/game/direct/handsHarness.ts`. No live level uses it.
**Play it on a phone:** `#fixture=hands` (10-81, the first wall), `#fixture=handschoose` (10-83, the second), `#fixture=handstouch` (10-82, the way that lost).

## Worst first
- **Nobody has played it with a thumb.** Whether thumbs feel like hands after 30 seconds is open. I have only stills, scripted fingers and made-up thumbs, whose habits are guesses.
- **The first wall can be tapped up**, left, right, left, right, in about 12 s. The second cannot. But the tapper is stopped there mostly by the pull, the first thing he meets: the fork is proven less.
- The drawing cost is measured at the foot of the wall, not in the climb.
- No keys or pad: touch only. "One thumb" as a setting for somebody who needs it is an idea on SCOUT-W6's page, not built.
- Every picture is a stand-in, but his faces are Matt's own.

## The rules
| He does | It does |
|---|---|
| a thumb down | that hand holds |
| lifts it | that hand lets go and feels its way up; he hangs from the other, his weight goes under it |
| puts it down higher | the hand goes that way, to the hold that lies there. A short slide and a long one mean the same hold |
| puts it back where it was | its old hold again. Nothing is lost |
| slides a thumb that holds | down: he pulls himself up and reaches 30 px further. Aside: he leans |
| lifts both | a breath (0.32 s, Easy 0.5), then he slides; a thumb down catches |
| flash, count, thunder | it rolls 0.75 s (Easy 0.4): both thumbs down till it is over, or down to the last ledge. No heart |

**Both thumbs down is always safe**: 400 random plays end so. One thumb alone never gets up and never sticks. A wet hold is good for 1.4 s in the toy. No arm goes across the other.
A wall nobody gets up, or one that needs both hands on wet holds at once, is refused as it is laid (`wallWays`).

## Which way won: the thumbs at rest
The thumbs lie low on the glass and the hands go as they go. The other way, a thumb on the hold itself, lost, but not everywhere. 100 climbs each, first wall, how often in 100 the hand got the hold it meant (`logs/thumbs-first-wall.txt`):

| | Upright, at rest | Upright, on the hold | Sideways, at rest | Sideways, on the hold |
|---|---|---|---|---|
| a child | 69 or 70 | 55 or 56 | 68 or 69 | never up it: out of reach |
| an ordinary hand | 82 or 83 | **93 to 100** | 79 | 64 on a small phone; never up it on a big one |

So a grown-up's thumb upright does better ON the hold. At rest wins because it is the only one of the two that works sideways, and the kinder one to a small hand. A miss at rest is nearly always
the next hold, not a fall: everybody gets up. A thumb lies over his face 0 to 1 in 100 of the time at rest, up to 3 on the hold. How far a thumb reaches is a guess (a child 290 px from the edge, an ordinary one 380).
**My first numbers to the lead (2:27 PM: 80 at rest, 39 on the hold) were read by an earlier version of the hand; these are the ones to use.**

## The second wall (`logs/thumbs-second-wall.txt`, 100 climbs a screen)
| Who | Gets up it | About |
|---|---|---|
| a child who looks | 100 in 100 | 27 to 30 s |
| an ordinary hand | 100 | 18 s |
| **left, right, left, right** | **0** | (the first wall: every time) |
| the same, pulling every time | 6 to 12 | |

## Found on the way
- The boom as one instant had no teeth: who ignored the flash was shaken off about 3 times in 100 climbs. Now it rolls: about 40.
- World 10's own sky throws lightning every 7 s that means nothing. On a stage with this wall it keeps quiet (`scenery.ts setThunderOwned`).
- A thumb left down through a fall did not take hold again, and one pointed at nothing never found a hold. Both broke the law above; the random plays found them.

## Ready for 10-8
`wall.add(hold)` and `wall.drop(id)` while he hangs; a hand looks for its hold as it gets there; `aimOf(side)` says where a free hand is going and how long it has been out; `life` on a hold is a pin.

## Shared files
The thumb switch is ENG-W7FACE's 9a26b5470, their five files unchanged. Marked lines of mine in `engine.ts` (host.thumbs, stop, the quiet sky), `scenery.ts`, `lay.ts`, `stageGenerator.ts`, `stagePiece.types.ts`, `pieces/index.ts`, `threadFixtureStage.ts`.

## Proof
| Check | On | Result |
|---|---|---|
| My tests | the branch | 17 of 17 |
| Planted faults | c8787cc33; c51139a60 | 8 of 8 (one only after I sharpened its test); 5 of 5 |
| Drawcheck, both walls, both shapes | c51139a60 | 4.5 to 5.1 of 7.5 screens |
| Lock, 102 live stages | c8787cc33 | 102 unchanged |
| Lock, 102 live stages, the second wall in | c51139a60 | 102 unchanged. After it came the hurt line, the moss and papers |
| Test files that touch the guide (for the hurt line) | the branch | GUIDE |

Stills: `hands-upright`, `hands-sideways`, `hands-thunder-upright` (that one from before the glow was cut to one hold), `hands-second-wall-upright`, `hands-second-wall-sideways`. More: `node tools/engine/handshoot.mjs <folder> 5461 10-83`.

## Learned
- A rule written as a law ("always safe") is best tested by throwing random thumbs at it: it found two holes no scripted play had.
- Build the player who should fail, too. The tapper told more about the wall than the child did.
- A toy's sky is not the level's: look on the real page before saying a color is right.
