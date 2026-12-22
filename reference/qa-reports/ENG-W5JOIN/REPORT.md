# ENG-W5JOIN: one base for every World 5 level

**STATE:** J1, J1b, J2, J3a (for 5-6, quick checks) and J3b (for 5-4) are pushed. NEXT STEP: J3 at about 12:30, one bar for all of it: ENG-W5H's
final, ENG-W5F ff6e84ff7, ENG-W5T, ENG-W5E, ENG-W5D, ENG-LIGHT finals, ENG-STEPFOOT 5eca5adf1 (never its tip), with seeds 2-12 and the importing test files
still owed on J2 run once there. A pushed join is never rewritten: later work is a new commit on top.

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
**J2 adds** (each lane's own guide has every limit: reference/qa-reports/ENG-W5D, ENG-W5F, ENG-LIGHT REPORT.md):
6. **The feast at bug size** (5-3): `cloths`, `cubes`, `cream` (soft), `jellies`, `cookies`, `cookieDrops` (LET IT BREAK), `beetles`, `sniffs`, `ribbons`, `icing`,
   `farTable`. Toys 5-65 to 5-69.
7. **Orchid posts, teapot steam, basket rows** (5-5): `posts: [{ x, floor }]` (`wilted: true` sleeps till he plants one), `steam: [{ x, floor, top }]`
   (`breath` breathes it), `basketRows: [{ from, baskets, to }]`. Lines may wait on 'orchid:taken', ':taken2', ':kept', ':planted', ':carried'. Toys 5-75 to 5-79.
8. **More light** (ENG-LIGHT): moods lamps, hall, evening, moon and candles beside gold and dusk; `lights: [{ kind: 'lamp' | 'lantern' | 'candle', x, floor, up }]`
   on a level with a `light` row; a line may wait on `'light:dusk'` and every mood of the level's own row. Toys 5-80, 5-90 to 5-92, 5-94.
**J3a adds** 10. **Under the table and the camp** (5-6, 5-7; reference/qa-reports/ENG-W5G/REPORT.md): `cloths: [{ x0, x1, floor, id, low }]` (a long cloth he creeps
   under; `{ x0, x1, y, cake }` is still the feast's ground), `butlers2` (pour, cup), `thirsty`, `tugs`, `tagPots`, `sleepers`; a trolley's `rail` over one gap: it
   waits at his bank and drives him over. Toys 5-50 to 5-54. And a shy orchid may carry `opens` (it pops open there). Toy 5-86.
9. The stricter zones rule counts these too: cream, jelly bridges, cookies, cookie drops, beetles, posts, steam, baskets.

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
| J2.1 | in the merge of J2's line | ENG-W5D 622946220890ce0832b7b7c42477e14644eba531 (code f4422f2f7) |
| J2.2 | the same | ENG-W5F 2e82b3801a5ef36ef81dbc9b2723d607ff270cb1 |
| J2.3 | the same | ENG-LIGHT 02a8a4433, then a302010df1827b869db1b5fa387a9a7944b6574a (the sun behind the world) |
| J2.4 | the same | ENG-W5C 32188c068fdfb87306a15f6cdabf662ec649d8e3 (thin floors, still chairs) |
| J2.5 | the same | ENG-W5T 8e8812e18ddc89a38d76f10c6cff177b10128d85 (a parked trolley sets out when he first sees it) |
| J2.6 | the same | ENG-W5E's one commit 46e2c988df97a6f07805388bb02267c4dce38feb (cherry-picked: the web's thread without gradients) |
| J2 | a4f85d3e939e217753cafb6a0f5342d657600bab | the merge of the line above; its source is the checked head aacb281fe's, file for file |
| J3a | 171596f32e4074e7c21e275d0addafe1b67f4ac7 | ENG-W5G 096de8c0ca37cf262fc014a00d5040f4f4fbcd40, ENG-W5T e9d618b0425cd7ecd85b7faf879bfa0ca4359b4b |
| J3b | fe7c41758de6caaea83abfb47ecbab3a37f586eb | ENG-W5E 5557ea647d9bef222bb319b081c058f894a8f34a (the bow is watched, the quiet place, a shut web cannot be flown over, tempo.silent), for 5-4 |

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
- J2, lay.ts: the feast's faults, then the posts' laying (last, so a wilted post is never taken for a flag by the web or the feast); all three lanes' rows.
- J2, lay.ts moments: the posts' names are one line in MOMENT_NAMERS; the light's follow the Set (they come from the layout, not a beat).
- J2, w5Play.ts and engine.ts: ENG-W5E and ENG-LIGHT had each added the same `moment` hook; one is kept.
- J2, w5Play.ts: W5D's feast front is drawn, then W5C's seat front and lap threads; W5D's call to the deleted silk wrap (drawSilkOnPokey) is dropped.
- J2, firsttimer.ts: ladder, web, W5D's drop, W5F's posts and steam, then the nets.
- J2, lay.ts stopAtFloor (ENG-W5C's rule: blocks stop at a thin floor): the feast's cubes, cream, beetles and sniff cakes walled off the road under a thin
  floor (he stopped at x 951); they have rows in that call now. w5Joined.test: red before, green after, both settings.
- J3a, lay.ts `cloths`: ENG-W5D and ENG-W5G gave one name to two things. Both stand, told apart by `y` (ground) and `floor` (a long cloth): groundCloths, longCloths.
- J3a, w5Trolley.test 8: ENG-W5T's line said a rail trolley keeps its own clock; the lead's ruling (it waits for its guest, ENG-W5G) replaced that. The line now
  asks that being seen changes nothing on a rail and that it never leaves without him; planted, it goes red.
- J3a, engine.ts w5Controls: the feast's sniff holds him first; else ENG-W5G's cloth and pour read his thumb.
- J3a, w5Play.ts `drawSink`: ENG-W5G's rail dip is added on the trolley's seat and off it.
- J3a, firsttimer.ts: the rude skill runs after the posts', before the nets; its fall rule keeps ENG-W5E's `webOn`.
- J3b, engine.ts w5Controls: ENG-W5E's look at the bow is read first, then ENG-W5D's sniff, then ENG-W5G's cloth and pour.
- J2, lay.ts `checkpoints` takes the stage's own type (W5F: a post is a checkpoint).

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

## The bar at J2
| check | on | result |
|---|---|---|
| tsc | a4f85d3e9 | EXIT 0 |
| 30 toys (every lane's), every cast bot, both settings, seed 1 | d76fa79ae | runs 288 bad 0 (logs/J2-gate-d76fa79ae.txt) |
| unit files of every joined side | d76fa79ae | 61 files, 802 pass, 0 fail |
| the lock against live main | d76fa79ae | builds 3264, stages 102, unchanged 100: 5-1 (the new level) and one word in 5-2's old hint (logs/J2-lock.txt) |
| the trolley's, the web's and World 5's own-rows tests; toy 5-83 seeds 1-3; all pieces on one stage | aacb281fe | 117 pass 0 fail; runs 27 bad 0; runs 9 bad 0 |
aacb281fe is d76fa79ae plus ENG-LIGHT a302010df (draws only), ENG-W5T and ENG-W5E's gradient fix (draws only).

### Still running at J2's push (any red comes back as a commit)
On aacb281fe: World 5's eleven stages of the lock again, the real page on 16 toys, drawcheck on ten toys, 12 drawing test files, generalitycheck. Owed after
them: seeds 2-12, and the test files that import a touched file, the gen2 bot files among them.

## Picture memory: how it is measured, so another lane can repeat it
`TOYPAGES_N=12 node reference/qa-reports/ENG-W5JOIN/tools/toypages.mjs <out dir> <stage or toy id> <free port> upright 2` (about 3 minutes; run nothing else
heavy; `git worktree` of the head to measure, `node_modules` linked). The real page in Chromium at 390x844, 2x; he is stood at 12 places along the level.
- DRAWN: every picture passed to drawImage on the level, once each, width x height x 4. Baked canvases of places far behind count too, so it is a ceiling.
- HELD: a WeakRef is kept to every picture ever drawn since the page opened; at each place the collector is run three times (`--expose-gc`), and what is still
  alive is added up. The most over the 12 places is printed with its x, split into sheets and baked, the 26 largest named. It counts the menus'
  pictures too ("before any stage" says how much). It does not count pictures loaded but never drawn, nor the graphics card's own copies.

| upright, 12 places | drawn: sheets + baked | HELD at most | held: sheets / baked |
|---|---|---|---|
| 5-4 draft 0891ed9e2 | 105.5 + 180.8 = 286 MB | 632 MB | 423.7 (87) / 208.4 (181) |
| 4-8 on live main | 137.9 + 164.6 = 302 MB | 460 MB | 372.2 (104) / 87.6 (116) |
| 1-1 on live main | 116.7 + 149.4 = 266 MB | 439 MB | logs/memory/1-1-upright.txt |
One run each. What 5-4 keeps and 4-8 does not (logs/memory/): both light sets' strips (w5 and w5dusk1, near, mid and far) and 120 MB more of baked canvases. Why they
stay is not looked into here (the lead gave it to ENG-LAIRDRAW). Both levels hold World 1's three backdrop strips, from the menus.
**Not a fair start:** before the level opened, 5-4's page already held 134 MB and 4-8's 41 MB, so part of the 172 MB between them is the menus and when each run left
them. Compare a before and an after the same way, more than once. On J2's code, upright, toys with no light row held 513 to 571 MB and the two light-row toys measured
(5-80, 5-90) 679 and 682 MB, one page playing them one after another.

## The bar at J3b (code d78d3e572, its source is the pushed one file for file; logs/J3b-gate.txt, J3b-lock.txt)
tsc EXIT 0; the web's five toys seeds 1-2, 5-68, 5-50 and all pieces on one stage: bad 0; every sound test and the touched tests: one red; the lock against live main: 102
stages, 100 unchanged, the same two as J2. **OPEN FAULT:** src/audio/sfxGame.test.ts 3, the trolley's 'roll' is not among the puzzle sounds. Green on live main, red since
ENG-W5B's trolley (0f4e989e0), so on J1 and J2 too, where the sound tests had not been run. With ENG-W5T. Not run on J3b: the real page, drawcheck, seeds 3-12.
