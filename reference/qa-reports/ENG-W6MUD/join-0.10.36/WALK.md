# 0.10.36: what was checked, on 7cd17cae3d8024d696c7bad5fb748be1275e3d59 (tree B, a trial until Matt's word on the front page)

| What | Who | Result |
|---|---|---|
| share 7 | ENG-W6A | 228 of 228 green, nothing skipped |
| roadmap and time check, full history | ENG-W6A | PASS, PASS |
| store build | ENG-W6A | PASS |
| types, build, file sizes, picture list, green edges, known lists, generality, kept lists | ENG-W6MUD | PASS |
| front page's own check, 33 walks | ENG-W6MUD | PASS |
| build check, 18 rolled stages | ENG-W6MUD | PASS |
| by real touches with the pad, through the title, to the exit, both ways up: 9-5, 9-7, 8-6, 1-2 | ENG-W6MUD | 8 of 8 (the player's own slip, a finger lifted twice, made the tool end with 1) |
| by the keys, upright: 9-5, 9-7 | ENG-W6MUD | 2 of 2 |
| the pause leaf, the walking thumb still down | ENG-W6MUD | 0 of 36 lost with Screen, 0 of 36 with Pad |
| share 1 | ENG-W5H | 224 of 225; red: src/game/dotAway.test.ts, 1 of 6, the test's stand (a find's card stands in the menus' page now); cured by bf4ef873a0, no assertion touched, both planted faults red |
| share 3 | ENG-W6HERD | 227 of 227 |
| draw check 2/3 | ENG-W6HERD | PASS, 28 of 28 |
| lock against 0.10.35, 3,296 builds | ENG-W6MUD | 102 of 103 unchanged; 4-4 in its hint lines alone (the new rope line) |
| picture lists walked | ENG-W6MUD | **WRONGLY WRITTEN HERE AS PASS; it was NOT CHECKED** (put right 1-1, 8:45 PM). No level was recorded: recordfiles.mjs looks for the game on the page's first canvas, and the new front page has 16 before it. The tool said NOT RECORDED and ended red; I had printed only its last three lines ("the lists of 11 levels hold all they ask for", said though nothing had been recorded) and not its exit code. GitHub's run 53226836526 found it, REL-52 the cause. |
| share 2 | ENG-W5T | 227 of 227 (two old to-dos inside green files, both on main: chaseBots, w1Arc19 R-165.312) |
| share 4 | ENG-W5G | 227 of 227 |
| share 5 | ENG-STEPFOOT | 225 of 225 |
| share 6 | ENG-W6LEAF | 227 of 227 |
| draw check 1/3, 3/3 | ENG-W5T, ENG-W5G | PASS, 22 of 22 and 30 of 30: with HERD's 28, all 80 |
| clip check, our letters, and GitHub's | ENG-W6LEAF, ENG-STEPFOOT | PASS, PASS |
| keyboard check, the five .test.mjs | ENG-STEPFOOT | PASS |

All seven shares: 1,586 test files, 1,585 green, the one red cured.

## On 6733617fef9bde3b1f40a4d77c24d8b872b1a198 = the above + 13 mended story pages (ART-W6, c0d12a3def) + the cure (bf4ef873a0)

Page against page: 13 of 13 the same size in px, outlines moved by 0.3 % at the most. Who can see them was measured, 168 candidates under a watch on the two folders: one test reads the picture, one its size on the disk, 18 its name.

| What | Who | Result |
|---|---|---|
| types, build, all quick gates, frontcheck | ENG-W6MUD | PASS |
| the 45 test files that can see it | ENG-W6MUD | 45 of 45 |

Paint check, whole, ENG-W5H, on 7cd17cae3d: PASS, 6,546 builds of 103 stages. Walked by the lead: the prologue as a new player, 9-3 to its exit sideways: good.

Clip check, whole, on 6733617fef: our letters (ENG-W6LEAF) PASS, GitHub's (ENG-STEPFOOT) PASS; the tops of 45 story paintings, 180 looks, none with a straight edge.

Walked by ENG-W6BASKET, the stories in the built game, 46 scenes, 262 pictures upright and 262 sideways: GOOD. Checked by nobody: a real phone, iPhone's Safari, sound by ear.

## The offer on top: 23a436a817718f0117bd6b6860258fa432db2855 = 6733617fef + seven close-up pages (ART-W6, 8e68817aca)

Page against page: 7 of 7 the same size in px, 0.1 % of a page changed at the most, outlines 0.01 % at the most: no new clip check, by the lead's rule. Types, build, all quick gates, frontcheck PASS; the 45 test files 45 of 45. Walked by ENG-W6BASKET, 82 pictures upright and 81 sideways, all 21 sad pages among them: GOOD, and the one they would ship. So it is all green; the lead chooses.

## The final tree: 4ae70c199a46591d01007be8c43b8ddea24e2b64 = 23a436a817 + FRONT's three pictures + the walkers' cure + the lists

By exit code, all by ENG-W6MUD, home Fri 1-1, 10:15 PM ET.

| What | Exit |
|---|---|
| types, build, filelist, filelist --walk, chunks, art, known lists, green list, generality, joinlists, frontcheck (33 walks), buildcheck | 0 |
| 55 test files, all that read the lists among them; drawcheck, filelist, knowncheck .test.mjs | 0 |
| recordfiles --check, all 103 levels | **1**: 102 hold, 1-1 see below |

Not run again on it: the seven shares, draw, paint, clip (they stand on 7cd17cae3d and 6733617fef; since then pictures, lists and tools only).

**Lists: nothing left one.** New: flora/leaves-atlas in all 103; ui/token (the X on a guardian's card) in 1-10, 2-10, 3-10, 4-10, 5-10, 6-10, 8-10, 10-10; story/plates/w3-night in 3-10, w7-day in S-1. The old title had fetched the leaves and the X before any level; the new home page does not.

**The one red, 1-1, is the map's.** It "misses" backdrops/w2-far, -mid, -near and flora/butterflies-atlas, alone as well, three times of three.
- The tool enters 1-1 over the map. The map readies the next world's strips after 0.6 s (WorldMap.tsx:210); the butterflies are asked for 0.37 s after the tap by the moving forest behind the map (TitleScene; walk/whoasks.mjs prints the call stack).
- No level can draw them: renderLifeBack runs only where the forest is not painted (scenery.ts:3247), and all ten worlds are, while loading too. 45 s in 1-2, 3-5, 5-2, 8-3: not asked once.
- A new player's way (page, Start, tips, 1-1; walk/newplayer.mjs), twice: neither asked for.
So they are not in the list. Told to the lead and REL-52 by name; no tool and no test was touched for it.

**Slow line, Play to standing, lists before / after:** 3-5 27.8, 26.6 / 26.8, 26.8 s; 9-5 29.5, 30.6 / 29.6, 29.5 s: no later. 1-10 NOT measured: nextcheck stops at the snake's talk, whose Next it does not tap.
Checked by nobody: a real phone, iPhone's Safari, sound by ear.

## THE ONE THAT SHIPS: b01f144c9428c105e680f1b3b0fd4850fcc9aaaa = the above + the cure of the stand-in Pokey

**The fault, on 4ae70c199a:** on a slow line (1.6 Mbit/s) a new player stood in 1-1 as the code-drawn Pokey, 12 s and longer (standin/once-in-three.jpg, above; below it 0.10.35). Caught by me in 1 of 3 walks, then in none of 43; by REL-52 in 1 of 4. And in every walk the plants and flowers at his feet were drawn blades. My GREEN of 10:15 PM had been given and was taken back at 10:35.

**The cause (REL-52, with standin/nc-step.mjs):** a story's opening stops every sheet on its way that is not its own (storyOpening.ts putOff, new in 0.10.36). Nobody asked again before the level's first frame under the card, 3 s before he stands; there his sheet, long on the phone, waited behind the pictures still on their way, 15 s once. No level's list names these sheets: the walk that makes the lists leaves out what was in before the tap.

**The cure:** src/game/everyLevelAsks.ts. At the tap, before the level's own files, Pokey, the plants and the flowers are asked for again; Dot after openFirst, which stops the scenery once more. Test: the real story and modules; red for each of six planted faults.

| What | Who | Result |
|---|---|---|
| types, build, chunks, filelist, filelist --walk, art, known, green, generality, joinlists, frontcheck, buildcheck | ENG-W6MUD | each exit 0 |
| 150 test files that can see it | ENG-W6MUD | 150 of 150 |
| new player in 1-1, slow line | REL-52, ENG-W6MUD | 18 of 18, 2 of 2 |
| 2-1 after its world's story, slow line | REL-52 | 6 of 6 |
| full speed; 1-10's story into 2-1 | REL-52 | good |

Slow line, empty phone, in s:

| | from opening the page: 0.10.35 | now | from START or Play: 0.10.35 | now |
|---|---|---|---|---|
| 1-1, new player | 79 | 48 to 49 | 41.3 to 42.2 | 42.3 to 44.8 |
| 1-10 | 58.7 | 54.5 | 17 | 31 to 32 |
| 3-5 | 68.2 | 51.5 | 26.6 | 27.3 |
| 9-5 | 65.8 | 54.7 | 24.2 | 30.6 |

(1-10, 3-5 and 9-5 on 4ae70c199a, 1-10 through its talk: standin/nc-talk.mjs.) The new page shows after 3 s, the old one after 35: so Play is tapped with less of it in. Not run again: shares, draw, paint, clip.
