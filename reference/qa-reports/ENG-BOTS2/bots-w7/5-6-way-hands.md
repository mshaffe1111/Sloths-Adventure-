# World 7 in the two tests that ask for time (ENG-BOTS2, 2:08 PM ET, 12-24)

`5-way-hands.patch` on t-eng-w6a d6b8a764ca1b836a75e0405d764c4ef4f521c800, then `6-the-guardian.patch` (also on DIRECT-65's 15a04362282fe0ad9c4b748940bc458d6898e8fa). No level touched, no number moved.

- **tools/inspect/wayHands.ts**: 7-1, 7-2, 7-4, 7-5, 7-6, 7-7, 7-9 and 7-10 played whole by their owner's hand, in their own place (chairToy hands it to him: chairsToy.ts `inPlace`), by the game's touch. New: `play72` (climb72.ts), hall79Hand.ts, `fightPlay` (golemRing.ts, the three rounds in one go). 7-3 and 7-8: the bots.
- **tools/inspect/wayMovers.ts**: what a thing asks of him. A deed while it has a clock on him; something he has set going counts as watching, 4 s at the most; what only stands there is nothing. Test: src/game/wayMovers.test.ts, 7 of 7.
- **wayPace.ts**: his own clock, the time in a carving with it. A level's last picture that runs by itself is no play. A guardian is not held to two minutes, by its kind (the lead, 12-24); 4 s with nothing to do is as bad there as anywhere.
- **stageQuality.test.ts**: every hand-made level from World 7 on is played, not modelled.

| Normal / Easy | quick player, s | longest with nothing to do, s | |
|---|---|---|---|
| 7-1 | 140 / 143 | under 4 | Normal red: 32 s of 140 in stretches over 2 s, 28 allowed |
| 7-2 | 132 / 139 | 8.2 | red: x 123 to 2,282; and 4.5 s before the second wall |
| 7-3 | 121 / 144 | under 4 | whole |
| 7-4 | 197 / 201 | 4.6 | red: after the slide's last petal |
| 7-5 | 143 / 147 | under 4 | whole |
| 7-6 | 134 / 137 | 5.9 | red: x 6,023 to 7,662; and 4.2 s at x 3,269 |
| 7-7 | 190 / 200 | 8.0 / 9.3 | red: behind the stone, down the slope |
| 7-8 | 137 / 140 | under 4 | whole |
| 7-9 | 140 / 132 | under 4 | whole |
| 7-10 | 68 / 62 | 1.2 | whole (a guardian) |

handMadePace.test.ts, all 45 cases run with patch 5: World 6 green as before; red are the nine above, and 7-10, which patch 6 cures. stageQuality.test.ts: the three tests that ask for seconds, 3 of 3 green (all stages); its other tests not run. golemFight.test.ts 40 of 40. Types and generality check clean.

WHAT TO KNOW: the quick hand goes for no petal. So a petal to jump for is read only once the hand jumps for it.
