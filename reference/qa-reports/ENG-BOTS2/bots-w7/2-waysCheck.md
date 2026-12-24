# 7-8 in the level check: the friend's stones, each only while it is there

12:49 PM ET, 12-24. `2-waysCheck.patch` on 5f64c2b238691eca5018d860af17600fdf210d8c. New: src/game/waysCheck.ts and its test; levelCheck.ts gets one line at the head of validateStage and the floor's number on a slot.

**How it goes.** The tower is walked once for each thing Pokey does in it (49 walks on each setting), never with everything out at once. A stone is out only while his friend stands at the stone's place and Pokey has come to its spot; for good once his friend has gone on (as stepWays has it). His friend goes on by a face or a window Pokey comes to. A window he went through is rock from then on. From a flag it is walked as restWays lays it.

**What it asks.** The door; every flag, heart and flower; and from every floor he can come to a way on, with the called stone gone in again.

**What it does not judge.** Time and wind: the 4 seconds of a stone against the way to it, the tiles that crack, a face held against the wind. The rows' own check and the played hands do that.

| on the base | before | with it |
|---|---|---|
| door, flags, heart, flowers out of reach | 20 lines | none |
| no way on | not asked | 3 lines, one place: the top |
| walk-under slots | 5 | 6 (the sixth lies under a stone it did not know) |

**The place with no way on (CHECKED in the engine, both settings, shut-in-at-the-top.mts.txt).** From the last stone he can land on the right end of the last floor, never touch the face, hop up the stair and walk over the wall. His friend was never sent: Pokey falls onto his floor at y 1040, the window there is shut, no stone is left. A minute of every hop: no higher than y 942.

**The six slots, flown (six-slots.mts.txt).** x 1000 y 4385: 465 px. x 995 y 3045: 310. x 965 y 4850: 235, only if he has gone ahead of his friend. x 740 y 1280: 165, likewise. x 645 y 5565: 160. x 915 y 4565: 100, he hops back. No heart in any.

**Tests.** waysCheck.test.ts 6 of 6: the tower comes up on both settings; no stone before its time (all 15); red and named when planted: a stone gone, a spot too high, a stone whose friend stands elsewhere, a face too high, each of the four windows shut, the last face passed by. The 244 tests beside it: 243 green. The one red is walkUnderSlot's list of live stages, and it is red on the base alone with the same tower slots. Types and generality check clean.

**Time.** 3.5 s a check. The game does not run it as it loads the level (18 ms).
