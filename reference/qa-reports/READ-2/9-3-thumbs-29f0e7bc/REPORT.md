# 9-3, over and under, by awkward thumbs (29f0e7bcc6, toy w93p)

READ-2, Mon 12/28, 4:55 PM ET. Only the thumb, Normal unless said. A measurement, not a reading of the level.

**"Hard to get down, not reactive enough": answered. A player who needs 0.45 s to react and taps slowly with the one thumb he runs with was hit 7 times on the last version, and not once on this one. One press in time is still a hit: a press HELD, begun in the last 0.15 s.**

## 1. A runner with ordinary hands, at the level's own embers (upright)
He runs right and presses only when an ember itself first shows on the screen, so long after. "Presses" = embers he answered.

| Reacts after | Press | Last version, ca736faa8b | This one |
|---|---|---|---|
| 0.35 s | tap 0.2 s, other thumb | 0 hits, 15 presses | 0 hits, 16 presses |
| 0.35 s | tap 0.2 s, the one thumb he runs with | 0 hits, 15 presses | 0 hits, 15 presses |
| **0.45 s** | **tap 0.2 s, one thumb** | **7 hits, 12 presses** | **0 hits, 13 presses** |
| 0.45 s | tap 0.2 s, other thumb | not run | 0 hits, 16 presses |
| 0.45 s | tap 0.35 s, one thumb | not run | 2 hits, 11 presses |
| 0.55 s | tap 0.2 s, other thumb | 5 hits, 12 presses | 3 hits, 15 presses |
| 0.35 s | pressed and HELD 1 s, one thumb | not run | 1 hit, 17 presses (his thumb still lay from the press before) |

Sideways he sees much further: 0.35 s, 18 presses, no hit.

## 2. The strokes at one ember
"Latest" = the latest begin that still saved him, before the touch. 0.08 s is the latest I tried.

| Stroke | He moves after | Latest that saved him | In time, still a hit? |
|---|---|---|---|
| Tap 0.12 s | 0.15-0.17 s | 0.08 s | no |
| **Tap 0.2 s, either half (hit at 0.11 s last time)** | 0.22-0.24 s | 0.08 s | **no: cured** |
| Tap 0.3 or 0.35 s | 0.22-0.26 s: he goes before it lifts | about 0.15 s | **yes, at 0.11 s and later** |
| **Press and hold 1 s, either half** | 0.22-0.27 s | 0.16 s always; between 0.12 and 0.15 s by luck | **yes, later than that** |
| The same, trembling 6 px, or slipped 14 px as it landed | 0.20-0.27 s | about 0.15 s | the same |
| Swipe 40 px | 0.09-0.12 s | 0.08 s | no |
| Second thumb: swipe 60 px, tap 0.12 or 0.2 s, first steers | 0.02-0.04 s | 0.04 s | no |
| The steering thumb itself swipes 40 px | 0.07-0.09 s | about 0.1 s | at about 0.06 s, yes |

Over to under and back: the same. On Easy the held press is lost in the same place (sideways, down only).

**The held press at the last moment.** The ember waits for him, then hits him 0.26-0.29 s after he pressed, a moment after he should have gone. Hanging under the branch it is worse: he does not turn at all until the thumb lifts, a second later. That is just the frightened child: it is right on him, he presses and does not let go. As I read the code: while the ember waits it flies on through him, and hot() in firePiece.ts then no longer counts it as coming, so the hold never becomes a tap. *Wish:* let a waiting ember count as hot. Not tried.

## 3. Turns he did not mean
| The thumb | No ember near | An ember 0.76 s away |
|---|---|---|
| Rests, still | no turn while it lies (seen for 2 s). **Lifted after 1 s: he turns; after 2 s: not** | turns after 0.24 s, as meant |
| Rests 0.3 s, then steers | walks | turns first, then walks |
| Rests, creeps 20 px across | walks | turns |
| Rests and sinks 20 px in 1 s | **turns**, before it lifts | turns |
| Slips 14 px as it lands, lies, lifts after 1 s | turns as it lifts | turns after 0.24 s |
| Slips 20 px down as it lands | **turns at once** (0.09 s) | turns |
| Starts to run, 40 px across and 20 down | no | no |
| The same with 35 px (from under: 35 up) | on top no; **from under it, yes** | the same |
| Runs, sags 30 px in 1 s; turns round sagging 20 or 40 px; lifts and lands again | no | no |
| **Runs, and rolls 16 or 22 px straight down (from under: up) in 0.12 s** | **turns** | the ember reached him first |
| A small step, 15 or 25 px, lifted at 0.2 s | turns (as before, left so) | turns |
| Second thumb brushes the glass 0.05 s | turns | turns |

None of these cost a heart here. The two I would look at: a thumb that lay a whole second and lifts turns him though nothing comes (a child putting the thumb away), and the roll of 16 px while he runs. In 9-4 a roll of 16 px does nothing, and 22 px does.

## How it was measured
Real touches on the built page, drawn by a machine: straight, even, never tired. He is set down by script; in section 2 the ember is sent at him by script, in section 1 the embers are the level's own and a helper presses. One try for each stroke, time and way; the finer steps for the held press twice. Not looked at: the fork, the insects, "lets go by a pull down", a player who reacts to the glow, the rest of the level.
