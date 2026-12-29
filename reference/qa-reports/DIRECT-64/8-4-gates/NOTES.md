# 8-4: draw check, clip check, speed walk (DIRECT-64, for release 0.10.28)

Written 2:52 PM ET, 12-26. Hash 6cb07219fed84f71f11bcb1151d0fd95dd357d01 (t-direct-68). One after the other; nothing in the level changed. All three PASS.

| Check | Result |
|---|---|
| 1 drawcheck, 8-4 alone, both ways up, 4 spots each | PASS: 3.83 screens a frame upright, 4.30 sideways (limit 7.5); nothing else near its limit |
| 2 clipcheck, the full run | PASS: 46 known, no new one, 626 s |
| 3 speed walk, roadwalk.mjs of 127bd15bec3df1cea793e66137fa43d232d3ce0f, beside 4-3, bar 1.2 | PASS, below |

## The speed walk
`gray` is off on 8-4 in this hash: this is the painted level (what-the-walk-drew.jpg).

| Road | Held | Middle frame, 8-4 / 4-3 | Of 4-3 | Slowest twentieth, of 4-3 | Over 33.4 ms, 8-4 / 4-3 | Dearest 5 s, of 4-3's middle |
|---|---|---|---|---|---|---|
| mine | upright | 15.9 / 25.9 ms | **0.614** | 0.468 | 0 / 1006 | 0.90, up the great tree |
| mine | sideways | 16.8 / 30.6 ms | **0.549** | 0.442 | 1 / 1347 | 0.70, in the tree's crown |
| DIRECT-68's | upright | 16.1 / 26.2 ms | 0.615 | 0.492 | 0 / 889 | 0.93, up the great tree |
| DIRECT-68's | sideways | 16.6 / 30.1 ms | 0.551 | 0.430 | 0 / 965 | 0.67, on the way home, x 2336 |

- A computer without a graphics card: only "of 4-3" says something, never the ms.
- The picture leaves him twice (x 3930, x 10844) in my road: the look over the wood and the look back at the end, both meant. He is out of the picture 8.8% of the steps upright (the tool allows 10%).
- **DIRECT-68's road is printed as REFUSED in its log, and that was my doing:** I had first put the quiet look over the wood on 8-4's list, and that road leaves it out. A quick player may leave it out, and by walklist.mjs's own rule such a thing is not on a list. I took it off afterwards. Both roads have all 11 now (checked in the headless game). Its numbers above are worked out from the frames that walk saved; I did not walk it again.

## To take over (DIRECT-68)
- `8-4.json` to tools/perf/roads/8-4.json: 4,115 frames, Normal, no fall, 14 flowers woken, with the look over the wood and the look back. Yours wakes 16 and is shorter; one of the two is enough.
- `walklist.patch`: 8-4's list of 11, and one line that reads the flowers' own log. With `names('home:gate')` alone a walk that never got dark would count.
- `road84.mts.txt` makes the road again when the level changes (tools/perf/road84.mts). It reads what the hand sees out of your homeplay.mjs, so it goes with it.

## Not covered
- 8-4's own end card with its own words: clipcheck opens the general one only.
- drawcheck looks at 4 spots on the way, not at the dark ride home; the speed walk went through all of it.
- Easy, and a real phone.

# Once more, with the four slim trees (3:23 PM ET, 12-26)
Hash f14d13ef72b89a9626de21ee07968e46a5e0f52b (t-direct-68). **drawcheck PASSES both ways up, and so does the whole road, the dark ride home included.**

| | Screens a frame, upright | Sideways | Limit |
|---|---|---|---|
| drawcheck as the gate runs it, 4 spots | 3.83 | 4.33 | 7.5 |
| the whole road, 731 frames counted, one in six (roadcount.mjs.txt) | 5.30, abed up in the tree | 4.88, the same place | 7.5 |
| of that, the dark | 4.27 | 4.42, on the ride | 7.5 |

- The gate's four spots miss the dearest place: up in the tree, abed, a third more than any of them. Still well under the limit.
- Nearest to a limit: small pictures drawn much shrunk, sideways, 25.8 of 32 at 28 s (homeFlowersArt.ts `soft`, partSheet.ts `putDown`).
- The road count is the drawcheck's own counter (instrument.js) and its own judge and limits, on a road of mine recorded again on this hash (home, no fall). It is not a gate; nothing in the level or the tools was changed.
