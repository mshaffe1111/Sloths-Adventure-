# 9-1 Pepper Air: turnover (ENG-W6LEAF, Sat 12-26)

**PAUSED by the lead, Sat 12-26, 3:53 PM (Matt keeps the week's allowance for World 8's releases). Nothing goes on until the lead writes "go on".** Everything is in the commit that brings this note; its hash is on the branch.

**Where it stands:** the full level on the toy pages (`build.py --toy w91p`, painted; `w91`, gray), places in `src/game/direct/level91.ts`. Not in `direct/world9.ts`, no pull request. In it now: ART-W6's da01cf536 (pool, breathing sleepers, ember) and ENG-BOTS2's two patches (a late pull counts; none under a low rock).
**The half minute more is built, not looked at by anybody but my thumbs:** two who breathe against each other (at the end of the sleepers, and again on the stairs) · somebody who lies on the earth before the first wall and goes where there is shade · one who has to be fetched to a wall, rolling on with each landing (it replaces the stair that repeated) · a pillar in the gorge, his own bridge.

**CHECKED on this state** (real touches, painted page, Normal): late 172 s sideways, 197 upright; child 116 and 140; steady, the quick one, 117 and 127; all out, 0 to 2 set-backs each. In the engine 24 random children and the knowing hand on both settings, all out. 40 stick tests, tsc.
**NOT CHECKED:** the still-pictures of the new places by eye, both ways up; the draw check since 2:06 PM; the full suite to its end (stopped by the pause; what it had said red, directLevel49 and 69, was me changing files under it: both pass alone, 30 tests); Easy on the page since then; holds and flicks on this state.

**Next, in order, once "go on" comes**
1. Look at the new places both ways up (the pair, the one in the way, the one to be fetched, the pillar), then draw check 9-91 and 9-92, the full suite, generality, artcheck; then the page to the lead for Matt.
2. The camera a fifth lower upright (the lead's wish of 2:32 PM): written, never looked at, put by as `upright-feet.patch` here (`git apply`), then `uprightFeet: 0.7` beside `gray: true` in level91.ts. One picture to the lead.
3. Send the hash to ENG-BOTS2 (plays it with a child's thumb: where does it stand longest?) and to ART-W6 (cures the backdrop's straight edge on the last flight, told at 4:00 PM).
4. Then words, finds, pictures and the two lines in `direct/world9.ts` (the lead's yes of 2:32 PM; no World 9 level in a release before World 8 is out).

**Tools:** thumbs `npx tsx tools/testlink/pepperplay.mjs <out> --page w91p [--who late,child,steady,holds,flicks] [--only upright] [--easy 1] [--shots 1] [--log 1]` (it reads the places itself); the hands `tools/difficulty/pepperHand.ts`.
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
