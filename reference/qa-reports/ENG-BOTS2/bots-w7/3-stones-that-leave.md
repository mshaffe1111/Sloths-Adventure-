# A stone that leaves by itself is no ledge to walk in under

1:06 PM ET, 12-24. `3-stones-that-leave.patch`, on 5f64c2b238691eca5018d860af17600fdf210d8c with `2-waysCheck.patch` before it. It needs DIRECT-52's 9d1a11ce260c3a01a4446ede738199ca6a19d159 (the three real gaps of 7-2 cured), or its test on 7-2 is red.

**What was wrong.** The walk-under rule (levelCheck.ts thinSteps) reads two places of a climbing stone as ledges that stay. He falls off such a stone whatever he does, it goes from under him. So "can he hop back up to where he was" is the wrong question there.

**What it asks now,** if one of the two is a stone that leaves (Platform.leaves; set only in the check's own view, climbView.ts and waysCheck.ts): wherever he comes down, is a hold within one flick (95 px) over him? Down there a climbing stone waits at the lowest of its places over his feet (climbStones.ts `own`), so the nearest place over him is where it waits. Every place he may fall onto is asked, down to the first floor that stays. A fork's wrong stone counts for nothing: it only ever comes back where it was. No floor, or nothing within a flick: it is named as before.

**7-2 in its place: 6 lines, now none, both settings.** The same places as ledges that stay: all named (test). Checked again on the engine with DIRECT-52's off72.ts, second wall: off every stone on purpose, 108 times on Normal, 102 on Easy; a hold came every time, after 4.8 s and 5.8 s at the latest. On Normal a heart went 40 times of the 108; that is the wall's own price for a fall.

**7-8.** The stone he has called counts as one that leaves while it may leave. Once his friend has gone on it stays for good, and then it is a ledge like any other: so the slot at x 645, y 5565 stays named, truly.

**The two reds on the base.**
1. walkUnderSlot.test.ts "the known list": 7-8's own slots, real. Not added to the list; DIRECT-56 has them.
2. wayside.test.ts "the fern hint": NOT a list that lacks a name. **World 7's album, "Our Girl" (w7_book), belongs to 7-8 and the tower does not lay it.** Its Library hint says "Climb high, an album likes a view", and nobody can ever find it. The test is right. The cure is a fern with the album in the tower, DIRECT-56's; the test goes green by itself.

**Tests.** 36 files beside it, 462 tests, 461 green; the one red is number 1. Types and generality check clean. The whole suite was not run.
