# THE STONE SENTRY (ENG-W7SENTRY): one man for 7-5, 7-8 and 7-9

World 7 is a local branch: `git fetch reference/qa-reports/ENG-W7HEAD/w7head.bundle local-w7head`, on top of 97c33f3a0 (one bundle with the head). Toy 7-88 (`?fixture=sentry`); page: `python3 tools/testlink/build.py --toy sentry`. Picture: `the-stone-sentry.webp`.

**Worst first**
- **Stand-ins, drawn in code, to be painted:** his bald head, the arm that lifts the moss, the dust, the present, the flower. He himself is the painted sheet.
- **The page first had no sentries in it, only shadows and arms:** a toy page is built without the game's pictures. My script had said "all of it"; I saw it only by looking. Cured, and the script now refuses such a page.
- **Not in it yet:** prints in the dust, reading only in the light, a door or a plate they stand on, sinking tiles. They belong to the level's heart, which is still open.
- **Nobody has played it with a thumb.** `beat3.webp`, the log and `w7sentry.bundle` here are the OLD hall, stopped by the lead.

| Rule (SCOUT-W7's list, ruled) | |
|---|---|
| Asleep standing, eyes shut, rune dark; never speaks, never hurts; the spear always up | CHECKED |
| A knock, a breath later (2.0 s, Easy 2.5): no dust, and he opens his eyes, turns, lifts his MOSS, bald under it; thanked if Pokey is still beside him | CHECKED |
| Dust (1, 2, 3 deep): he shivers, one present drops and rolls 140 px, he sleeps on | CHECKED |
| Who comes along: where Pokey WAS half a second ago (SCOUT-W7's page), 190 px/s, 32 px apart, shoved to 22; stops at an edge, never hops, never falls; goes down and up with a piece | CHECKED |
| The sill: he looks back, a breath, three mosses, the flower first; once | CHECKED |
| For 7-9: all look down, all lift their mosses, one nods off and a knock wakes him | CHECKED, on the rule alone |

Tests 9 of 9; planted faults 28 of 28 red (5 were green at first, their tests are sharpened); the page by touch, Normal and Easy, both ways up, all of it; other stages laid the same 3264 of 3264; draw check passes both ways up (0727ac61a).

**To lay one:** `sentries: [{ x, floor, dust?, gift?, looks?, flower?, comes?, awake?, id? }]` on a beat. No dust = he wakes. `comes` = he follows. Moments: `sentry:awake:<id>`, `sentry:thanked:<id>`, `sentry:gift:<id>`, `sentry:goodbye`. The present is only a picture and its moment: what is in it is the level's. A bad row throws in words.
