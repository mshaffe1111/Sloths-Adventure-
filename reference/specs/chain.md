# Chain: the mushroom bounce chain, flown for stage 1-2 (the Designer, 2026-11-11)

**Source of every number:** `reference/specs/sims/flight.ts`, mode `chain`, the real engine at 30 fps with the game's own
`InputEngine`, flown on stage 1-2 (`FLIGHT_STAGE=1-2`; the early-stage help is a ramp by stage number, physics.ts `easeAssist`).
Saved runs: `reference/specs/sims/out/normal-1-2-chain.txt`, `easy-1-2-chain.txt`, `normal-1-2-apex.txt`, `-rise.txt`, `-bdist.txt`.

**One command per setting (about 3 s):** `FLIGHT_STAGE=1-2 npx tsx reference/specs/sims/flight.ts normal chain` (or `easy`).

**Tolerance:** ±5 px (S and E are flown 5 px apart). Every band below is laid at least 10 px inside the flown edge.

**Scope:** stage 1-2 on Normal and Easy, a bare world, mushrooms as the engine has them (70 x 30, `bounceV` 830: the cap throws him the
same whatever height he lands from, engine.ts `bounceOff`). Not flown: moving caps, wind, a cap on a slope.

## 1. 1-2's jumps against 1-1's (so bands.md may be used on 1-2)
Flown on Normal, 1-2 beside 1-1 (`flight.ts normal apex`, `rise`, `bdist`, with and without `FLIGHT_STAGE=1-2`):

| Move | 1-1 | 1-2 | Moves |
|---|---|---|---|
| Single: apex, climbs block / thin | 97.8, 123 / 117 | 97.8, 123 / 117 (116 on a flick) | 0-1 px |
| Double hold: apex, climbs block / thin | 189.0, 214 / 208 | 188.2, 213 / 207 | 1 px lower |
| Double flick: climbs block / thin | 212 / 206 | 211 / 205 | 1 px lower |
| Bounce alone: apex, climbs | 197.6, 223 / 217 | the same | 0 |
| Bounce + air jump: climbs block / thin | 317 / 309 | 316 / 307 | 1-2 px lower |
| Bounce alone, level gap (mushroom at the lip) | 179 | 178 | 1 px |
| Widest level gap, block far side: from 70 px before the lip / last ground frame / any timing | single hold 137 / 223 / 244; flick 128 / 213 / 239; Pad tap 77 / 163 / 184; double hold 292 / 379 / 409; flick 283 / 370 / 396; tap,tap 191 / 278 / 299 | the same, every figure | 0 |

(`FLIGHT_STAGE=1-2 npx tsx reference/specs/sims/flight.ts normal dist`, and `ddist`; sims/out/normal-1-2-dist.txt, -ddist.txt.)

**Rows for src/game/gen2/reach.ts, scope Normal 1-2** (climb block / thin, then the three gap figures; the gap figures are the Normal 1-1
rows', the single hold's "any timing" kept at the 246 reach.ts designs to): single-hold 123 / 117; single-flick 123 / 116; single-tap 87 / 81; double-hold 213 / 207; double-flick 211 / 205;
double-tap-tap 150 / 143; bounce 223 / 217, gap 178; bounce-air 316 / 307, gap 340. Source for each: this table and
sims/out/normal-1-2-rise.txt, -bdist.txt.

**Rows for src/game/gen2/reach.ts, scope Normal 1-3** (P13, 11-12: flown on stage 1-3, `FLIGHT_STAGE=1-3`, both settings, tables in
reference/qa-reports/P13/fly/; climb block / thin, then from-70 / last ground / any, each the block column; the single hold's any is
the flown 244, not 246, since no finer flight of 1-3 was made): 1-3: single-hold 123 / 117, gap 137 / 223 / 244; 1-3: single-flick
123 / 116, gap 127 / 213 / 239; 1-3: single-tap 87 / 81, gap 77 / 163 / 184; 1-3: double-hold 213 / 206, gap 291 / 379 / 409; 1-3:
double-flick 211 / 204, gap 282 / 370 / 395; 1-3: double-tap-tap 149 / 143, gap 190 / 278 / 299; 1-3: bounce 223 / 217, gap 178; 1-3:
bounce-air 315 / 306, gap 335. Easy on 1-3 is easy-any (every Easy table identical to 1-2's). Against 1-2, nothing gained a pixel.

**Rows for src/game/gen2/reach.ts, scope Normal 1-4** (INT-3, 11-13: flown on stage 1-4, `FLIGHT_STAGE=1-4`, both settings, tables in
reference/qa-reports/INT-3/fly14/, once RealPlay.bare made the bare world's side walls again (a tower's are its 1280 width: before, every
jump read 39 px); climb block / thin, then from-70 / last ground / any, each the block column; the single hold's any is the flown 244):
1-4: single-hold 123 / 117, gap 137 / 222 / 244; 1-4: single-flick 123 / 116, gap 127 / 212 / 239; 1-4: single-tap 87 / 80, gap 77 / 162 /
184; 1-4: double-hold 212 / 205, gap 291 / 378 / 409; 1-4: double-flick 210 / 203, gap 278 / 365 / 395; 1-4: double-tap-tap 149 / 142, gap
190 / 277 / 299; 1-4: bounce 223 / 216, gap 178; 1-4: bounce-air 314 / 305, gap 335. Easy on 1-4 is easy-any (single hold 123 / 117, gap
141 / 227 / 244; double hold climbs 214 / 208).

**Rows for src/game/gen2/reach.ts, scope Normal 1-5** (B15, 11-13: flown on stage 1-5, `FLIGHT_STAGE=1-5`, both settings, tables in
reference/qa-reports/B15/fly/; climb block / thin, then from-70 / last ground / any, each the block column; the single hold's any is the
flown 244): 1-5: single-hold 123 / 116, gap 137 / 222 / 244; 1-5: single-flick 123 / 116, gap 127 / 212 / 239; 1-5: single-tap 87 / 80,
gap 77 / 162 / 183; 1-5: double-hold 211 / 204, gap 291 / 377 / 409; 1-5: double-flick 210 / 203, gap 278 / 363 / 391; 1-5:
double-tap-tap 149 / 142, gap 190 / 275 / 299; 1-5: bounce 223 / 216, gap 178; 1-5: bounce-air 313 / 304, gap 335. Easy on 1-5 is easy-any
(single hold 123 / 117, gap 141 / 227 / 244; double hold climbs 214 / 208: easy-any's, the hold's any the flown 244). Against 1-3 the
doubles climb 2 px less and their from-70 and last-ground gaps lose 1-7 px; no single gap moved a pixel.

**Rows for src/game/gen2/reach.ts, scope Normal 1-6** (BUILD-16, 11-14: flown on stage 1-6, `FLIGHT_STAGE=1-6 npx tsx reference/specs/sims/flight.ts normal all`, tables in reference/qa-reports/BUILD-16/fly/normal-all.txt and easy-all.txt; climb block / thin, then from-70 / last ground / any, each the block column; the single hold's any is the flown 244; entered here by ENG-16F 11-14 from flownArcs.ts, unchanged, so the rows cite this section as every stage's do): 1-6: single-hold 123 / 116, gap 136 / 222 / 244; 1-6: single-flick 123 / 115, gap 127 / 212 / 238; 1-6: single-tap 87 / 80, gap 77 / 162 / 183; 1-6: double-hold 210 / 203, gap 291 / 376 / 409; 1-6: double-flick 209 / 202, gap 278 / 363 / 391; 1-6: double-tap-tap 149 / 142, gap 190 / 275 / 299; 1-6: bounce 223 / 216, gap 178; 1-6: bounce-air 312 / 303, gap 335. Easy on 1-6 is easy-any.

**Rows for src/game/gen2/reach.ts, scope Normal 1-7** (INT-9, 11-14, BUILD-17's step 2: flown on stage 1-7 on t-int-9@3ad51f04,
`FLIGHT_STAGE=1-7`, both settings, tables in reference/qa-reports/INT-9/fly/; climb block / thin, then from-70 / last ground / any, each
the block column; the single hold's any is the flown 244): 1-7: single-hold 123 / 116, gap 136 / 221 / 244; 1-7: single-flick 123 / 115,
gap 127 / 211 / 238; 1-7: single-tap 87 / 80, gap 77 / 162 / 183; 1-7: double-hold 209 / 202, gap 291 / 376 / 404; 1-7: double-flick
208 / 201, gap 272 / 358 / 391; 1-7: double-tap-tap 149 / 141, gap 190 / 275 / 299; 1-7: bounce 223 / 216, gap 177; 1-7: bounce-air
312 / 302, gap 334. Easy on 1-7 is easy-any (single hold 123 / 117, gap 141 / 227 / 244; double hold climbs 214 / 208).

**Rows for src/game/gen2/reach.ts, scope Normal 1-8** (BUILD-18c, 11-15: flown on stage 1-8 on t-build-18c, `FLIGHT_STAGE=1-8 ...
normal all`, table in reference/qa-reports/BUILD-18c/fly/flight-1-8-normal.txt; entered by INT-11, NOT judged yet: its plain bounces (rise ~150) sit under the bounce-teach band, BOUNCE-REUSE; the same columns as 1-7's):
1-8: single-hold 123 / 116, gap 136 / 221 / 244; 1-8: single-flick 123 / 115, gap 127 / 211 / 238; 1-8: single-tap 87 / 79, gap 77 / 162 /
183; 1-8: double-hold 208 / 201, gap 290 / 376 / 403; 1-8: double-flick 207 / 200, gap 272 / 358 / 391; 1-8: double-tap-tap 148 / 141, gap
189 / 274 / 299; 1-8: bounce 223 / 215, gap 177; 1-8: bounce-air 311 / 301, gap 334. Easy on 1-8 is easy-any.

**Rows for src/game/gen2/reach.ts, scope Normal 1-9** (BUILD-19, 11-18: flown on stage 1-9 on t-build-19, `FLIGHT_STAGE=1-9 ...
normal all`, table in reference/qa-reports/BUILD-19/fly/flight-1-9-normal.txt; entered by BUILD-19b; judged (reach.ts JUDGED normal-1-9);
within 0-1 px of 1-8's, the double flick's widest 385 for 391; the same columns as 1-7's, the bounces' gap given in all three):
1-9: single-hold 123 / 115, gap 136 / 220 / 244; 1-9: single-flick 123 / 115, gap 126 / 210 / 238; 1-9: single-tap 87 / 79, gap 77 / 161
/ 183; 1-9: double-hold 208 / 200, gap 290 / 376 / 403; 1-9: double-flick 207 / 199, gap 272 / 357 / 385; 1-9: double-tap-tap 148 / 140,
gap 189 / 274 / 299; 1-9: bounce 223 / 215, gap 177 / 177 / 177; 1-9: bounce-air 310 / 300, gap 334 / 334 / 334. Easy on 1-9 is
easy-any.

**Rows for src/game/gen2/reach.ts, scopes Normal 2-1 and Normal 2-2** (ENG-W2, 11-14: flown on stages 2-1 and 2-2 on World 2's gen2 kit,
t-eng-w2@aca656aa2, `FLIGHT_STAGE=2-1` / `2-2 ... normal all`, tables in reference/qa-reports/ENG-W2/fly-2-1.txt, fly-2-2.txt; the same
columns as 1-7's; NOT judged yet: ENG-W2 REPORT, ENGINE-WORTHY 1): 2-1: single-hold 123 / 115, gap 135 / 220 / 244; 2-1: single-flick
123 / 114, gap 126 / 210 / 238; 2-1: single-tap 87 / 79, gap 77 / 161 / 182; 2-1: double-hold 206 / 198, gap 290 / 375 / 403; 2-1:
double-flick 205 / 197, gap 271 / 357 / 384; 2-1: double-tap-tap 148 / 139, gap 189 / 274 / 299; 2-1: bounce 223 / 215, gap 177; 2-1:
bounce-air 308 / 298, gap 334. 2-2: single-hold 123 / 115, gap 135 / 219 / 244; 2-2: single-flick 123 / 114, gap 126 / 210 / 237;
2-2: single-tap 87 / 78, gap 77 / 161 / 182; 2-2: double-hold 205 / 197, gap 290 / 375 / 403; 2-2: double-flick 204 / 196, gap 271 /
357 / 384; 2-2: double-tap-tap 148 / 139, gap 189 / 274 / 299; 2-2: bounce 223 / 214, gap 177; 2-2: bounce-air 307 / 296, gap 333.

**Rows for src/game/gen2/reach.ts, scope Normal 2-3** (BUILD-23d, 11-21: flown on stage 2-3 on World 2's gen2 kit, `FLIGHT_STAGE=2-3 ... normal
all`, the table in reference/qa-reports/BUILD-23/fly-2-3.txt; the same columns as 2-4's): 2-3: single-hold 123 / 114, gap 135 / 219 / 244; 2-3: single-flick 123 / 114, gap 126 / 209 / 237; 2-3: single-tap 87 / 78, gap 77 / 161 / 182; 2-3: double-hold 204 / 195, gap 290 / 375 / 402; 2-3: double-flick 204 / 195, gap 271 / 357 / 384; 2-3: double-tap-tap 147 / 138, gap 188 / 274 / 299; 2-3: bounce 223 / 214, gap 176; 2-3: bounce-air 307 / 296, gap 333.

**Rows for src/game/gen2/reach.ts, scope Normal 2-4** (BUILD-24, 11-18: flown on stage 2-4 on World 2's gen2 kit, `FLIGHT_STAGE=2-4 ... normal
all`, the table in reference/qa-reports/BUILD-24/fly-2-4.txt; the same columns as 2-2's): 2-4: single-hold 123 / 114, gap 135 / 219 / 244; 2-4: single-flick 123 / 113, gap 125 / 209 / 237; 2-4: single-tap 87 / 78, gap 77 / 161 / 182; 2-4: double-hold 204 / 194, gap 289 / 375 / 402; 2-4: double-flick 203 / 193, gap 271 / 357 / 381; 2-4: double-tap-tap 147 / 138, gap 188 / 273 / 299; 2-4: bounce 223 / 214, gap 176; 2-4: bounce-air 306 / 294, gap 331.

**Rows for src/game/gen2/reach.ts, scope Normal 2-5** (BUILD-25c, 11-20: flown on stage 2-5 on World 2's gen2 kit, `FLIGHT_STAGE=2-5 ... normal
all`, the table in reference/qa-reports/BUILD-25/fly-2-5.txt; the same columns as 2-4's): 2-5: single-hold 123 / 114, gap 135 / 218 / 244; 2-5: single-flick 123 / 113, gap 125 / 209 / 236; 2-5: single-tap 87 / 78, gap 77 / 160 / 181; 2-5: double-hold 203 / 193, gap 287 / 372 / 400; 2-5: double-flick 202 / 192, gap 268 / 354 / 381; 2-5: double-tap-tap 147 / 137, gap 188 / 273 / 299; 2-5: bounce 223 / 214, gap 176; 2-5: bounce-air 305 / 293, gap 323.

**Rows for src/game/gen2/reach.ts, scope Normal 2-6** (ENG-26s, 11-23: flown on stage 2-6 on World 2's gen2 kit, `FLIGHT_STAGE=2-6 ... normal
all`, the table in reference/qa-reports/BUILD-26/fly-2-6.txt; the same columns as 2-5's): 2-6: single-hold 123 / 114, gap 135 / 218 / 244; 2-6: single-flick 123 / 113, gap 125 / 209 / 234; 2-6: single-tap 87 / 77, gap 77 / 160 / 181; 2-6: double-hold 203 / 193, gap 280 / 365 / 393; 2-6: double-flick 201 / 191, gap 268 / 354 / 375; 2-6: double-tap-tap 147 / 137, gap 188 / 273 / 299; 2-6: bounce 223 / 213, gap 176; 2-6: bounce-air 304 / 293, gap 323.
**Rows for src/game/gen2/reach.ts, scope Normal 2-7** (BUILD-27c, 11-23: flown on stage 2-7 on World 2's gen2 kit, `FLIGHT_STAGE=2-7 ... normal
all` on t-build-27-wip d9913b17d, the table in reference/qa-reports/BUILD-27/fly-2-7.txt; the same columns as 2-5's): 2-7: single-hold 123 / 113, gap 134 / 218 / 244; 2-7: single-flick 123 / 113, gap 125 / 209 / 234; 2-7: single-tap 87 / 77, gap 77 / 160 / 181; 2-7: double-hold 202 / 192, gap 280 / 365 / 393; 2-7: double-flick 200 / 190, gap 268 / 354 / 374; 2-7: double-tap-tap 146 / 136, gap 188 / 273 / 299; 2-7: bounce 223 / 213, gap 176; 2-7: bounce-air 303 / 292, gap 323
**Rows for src/game/gen2/reach.ts, scope Normal 2-9** (BUILD-29-j, 11-27: flown on stage 2-9 on World 2's gen2 kit, `FLIGHT_STAGE=2-9 ... normal
all` on t-build-29 1903ca7c4, the table in reference/qa-reports/BUILD-29/flown/flight-2-9-j.txt; the same columns as 2-5's; within 0-7 px of 2-7's; entered here by BUILD-29-o, the figures unchanged): 2-9: single-hold 123 / 113, gap 134 / 217 / 243; 2-9: single-flick 123 / 112, gap 125 / 208 / 234; 2-9: single-tap 87 / 77, gap 77 / 160 / 180; 2-9: double-hold 200 / 190, gap 280 / 362 / 390; 2-9: double-flick 199 / 188, gap 261 / 344 / 372; 2-9: double-tap-tap 146 / 136, gap 187 / 270 / 296; 2-9: bounce 223 / 213, gap 175; 2-9: bounce-air 302 / 290, gap 323

**Rows for src/game/gen2/reach.ts, scope Normal w3** (REL-0106, 12-03, the lead's ruling: World 3's ONE scope, every World 3 stage's row takes it): flown at the early-stage help's floor, 0 (`FLIGHT_STAGE=3-5 ... normal all` on release-0.10.6 0721eec5e, the table in reference/qa-reports/REL-0106/logs/flight-3-5-normal-0721eec5e.txt; the same columns as 2-9's). 3-1..3-4 still have help (0.167..0.042), so for them it asks a few px less than they can do (3-1's own flight, logs/flight-3-1-normal-0721eec5e.txt, within 0-10 px, never more): w3: single-hold 123 / 111, gap 133 / 215 / 242; w3: single-flick 123 / 111, gap 123 / 206 / 233; w3: single-tap 87 / 75, gap 77 / 159 / 178; w3: double-hold 196 / 184, gap 278 / 361 / 379; w3: double-flick 194 / 182, gap 260 / 343 / 370; w3: double-tap-tap 145 / 133, gap 186 / 269 / 296; w3: bounce 223 / 211, gap 174; w3: bounce-air 297 / 284, gap 322.

Cause: the second jump's help is 0.958 of 1-1's on stage 2 (`easeAssist(2)`). No lesser move gained a pixel, so every block keeps its
5 px, and the taught moves lost 1-2 px against margins of 70 px or more. So **bands.md §2 holds on 1-2 as written**, both settings
(Easy's help is full on every stage). It must be flown again from about 1-5 on. One figure does move with it: a double flick lands
a 252-262 px gap on about 70% of tries on 1-1 (bands.md §2) and no better here, so **no double gap is laid over thorns**.

## 2. The chain, flown
The rig: a floor mushroom with its edge 20 px before a lip, then 3 pillars standing in the pit, a cap at the middle of each, then a
bank. **S** is cap centre to cap centre. "Thumb held" keeps the thumb right from start to finish and never presses Jump (a child's
first try). "Steering" aims at each cap every frame.

| What | Normal | Easy | Run, table |
|---|---|---|---|
| Level caps, thumb held: every cap in turn, clean | S 195-230 | S 195-230 | (a), (b) step 0 |
| The same, from 12 different run-ups | 12 of 12 at S 195-225; 10 of 12 at 230; 0 of 12 at 235 | 12 of 12 at 195-230 | (c) |
| Level caps, steering | S 80-230 | S 80-230 | (b) |
| Past the band, thumb held | S 240-270 lands on the next pillar (no fall, pillars 120 wide); S 280 or more falls | the same | (a) |
| Each cap `step` px HIGHER, thumb held | +30: 185-220; +60: 175-210; +90: 165-200; +120: 145-180 | +30: 185-220; +60: 175-215; +90: 165-205 | (b) |
| Each cap `step` px LOWER, thumb held | -30: 205-235; -60: 210-245; -90: 220-255 | -30: 200-240; -60: 210-250 | (b) |
| The floor mushroom's place (edge 0-60 px before the lip) | no change to S | no change | (f) |
| Pillar width 70 / 120 / 160 / 200, thumb held | clean band unchanged (195-230); what changes is a miss: on a 70 px pillar a miss falls, on 120 or wider he stands on the pillar | the same | (d) |
| The exit: the bank lip past the last pillar's edge, its top over the pillar top | level: up to 170 px; +90: up to 140; +150: up to 120; +195: up to 90 | level: up to 175 | (e) |
| One nervous Jump flick in mid-chain, thumb held, S 215 | of 29 moments: 4 clean, 6 skip a cap and land on, 10 stand on a pillar, **9 fall** | 8 fall | (g) |
| The same, steering | 27 clean, 2 skip a cap, 0 fall | the same | (g) |

## 3. The bands a chain section may ask for (laid 10 px inside the flown edge)

| Piece | Easy | Normal |
|---|---|---|
| Cap to cap, level (±6 px) | S 205-220 | S 205-220 |
| Cap to cap, a step up of 24-36 px (lay S 198-206) | S 195-210 | S 195-210 |
| Cap to cap, a step up of 54-66 px | S 185-200 | S 185-200 |
| Cap to cap, a step down of 24-36 px (lay S 216-224) | S 215-225 | S 215-225 |
| A cap higher than 66 px over the last, or lower than 36 px under it | not laid (the band narrows and was flown at 3 heights only) | not laid |
| Pillar under a cap (a stump standing on the pit floor, never floating) | 150-170 wide (35-70 px of pit between pillars) | 110-130 wide (75-110 px between) |
| Caps in one chain (pillars after the floor mushroom) | 2 or 3 (2 in the stage's first chain, before a lift, and either side of an island) | 2 to 5 (2 in the first chain and before a lift) |
| The exit bank: its lip past the last pillar's edge / its top over the pillar top | 40-80 px / 0-60 px | 40-100 px / 0-90 px |
| The entry: the floor mushroom's edge before the lip | 20-60 px | 20-60 px |

**Why these.**
- S 205-220 is the middle of the thumb-held band: a child who only holds right crosses clean, and a player who steers crosses anything
  from 80 px, so nothing here asks for a new skill. The lesson of 1-1 (land on the cap, it throws you) is the whole ask.
- The pillar is wider than the cap on purpose. A miss by up to 20 px (Normal) or 40 px (Easy) lands on wood, not on thorns; from
  there one jump or a walk into the cap goes on. On Easy the pillar is as wide as a landing (3.5 body widths: WORLD-RULEBOOK §7).
  Flown at pillar widths 70, 120, 160 and 200: the clean band does not move with the width; only what a miss costs does.
- A written step may lay taller (the roll's tempo stretches a rise that is not a block, C1's TURNOVER). The stepped rows are set
  so a step written 24-30 stays clean laid anywhere from level to 60 px: S 198-206 is inside every flown band from step 0 to +60,
  and S 216-224 inside every one from 0 to -60.
- The fall is real on Normal: a Jump pressed in mid-chain with the thumb held overshoots into the pit on 9 of 29 moments. That is the
  stage's bite (STATE: "Normal's bite starts at 1-2"), and it is fair: the press is the player's, and steering saves it 29 of 29.
- 5 caps at most: at 0.75 s a bounce, 5 caps is under 4 s over the pit, inside the rule that no beat repeats to fill time.

## 4. What a section built to these bands must show (the builder's proof)
0. The worked example: `npx tsx reference/specs/sims/chainlay12.ts` lays three chain versions and their Easy twins with the engine's
   own placer (`layLocal`, exact pixel gaps by `gapPx`) and prints each S against its row: 36 lays, all in band
   (sims/out/chainlay12.txt). Cap centre to cap centre = the gap + the pillar's width; from the floor mushroom (edge 35 px before
   the lip): the gap + half the pillar + 70.
1. `FLIGHT_STAGE=1-2 npx tsx reference/specs/sims/flight.ts <setting> chain` still prints the §2 figures on the builder's head.
2. On every listed seed and both settings, each laid chain measured cap centre to cap centre and printed beside its band row.
3. Thumb-held RealPlay through each laid chain: every cap in turn, standing on the exit bank.
4. No-move check (the block rule, NODES §8.7): with the mushrooms taken away, a double jump from the entry lip does not reach the
   exit bank (the pit under a chain is 3 pillars or more: 600 px or wider, against a double's 409 at best).
