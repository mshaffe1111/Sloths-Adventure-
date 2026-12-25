# The next level's pictures before he needs them (DIRECT-63 for the lead)

12-24, 9:44 PM ET. Base: the frozen World 7, `bcaac33254617c57b006deb49c87bbf669c2af02`. How it works and the tools: `reference/methods/slow-line.md`.

## From the tap to standing, seconds
Shipping build, 1.6 Mbit/s, 300 ms, the offline store on the same line, an empty phone each time. One run each.

**After another level** (60 s played, 6 s on the card)

| | 7-1 | 7-2 | 7-3 | 7-4 | 7-5 | 7-6 | 7-7 | 7-8 | 7-9 | 7-10 | 1-3 | 3-4 | 5-6 | 2-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| before | 21.3 | 6.5 | 8.9 | 10.7 | 10.3 | 32.2 | 4.9 | 11.6 | 3.3 | 9.3 | 10.4 | 13.8 | 32.3 | 30.2 |
| now | 3.8 | 1.2 | 1.3 | 1.2 | 1.2 | 0.9 | 1.0 | 1.6 | 0.6 | 0.9 | 1.2 | 1.1 | 1.7 | 5.8 |

7-1 and 2-1 come after a guardian, his fall watched for 15 s. Tapped through at once 7-1 was 11.0 (23.2 before) and 2-1 15.5 (31.5): nothing is fetched during a fight.

**Picked on the map after one level played**, 3 s on its card: 7-1 32.2 > 4.0; 7-5 32.2 > 4.0; 7-8 32.6 > 1.9; 7-9 16.0 > 1.7; 3-4 32.3 > 2.8. (32 s is the card's own limit: it opened with pictures missing.)

**A new player**: the title 33.5 > 31.1. He reads the story for 45 s: from its end to standing in 1-1 42.4 > 24.2. He skips it at once: 33.8 > 38.2, but before, 1-1 opened on an empty sky; now it is whole.

**Not met**: an empty phone with a save far on, 7-5 picked at once: 32.1 > 32.1, the card's own limit both times: he still stands there without the forest and the effects. About 7 MB: 12 s needs lighter pictures.

**A shortcut taken out again.** `30866f892` let the level open without three of Pokey's clips (hurt, push, the mega blow: 1 MB). It saved 5 s where nothing is on the phone yet (new player 33.3, the empty phone 37.5 and whole), but `heldSheet.test.ts` and `lateClips.test.ts` say the opening waits for them, `hurt` by name. The tests stand, the shortcut went; whether the rule changes is the lead's to say. Measured again without it: 7-5 after 7-4 1.1, 3-4 after 3-3 0.9, from the map 7-5 2.7 and 7-1 2.1. The table's other figures are from before it was taken out: they come after a level, when those clips are long in. (The empty phone was run twice: 32.2, 32.1.)

## The floor before the forest (the lead, 10:23 PM)
4-9 on an empty phone stood at the card's 32 s limit without its tower and its ledge. Three causes: the level asked for everything at once; a picture that WAS here waited its turn behind those that were not; the map's own petals and sparks stood before the floor. Now, under the card, the files come in the order of their worth (`src/game/fileRank.ts`: the ground and Pokey; the level's own pieces, then the shared ones; what hurts; what he picks up and the near plants; far strips and effects; clips), only then is the level built, and what the screen before it still wanted of the scenery steps back. The limit is what it was.

| empty phone, straight to it | seconds | what he stands in |
|---|---|---|
| 4-9 from the map, 3 runs | 32.4 to 32.6 | its tower, ledge and clouds are there every time, their last piece 7 s before the files' time is up |
| 4-9 by Continue, 3 runs | 33.1 to 33.2 | the same, 2 to 3 s before |
| 7-5 | 32.2 | the noon forest (the sky is bare); the floor and the near plants are there |
| 3-4 | 32.1 | the ground he stands on is there; not looked at further along the road |

(The first try, four files at a time, had 4-9's tower in some runs and not in others. While the floor comes it is two at a time.)

What he stands on and climbs is 2.7 MB in the middle level; about 3.7 MB fit. More than that: 3-4 5.6 MB; 4-9 and 3-6 4.4; 7-3, 6-3 and 3-7 4.3; 3-9 4.2; 7-4 4.1; 5-8 and 4-8 3.9; 3-5 3.8. There the level's own pieces come and the big shared sheets may be late. In the guardians' levels and in Worlds 8 to 10 the creatures (up to 13 MB with them) do not fit.

**The first 10 seconds of 3-4, 4-9 and 3-6 on an empty phone** (the lead's law: he never stands on nothing and never faces a hole or a creature that is not drawn yet). He walks on and hops as soon as he stands; a picture each second beside the same place with everything in: `first-ten-seconds.jpg` (upright, one walk a level; not sideways, not the other levels). It holds in all three, after five mends in the order of loading (12-25): the glowworms of 3-4 and 3-6 (their world's sheet stood behind another world's), the root he hangs from in 3-4 (a bare line), fruit and petals (his before he could see them), and the snail of the garden path (walked past unseen; he is asked for with his level now, in all nine that have him). Within what he stands on the order is: the level's own pieces, the small files, his world's sheets, other worlds' sheets. The far forest is missing in all three until later.

**The three clips** (hurt, push, mega blow; the lead's yes): they come right after the opening, one by one: the mega blow, the lean, the rub (the lead, 12-24), his 3 MB of idling after them. `three-moments.jpg`: with them held back he is always painted, both ways up, but the lean is plain standing and the mega blow a step without the outstretched arms. A hit looks the same, only the rub of his head afterwards is missing. Tests: `lateClips.test.ts`, `heldSheet.test.ts`.

**The usual ways, on this build**: 7-5 after 7-4 1.0, from the map 3.6; new player who skips the story 34.1 (his 1-1 not looked at on this build). One step earlier in the same evening's code: 7-6 after 7-5 1.2, 4-9 after 4-8 1.0, 7-1 after 6-10 3.4 (15 s watched), 4-9 from the map 3.1, storecheck.mjs new, flight, gone and little.

**State at 11:25 PM, 12-24.** `f5088d192` (join 17): the whole suite was stopped at 3,243 passed, 0 failed, NOT finished; the draw gate has not run on it. The floor-first commit after it: types, generality, known, and the 63 test files that read a touched file (295 passed); NOT the whole suite, the draw gate, the screen gate, frames or memory.

**The lead's answers, 11:26 PM**: 4-9 yes. The three clips yes for good, but in this order: the mega blow, the lean, the rub of his head (now: hurt, push, mega: `SOON_CLIPS` and the test that names them). Sizes: the order stands. The one law: he never stands on nothing and never faces a hole or a creature that is not drawn yet. Still to answer: can one meet him in the first 10 s of 3-4, 4-9 and 3-6 on an empty phone?

**Next** (first the clips' order and those three levels, then): 1. the whole suite and the draw gate, on the floor-first commit; 2. clipcheck, pairwalk 4-3 and 7-9, ten levels in a row, storecheck whole; 3. the lead looks at `three-moments.jpg`; 4. the lists recorded again, once, on the hash after the last join (`recordfiles.mjs`, 25 min).

## The other proofs
- **Nothing fetched twice**: in every run the only files served twice were index.html, registerSW.js and sw-line.js, a few KB. What is stopped halfway at the tap (the title's extras, the map's music) is asked for again when it is wanted.
- **Frames** (pairwalk, upright, gray off, the next level's files coming in meanwhile): 4-3 0.991x middle, 0.987x slowest twentieth; 7-9 0.898x and 1.041x. No cost.
- **Memory**, 7-1 to 7-10 in a row, all of the browser, 4 pairs: after the tenth 1,423 to 1,451 MB, before 1,468 to 1,481. On levels 2 to 9 mostly 10 to 35 MB (1 to 3%) higher than before; it does not grow.
- **The offline store** (storecheck.mjs): a new version over a full 0.10.24 store, flight mode with two levels never opened, a level left halfway, an app put away a minute, a line that dies, a phone with room for 40 MB: all of it holds.
- **The Android build** has neither list nor worker file; its check passes.

## Not checked
A real phone, iPhone or Android; Safari; how the late music sounds when it fades in; the "save data" switch on a phone (read in the code only); a line slower than 1.6 Mbit/s.

## Learned
1. The biggest waits were not the level's own pictures but what others had left on the line: music for the card after the level, the orchestra, a closed story's cast.
2. A figure is worth nothing until the picture he stands in has been looked at.

## 12-25, on the joined tree ddb8e5473 (stopped measuring 1:23 PM ET)
**The lists of all 102 levels recorded again.** New: `props/dress-under` in all of World 1's nine levels, `props/w4-bellies` in all of World 4 and in every guardian's level but World 7's, `w7/short-slab` in all of World 7, the noon forest in 7-4 (which no longer asks for `w7/asks`). By the roll of a layout, not by a change: `bounce` in 8-9, 9-3 and 9-6, the snail in 10-3; and four small files of 1-4 and 1-5 (the falling pod among them, a danger) did not come up this time and were put back by hand: a recording should add to the old list and name what it did not see, not drop it (next release).
**Frames**, against the same tree without the loading, nothing else running. 4-3 with everything in, three rounds: middle 1.01, 1.01, 1.02x, slowest twentieth 1.01, 1.00, 1.03x. With about 70 files coming in: middle 1.01, 0.98x, slowest twentieth 1.01, 1.02x. (A 1.59x of this morning came from other programs running beside it.) In real play on an empty phone, the first 40 s: middle frame 23 ms with it, 38 without; 17 and 6 frames over 50 ms, without 49 and 44.
**One jerk, with and without it**: when the far forest arrives while he plays, one frame of about a quarter of a second (it is cut to size at once). Next release: spread it.
**Memory**, ten levels in a row, two rounds: 1,366 and 1,385 MB after the tenth, before 1,345 and 1,341.

## 12-25, for 0.10.26: what else was on the line after the tap (measured from 2:25 PM ET, on the release tree 9cb9895cc)
Slow line as above, empty phone, the level picked on the map, three times each, in turns, nothing else running (4-3's and 6-2's lists recorded anew in a throwaway copy).

| | before | after |
|---|---|---|
| 4-3 | 32.1, 32.1, 32.2 s | 31.0, 31.0, 31.0 s |
| 6-2 | 34.2, 34.1, 34.1 s | 32.5, 33.0, 32.5 s |
| 7-1 | 32.2, 32.5, 32.2 s | 28.5, 28.5, 28.5 s |
| a brand-new player's 1-1, from Start | 34.3, 34.3, 34.3 s | 32.6, 33.0, 32.9 s |

The most is won where a level has little of its own (7-1: 3.7 s); a new player still waits 31 s for the title before that, unchanged.

**The music.** The title's and the map's tunes (1.8 MB) stop at the tap since join 17; ENG-W6MUD's line was measured without it. One leftover, cured: a tune that was only WAITING for the line was fetched once the level let go of it, though he had left its screen; and the title's went on beside the map's. Now what nobody waits for stops (`loops.ts` release, play; a test that is red on the old code).

**boss-fx.webp.** It had a reason: the dust, sparks, splashes and feathers of every level were on it, and the wind's streak and arrow (4-3 has wind lanes). Those 18 pieces are now a sheet of their own (`touch-fx.webp`, 138 KB; `tools/art/hfbosses/touchcut.py`); boss-fx (507 KB) is asked for only by a built level that draws from it, boss-atk (241 KB, asked for in every level too) only where the engine fights a guardian (`stageManifest.ts` drawsBossPieces). 75 of the 100 numbered levels ask for neither. A test reads the source: a boss's piece drawn from a new file is red until the loader knows of it.
All 123 ways of drawing a piece, old code against new on a real page: every one drawn, 71 the same to the pixel, the 18 moved pieces 1 to 2 shades of 255 off on average (saved anew at 92). Their old paint stays unread in boss-fx till it is packed again.

`before-after-4-3-6-2.jpg`: 4-3 before and after, 6-2 before and after, as he stands. 4-3 opened on a bare sky, now its forest is in; 6-2 looks the same.

**The lists must be recorded AFTER this change**: until then every level's list still names both boss sheets and not the new one, and nothing is gained.

**His sound pack in two** (the lead's yes, 12-25; a commit of its own). `takes.mp3` (1.1 MB) came before a level's own floor. Now `takes-his.mp3` (459 KB): what he does or meets with his own body in the first ten seconds (steps, jumps, landings, climbing, vines, gliding, splashes, hurt, pickups, his blows landing, taps on buttons) and two warnings (thorns, the rock about to fall). `takes-rest.mp3` (636 KB) once nobody needs the line, before the music. No sound is touched: the same 278 takes, byte for byte (`tools/audio/sfxv1/pack.py --again`).

| from Play to standing, three times | one pack | two packs |
|---|---|---|
| 4-3 | 31.0, 31.0, 31.0 s | 27.5, 29.5, 29.9 s |
| 6-2 | 32.5, 33.0, 32.5 s | 28.7, 28.6, 28.3 s |
| 7-1 | 28.5, 28.5, 28.5 s | 25.9, 26.0, 25.7 s |
| a brand-new player's 1-1, from Start | 32.6, 33.0, 32.9 s | 29.9, 29.7, 29.8 s |

The rest is in 7 to 11 s after he stands. **The price: the level's music starts 15 to 18 s after he stands, before 6 to 9 s** (from the tap 4 s later). Music first would give 9 s for it, and 15 to 18 s for the rest of the sounds.
A sound that is not in is silent, never late: a test with the real loader, and listened to in the shipped build with the second half held back (31 sounds of his started, each with its recording). That found one that WAS late, older than this: the forest's calls fell due while their recordings were on the way, were saved up, and came all in one breath (`ambience.ts`). Cured, with a test that is red on the old code.

**chunkcheck.mjs** reads the folder it is given on the line and names it; before, it passed over it without a word and read ./dist.
