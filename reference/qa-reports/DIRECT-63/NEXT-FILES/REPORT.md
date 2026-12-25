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
