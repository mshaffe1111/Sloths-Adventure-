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
| A knock, a breath later (2.0 s, Easy 2.5): no dust, and he opens his eyes, turns, and 0.8 s later lifts his MOSS, bald under it; thanked if Pokey is still beside him | CHECKED |
| Dust (1, 2, 3 deep): he shivers, one present drops and rolls 140 px (or `rolls: 50`, one step), he sleeps on | CHECKED |
| Who comes along: where Pokey WAS half a second ago (SCOUT-W7's page; not while Pokey is in the air), 190 px/s, 32 px apart, shoved to 22; stops at an edge, never hops, never falls; goes down and up with a piece | CHECKED |
| The sill: a breath from there three mosses go up to him who looks back, from up to 300 px over them, the flower first; once | CHECKED |
| For 7-9: all look down, all lift their mosses, one nods off and a knock wakes him | CHECKED, on the rule alone |

Tests 9 of 9; planted faults 28 of 28 red (5 were green at first, their tests are sharpened); the page by touch, Normal and Easy, both ways up, all of it; other stages laid the same 3264 of 3264; draw check passes both ways up (0727ac61a).

**To lay one:** `sentries: [{ x, floor, dust?, gift?, looks?, flower?, comes?, awake?, id? }]` on a beat. No dust = he wakes. `comes` = he follows. Moments: `sentry:awake:<id>`, `sentry:thanked:<id>`, `sentry:gift:<id>`, `sentry:goodbye`. The present is only a picture and its moment: what is in it is the level's. A bad row throws in words.

# "WHOEVER WAKES COMES ALONG" (toy 7-95), so that Matt can play the first of 7-5's three ideas

SCOUT-W7's hall (`w7-toys.md`, part 2) with the lead's ONE AT A TIME (5:49 PM). Page: `python3 tools/testlink/build.py --toy along`. Pictures: `whoever-wakes-upright.webp`, `whoever-wakes-sideways.webp`. Code: `heavyHall.ts`, `hallArt.ts`, `sentryMan.ts`, toy `alongHarness.ts`.

**The rule:** a cracked tile bears one of them, not two. He stops on the firm step: they look down at the tile and come one by one. He runs: they all run after him, two on a tile, down into the sand and out again, sand out of their ears. One friend on one tile; a row of two with him; the third sleeper; a row of three with both.

**Worst first**
- **Nobody has played it with a thumb.** The times are bots' and a scripted touch.
- **Running is still as quick as minding them:** 23 s against 26 by my bots, 28 against 31 by scripted touch, because nobody may wait at the door over 4 s. What it costs is said at the end: "28 s, 2 down in the sand" or "nobody in the sand". That line is mine.
- **31 s for a sure scripted hand,** the order was 35 to 45. A person who looks and reads will be slower; I have not measured one.
- **At the door:** the last friend is on the plate within 4 s, then the face takes its breath (2 s, Easy 2.5). So a thumb may still rest about 6 s there. Two petals to hop for (SCOUT-W7's idea) did not draw in the toy's page; I took them out.
- **The last row has three tiles, not two:** with two it was over in 24 s.
- Everything but the sentry himself is gray, drawn in code.

| | |
|---|---|
| He stops on each step: never two on a tile, nobody down, he waits under 3.2 s a step | CHECKED, both settings |
| He runs: both down, 90 px, out on the left, along again by themselves one by one | CHECKED |
| One friend alone never goes down; a tile Pokey trod on goes 1.1 s later, as everywhere in World 7 | CHECKED |
| At the door: from any tile, in the sand or not, the last is on the plate in under 4.4 s by a test that starts them there; who is out of the picture is brought nearer, never in it | CHECKED |
| Too few at the door: 3 s, "It wants two of them.", and the window shows who still sleeps | CHECKED |
| Pokey alone: both eyes shut. One: one eye. Both: a breath, the mouth opens. He stops and looks back, two mosses, the flower first | CHECKED |
| Never stuck: 16 random thumbs for 40 s, then a player finishes; 30 bot plays, all out, nobody hurt | CHECKED |
| The built page by real touch: Normal stopping, Easy running, both ways up | CHECKED |
