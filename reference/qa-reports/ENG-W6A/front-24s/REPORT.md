# Why the front page lets nobody play for 24 s on a poor line (ENG-W6A, Fri 1-1)

Measured only; nothing is built. Base: t-front 7dfc2a0598. New player, upright, a new browser each time, HTTP/2 with files packed as GitHub sends them, processor x4, FRONT's own line.mjs. "Poor line": 1.6 Mbit/s, 300 ms there and back.

## Where the 24 s go
| seconds | what |
|---|---|
| 0 to 3.0 | the page itself; the board takes a tap at 3.0 |
| 3.0 to 4.4 | the group's pictures |
| **4.4 to 22.1** | **the game's code: 3.44 MB on the line (9.8 MB unpacked), 20 files at once** |
| 22.1 to 23.5-24.4 | the code is read and started; only now is his tap answered, with How to Play |

Other lines, tap answered at (middle of three): 4 Mbit/s **11.8 s**; 10 Mbit/s **7.4 s**; 10 Mbit/s with a processor x2 **6.1 s**. This is the FIRST visit only: the second finds the files on the phone, and the Android app has them all with it.

## What is in the 3.44 MB, and what a new player has used once 1-1 runs
Counted in the running game, by every stretch of code that really ran; 0.1 MB is rounding and glue.

| KB on the line | what | needed when |
|---|---|---|
| 69 | React | first |
| 184 | what ran for the tap, How to Play and the story | first |
| 394 | what ran for 1-1 (the engine 90, the level builder 46, the forest 23) | 1-1 |
| 340 | small tables: picture frames, measures | partly 1-1 |
| 134 | the addresses of 707 pictures, some small ones whole | partly |
| 413 | texts and level tables, read at the start, not used again (Dot's lines 25, the later stories 40, the levels of Worlds 3 to 9) | later |
| 606 | only asked "is this yours?" in 1-1: the special pieces of other levels | later |
| **1,212** | **never run: other levels' games, casts and pictures, puzzle rooms, the guardians** | later |

**About 0.9 MB is enough for the first screens** (How to Play, easy or normal, the story, with all that they import today: 714 KB, React 69, the style sheet 58); about 1.3 MB for 1-1.

## What I found behind it, and it is worse
He taps, gets How to Play at 24 s, and if he skips the story the card of 1-1 stands from 33 s **to 77 s**. At 10 Mbit/s: from 18 s to 39 s. (Who reads the story waits less: the files come meanwhile.) One cause is cheap: How to Play asks for the pictures of ALL the journal's pages, the glowworms, World 5's chairs, swimming, the Sentry, 20 sheets, about 4 MB, though a new player sees only Run, Jump and Punch (journalScenes.ts warmJournalArt).

## At most three cuts
| | cut | won | risk |
|---|---|---|---|
| **1** | **How to Play asks only for what its three lessons show; the old Pokey's sheet goes** (that is in my small version already). | **Measured in a trial: 1-1 opens 6 s sooner, at 1.6 Mbit/s (77 -> 71) and at 10 Mbit/s (39 -> 33); 5 MB less fetched. The 24 s stay.** | Very small, two lines. The whole journal still asks for everything when it is opened. An hour with its test. **For the release that takes the front page.** |
| **2** | **The first screens in a file of their own: React, How to Play, easy or normal, the story. The rest of the game follows at once behind it.** | **24 s -> about 9.5 s** until his tap is answered (reckoned, not tried: 0.9 MB instead of 3.44). At 10 Mbit/s about 7.4 -> 4.5 s. While he reads, the rest comes in. | Middle. App.tsx holds everything together today; who is through before the rest is there must wait on a card that says so, and a file that fails must be asked for again. A player who comes back with a save gains only when he opens How to Play or a story: CONTINUE needs the engine. A day, with FRONT, and a full run of checks. |
| **3** | **Other levels' special pieces, tables and builders in files that come after 1-1's.** | up to **7 s** more until a level can open on the poor line (1.38 MB; reckoned). Nothing on a second visit. | High. Every level is built in one go from parts that must all be there; over 700 files hang on it. With cut 2 in, few would feel it. **I would not do it now.** |

My advice: cut 1 now, cut 2 as the first job of the speed project, cut 3 only if numbers after cut 2 still ask for it.

**CUT 1 IS BUILT (Fri 1-1, afternoon).** A page of How to Play asks for its own pictures when it is opened, and then for those of the page after it (journalScenes.ts askScene, sceneIn; journalAsk.test.ts). Over HTTP/2 with the front page of 5e178dd4e5, two walks each, tap to 1-1's card opening: 1.6 Mbit/s **76.9 -> 69.3 s**, 10 Mbit/s **37.2 -> 33.5 s**. On the poor line, each page filmed for 11 s from the moment it was turned to: the box is never empty. Till a page's pictures are in, his pose from its tile stands there; the running one lies in the game's code (9 KB), because the sheet of poses itself came 3 to 5 s late.

Not looked at: why 1-1's card needs 16 s at 10 Mbit/s even with cut 1 (its files come in turns, and the processor is slow): that belongs to the big page. Pictures of a real phone: none.

Tools: `tools/` here (walkline.mjs: the whole way of a new player over a line; parts, mods, need2, clos: what is in the code; trial.patch: the trial of cut 1).
