# DIRECT-38: 3-8 "Throw the Light", the whole level as data

**Read and plan 12:57 PM; GO 2:13 PM; final head pushed 6:20 PM; this report 6:21 PM (12-11, ET, from `date`).** Budget 2 h from GO (to
4:13 PM). The level's geometry was final at 27cf7712e (3:49 PM, **96 min against my 2 h**). From there to 6:20 PM the final waited on three
engine fixes the level surfaced (ENG-HUSH: the hidden lines; ENG-BEADLINE: the hold line, the firefly fallback, the time model;
t-eng-tests), two rounds of the lead's words for the opening, and their page proof: **247 min GO to final** (past the lead's 3 h line, each
step on the lead's rulings). Cost: **$52.39** (get_session, 6:20 PM).
**Final head 8c84a38fee6149911ecddf30d2151f0c1154443b** (code = 6559dd54f0aaeaa9e7af97d245696a0f937f7ca8; the final commit adds logs only).
Every claim is CHECKED by me on the head its log names, unless it says REPORTED.

## The level (src/game/direct/level38.ts; one bead room, the lead's ruling 1)
One glow-bead from the drip to the last gate: 17,240 px wide, 2,290 px of climb, world 3,200 tall. 26 light-only ledges, 3 cradles.
| beat | x | what he does |
|---|---|---|
| 1 lights out | 0-1500 | the dark from 500; an eye pair far back (1000); the drip (1250); Dot's start line; the hold card at the pickup |
| 2 set it down | 1500-3000 | the cradle card; cradle 1 on flat moss (the bead SET in it latches it), its gate lifts, the bead rolls home |
| 3 toss up | 3000-3700 | the cliff 280 up: a toss onto the ledge on its face, a double jump, a toss onto the shelf |
| 4 throw forward | 3700-9500 | the soft dip (one ledge); pit A (two ledges); pit B (one); pit D the rising pit (three ledges 50 up, the far shelf at their height); pit J the climb over the pit (two tosses up hung ledges over a deadly pit, a throw across) |
| 5 breather | 9500-10950 | a heart; the book (w3_book) by a fern; a soft dip whose ledge lies under an eye pair: a bead there sends it away; "Did... the dark just blink?" |
| 6 the twist | 10950-13290 | pit C 400 px, deadly; the cradle on a rock island in it: only a throw from the lip reaches it; a ledge the latched glow keeps lit; the island 120; the gate; the second toss stair; pit E (three ledges) on the high shelf |
| 7 the shaft | 13290-14030 | 8 ledges (3-82's: rise 140, step 150, w 140), the painted shaft behind; two eye pairs leave as ledges 3 and 5 light; Dot's line and Pokey's |
| 8 the top | 14030-16490 | pit H the long ledge (300 wide, carried along); pit F (a toss up onto a ledge hung over it, a throw across); cradle 3, its gate (the way on) |
| 9 out | 16490-17240 | Pokey's line; the shrine 16940 |
Flags 1500 3200 4600 6200 7840 9400 10920 12390 13900 14200 15700 (1,500-1,900 px of path each, a climb counted); Easy a heart by each.
**The words** (the lead's, each one row in dotLinesData.ts, held in directLevel38.test.ts and read by beadLine.test from the row). The
opening is five short cards (the lead's rulings 5:11 and 6:06 PM, after the page trace showed opening cards late): the start line; the hold
card "Ooh, warm! Put it down. Let it look." (the room's hold tip); the cradle card "Heavy enough to hold a door. Unlike me."; "Throw it up!
It knows the way."; "Toss it over first. Then we follow the light." Then the blink, the shaft's two, the out line; the miss line on the
room's `roll` tip (ENG-38B). **Text rows:** stagePlan 3-8 'Throw the Light' (sprint); way.3-8 Pokey "It goes the speed it goes. So do I."
(the lead's words: first person, 4.5 s+); journal 3-8 (the lead's words); w3_book's hint (the lead's words); the clue 'Something Still' kept.
**Cut, by ruling:** the look-down line (25-look-down: nothing lit below); the petal stair (no job, a bot trap); pit G (the bead bot has
no throw down onto a ledge under the lip: engine line's list).

## The bar (counts lines copied from the logs in logs/)
- **tsc:** 0 (every head). **registrycheck 3-8:** "a hand-made level, its sheets registered" (logs/registrycheck-3-8.txt).
- **validateStage 3-8, rooms ON:** [] both settings, nothing held (ENG-38C's bead-room gap rule and cradle check merged).
- **beadCheck:** every ledge has a toss or throw landing on it, lit, both settings (layDirect runs it; the room test holds it).
- **The final test files** on 6559dd54f's words (logs/tests-final.txt): dotLines + directLevel38 + beadLine + levels + stageQuality +
  thread: `# tests 85` `# pass 85` `# fail 0`; directLevel38 "bots to the shrine: 10/10; the quickest 149.9 s". thread.test's LAYS map
  holds 3-8 (eyes only). beadLine.test reads the hold words from the row (the lead's ruling): planted isStoryRow=false RED, restored GREEN.
- **Geometry since the castBots run:** only words changed; sha1 of the built stage less its lines, both settings, unchanged from 27cf7712e
  to 6559dd54f: normal 3a12cdd07e9d, easy 7e58524679f8 (the lead's proof standing in for castBots).
- **castBots 3-8 seeds 1-40 both settings** on 27cf7712e (logs/castBots-3-8.txt, rows in -rows.jsonl):
  - `kid    normal PASS 40/40; under the floor 0; time median 159 s (min 149.6); hits 0 lives 5 (water 5)`
  - `kid    easy   PASS 40/40; under the floor 0; time median 162.2 s (min 156.3); hits 0 lives 0 (none)`
  - `adult  normal PASS 40/40; under the floor 0; time median 148.9 s (min 145.7); hits 0 lives 0 (none)`
  - `adult  easy   PASS 40/40; under the floor 0; time median 155.4 s (min 152); hits 0 lives 0 (none)`
  - `child  normal PASS 39/40; under the floor 0; time median 374.8 s (min 341.5); hits 0 lives 2 (water 2)` (fail 1: rescued x1, seed 35)
  - `child  easy   PASS 40/40; under the floor 0; time median 278.2 s (min 255.3); hits 0 lives 4 (water 4)`
  - `middle normal PASS 40/40; under the floor 0; time median 194.5 s (min 186.2); hits 0 lives 0 (none)`
  - `middle easy   PASS 40/40; under the floor 0; time median 192.7 s (min 181.9); hits 0 lives 0 (none)`
  - `expert normal PASS 40/40; under the floor 0; time median 173.4 s (min 167.5); hits 0 lives 0 (none)`
  - Quick median (kid and adult) about 157 s; no run under 2:00 (min 145.7). **The one rescue:** child Normal seed 35 at x 13329, in the
    shaft (the 3-82 toy's numbers), retraced: shrine 390.7 s, rescueXs [13329]. **Pit C:** no rescue in any tier; cradle=3 in every
    passing run; the kid's lives there fell from 66 to 5 (Normal) and 34 to 0 (Easy) when the island went from 80 to 120 wide.
- **Planted skill-off FAILS:** `3-8, skill OFF (planted): 9 bot/setting lines FAIL` (seeds 1-2, every line 0/2; logs/planted-off.txt).
  **Put-pasts 0:** `3-8, skill on: 0 bot/setting lines FAIL; put-pasts 0` (seeds 1-3, all 9 lines 3/3; logs/putpast-on.txt; probes/planted38.ts).
- **seedlist --check:** not run: "no listed stage 3-8" (a direct level has one fixed layout; accepted by the lead 3:06 PM).
- **paintcheck 3-8 --known:** PASS, 0 known ids seen; the old 3-8's 9 ids came OFF paintcheck.known.json (shrink-only); knowncheck PASS.
- **The lock vs the base** (the head minus 3-8's files): `lock: 101/102 stages unchanged`; only 3-8 moved, intended (logs/lock-check.txt).
- **drawcheck 3-8 alone:** PASS both ways (note: shrunkOver2_5x 3.00, reported only: World 3's ground plants and props, and the glow-bead
  drawn tiny at the drip: ENG-38A's known 0.25/frame).
- **The whole unit suite (REPORTED partial):** twice stopped by the tool's background limit (30 min, then 2 h) on older heads: on fb6e5be0e,
  2,952 results, 2,950 ok; not ok #932 = directLevel38's bot test on that old head (green on the final, above) and #2800 = a known TODO
  (R-165.312). The full set runs once at the release.
- **The lines on the real page** (logs/traces-6559dd54f/, REL-1211's pagebot, the lead's trace.py): 4/4 `BAR PASS`: adult Normal upright
  fresh/loff to the shrine in 150.3/149.7 s, kid Easy sideways fresh/loff in 164.8/164.8 s; 0 lives, 0 hits, 0 rescues, cradle=3, 0 page
  errors. The hold card at 6.0-6.1 s (x1378-1422; the drip 1250); no firefly line; "Throw it up!" at x3225-3311, before the cliff (3400);
  "Toss it over first." lag 262-427; the blink at x10870-10945; all 8 laid lines ok. The page probe (probes/lines38.mjs): every laid line
  seen once ENG-HUSH was in (the blink is out of the probe's reach: it stands him in soft2's dip; the trace shows it); the 3-6 control all seen.

## Stills (stills/, 89, Normal and Easy, 390x844 and 844x390, 2x JPEG; no page errors; logs/shoot38.txt)
01 lights out, 02 the drip, 03 carried dim, 04-06 cradle 1 and its gate, 07-08 a toss up, 09-10 a throw forward, 11-13 a miss rolling
home, 14 pit D, 14b-d pit J's two tosses, 15-17 the eyes watching and leaving, 18-20 pit C's throw and the island cradle latching,
21 pit E, 22-24 the shaft from below, mid-climb, near the top, 25 the look-down spot (nothing lit: the line cut), 26 pit F, 27 cradle 3,
28 the out line, 29 the card. **Rough, named:** the first gate draws as 3-6's round fern-door stone (ENG-38B's gate look in a bead room,
accepted by the lead); 12 (a miss rolling home): the bead is below in the pit, off the upright frame for a moment; the stills tool
places him by hand, so the card's 0:17 is not a play time.

## Petals (reopened 7:02 PM: release CI failed petals.test 'spread out', "3-8: 16780 px from 160")
- Fix, data only (level38.ts `X.petals` + one line in layout()): 19 rows of 1-3, 170 apart, 40 petals on both settings, main floors
  only; none over a pit, a soft dip or a bead-only ledge; clear of flags, hearts, cradles, gates and the drip; no petal-free stretch over
  ~1,500 px; one on the breather (9,650) and a row on the shrine shelf (16,450). Words and geometry unchanged.
- Bar (logs/petals/): tsc 0; petals.test + directLevel38 + stageQuality + levels + finds + findsPlaced + dotLines 73/73; validateStage []
  rooms on and pickupCheck 0, both settings; registrycheck 3-8 clean; drawcheck 3-8 PASS; castBots 3-8 seeds 1-12 both settings: every
  line PASS 12/12, under the floor 0, every run to the shrine (adult Normal median 148.6 s, kid Easy 161.9 s, child Normal 377.3 s).
- Stills 30-petals-start and 31-petals-breather, upright and sideways: the petals glow and read in the dark; no page errors.
- Not run: the whole unit suite (over 2 h on this box; past the 50-min stop). CI runs it on this head.

## Known (the lead's ruling 4:26 PM)
- **child Normal, seed 35, x 13329, in the shaft: "the puzzle \"beads\", the way on is 117 px up"; rescues 1; end shrine (390.7 s).**
  1 of 80 child runs. The shaft is the 3-82 piece's proven numbers (rise 140, step 150, w 140); the level keeps the piece as proven. The
  shaft's step for the youngest tier is on the lead's next list for the engine line.

## Found, not mine
- dotGuide.ts roomMaySay hushed every laid line inside a puzzle room, and 3-8 is one bead room: none of its lines showed on the page
  (RealPlay's played test was green). The page probe proved it (3-6 control all seen). ENG-HUSH fixes it in the engine.
- levelCheck's dark-gap rule did not know the bead's light (27 gaps): ENG-38C.
- stageDrawKeys counted every backdrop as the grotto sheet: ENG-38B follow-up.
- The bead bot: no throw into a cradle across a gap (ENG-38B follow-up); no throw down onto a ledge under the lip (pit G cut; on the list).
- pagebot dropped every bead tap (REL-1211 fixed its copy; used here).
- The hold line was never shown at the pickup and the engine's firefly fallback played in 3-8's dark; the time model could not see bead
  throws (stageQuality 91 s): ENG-BEADLINE.
- beadLine.test pinned 3-8's old hold words as a literal: it reads the row now (the lead's ruling, my one test-file change).

## Learned
- A check that reads the engine's says (RealPlay) is not the page: run a page probe on the lines the day they are laid.
- Lay against the bead bot's reach first: it plays level, rising and up throws; it never throws down or carries down a step. A step he
  can double-jump without the bead strands the bead under him (a bead under him never rolls home).
- Time comes from throw cycles, about 3 s each; a light-only ledge costs one id, so ask for the id cap before the level grows.
- Dot's cards queue about 1.2 s + 0.32 s a word apart: count the opening's cards against the floor between their things before laying
  them (five cards in 3,200 px came out late until the words were cut).
- Read every time from `date` and paste every hash from git: I sent the lead three wrong hashes and one wrong time.
