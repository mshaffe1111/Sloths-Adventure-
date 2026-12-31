# The two old red files (ENG-W5T, Thu 12-31; base 89d4e7a246, 0.10.33)

`tools/validate/validate.test.ts` (4 of 43 red) and `tools/validate/world1.test.ts` (5 of 7 red) ran in no workflow. Both run in CI now, and so does a third, `wayFaults.test.ts`. The list of files CI leaves out is empty.

| it asked | what became of it |
|---|---|
| validate 40: never down through his own floor | stays, word for word, as a named known fault: it must fail in exactly the known way, and says so when it is cured |
| validate 41: never past a floor in between | the same |
| validate 42: never down through a `fallZones` place | out: no level ever had that field. Asked anew of every level, in today's words: no found way lands on a floor that hurts. None does |
| validate 43: "rotten wood" that goes before a run is over it | out: that name never came into the game. Asked anew of every level: no found way walks breaking wood for longer than it holds. None does |
| world1 2, 3: a miss costs something in 1-1, 1-2, 1-7 | 1-2 and 1-7, now on three layouts. 1-1 is out: stage11gen2.test.ts holds the opposite there |
| world1 4: 1-1's finish is no padding | anew: 1-1 lays no section twice and its last one is under a twentieth of the way, three layouts (it is 3 %). The old reader, `padding()`, read nothing on any level and is out with its flag, its score and its limit |
| world1 5: most levels get tight | on the burst rule of 11-05, the one in force; the lead's yes stands beside it. 4 of 9 never get tight, the limit is still "under 6" |
| world1 6: 1-5's limbs cannot be outrun | anew, after BREAKING-WOOD.md: who runs and hops on is let over, who stands still falls, every limb |
| world1 1, 7 | as they were |

**Two readers put right on the way.** What a miss costs did not know a floor that hurts (thorns and creeks read as free) nor a soft gap (1-1's read as a life): it does, with a test. And the hand called `holdRight` hops by
itself at every ledge's end: it is `runAndHop` now, and its reports say "running and hopping on".

**What I had wrong.** I first told the lead that holding right crosses 1-5's limbs, and that 90 % of its misses are free. Both came from those two readers, which I had not read closely enough.

**Not done.** The fun gate's own list (`funknown.json`, in no workflow) was not measured again: with hurt floors counted, some of its "nothing bites" entries will be too high.
Lessons applied: check the fact before acting on it; a tool is tested before its number is believed (D15).
