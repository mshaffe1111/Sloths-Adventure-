# ENG-FLAGFB: the red toy, case by case (tower.test.ts)

1. RED TOY FIRST (tower.test.ts `towerFlags falls back inside its own check's window`, cases a-d; zigzag(12), RULE of :578).
   (a) hard node nH 10,300 px on, its clear-ahead band [7,900, 8,800] empty, its only spots in its last 1,500 px (storey 8: 9,200-10,000),
   hard nodes before/after (6,000; 14,300) so the spans round it are `max` spans as on 3-1. RED on the base 4c7712a9 (base placer +
   a `HARD_REACH = 150` export shim so the test file imports; toy-red-4c7712a9.txt): "a flag inside the check's window before the hard
   node at 10300: 3500,4500,7400,11300,12600,14580" (the span pass steps 7,400 -> 11,300 over the window).
   GREEN with the fix (toy-green.txt: pass 1 fail 0): the flag is the LATEST clear spot in the window, 10,000; every rule line holds.
   (b) that storey kept clear: no flag stands on it; the miss is NAMED 'flags: none before the hard node nH' (never hidden).
   (c) a clear-ahead spot present: it is still the pick (the rule unchanged).
   (d) two fallbacks 160 px apart (nodes 9,700 / 10,300): the min pass drops the later; the earlier stands in the later node's window
   (proof: a fallback lies past h - clear, so a flag < min before it lies past h - before); no 'none before' line.
   PLANT (toy-plant.txt): the `?? bestIn(...)` removed, HARD_REACH kept -> RED with the base's exact message; restored -> green.
