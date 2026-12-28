# ART-W6: turnover, Sat 12-26, 4:06 PM ET

**Sun 12-27, 7:56 PM: on again for ONE test picture (9-3's insect), then wait for the lead's word; 9-2 only when the lead says so (they still lack: the breathing crust, the fire in the last chimney, what the mirror room leaves behind; ENG-W5G writes the list).** Before that: PAUSED by the lead (3:53 PM): no new work until the lead writes "go on". One exception: a picture ENG-W5F (8-5), ENG-W89 (8-9) or DIRECT-62 (8-10) needs because their level is held up.**
Branch `t-art-w6` only. Everything $0. Each picture goes to its level's helper as ONE commit on their newest hash; my branch only carries it (take the hash, never the carrier).

## 9-3's insect, the test picture (Sun 12-27)
`reference/art/w9-stick/the-insect-test.webp` (phone size, both ways up, and a close look), `phone-upright.webp` (at a phone's own dots). A picture put together, not the game. `stick.py` paints the parts, `scene.py` puts them together (it needs `src/assets/w9/w9-ground.webp` of da01cf536 as `ground9.webp` in the parts' folder). About 80 s each; list and sizes: t-eng-w9fire, reference/design/v2/w9-3-paint.md.
What the first try taught: legs that cross and claws that close to a ring make a plank on ropes of it. Now hips are knots on the body, a thick thigh goes out to a knee, a thin shin with thorns up, three toes over the bough. No two legs cross.
Off the list's sizes: the head is about 62 x 55 (54 x 46 asked); hips stand at 84, 196, 322 of 380 in pairs (the engine has six at even steps).

## Where the ocelot stands (9-2)
`50f46e6a5ee7262d12b114d59952dc3fd5650023` on ENG-W5G's 9be0c6b15 (t-eng-w5g). **ENG-W5G has not been told: they are paused too; tell them first when the lead says go on.** Page: `python3 tools/testlink/build.py --toy w92p`. Look first: `reference/art/w9-rise/in-the-level.webp`, `the-ocelot.webp`.
- Painted and wired (risePaint.ts; the gray page w92 is as it was): their wishes 1 to 4 and most of 9: the ocelot (cross, startled, glad, looking in, in the hole, waving), the crust (thin, solid, too thick with its dent, grown back, teeth, torn rims, stumps), the smoke shapes, the heat (breath and rush), the shaft's back and side walls, the warm floor beside a hole.
- Checked: tsc, 68 tests, generality, artcheck; `riseplay.mjs` (friend, quick) got out both ways up before one last small change (the rush fades out over an open roof); not played after it. Never looked at: the whole level in paint, the ring he flies off in, the crossed cat stuck in a hole, the mark on the floor, the balcony. Not checked: the draw check (the heat is put together on its own canvas each frame: measure it), Easy, a phone.
- Still gray, in this order: the chick and the bag nest (7, 8), the last hole's plume (6), balcony, trunk and treetops (11), daylight (5, code may do), the low wall and its gap (10). The lamp waits for DIRECT-59.

## 12-26, handed over
| Level | Hash | Joined? | Not checked by me |
|---|---|---|---|
| 9-1 the pool, the ember, the sleepers, all in one | da01cf536ef612b008784ee617f7e8b3aabb1d43 on 55535c688 | yes, merged by ENG-W6LEAF | a whole play, drawcheck, a phone |
| 9-5 ledges, lift, the two asleep | e7e8d3c1ca3dbe37fef7ea4100a4e53571ff43f6 on 1fd4f0cbb | told ENG-W5H, no answer yet | Easy, drawcheck, a phone; sideways three lives went in wall 7 (asked them) |
| 9-5 he shakes his head, no twigs at noon | afd37c2d2e36d96f331a5aa6a244c5fa85909bdf | yes (f3fa7ccf8) | drawcheck, a phone |
| 9-7 he sits on a chair (heroSits.ts) | 3a5dcfda6746eef6d74dbbd05da9c08bae2b61b7 on 88b738d75 | told ENG-STEPFOOT, no answer yet | him climbing down to it by himself, drawcheck, a phone |
| 8-9 the deep hole's root and line, the two pits | 3006e535a8531076219538c306c6505623e8a75f on f40126643 | yes (ENG-W89 kept their own cure for the line) | a play, a phone |
| 9-8 whole in paint | bcf92a10e982150b1de52489e188fb345d695a2e | yes (89c7838ec) | drawcheck, Easy, a phone |
| 9-4 second paint | abaaea33e7fed44e3cccf3c4af55b6288cda1d80 | yes (959360f3a; take that as base) | |
| 8-2 its own night | 0a1532f4981c65d0017369fa391122c9fc27affb | yes (56ea09fc7) | |
| 8-5 the way in | 5949b551d + 2696be446 | yes (707929fe5) | |
8-10's lids are DIRECT-62's own; my strip (reference/art/w8-lids) was never wired.

## After "go on", in this order
1. **9-2**, as above.
2. **9-1, the line with brown streaks:** FOUND by ENG-W6LEAF, mine to cure. Upright, on the LAST FLIGHT, the backdrop's painted ground ends in a straight edge about 40 px over the pool's rim, brown streaks under it (x 15,150 to 15,700 in 9ba2df9be, his feet 150 to 500 px over the pool). Still: t-read-1 8763090b8, reference/qa-reports/READ-1/cold-9-1-painted-9ba2df9be/4-teapot-streaks-and-shadow.jpg. In 8-9 the same fault was cured in the picture: the near strip melts into its own last row (reference/art/w8-pit/across.py, last line).
3. **9-7's own hour:** the list comes from ENG-STEPFOOT once DIRECT-54's read is through.
4. **9-3's stick insect:** knees, and feet that hold on to the leaves above, so nobody takes it for a plank on ropes (ENG-W9FIRE, pictures 93-5 to 93-8).
5. **2-10's crocodile (DIRECT-64):** not out of a slice of him, but painted new it can be done at $0 (reference/art/w2-ferry/ferry-trial.webp, a first try, too much like a wall). Only after 2-10 is said yes to in gray.
6. 8-9's littlest on his back, if asked; 9-6 when the lead says so.

---
(12-25)

## Handed over today, and who joins it
| Level | Hash | On | Joined? | Not checked by me |
|---|---|---|---|---|
| 9-4 second round (night in place of the black wall, the mat, the shell) | 4161c78d63c7fa72f167c020b35cc0514509fc78 | 4a2bd05c4 on e47c68d24 | no (ENG-W9FIRE's next hash is coming) | drawcheck, Easy, a phone |
| 9-5 in paint, noon: a hot step sits in its foot | 7bcfe09aad5692e6b848ada58938e1edc31965d4 | ENG-W5H cda48c048 (4ffacfb83 is in it) | yes, all of it, in 03b49ead3 | drawcheck, Easy, a phone; the child's thumb sideways not seen to the end; upright it took 162 s and one life, 78 s of it in wall 5 |
| 9-1 steam behind him | 4e1006ea5c72e297ca65f721e12a34130c968780 | 807863ca7 | 807863ca7 is in ENG-W6LEAF's 7b825de3c; the steam commit not confirmed | drawcheck, a phone |
| 8-9 the great dark one, wings folded | 9335c9f0b8188ebd43da3acd183a5af282c8daa2 | ENG-W89 674aff1c2 | yes, in 62711737f | only stills of the end, set by hand; no tests run (one picture swapped, same size) |
| 8-6 the Dozer's open eyes | a2d916c8259265cd97fe26d9bec79b1325dc415f | ENG-SWIM 3ffc0fb88 | no | a real bump and a real hard fall; drawcheck |

## To do, in this order
1. **9-8's ring pose** (both paws up, holding a ring), if ENG-W5D calls: first of all.
2. **8-9, the pit's straight edge** (lead). First hole x 4875 to 5065, bed at y 1070; the second 5425 to 5725, the same. ENG-W89: the top of the bed and the two walls end in a hard line; roots or grass over it, the thin steps are fine.
   I also saw a level line across the hole just under the banks' tops, where the wood behind gets lighter all at once (upright, still `pit.mjs`): look whether THAT is the line the lead means. ENG-W89 (5:44 PM) thinks so too, takes it for a backdrop strip that ends there and cures it in code; only the bed's top and the walls need roots. Ask the lead which line before painting.
3. **9-4 with ENG-W9FIRE's next hash:** two cords side by side, the little coal that hops after him to the mat, the moment the dark copies him, and the shaft from above, whose meaning changes: wait for theirs, then join and look again.
4. **9-1, ENG-W6LEAF's list** (work from 7b825de3c or newer): sleepers that differ (folded paws; tail over the nose), a happy sleeper (`snug`: a mouth that smiles), one open eye (`drawEye`), the jaguar's back WITHOUT the painted shadow (it turns with him as a dark streak), the stump's ember and chips.
5. **9-5, a fault of mine:** sideways a thin upright line stands in the lava where its strip meets itself (every 507 px on the screen; ENG-W5H's still 9-5/8-paint-sideways-wall-5.jpg, bottom edge, x 644 and 1659). `drawLavaW9` in w9Paint.ts, so 9-1's lava file too: cure it there once, for both. Then **ENG-W5H's wish:** "I can't": two or three frames of him shaking his head, side on, feet on one spot, 0.4 s. And World 9's hanging twigs look lost against the noon sky.
6. **8-9, only if the longer wood holds:** the littlest asleep on his back; a long log 470 x 95 with a way through 74 high.
7. **9-6** when its round is through (list on hold till the lead says so). The statues, urns and monkey stay out of every picture for Matt till he has answered.

## How I work (so the next one need not find out)
- Makers: `reference/art/w9-ember` (9-4, fossil), `w9-crust` (9-5, noon sky), `w9-pepper` (9-1, World 9's ground), `w8-dozer/awake.py`, `w8-bigone/folded.py`, `w8-moth`, `w8-elder`, `w8-bridge`; each has its command in its first lines. `wood.py` has the brush (`Pic`), `nightwood.py` its small window (`Sub`).
- `reference/art/looks/`: `join.sh` (a commit on somebody's hash without a checkout; it refuses if they changed a file under me), `carry.sh`, and the scripts that take the stills. They name this session's scratch folder: change S at the top.
- A sky's strips changed or new: `node tools/perf/stripink.mjs`. After a new sheet layout, the table AT in its .ts is written anew from the maker's .json, and the .webp copied in: forget one and the picture is scrambled.
- A long comment put into a one-line function eats the rest of the line (the wicks were gone for an hour).
- `mrg.sh` makes a merge commit of their hash and mine. Never `| tee /dev/stderr` in a command here: it empties what was printed before (a check's result was lost twice).
- Between jobs call ReadNotifications, and before every new picture too: the pause of 3:53 PM was read 11 minutes late.
- Paint must be told apart without color: put one still in plain gray beside the others.
