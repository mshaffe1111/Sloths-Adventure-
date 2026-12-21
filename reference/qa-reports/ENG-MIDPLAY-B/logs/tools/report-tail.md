
## Found, not mine
- 8-5 kid Normal is PASS 0/40 on the base and the head alike, with 157 rescues (inherited; the lead carries it).
- An animal's middle is not settled in the engine: the kick reach reads `e.x + e.width / 2` (engine.ts:5076), its shadow is drawn
  centred on `e.x` (engine.ts:9323), the danger watch and the lesson cards read `e.x`. Any reach design (item 4) should settle it first.
- DANGER's comment (dotGuideWatch.ts:86) says its distances are "the same distances the lesson cards wait for"; the numbers are, the
  point they are measured from is not (item 4).
- darkBots.test.ts ran past 30 min under load (castBots, lock and tests at once) and was re-run alone with a 90 min limit (part darkBots log).
- castBots' text log lists hit causes and rescue spots in run order, so two identical runs can differ as text (6-9, 7-1 here); compare
  rows, or put the lists in one order first (tools/norm.py).

## Learned
- "The same reach" in two places is not the same reach unless both measure from the same point: the danger watch and the lesson cards
  share 190/150/240 but not their origin. A gate that lists readers by the point they read (heroMidRead's new scan) catches that.
- A move nobody traced can be credited to the wrong reader (1-5): when one reader is reverted, re-run the stages its neighbours were
  credited with; a tree that differs from another by one reader is itself the one-reader replay.

## Hours and cost
@@HOURS@@
