# The live levels' look: live main ba83039a1 against the join 07239fcd2 (DIRECT-58, 12-23)

5-1 to 5-4 and 4-9, Normal, both shapes, at rest beside every flag and over every drop (4-9: at every flag, petal and heart). 571 stops, three moments each. 105 have something to see.

- Tools: `../tools/liveshoot.mjs` (draws one build's levels; the clock stopped, the engine stepped by hand, chance seeded) and `../tools/livecmp.py` (a dot counts only where
  the new build's whole range over the three moments lies outside live's, so what drifts or breathes drops out). About 8 minutes a build on 4 cores, both side by side.
- Control: live against itself, 5-1, 5-2 and 5-4 whole: 15 stops of 292 with something, all of them grass tufts' colours, silk strands or specks of that size. Those are chance. 4-9 whole: 0 of 170, so his other resting poses there are NOT chance; they begin where the first moved petal stood
  (x 27,130): he takes it at another moment and rests from then. Read, not proven.
- The commit of each is read from the code and the picture, not found by building commit by commit.
- What it cannot see: cards, the HUD and anything else drawn over the canvas; what moves only as he plays; Easy; sound.

| stage | x | shape | stop | dots changed | what it is |
|---|---|---|---|---|---|
| 5-1 | 2,080 | sideways | flag01 | 35,575 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 2,390 | sideways | flag02 | 44,843 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 2,390 | upright | flag02 | 3,165 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 2,558 | upright | drop03a | 6,788 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 2,773 | upright | drop03b | 264 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-1 | 5,245 | sideways | flag04 | 16,307 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 5,988 | sideways | drop08 | 16,384 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 5,988 | upright | drop08 | 20,416 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 7,459 | sideways | drop09 | 4,078 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 8,000 | sideways | drop10 | 3,660 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 8,000 | upright | drop10 | 49,259 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 8,363 | sideways | drop11 | 20,475 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 15,070 | sideways | flag11 | 13,854 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 15,290 | sideways | flag12 | 18,360 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 17,278 | sideways | drop23 | 2,648 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 17,640 | sideways | flag15 | 19,412 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 17,640 | upright | flag15 | 5,546 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 17,910 | sideways | drop24 | 43,742 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 17,910 | upright | drop24 | 40,911 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 23,833 | upright | drop31 | 1,841 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-1 | 25,019 | upright | drop33 | 417 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-1 | 30,214 | upright | drop40a | 271,741 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 30,349 | sideways | drop40 | 98,717 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 30,485 | upright | drop40b | 38,905 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-1 | 31,049 | upright | drop41 | 304 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-1 | 31,898 | sideways | drop43 | 977 | "Touch the door!" waits for the door's own floor (dc61d885f, 46afd8456) |
| 5-2 | 10,101 | upright | drop02c | 20,408 | a whole heart and petals where Pell's note was (17f0c5ee2; the note is 5-7's) |
| 5-2 | 10,424 | upright | drop02d | 18,375 | a whole heart and petals where Pell's note was (17f0c5ee2; the note is 5-7's) |
| 5-2 | 13,110 | upright | drop04 | 255 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-2 | 17,139 | sideways | drop06a | 1,072 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-2 | 17,596 | sideways | drop06b | 256 | a thin dark upright line in the sky is gone (2418973d6, DIRECT-55's cure of the strips' joins) |
| 5-2 | 19,366 | upright | drop08b | 234 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-2 | 19,662 | sideways | flag14 | 11,237 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-2 | 20,045 | sideways | drop09a | 55,937 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-2 | 20,297 | upright | drop09b | 1,822 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-2 | 20,550 | sideways | drop09b | 3,891 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-2 | 20,634 | upright | drop09c | 1,079 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-2 | 21,574 | sideways | drop10a | 24,552 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-2 | 22,257 | sideways | drop10b | 951 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 674 | sideways | flag01 | 31,877 | the table's card gone (5f89fe8f6): CURED in 0cd7967c8 |
| 5-3 | 674 | upright | flag01 | 33,899 | the table's card gone (5f89fe8f6): CURED in 0cd7967c8 |
| 5-3 | 10,154 | sideways | drop01 | 3,163 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 10,344 | sideways | drop02 | 2,706 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 10,522 | sideways | drop03 | 2,675 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 10,522 | upright | drop03 | 3,543 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 10,699 | sideways | drop04 | 3,913 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 10,699 | upright | drop04 | 3,938 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 10,837 | sideways | flag10 | 3,240 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 10,837 | upright | flag10 | 1,930 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 11,469 | sideways | drop05 | 454 | the edges of three small creaking boughs a hair softer (4e549758c: drawn from a small copy) |
| 5-3 | 20,192 | sideways | flag17 | 75,896 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 20,426 | sideways | drop17 | 160,618 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 20,426 | upright | drop17 | 2,689 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 20,861 | upright | drop18a | 302,210 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 21,012 | sideways | drop18 | 90,886 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 21,163 | upright | drop18b | 52,270 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 23,054 | sideways | drop21 | 3,845 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 23,255 | sideways | drop22 | 4,925 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 23,255 | upright | drop22 | 6,291 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 23,444 | sideways | drop23 | 5,761 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 23,444 | upright | drop23 | 6,805 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 23,591 | sideways | flag20 | 5,477 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 23,591 | upright | flag20 | 313 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 24,111 | sideways | drop24 | 3,818 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 24,317 | sideways | drop25 | 4,657 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 24,317 | upright | drop25 | 6,486 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 24,511 | sideways | drop26 | 5,306 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 24,511 | upright | drop26 | 7,223 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 25,557 | sideways | flag21 | 28,660 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 26,017 | sideways | flag22 | 186,605 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 26,017 | upright | flag22 | 91,859 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 26,330 | upright | drop27a | 160,169 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 26,407 | sideways | drop27a | 196,543 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 26,636 | upright | drop27b | 79,325 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 26,866 | sideways | drop27b | 48,156 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,195 | sideways | flag23 | 29,844 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,195 | upright | flag23 | 15,198 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,331 | sideways | drop28 | 31,161 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,331 | upright | drop28 | 34,474 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,542 | sideways | drop29 | 39,251 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,542 | upright | drop29 | 20,003 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,759 | sideways | drop30 | 26,073 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,759 | upright | drop30 | 3,514 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-3 | 27,941 | sideways | flag24 | 12,592 | the drop's mist lies another way (36a81ecbe, w5GapMist.ts) |
| 5-4 | 2,260 | upright | flag03 | 291 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-4 | 10,066 | upright | flag12 | 299 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-4 | 13,382 | upright | drop10d | 226 | a grass tuft's colour, or a silk strand's length: chance, live differs from itself so |
| 5-4 | 16,751 | sideways | flag21 | 451 | "Touch the door!" waits for the door's own floor (dc61d885f, 46afd8456) |
| 5-4 | 16,751 | upright | flag21 | 1,675 | "Touch the door!" waits for the door's own floor (dc61d885f, 46afd8456) |
| 4-9 | 27,130 | sideways | petal49 | 5,410 | a petal moved to lead over the glide (84b487c76); at x 27,860 also his resting pose |
| 4-9 | 27,130 | upright | petal49 | 8,045 | a petal moved to lead over the glide (84b487c76); at x 27,860 also his resting pose |
| 4-9 | 27,860 | sideways | flag18 | 14,595 | a petal moved to lead over the glide (84b487c76); at x 27,860 also his resting pose |
| 4-9 | 27,860 | upright | flag18 | 15,990 | a petal moved to lead over the glide (84b487c76); at x 27,860 also his resting pose |
| 4-9 | 29,240 | sideways | flag19 | 3,897 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 29,240 | upright | flag19 | 5,852 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 30,300 | sideways | flag20 | 9,086 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 30,300 | upright | flag20 | 8,044 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 32,430 | sideways | petal56 | 4,383 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 32,430 | upright | petal56 | 6,671 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 33,100 | sideways | petal59 | 4,646 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 33,100 | upright | petal59 | 6,957 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 33,835 | sideways | petal60 | 1,957 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 33,835 | upright | petal60 | 2,966 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 34,798 | sideways | petal61 | 506 | his resting pose only: another moment of it, from the first moved petal on |
| 4-9 | 34,798 | upright | petal61 | 759 | his resting pose only: another moment of it, from the first moved petal on |
