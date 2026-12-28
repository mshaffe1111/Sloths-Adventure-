**Sunday 12-27, 10:45 PM: start with "Last state of Sunday" in REPORT.md. What is open stands there in six points.**

# 9-1 Pepper Air: turnover (ENG-W6LEAF, Sat 12-26)

**Sun 12-27:** finished for the first look, REPORT.md (first part) says what is checked and what is not. The lead plays it, READ-2 reads it cold, then Matt's page. After that: words, finds, pictures and the two lines in `direct/world9.ts`; not in a release before World 8 is out.

**Tools:** thumbs `npx tsx tools/testlink/pepperplay.mjs <out> --page w91p [--who late,child,steady,holds,flicks] [--only upright] [--easy 1] [--turn 30] [--shots 1] [--log 1]` (it reads the places itself); the hands `tools/difficulty/pepperHand.ts`.
**Learned today:** change no file while a suite runs, it reads them as it goes · a thumb of another kind (every half second a flick; everything 0.3 s late) finds what my own never did: play five kinds, not two · who is stuck in a script is often stuck in the game: look before blaming the script.

Below: Friday's note.

**Where it stands:** a finished toy, gray and painted, not a level. Not on main, not in `direct/world9.ts`, no pull request. Branch t-eng-w6leaf, on main f4ea3b3b5, with t-eng-w7face bcbdfd7f8 (heat) and ART-W6's 4e1006ea5 (paint) merged in.

**In, from the lead's lists of 12-25:** the pull, deep and planting · a long stick a tall tree · the wall shown beforehand · three soft places, Easy four · a half worn stick reaches the next place (`stick.ts` REACH) · petals for a pushed-in stick · one line, till he is over the wall · two shelves up, four bellies down, the basin · shade for the jaguar near a tree · the last one comes into the pool · the thumb counts while he fans · all of him carries · the wear is seen · soil that sprouts · 45 px sideways, the next belly in the picture · light behind him, the door's words free · a mirrored one and a cub on the stairs.
**Open from those lists:** folded paws and a tail over the nose (a drawing: asked of ART-W6) · the other 80 s (proposal in REPORT.md, waits for the lead) · SCOUT-W7 has not read this round yet.
**Never tried:** a real child, a phone, Easy on the built page, the sounds by ear, the full suite, the lock of the live levels (engine.ts, inputEngine.ts, TouchController.tsx and lay.ts have a few new lines marked ENG-W6LEAF).

**Where things are**
- Rules, pure: `src/game/stick.ts`. The piece: `src/game/pieces/stickPiece.ts`. Look: `src/game/stickArt.ts` (paint: `w9Paint.ts`, ART-W6's). Places: `src/game/direct/stickHarness.ts`, PEPPER; toys 9-91 (gray), 9-92 (paint).
- Words: `src/toy/pepperLine.ts`. Tests: `src/game/stick.test.ts`. Hands: `tools/difficulty/pepperHand.ts`. The four thumbs on the built page: `node tools/testlink/pepperplay.mjs <out> [--page w91p] [--who late,child,steady,holds] [--only upright] [--shots 1]`.

**Learned**
- The thumb that never stops found what no clever hand did: a gap a foot wide beside the wall he bounced in for good. Run it after every change of place.
- When a distance is measured, take every body out of the way first: a jaguar had carried him 157 px.
- Places in the level are measured, not reckoned: after a change to BELLY or STICK run the hands, then set `tops` (the petals) anew.

**Next, in order:** SCOUT-W7's read of this round; the lead's word on the 80 s; three jaguars near soft earth instead of one; then the real level's file and its two lines in `direct/world9.ts`.
