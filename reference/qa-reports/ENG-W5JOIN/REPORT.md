# ENG-W5JOIN: one base for every World 5 level

**STATE:** J1 joined (chairs, singing web, the light row, on 5-1's head). NEXT STEP: see "Still running"; then J2 (ENG-W5D, ENG-STEPFOOT,
ENG-LIGHT's final) as the lead sends each hash. A pushed join is never rewritten: later work is a new commit on top.

## For the level builder: what is new in J1 (rows on a `DirectLayout` beat, `src/game/direct/lay.ts`; the maker throws on a fault)
1. **Polite chairs** `chairs: [{ x0, x1, floor, at: [x, ...], id }]`: one hard floor with 110 px of bark past both ends; no soft, flag or
   spawn on it, nothing low over it; chairs 102 apart. `lane: 'left'|'right'` starts them on the road; `card` is the last chair's napkin;
   `ladder: { x, floor, say, thanks }` brings a chair to a ledge 206 to 236 up on Normal, 130 to 188 on Easy. Toys 5-60, 5-61, 5-64.
2. **Dining room** `dining: [{ kind: 'table', x0, x1, floor, tier } | { kind: 'back', x, floor, tier } | { kind: 'seat', x, floor }]`, tier 1 to 3:
   a seat needs a wooden back touching both its ends; a tier 3 piece needs a lower one beside it on each way in. Toy 5-62.
   **Cushion bounce** `cushions: [{ x, y }]`: the bloom's rules (a flag within 700 before it, or a teaching pool), never soft. Toy 5-63.
3. **Leaf pads** `pads: [{ id, at: [{ x, y, n }, ...] }]`: 2 to 6 leaves in walking order, middles 88 to 176 apart, up or down 64 at most, the
   first and last within 90 of a lip, a higher leaf never a lower note; a flag within 900 where no floor lies under. `with: true` opens one
   with the leaf before; `echo: '<id>'` plays another group backwards; `ring: { line: '<silk id>' }` sleeps till its line is pulled. 5-70, 5-72 to 5-74.
4. **Silk lines** `silkLines: [{ x, top, bottom, id }]`: hold 2.4 s (Easy 3.2), then let go: a floor within 320 under the foot, 120 from any
   liana. **The bowing spider** `bow: { x, floor }`: one a level, over quiet bark. Toys 5-71, 5-74.
5. **The light by his x** `light: [{ x: 0, mood: 'gold' }, { x: 3300, mood: 'dusk' }]` on the layout, not a beat: it arrives over the 1600 px before
   the stop (never under 1200), after 400 px of steady light. `firefly: { x, when: 'light:dusk' }` waits for it. Toy 5-80.

**J1b adds:** a line may wait on the web's moments: `says: [{ x, text, on: 'bow' }]`, `'bell'`, `'silk:<id>'` (or its number), `'pads:<id>:heard'`,
`'pads:<id>:crossed'`; a name the level does not have throws. Sat on ANY soft ground he is seen, a few threads over his lap. A leaf dips under
him, its thread lights before it opens, and its edge plucks its note once. The ladder bot manages two ladders in a stage.
**Every hand-made World 5 level** must lay at least one of the world's own things (soft bed, trolley, chair, dining piece, leaf pads, silk
line), and every one its data lays must be built and reachable: zones.test 7, w5OwnRows.test.
**Not yet possible:** a line that waits on `'light:dusk'` (told ENG-LIGHT).

## The joins
| join | commit | what |
|---|---|---|
| base | 4748d2b0ea0d069ab2913884245d1501583d68af | t-direct-51 (5-1, W5A, W5B) |
| J1.1 | b58a8fd5c44ee63c5f263b1a497dd5e45dc4c4fa | ENG-W5C 0343e473ebfb795be10674778bb329a26aab3fb1 |
| J1.2 | 1de7e1ae06bb4705e0049046c317e3ca3b6cdf03 | ENG-W5E 28b4d546554928af4fb674dc68ba72d98fbfa7a1 |
| J1.3 | 3edf6696bd92a56c6f2165b4b11c93fe2b99c6de | ENG-LIGHT bfb95700cbf1ff6fa9929fb5e1fb92e8c1fcc4e8 |
| J1 | ed98b793b91ab7a67d797207770a7cbee108ffd1 | petals.test names every bare stretch at once, the limit unchanged |
| J1b.1 | 1eb0a8f9b, fdd543220 joined after it | ENG-W5E 4ccf867352d79f4552839d787f7ec7e16f86dd72, then fdd54322099241294b291f598236ad4f4eb2ece6 |
| J1b.2 | fdc857049, a05fbaca3 joined after it | ENG-W5C 939803723da8437f7dca7fd5d2c2ccb999851de0, then a05fbaca3b13fdd042450830bbd0a7b15f3dbeb1 |
| J1b | 6429270ceaec6ba46e6978953aa89c3aeab36fab | zones.test asks for World 5's own rows (w5OwnRowsHarness.ts), planted ones red |

## Settlements (worked out first by ENG-49REDS; replayed here to the same tree f986a6a00cc636121ca169ace55ee2c106d9403b, then each read)
- w5Kit.ts W5_TEACH: 5-1's newer words for `bloom` and `trolley` kept; both lanes still had the old ones beside their new lines, which are added.
- w5Kit.ts W5Extras: `followers`, `dining`, `cushions` (W5C) and `web` (W5E): all kept.
- lay.ts Beat rows, lists and laying code: both lanes', W5C first, then W5E. `firefly` takes ENG-LIGHT's type (it adds `when`).
- lay.ts `w5Rows`: `light`, `web` and W5C's fields. W5C's filter on `blooms` (`art !== 'kit'`) kept: without it a cushion is drawn and taught as a bloom.
- engine.ts W5Host: W5C's `dust` and `thup`, W5E's `notes` and `moment`: all kept.
- dotTips.ts, w5Lines.ts, threadFixtureStage.ts: only added to; no toy id, toy word or lesson key is used twice.
- w5Play.ts: git joined it; read for order. The web's front leaves are drawn before the cards; the chairs' cards join the tables' cards.
- firsttimer.ts: the ladder skill runs before the web skill; when the ladder takes the frame, `webOn` is set false (else it stays on from an
  earlier frame). The only line neither lane wrote.
- J1b, w5Play.ts `drawSink`: the chair's sink, then the trolley's cushion, then W5C's bed sink while he sinks or is held, then W5E's leaf dip.

## The bar at J1 (code ed98b793b; counts from logs/)
| check | result |
|---|---|
| tsc; generalitycheck | EXIT 0; PASS |
| toys 5-60..5-64, 5-70..5-74, 5-80, 5-83..5-89, every cast bot, both settings, seed 1 | runs 162 bad 0 (logs/J1-gate.txt) |
| every piece end to end on one stage (tools/jointbar.ts), seeds 1-2 | runs 18 bad 0 (logs/joint.txt) |
| the 11 new toys on the real page, upright and sideways (tools/toypages.mjs) | toys 11 bad 0 errors 0, twice (logs/page-up.txt, page-side.txt; pics/) |
| unit files of both sides | 59 files: 684 pass, 1 fail (logs/J1-gate.txt) |
| picture memory (drawn, w x h x 4) | heaviest toy 216.7 MB (5-80 upright); all pieces on one stage at most about 303 MB upright by adding up (170.3 sheets + 132.5 baked); not measured on a real stage |

**OPEN FAULT, not the join's:** zones.test 7 "5-1 (normal): hand-made, lays none of World 5's kinds (web)". Green on live main, red on the base
4748d2b0e (logs/zones-main.txt, zones-base.txt). HAND_KINDS (zones.test.ts:133) knows only the old `web` zone for World 5. With the lead.

## Still running at J1's push
The lock against live main; drawcheck on 5-61, 5-62, 5-70, 5-72, 5-80; seeds 2-12 on the new toys; 239 more test files that import a touched file.

## The lock (J1 ed98b793b against live main db5991b36, 16 layouts, both settings)
builds 3264 and 3264, stages 102, unchanged 100. 5-1 moved in every part: it is the new level. 5-2 moved in `proto.hints` alone, one word: its old hint
says "A wide gap" where it said "Another wide gap", because 5-1 has no wide gap now. That came with 5-1 (4748d2b0e says the same), not with
the join, and the new 5-2 replaces it.

## The bar at J1b (code 6429270ce; logs/J1b-gate.txt)
tsc EXIT 0; generalitycheck PASS; 18 toys, every cast bot, both settings, seed 1: runs 162 bad 0; all pieces on one stage: runs 18 bad 0; unit files of both
sides: 45 files, 551 pass, 0 fail (zones.test 21 of 21 with the stricter rule). The real page on eight toys was still being shot at the push, 0 errors on
the toys done. Not run on J1b: the lock (J1's stands: J1b lays no stage anew by its diff, to be proved at J2), drawcheck, seeds 2-12.
