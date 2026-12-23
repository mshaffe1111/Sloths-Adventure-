# 7-9: what a thumb could WANT while it waits (DIRECT-54, 12-23; tried on the engine, t-direct-59 b90c4685)
The lead: the thumb is off for 83 of 138 s by hallplay's count; aim 55. My own keys count the same level at 76 of 123 s. **With the two cures below: 53 of 120** (MY count, upright; sideways the same). A thumb that wants neither: exactly as before, 76.

## Where the 76 s are (standing, thumb off)
| hall | waits for the three | ready, till it goes | rides | the hand feels | with both cures, all of it |
|---|---|---|---|---|---|
| 1 | 0.2 | | | | 0.4 |
| 2 | 1.8 | 0.8 | 1.6 | 0.8 | 5.0 -> 2.3 |
| 3 | 1.3 | 0.4 | 1.6 | | 3.3 -> 1.7 |
| 4 | 3.9 | 1.2 | 2.4 | 1.2 | 8.6 -> 4.1 |
| 6 | 2.7 | 2.7 | 4.8 | 1.6 | 11.8 -> 6.1 |
| 7 | 2.7 | 1.2 | 4.1 | 0.4 | 8.4 -> 5.0 |
| 8 | 3.7 | 2.4 | 5.1 | 1.7 | 12.9 -> 7.2 |
| **halls** | **16.3** | **8.7** | **19.6** | **5.7** | **50 -> 27** |
| the face | | | | | 17, unchanged; there he judges, and standing is half of judging |
| his eyes, the words | | | | | 9, unchanged; he may walk about |

## The two that work (`two-cures.patch`, 3 files; not pushed anywhere else)
1. **THE RIDE IS A SLALOM.** Three petals hang in the shaft, left, right, left, the first where he is not. They are there only while the piece moves, each at his middle as the floor goes by: he runs to and fro and hops for nothing. Riding with the thumb off: 19.6 -> 7 s. 63 petals in the level instead of 24. `hall-6-upright.jpg`, `hall-3-sideways.jpg`.
   down at 60, 125, 190 px, up at 25, 95, 165; 48 px to each side of the middle.
2. **A HOP CALLS THEM.** While the three are still on their way he hops, and they run: 340 px/s for 1.4 s instead of 190. Waiting for them: 16.3 -> 6 s. It is what a child does anyway, and now it does something. Nothing on the screen says so.

## Thought of, not tried
- *The three copy his hop:* a laugh, but it saves no second, and copying a breath later is 7-10's own idea.
- *He steers the ride by where he stands:* then he could steer it wrong, and the hall is a riddle, not a boat.
- *The hand feels for 0.5 s:* 5.7 s in all. Shorter, and the deep note goes.

## For the owner
The tests go red with it, as they must: hall.test.ts holds the three to 190 px/s ("jumped from ... to ...", 11 px a step) and wants the one petal caught by a hop. Those I read are these two; what may hide behind them I have not seen. The first hall and the wrong rides have no slalom.
