# Turnover: ENG-W9HEAT (9-6 Ash Fields, the heat of World 9), paused Sat 12-26, 3:51 PM ET

The lead paused the work ("no new work until I write 'go on'"): the week's allowance is kept for World 8's releases. Everything is on branch `t-eng-w7face`, no program of mine runs.

**Last hash of the code: b8d4319f535e1316c3cfe929267ee589f0d6e1c4** (this note comes after it and changes no code). SCOUT-W7 read 40047fa8f cold: YES. Their read: branch t-w7-scout, W9-COLD/README.md, last section.

## What stands
- 9-6 whole, in gray, ten places: `python3 tools/testlink/build.py --toy w96`. Rule src/game/mudCoat.ts, level src/game/direct/level96.ts, pictures src/game/coatArt.ts, piece src/game/pieces/coatPiece.ts, tests mudCoat.test.ts and coatThumbs.test.ts, players tools/testlink/coathand.mjs and coatplay.mjs (`--who knows|kind|child|late|never|hops`, `--from 5`: from the fifth place on).
- Since the report (reference/qa-reports/ENG-W96/REPORT.md is about 35064cda1, not newer):
  - who hops over both greedy ones in place 5 and stands at the bare wall in his coat: they come up and beg, the nearer one stretches a paw, the picture shows him (he sits at 960 now, not 860);
  - the lift tells the engine at every step that it holds him, and a test says so;
  - who is sad points to the nearest mud after 1.6 s, over Pokey's head, down if it lies a floor below (SCOUT-W7's first wish);
  - the last place has mud behind the greedy one too, and is 1600 long (SCOUT-W7's second wish).
- SCOUT-W7: do not touch the lift or the ending any more.

## Checked on b8d4319f5, and not
- Finger on the page, upright and sideways, all to the door: knows 96 and 114 s, kind 96 and 98, child 189 and 205 (2 and 3 hearts), late 153 and 148 (0 and 1), holds right 134 and 140, hops over all 104 and 108; Easy child 174 and 189 (no heart).
- tsc. mudCoat and coatThumbs passed, 52 of 52, just BEFORE the pointing arm was raised over Pokey's head (a drawing change only); not run again since.
- NOT run on it: Easy "never" on the page; the near tests (heat, piece hook, sounds, CI list, Easy); the wide tests (levels, all directLevel*, sound, hero, nextFiles, build), last green on 35064cda1, 754 of 754; the generality check; the draw check and the clip check the lead asked for; the full list; the lock against main.

## Next step, on "go on"
1. On b8d4319f5: `npx tsx tools/engine/generalitycheck.ts`; the near tests (mudCoat, coatThumbs, heatGround, pieceHook, pieceSounds, ciTests, easyMode); the wide ones; `DRAWCHECK_SCENARIOS=9-96 node tools/perf/drawcheck.mjs`, then the whole draw check, then `node tools/perf/clipcheck.mjs`.
2. Bring REPORT.md up to that hash, with a picture of the one who begs and the one who points.
3. The hash to the lead.

## Open
- Words, finds, the entry in direct/world9.ts, the join with 9-1's branch (ENG-W6LEAF). At the join: registry.ts clashes with World 8's list, keep both lines; ART-W6's drawPatch on 9-1's branch clashes in heatArt.ts: theirs first (`inW9('ground')`), then my `heart()`.
- Paint (ART-W6), for the big ones TOO HOT, not freezing: sweat, tongue out, fanning himself. The coat in his paw, the shorts, the tail, the lift, the pile and the pointing arm are stand-ins.
- A child still needs about 3 to 3:25 minutes on the page (the lead: leave it, nobody waits). No real phone, no sound heard.
