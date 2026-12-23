# ENG-W6CLAW: under a root, back on top, round its end, from one to the next

STATE: moves 1 to 4 built, the look accepted by the lead at 11:03 AM ET, 12-23. Not frozen until the lock on the final hash and drawcheck are home (below).
Base 9dc08cb3: the World 5 join 77d35594 with t-eng-w6a 04b98392 merged in. Published on t-eng-stepfoot (this session pushes nowhere else).

WHAT IT IS: src/game/clawRoot.ts (the rules, pure), engine.ts clawMove (he is `hanging` all the while), clawReach.ts (the level check's flights),
pieces/clawRootPiece.ts (a code-drawn stand-in), direct/clawRootHarness.ts (toy 6-65), tools/inspect/clawSkill.ts (the bots),
tools/difficulty/clawHand.ts (the shared hand). A level's page: LEVEL-BUILDER.md.

| bar | result | log |
|---|---|---|
| src/game/clawRoot.test.ts, clawRootPlay.test.ts | 23 of 23, both settings, clear and gray | |
| planted: the arriving thumb drops him | red | |
| planted: the same root takes him back | red | |
| planted: the root's top runs on under its tree | red (the Easy bug below) | |
| planted: Dot's line stays as he hangs | red | |
| the five bots, plain input and touch | 27 of 27 and 27 of 27 | logs/bots-fake.txt, bots-touch.txt |
| the bots with the skill off | 0 of 9 | logs/bots-control-noclaw.txt |
| the shared hand | LEVEL-BUILDER.md, at the top | logs/hand-normal.txt, hand-easy.txt |
| lock, 16 layouts, against 9dc08cb3 | f43fb267 and d9f7a47c: 102 of 102 stages unchanged, 3264 builds, 0 moved. Final hash: see the lead's message | logs/lock16-*.txt |
| tsc, generalitycheck | clean, PASS | |

STILLS: stills/moves-1-2-*.jpg, moves-3-4-*.jpg, upright and sideways, looked at.

THE MERGE's one conflict (engine.ts, the walls): both lines kept. The narrow top's is covered by w5NarrowTop.test.ts (red without it). The open
water's changes nothing I could find: 256 set swims and 26,628 random swum frames came out the same without it, so it has no test.

ROUGH
- His turn is the double jump's tuck, and the tucked toes are ENG-W6A's stand-in: neither is a drawing of its own.
- The leaf is shut at a catch on a marked root only. On an ordinary rope it still counts as open after the catch, as it is live: changing that changes
  how live levels play, and the lock compares what is laid, not how it plays, so it could not have shown it safe.
- The level check flies no second jump to or from an underside, so it may refuse a place a double jump would reach.

FOUND, NOT MINE: `passX` takes a line away only once he stands on the ground past its spot. Any line about something he does while hanging stays up.

LEARNED
- A floor laid on under something solid is a way into it: the kinder landings of Easy find it. Lay floors only where he can stand.
- When three different hands miss the same number, the measuring is broken, not the thumb: every second try began still hanging from the last.
- Wait for a check before the commit it guards: once I published with the bots at 0 of 27.
- Look for an existing file before writing one: `clawHarness.ts` was World 4's.
