# 9-3, the quicker over and under, by an awkward thumb (ca736faa8b)

READ-2, Mon 12/28, 3:08 PM ET. Not a cold read: a measurement.

**The strokes that failed in 9-4 all work here, down and up, both ways up. One kind of press in time is still a hit: the slow tap (0.2 s and longer), because he goes only when the thumb lifts.**

## The table

"In time" = thumb on the glass before the ember touches him. "Answers" = from the thumb landing until he moves. "Latest" = the latest press that still saved him, in seconds before the touch.

| The thumb | Answers | Latest that saved him | In time, still a hit? |
|---|---|---|---|
| Swipe 40 px, left half | 0.07-0.10 s | 0.06 s (the latest I tried) | no |
| Quick pull 40 px, right half (failed in 9-4) | 0.07-0.10 s | 0.06 s | no |
| Quick pull 60 px, right half | 0.05-0.09 s | 0.06 s | no |
| Swipe 24 px, either half (failed in 9-4) | 0.10-0.15 s | 0.06 s | no |
| Slow swipe 60 px in 0.5 s, either half (failed in 9-4) | 0.17-0.19 s | 0.06 s | 1 of 10 at 0.06 s; earlier, no |
| Swipe 60 px beside a steering thumb (failed in 9-4) | 0.02-0.04 s | 0.04 s | no |
| Tap beside a steering thumb | 0.02-0.04 s | 0.04 s | no |
| The steering thumb itself swipes 40 px | 0.07-0.09 s | about 0.1 s | at about 0.05 s, yes |
| Tap 0.12 s | 0.15-0.19 s | 0.06 s | no |
| Tap 0.16 s | 0.19-0.20 s | about 0.1 s | below 0.08 s |
| **Tap 0.2 s** | 0.22-0.24 s | about 0.16 s | **yes: 8 of 10 hit at 0.11 s, all 7 later than that; 0 of 10 at 0.16 s** |
| **Tap 0.25 s** | 0.27-0.31 s | 0.16-0.18 s | **yes, later than that** |
| **Tap 0.3 s** | 0.32-0.34 s | about 0.26 s | **yes, at 0.21 s and later** |
| **Tap 0.35 s** | 0.37-0.39 s | 0.26-0.31 s | **yes, later than that** |
| Two taps 0.12 s apart; a swipe down and straight back up | first turn 0.07-0.12 s | - | both answered: he ends where he began |

Down and up: no difference beyond one frame. Upright and sideways: none.

## Words

1. **The slow tap (small, worth curing).** A tap counts when it lifts. The ember waits 0.1 s for a press on its way, so a tap of 0.2 s begun 0.11 s ahead is hit one or two frames before he would have gone, and then he turns anyway: he is hurt and ends up on the safe side (`press-in-time-and-too-slow.jpg`, lower row; upper row is a quick pull at about 0.16 s, saved). To a child that looks like "I pressed and it still got me". Easy waits 0.15 s in the code (I did not measure Easy). The same 0.15 s on Normal should save the 0.2 s tap at 0.11 s; it would not save 0.3 s taps. I have not tried it.
2. **A small step of the left thumb turns him over (a note, perhaps meant).** The left thumb lands, goes 15 or 25 px sideways and lifts within 0.2 s: he changes sides, 8 of 8 tries (15 and 25 px, down and up). From 40 px, or held 0.35 s, he walks and stays on his side. A player who nudges in tiny steps will be turned over when they did not ask. If nudging is not how anyone plays this branch, leave it.
3. A thumb that turns round from right to left and sags 20 px on the way does not turn him over, nor does plain walking. Good.

## How this was done

- Toy w93p, Normal. He stands at x 4900 on whole wood, set there by script. The game's own low ember (speed 235) is sent at him by script on his side. A helper starts each stroke at a set time before the touch, so nobody's reaction time is in these numbers.
- The strokes are real touches on the page, but straight and even, made by a machine. A real thumb is messier.
- One to three tries for each stroke, time and way up; the game's clock is stepped, so some repeats come out exactly alike and prove less than their number; rows and misses are all in `plays/thumb-table.txt`. After about 40 runs on one spot the wood under him had burnt away and he was falling; those rows (he 'moves' at 17 ms, or after a long run of tries walks off burnt wood) are not counted. I checked plain walking again on fresh wood.
- Not looked at: Easy; an ember that sits; two embers close together; the rest of the level.
