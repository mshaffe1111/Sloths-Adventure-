# 2-2's breathing ponds: who stops to look on each pad drowns every time

ENG-BOTS2, 12-25. Asked by the lead (1:33 and 1:57 PM): bot or pond, by real touches, both ways up; then the cure. Everything is CHECKED unless
it says otherwise. Base: 9cb9895ccb57ebea320607f19efc3b72e9c5fdcc.

## The answer

**It is the pond.** Its pads are up and still or shivering for 2.4 s together, and the way over two pads at a run takes about 1.7 s. That leaves
about 0.35 s to stand on each pad. A child who looks for 0.3 s on every pad and then moves his thumb is just too late at the last one. After each
put-back the game turns the pads to have just risen as he comes (breathAim.ts, meant as help), so he meets the same breath again and is too late
at the same spot again. The rule that a pond is fair (padFaults) counts one look before the crossing and none on the pads.

The bot as he plays today is not the one who shows it: over 40 runs, 30 lose no life at the first pond and the worst loses 4. The rows of
ten that raised the question came from plays with waitRise switched off.

## On the built page, by touch (layout 1, three plays each way, stopped at 10 falls)

| Normal, first breathing pond | upright, as laid | sideways, as laid |
|---|---|---|
| waits for the rise 0.3 s late, keeps moving on the pads | over, 0 falls | over, 0 falls |
| waits for the rise 0.3 s late, looks 0.3 s on each pad | 10 falls, all 3 plays | 10 falls, all 3 plays |
| looks 0.3 s everywhere, does not wait for the rise | 10 falls, all 3 plays | 10 falls, all 3 plays |
| Easy: waits 0.3 s late, looks 0.3 s on each pad | over, 0 falls | over, 0 falls |

He sees the whole pond before he goes, both ways up (`what-he-sees.jpg`), so it is not the view. With the cure, the hands that fell 10 times are
over after 2 falls at the most, and one that looks 0.5 s after 4. (The three plays of a cured set share one visit to the level, so only the first
of each starts without help.)

## All breathing ponds in the game

On roll 1 of every level only 2-2 lays pads that breathe: four ponds. (The snap stones of 2-5 and 2-9 never sink; 3-4's lit caps keep the bar and
are not turned at a put-back.) All four have the trap. Twelve hands (0 to 0.6 s on a pad, waiting for the rise or not), 20 plays each, layout 1, Normal:

| pond | falls in a row, at most, as laid | hands of 12 with a play of 10 falls or more | with the cure, at most | 10 or more |
|---|---|---|---|---|
| the spur (splash-back water, no life lost) | 25 (stopped) | 4 | 4 | 0 |
| the first deep one | 25 (stopped) | 8 | 4 | 0 |
| the mixed one | 25 (stopped) | 6 | 4 | 0 |
| the last deep one | 25 (stopped) | 4 | 3 | 0 |

Every hand gets over in every play with the cure. These hands never change their habit, as a real child might: the numbers show that the trap is
there, not how many children it catches.

**Easy** has no trap: its breath is half as long again and its pads are wider. Hands that never wait fall once or twice (three at the most in the 15
plays each), and lose no life there.

## The cure

`1-the-pads-wait-for-who-keeps-falling.patch`, by the lead's rule. A breathing row counts the put-backs at it. After the **2nd** its pads stay up
one and a half times as long (1.8 s becomes 2.7 s at the first deep pond), after the **4th** twice as long (3.6 s). The shiver and the time under stay
as they are. It lasts until the level starts again. Until the second fall nothing is changed; on Easy nothing ever is. The breath goes on from the
very moment it is in, so no pad is seen to jump.

- An engine rule, by what a pad is, with no level named: `breathAim.ts` (BREATH_HELP), `clock.ts` (`rest`), one call in `engine.ts`.
- `breathHelp.test.ts`: the clock, the count, slow hands over 2-2's first pond in 4 falls at the most, and with the help taken out 10 falls and not
  over (planted); the first two tries as laid; Easy untouched.
- No level, no picture and no physics is touched.

## Tests

The full suite is still running on this base with the patch (2,446 green, none red at 2:33 PM).

## For Matt's words: Dot says the wrong thing here

After the second fall at one spot Dot says "That spot again. Slow down and look first." Here slowing down is what drowns him. It is a general line
from the guide, and I have not touched it. A line for these ponds would be the opposite: keep hopping.

## Not checked

No child has played this. Only layouts 1 and 6 of the first pond were played as laid; the later ponds and the cure on layout 1.
