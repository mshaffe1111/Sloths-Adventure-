# 5-7's sky stuck on dusk (READ-2's find on b3ffceed2, 12-23)
`node sky57.cjs <dev server port> <upright|sideways>` sets him on six floors, 4 s each, and reads the light drawn (w5.lightDrawn) beside the light his place asks for (w5.lightView).
| floor y | asked | b3ffceed2, drawn | with cure-tried.patch, drawn, both shapes |
|---|---|---|---|
| 4,752 | dusk to evening 65% | dusk 0% | 65% |
| 3,920 | evening | dusk 0% | evening |
| 3,316 | evening | dusk 0% | evening |
| 2,470 | evening | dusk 0% | evening |
| 1,520 | evening to moon 48% | dusk 0% | 48% |

About 55 frames a second in every run: a phone would show it. Cause: up a climb, dusk and evening are the same strips in two grades. Each frame dusk, all cut, let the set's unpacked copies go, and evening, which
now waits for them (REL-51's 6f791d1d9), sent for them again: for ever. The cure is REL-51's; the patch here only proves the cause.

`node lights.cjs <dev server port> <upright|sideways> 5-5,5-6,5-7`: the whole road of each level, a stop each 350 px, until the light drawn is the light asked for; red after 9 s. On b3ffceed2, upright: 5-7 RED
(evening never comes), 5-6 RED (late never comes, from x 20,540 on; three moods of one painting), 5-5 PASS (three paintings).
