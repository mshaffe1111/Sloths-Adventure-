# Turnover: ENG-W9HEAT (9-6 Ash Fields), Wed 12-30

Branch `t-eng-w7face`. 9-6 is whole, painted (ART-W6), with words, and in its real place in World 9 on this branch. The lead said "9-6 is in" on Wednesday; ENG-W5H joins it into 0.10.31 (t-eng-w5h). No pull request, no push to another branch.

## Where things are
- Rule src/game/mudCoat.ts, piece src/game/pieces/coatPiece.ts, heat pieces/heatPiece.ts, level src/game/direct/level96.ts (WORDS_96, own96, LEVEL_96; entered in world9.ts).
- Gray pictures src/game/coatArt.ts, paint src/game/coatPaint.ts, coatPaintData.ts, src/assets/w9/w9-coat.webp: ART-W6's. Tell them before you change one.
- What the level check sees of the sleepers: src/game/coatView.ts.
- Tests: mudCoat.test.ts (rule and engine), coatThumbs.test.ts (whole plays, 864 starts on Normal, 852 on Easy).
- Players: tools/difficulty/coatHand.ts (no page), tools/testlink/coatplay.mjs with coathand.mjs (a finger on the built page: `--page w96p --who child --lag 0.1 --sloppy --seed 4`, `easy`).
- Page: `python3 tools/testlink/build.py --toy w96p` (painted), `--toy w96` (gray). The switch top left opens it at any place.
- What was measured and what was not: reference/qa-reports/ENG-W96/REPORT.md.

## Rules of the lead that bind here
- With the coat a bump costs the coat; without it a bump or a burn costs a heart (Normal only). Easy costs none.
- Place 11's hot stretch: 385 to 690, no further. Place 6 stays. The ending's words stay.
- Big ones never take and never hurt. Who follows never goes where Pokey cannot get out. The lift is not touched.
- No words from the level except the rule line and the stuck line.

- One robber less on Easy (place 6): `normal: true` in level96.ts, last in the list, so everybody else keeps his number.
- A big sleeper is 106 high, the pile's top one 104: one hop gets no higher than 108.

## Traps
- A new way to stand still needs a hand of its own in the law test: 'hops' found a dead end that 'late' never came to.
- After a change of the level: handMadePace 9-6 (two minutes for the sure hand), and Dot's joke in wayside.ts stands by its x (mudCoat.test.ts says when it is wrong).
- When 9-6's pictures change, its file list must be recorded anew: `RECORD=1 BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir <dist>`, then `node tools/perf/recordfiles.mjs <dist> --only 9-6`.
- One finger play at a time, and no tests beside it: a slow page is a late finger.
