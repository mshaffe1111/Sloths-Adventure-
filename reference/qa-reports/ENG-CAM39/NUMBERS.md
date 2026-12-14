# ENG-CAM39 numbers: the subject's drawn top vs the HUD band, his feet vs the view's foot (css px), base vs fix

Read off the real page (reference/qa-reports/ENG-CAM39/camshoot.mjs, log logs/shoot.txt), each still after 3 s standing on the ground. Toys: base ee47a6465, fix 35045c1b2. 3-9: base de2589f1e (t-direct-39), fix the scratch merge 9d3bc27f1 = de2589f1e + 35045c1b2 (never pushed). The subject's top: the cub's rim (its tell ring), the bat's roost frames. Pass: top >= band (under it) and he whole (head >= band, feet <= foot).

| place | shape | base: top / band | fix: top / band | base: head, feet / foot | fix: head, feet / foot | fix zoom | verdict |
|---|---|---|---|---|---|---|---|
| toy-bat-x820 | upright | 439 / 140 ok | 439 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-bat-x1000 | upright | 439 / 140 ok | 439 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-cub-x1300 | upright | 392 / 140 ok | 392 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-cub-x1420 | upright | 392 / 140 ok | 392 / 140 ok | 548, 640 / 844 | 548, 640 / 844 | 0.886 | PASS |
| toy-bat-x820 | sideways | 60 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 206, 281 / 390 | 0.722 | PASS |
| toy-bat-x1000 | sideways | 60 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 206, 281 / 390 | 0.722 | PASS |
| toy-cub-x1300 | sideways | 22 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 241, 314 / 390 | 0.704 | PASS |
| toy-cub-x1420 | sideways | 22 / 112 UNDER THE HUD | 118 / 112 ok | 149, 224 / 390 | 241, 314 / 390 | 0.704 | PASS |
| 39-bat-x3700 | upright | 351 / 140 ok | 351 / 140 ok | 459, 552 / 844 | 459, 552 / 844 | 0.886 | PASS |
| 39-cub-x14420 | upright | 304 / 140 ok | 304 / 140 ok | 459, 552 / 844 | 459, 552 / 844 | 0.886 | PASS |
| 39-cub-x14620 | upright | 304 / 140 ok | 304 / 140 ok | 459, 552 / 844 | 459, 552 / 844 | 0.886 | PASS |
| 39-bat-x3700 | sideways | 51 / 112 UNDER THE HUD | 118 / 112 ok | 139, 215 / 390 | 206, 281 / 390 | 0.722 | PASS |
| 39-cub-x14420 | sideways | 13 / 112 UNDER THE HUD | 118 / 112 ok | 139, 215 / 390 | 241, 314 / 390 | 0.704 | PASS |
| 39-cub-x14620 | sideways | 13 / 112 UNDER THE HUD | 118 / 112 ok | 139, 215 / 390 | 241, 314 / 390 | 0.704 | PASS |

## Dot's card SHOWING (the lead's check, 12-13 5:18 PM ET): the card's box vs his box vs the subject's box (css px), 3-9

Real page, reference/qa-reports/ENG-CAM39/cardshoot.mjs (log logs/cards.txt, `no page errors` both runs), each shot 1.5 s after the card
shows. Base de2589f1e; fix = scratch merge cef106527 (tree 3f7346a8e, the same tree as 9d3bc27f1; never pushed). Boxes as x0..x1 x y0..y1.
The bat's subject box is ±76 world across its grip (generous). Pass = the card overlaps neither him nor the subject.

| card | shape | base: card / him / subject | fix: card / him / subject | verdict (fix) |
|---|---|---|---|---|
| 02 bat teach "That bat's all on its own" | upright | 34..374 x 150..247 / 90..144 x 459..562 / 560..695 x 351..431 | same as base | PASS |
| 02 bat point "The empty hook! Hang there next to it." | upright | 16..333 x 150..202 / 90..144 x 459..562 / 100..235 x 351..431 | same as base | PASS |
| 07 cub teach "It's scared of us" | upright | 34..374 x 150..223 / 206..260 x 459..562 / 661..797 x 304..385 | same as base | PASS |
| 02 bat teach | sideways | 256..617 x 256..326 / 293..336 x 139..223 / 676..786 x 51..116 | 16..377 x 112..182 / 293..336 x 206..290 / 676..786 x 118..183 | PASS |
| **02 bat point** | sideways | 256..543 x 256..303 / 293..336 x 139..223 / 301..411 x 51..116 | **16..303 x 145..192** / 293..336 x 206..290 / 301..411 x 118..183 | **FAIL: the card overlaps the bat's box (2 px across), and in the picture it COVERS THE EMPTY HOOK AND DOT'S POINT RING, the answer the line names** |
| 07 cub teach | sideways | 110..441 x 252..298 / 422..465 x 139..223 / 793..904 x 13..78 | 424..756 x 144..191 / 421..463 x 241..323 / 782..890 x 118..182 | PASS by box (covers the left end of the cub's ledge, not the cub) |

What moved: on the base, sideways, Dot's card sits LOW (y 252..326, over the rock under the ground). With the fix the view puts him
lower (feet 223 → 290..323 of 390), and the card is placed HIGH instead (y 112..192), in the playfield above him, where the hook is.
The cub is cut by the right edge at this spot in both (x 782..890 / 793..904 in an 844 view): across, not this change.

## Job 2: Dot's card keeps off the want and her answer (code 4352103bc), 3-9, card SHOWING, base vs fix

Base de2589f1e; fix the scratch merge 7dd69d14c = de2589f1e + 4352103bc (never pushed). logs/cards-4352103bc.txt ("no page errors" in both runs). The answer: her point ring at its widest and the hook end to end. Pass = the card covers none of him, the subject, the answer. Stills: cards2/.

| card | shape | base card | fix card | fix: him / subject / answer | base | fix |
|---|---|---|---|---|---|---|
| 02-bat-teach | upright | 34..374 x 150..247 | 34..374 x 150..247 | 90..144 x 459..562 / 560..695 x 351..431 / none | PASS | **PASS** |
| 02-bat-point | upright | 16..333 x 150..202 | 16..333 x 150..202 | 90..144 x 459..562 / 100..235 x 351..431 / 22..88 x 381..438 | PASS | **PASS** |
| 03-mum-point | upright | 16..349 x 150..202 | 16..349 x 150..202 | 322..358 x 587..656 / -30..44 x 615..663 / none | PASS | **PASS** |
| 07-cub-teach | upright | 34..374 x 150..223 | 34..374 x 150..223 | 206..260 x 459..562 / 661..797 x 304..385 / none | PASS | **PASS** |
| 07-cub-point | upright | 16..336 x 227..279 | 16..336 x 227..279 | 90..144 x 459..562 / 457..593 x 304..385 / 399..456 x 310..367 | PASS | **PASS** |
| 02-bat-teach | sideways | 256..617 x 256..326 | 16..377 x 112..182 | 293..336 x 206..290 / 676..786 x 118..183 / none | PASS | **PASS** |
| 02-bat-point | sideways | 256..543 x 256..303 | 256..543 x 328..375 | 293..336 x 206..290 / 301..411 x 118..183 / 237..291 x 143..189 | PASS | **PASS** |
| 03-mum-point | sideways | 110..411 x 98..144 | 110..411 x 98..144 | 535..579 x 159..242 / 106..196 x 192..251 / none | PASS | **PASS** |
| 07-cub-teach | sideways | 110..441 x 252..298 | 400..732 x 88..135 | 421..463 x 241..323 / 782..890 x 118..182 / none | PASS | **PASS** |
| 07-cub-point | sideways | 256..545 x 256..303 | 16..305 x 160..207 | 295..338 x 241..323 / 586..694 x 118..182 / 540..585 x 123..168 | PASS | **PASS** |

The bat point card sideways (named): base 256..543 x 256..303, below him over the rock; with 658132a23 (avoid only) it still sat over the hook (16..303 x 160..206; logs/cards-658132a23.txt); with 4352103bc 256..543 x 328..375, below him over the rock, clear of him, the bat and the hook with her ring.
