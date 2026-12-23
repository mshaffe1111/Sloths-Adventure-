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

The plan is SCOUT-W7's (`w7-toys.md`, part 2). Page: `python3 tools/testlink/build.py --toy along`. Pictures: `whoever-wakes-upright.webp`, `whoever-wakes-sideways.webp`. Code: `heavyHall.ts`, `hallArt.ts`, `sentryMan.ts`, toy `alongHarness.ts`.

**Worst first**
- **Nobody has played it with a thumb.** The times are bots' and a scripted touch.
- **It may be too short and too kind.** A sure hand is through in 19 s by my bot, 24 s by scripted touch; the plan hoped for 35 to 40. Running over every tile costs only 3 to 4 s more.
- **At the door the thumb can stand still over 4 s:** 4.8 s when all goes well, 8 s when a friend was in the sand and Pokey does not go back for him. The plan says never over 4.
- **Upright, the friend in the sand was out of the picture** while Pokey ran on. Cured with a small window at the screen's edge. It is mine, not in the plan: rule on it.
- My touch play found what my bots had not: a toe on a tile's edge started its clock. Now only Pokey's middle counts.
- Everything but the sentry himself is gray, drawn in code. The stuck-at-the-door line is tested by nobody yet.

| | |
|---|---|
| The sum: two friends over 110 px, the last heel 0.23 s before the tile goes | CHECKED, both settings |
| A tile holds 1.1 s from the first foot; under a friend it lets him down 90 px, he walks out on the left and comes along by himself; whole 2.5 s after the last is out, never on top of anybody | CHECKED |
| Pokey alone: both eyes shut. One friend: one eye. Both: both eyes, a breath, the mouth opens. One alone comes along again if Pokey goes back | CHECKED |
| Through the door he stops and looks back, his thumb still pushing; a breath, two mosses, the flower first | CHECKED |
| A friend's foot wakes the clean one after the same breath; the dusty one shivers, no present | CHECKED |
| Past the third and straight to the door, touching nothing: he comes on alone and the second eye opens | CHECKED, 19 s (Easy 21) |
| Never stuck: 16 random thumbs for 40 s each, then a player finishes | CHECKED |
| Nobody is hurt; 30 bot plays, all out | CHECKED |
| The built page by real touch, Normal both ways up hopping and running, Easy both ways up | CHECKED |
| A knock a step too far off: he stirs, a z over his head (the lead, 5:23 PM) | CHECKED |
