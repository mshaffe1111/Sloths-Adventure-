# 9-1 Pepper Air, gray sketch (ENG-W6LEAF, Fri 12-25)

**Page:** `python3 tools/testlink/build.py --toy w91` (its switch also has "The bounce alone"). Base: main f4ea3b3b5, with ENG-W7DIG's hot ground bcbdfd7f8 merged in.

**What he does.** Flick up and leave the thumb: he bounces. Lean steers, lift gets him off. Pull down in the air: the stick goes in. Hard ground throws him high; soft earth keeps it and it grows. A stick lasts 7 landings on hot ground (Easy 9), gets shorter, lower, smokes. A long stick grows a tall tree. Every tree gives a whole new stick.
**The way.** Stand of sticks, one hot stretch (340), a high step only a pull takes, three bellies and a rock only a belly takes, then 2250 of hot ground with five soft places, a look at the wall, the wall, the basin.

## CHECKED
- Built page, real touches, Normal: three thumbs (0.3 s late, a child's, one that never stops) all get out, upright and sideways: 38 to 64 s, no page error (`tools/testlink/pepperplay.mjs`).
- In the engine, both settings: a hand that knows, 27 to 41 s; twelve random children each, all out, about 34 to 99 s (timed one small change earlier) (`tools/difficulty/pepperHand.ts`).
- 212 tests in 22 files about the stick, the heat, the touch layer and the toys: pass. tsc 0. generalitycheck PASS. The toy's smoke OK. Draw check of 9-91 PASS.
## NOT CHECKED
- No child has played it. The random hands show that nobody gets stuck, not that they understand.
- Easy on the page itself; a real phone; the full suite; the lock of the live levels (engine.ts has about 20 new lines with the heat's, all asleep where no stick and no heat is laid).

## What a child may not see
- That pulling DOWN makes him go UP. It has its own line at the high step. A thumb that never pulls stays there for good: the only place that needs it, and no help comes yet.
- That a short stick grew the small tree. He sees both, nobody says it.
## What I do not trust
- Between the high step and the first soft place holding right does it all. The bellies stand where a plain bounce lands on them.
- The random children plant 2 to 7 trees. If real ones plant at every soft place, the question "here, or three more bounces?" is not asked.
- Sideways the top of the wall is out of the picture until he is shown it.
