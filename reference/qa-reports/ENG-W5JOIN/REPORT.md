# ENG-W5JOIN: one base for every World 5 level

**STATE (12-24, 4:08 PM ET): 0.10.23 is in main as #100, `1d238af0b5f45d2620a97f084ad1aaf0f6ebb359`; GitHub's whole run on its head 27f737339 was 31 of 31, first attempt (51654729509). This lane is done and rests; nothing runs. What World 7's tree meets in it: "For World 7's join" below.**

Before that: **STATE (12-23, 1:30 AM ET, STOPPED for the night): J7.1 IS OUT: `1e98c9f6942d09bb6448e080625ad0e476ec8283`** (code; later commits on the branch are reports). Release 0.10.20 with 5-5 to 5-9 looked at again. NOT a
release, nothing goes to main. What is proven, red and not in it: "J7.1" below. NEXT WORK DAY, when Matt says so (the lead's order): 1. release 0.10.20's candidate into this tip
(it holds World 5's flag glow, 4f2bc1710), 2. ENG-W5D's b89e3d260 (floorsee, farSky), then DIRECT-57's eb2dc1b1fef39239895dedb1c43a79aff0d2a6f4 (REPORTED: w5RealReachEasy 7 cured, level57.ts only), 3. heroMidRead 5 and 7, each with one line on why its read is safe; then the reds there; the seven test files and the code no stage lays (OLD-PIECES.md); clipcheck, kbdcheck and
paintcheck; the whole suite on one head; then "To finish release B". A pushed join is never rewritten.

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
**J3 adds** (each lane's REPORT.md has every limit):
11. **What a fall costs** (every hand-made World 5 level, ENG-W5T): a drop is one heart on Normal and back on the ledge he left; his last heart is a life; Easy loses
    nothing. `fall: 'heart' | 'rest' | 'life'` on the layout, or on one beat. He is never set down on a piece, but the feast's cloths count as ground. Toy 5-97.
12. **Moon steps** (5-8, ENG-W5H): `moons: [{ x, floor, phase, steps: [{ x, y, only }] }]`, `dark` and `follow` once a level. A line may wait on 'moon:light-gone'. Toys 5-55 to 5-57.
13. **One-screen rooms** (5-9, ENG-W5H): `rooms: [{ x0, x1, top, bottom, door, out }]`, at most 440 x 460; `crowd: { x, floor }` once. A miss sets him at the door, nothing lost.
    What starts again with its room: floors, props, beds and tables by themselves; moon steps, leaves and silk, the feast, cloth, butlers and flower, steam. NOT YET: chairs.
    NOT YET in a room: a web from bark to bark (every one is refused as one he could fly over; the lead ruled a door proof instead, ENG-W5E writes it).
14. **Cookies over a real drop** `cookies: [{ ..., drop: true }]` (ENG-W5D). Toy 5-96. **The great tree** `crown`, `greatTree`, `treeArch` (5-7, ENG-W5C); a chair's `bow: false`.
15. The rail trolley's landings are kept clear, `rail: 'only'` from 720 px, its line is the lead's; the light's trunks go on up; no hole at a step's foot.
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
| J3 | f178ea8a4c33c776193cbf30ced171b918a91a51 (the code; the pushed merge holds it file for file) | STEPFOOT 5eca5adf1be1e3cb27a590ae0b99ba7c8df823b7, W5F ff6e84ff7d1d7c1217c19edb0df6b2242c9779ae, W5H 0a85191f12671539b89cf548184f012713c28b09 and 384cf5b1a9f27c3cd200f20b0947bb8abe71f650 (bots), W5C 6890597b80eb87441f769e7a57ce738baa360b00, LIGHT 7b1fc0ca6c8546758a080f2d2377579533577000, W5G 3c5c4b262eb67313fbb4c737664eabeb340274d4 and fedc9e1649d2c0833a1938f585faa331d29e492c (bots), W5D 3ad3d6aaf9472c0bf09121ff1c28f120fcefd726, W5T fce58fe587b3af1bd94003cf058de1762b84166c, cdbc8da8fe052f6fd38afab1d052fa68aa991d9f and 7bbabe64998ac602a08fced8f53918985bb578dc (picked) |
| J4 | ddcf7783df37255720f9a8f3b63ad18c10930b4e (the code) | W5E 873946f1971cc8df25827dfb063a30e43ecc364b, STEPFOOT 44e8265f7ffc69e8063dd9db368138a2d8b3f624, W5C 70dacaba3376c1e8fb5b26f9c7f6112ca13844e9, LIGHT a3bd321b89802ee379eb158e3dae2d797f0cced2, AIRREACH b56abd7d4a7e3186177b7c5505a3a4dc4004177b, BOTS2's bough and rescue patch (4f146e915), release-0.10.18's freeze d980947425313604d8d095ad8a5208c1b762943c |
| J5 | 075c25bc82223d8002013f7466be94b4e969eb26 (the code) | W5C a3fe44a68715d03f21c471fc15659aa8d5421e97; W5D 25e3524915d42448a390e8170f363914e5b8275c, 287bc080a, 8df8d3a65 (picked); W5E 80040e1a9a7dafb6f1289bc5259a3e3f0112274b; W5F 5fa70b8c88fb3cf8027d370b7b43b418d6123395; W5G 5ec24368414964d79d60ea04095bcf4c8a5206f1; W5H 222501501dc9f76c7a686ede98792cfc86b7ffa8, 85fb4c2d7, f83e307ea, 676cbf9f6 (picked); W5T 40f45f49ee6a50439a530358a889736da7033f17; LIGHT 7b8bde89168ad5b7507b2e337835122c513f2c95; STEPFOOT e29fd49decad96cd799ad046015921423869acb6; AIRREACH dcf91d15f (picked); BOTS2 700c6800a and 705bd642a (patches); LAIRDRAW bf46a49f1 (the memory alone, picked); release-0.10.18's second freeze 42186957efb178af582ff53ee19060d5d9e5502e |
| J5.1 | 92ee28f93498ea2d0b5155ce8e6e15cad86922ed (the code) | the narrow bank's own grass 2e7913a03 (STEPFOOT), W5T e60ca70f0 (a pop off soft ground sets him on a floor) |
| J5.2 | cc717e2bc3c87cec75afec90a594cdf05bf03f7c (the code) | W5E 69c409be9, 5be17b7ea, f576e62e1 (picked): a flag is progress, a liana is not wandering, the trolley's first line is said |
| J6a | 2f0f9f7c8b9fe67b17425b941a7febc84f27f9be (the code) | W5G 4cf3cf275, W5D c32405f32, W5E 052469904, BOTS2 c1c2086ae, LAIRDRAW 4334504db (picked) |
| J6 | edf699622ed17a8c368023d8de3fe1a5b0123ff6 | LIGHT 50f8f5cea; LAIRDRAW e41333b3d (ten lairs, the lead's yes); W5E f4ab007fd; W5T 7b3b4b43e, f9efd3224, bf47a6e1a; W5H 05a89b775, 0d04ee252; W5D 7e2d01fa1's search and 92f314797; AIRREACH b4c3e5fb1; W5F 4b6d10b81, 01f3adcef; STEPFOOT 06775b5be, a5e7decd5, 2f246664c, 44142d2c4; BOTS2 1-air-and-ways (with 5-9), 2-step-down; 5-5 bc057c4bb, 5-6 df8ff2315, 5-7 af2672a8e, 5-8 32f0215b3, 5-9 7808671b6 |
| J6.1 | d314d640e880c2631a4feb5b8e4e6c293256ec28 | DIRECT-55 2930ac673 (5-5's last beat, the fall proof); DIRECT-57 a6a60c8f6; DIRECT-58 d5e2ae7cb (the silent walk's proof, the lead's ruling); DIRECT-59 3f987f3f5; W5E 7dc72946a; W5F 7d55165d3, 368c3c6ca (the curls), 60ca7f818; W5T f9efd3224 and before, e3fd4808b, a781f331b; LIGHT 19936a6e3; W5G cd8fe50b1; BOTS2 c4b627aeb's 3-pit-turn-toys; the seed rows and lengths of 5-7 and 5-9 |
| J6.2 | this branch's tip | W5C line B 37936b9d6 and final line A 225d1abe9; release head 6d94bfe5b (over line A only the version, What's new, the toy world's configs, a shorter paint list); W5E 2d75b02d5; DIRECT-55 f38cba80b; W5T 6b391a862; W5D's reach search for all nine levels |
| J7 | 50bc1c35a302302ac1b4ca1afa02194c9959b901 | release 0.10.20 b55860112 (it wins on 4-9, 5-1 to 5-4 and their pieces); DIRECT-55 06acf7911; DIRECT-57 2bedc2c5d; DIRECT-59 b8dcd8d79; LAIRDRAW e73124f92 with LIGHT 953fa9228. STEPFOOT 11395e2b5: nothing, 0.10.20 holds its eleven commits |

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
- J3, fallPrice.ts and w5Feast.ts: a drop on 5-3 set him at his flag, for the feast's cloth is laid as a piece; Platform.ground marks it as the level's ground. Red before.
- J3, toy 5-96 was two toys (ENG-W5D's cookie run, ENG-W5T's fall): the fall is 5-97, and w5Joined.test refuses two toys with one id.
- J3, W5Play.roomPieces: a piece joins the rooms' list once its restartRoom touches nothing of HIS from outside the box (ENG-W5H restarts nearby rooms every frame): the
  moon, the web, the feast, the rude pieces, the steam. The chairs wait. w5Joined.test: a broken cookie and a cloth he is under, in a real room.
- J3, W5Host `say`: ENG-W5D's (by its speaker) kept, ENG-W5H's is `roomSay`. MOON_TOY is ENG-LIGHT's and ENG-W5H's name: the second is imported as BREATH_MOON_TOY.
- J3, lay.ts: ENG-W5H's faults are `faultsRm` beside ENG-W5G's `faultsR`.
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

## The bar at J3 (logs/J3-gate.txt, J3-lock.txt)
Run on d7550ee0a, then on be2394940 (two bot fixes) and f178ea8a4 (the breathing rows' one reader; the pond's test): no level row changed between them, so the lock
stands for all three. The toys ran again, whole, on be2394940, for they read the bots.
| check | result |
|---|---|
| tsc; generalitycheck | EXIT 0; PASS |
| 44 toys, every cast bot, both settings, seed 1 | runs 396 bad 0 |
| every piece end to end on one stage | runs 9 bad 0 |
| the lock against live main | builds 3264, stages 102, unchanged 100: 5-1 (the new level) and one word in 5-2's old hint, as at J2 |
| World 5's, the sound's and the makers' test files | see logs/J3-gate.txt: two files red at first, below |
| zones.test and petals.test ("4-7"), red on the old base 8b4c8a2d0 | green: that base lacks 4-7's last data commit 69ad4d9d2 |

- rowsRow.test 8 and 9 (a fall into the pond is a life): the lead ruled water is a drop too, one heart. ENG-W5T's stricter test is in (23 of 23), 'life' still tested.
- heroMidRead.test 4 was red, not on my list, found by ENG-W5T's sweep: fixed in it (7 of 7).
- **OPEN FAULT: w5Pads.test 10, "A ROOM'S DOOR IS ITS FLAG".** ENG-W5E's stand-in room meets ENG-W5H's real rows. A web in a one-screen room is refused until the next join, which
  has ENG-W5E's door proof. No level but 5-9 lays one.

### Owed at J3 (any red comes back as a commit)
The real page and drawcheck on J3's new toys (running at the push); about 510 test files that only import a touched file; seeds 2-12 on the toys.

## J4: World 5's pieces with release 0.10.18 (pushed as a base for the test link; its full bar is still running)
New for a level builder: a web may stand in a one-screen room (the maker proves the door out cannot be reached with its leaves shut); chairs start again with their room;
`carry` and `lip` chairs (toys 5-98, 5-99); the great tree at eleven storeys; no black slab at a bank's end; the web in gold light. Off World 5: everything 0.10.18 has.
Settled, both sides kept: `steer` is still when he looks at the bow OR has the kept lean off a climb's top; layDirect lays the spire, then the glide-in; a floor may be soft and may
hold its own crumble time; ledgeBack and roomPlace end the kept lean, as a respawn does. ENG-AIRREACH's first head faulted 3-9 (directLevel39.test 8 red): its final is in, green.
CHECKED on it (logs/J4-release-join.txt): tsc 0; generalitycheck PASS; 40 test files, among them every direct level's and the spire's; 4-9 by nine bots, all through; toys 5-83, 5-88, 5-97,
27 runs bad 0; 4-9, 5-88 and 5-1 on the real page, 0 errors (pics/J4-49-pond-51-upright.jpg).
NOT YET: the lock, drawcheck, buildcheck, every toy, World 5's other test files, seeds 2-12, the importing files.

## J5: what is new for a level builder
16. **Hot tea** `hot: true` on a pouring butler, and a butler over a rail `kind: 'railpour'` (toy 5-49); the view lifts so a butler or a lip chair above him is seen.
17. **The Butler speaks**: a line's `story: 'Butler'` near a butler who stands there (`trayButlers`); `after` and `unless` make a line wait to be needed; `passX` drops it once
    he is past; `figures`: somebody painted, scenery (toy 5-48). `known: ['soft']`: Dot leaves that lesson unsaid on this level.
18. **One golden door for several rooms** `sharedDoor` (5-9). **Moon steps' posts** go down to the floor or past the screen. **Mist** lies over every open drop by itself.
19. **Words**: a lesson whose thing is behind him is not said and stays untaught; a line after a fall names tea, webs or cake only where the level has them.
20. **Looks**: a bough that breaks is dry and cracked before he stands on it; World 5's high banks end in their own earth; trolleys have three low tufts, no hedge.
21. **The bots** fly the full leap where nothing easier leads on, watch a timed piece once and then go on their own count, and know the double jump from Worlds 1 to 4.
Toy numbers 5-50 to 5-99 are used up: the next go down from 5-47.

## J5: what each clash settled
- A tree's way on is by its plan (W5G), a room's by its door out (BOTS2), else the shrine's side: rudeBot.ts wayHere.
- The view's lift for a butler (W5G) and for a lip chair (W5C) is one easing, the higher top. The held thumb: W5D's second form, whole.
- Dot's lines carry the gust lane (0.10.18), the moment and the place (W5E) and the speaker (W5T), each its own field.
- w5OwnRows.test counts the tray butler and reads lists laid after w5Rows; `known` is no piece. Two undrawn World 10 pictures (spout, crate) only shared a variable's name: the variables are renamed,
  the pictures stay listed; six World 5 pictures are drawn now and are off that list.
- Reds found by joining, cured by their lanes: the full leap flew past the web, the ribbons and a table's end; the tree toys' boughs under the walk-under check; 5-73's low road had no way back up.

## J5 beside the live game on the old 5-6 and 5-8 (the lead's condition for release A)
pics/J5-old-levels-live-over-j5-upright.jpg and -sideways.jpg: same layouts; 5-6's pale hole at a step's foot is gone; 5-8's breaking bough and bounce look as live. NOT seen on
the page: Dot's three new lines after a fall and the word "bloom", which these levels say too.

## The bar at J5 (code 075c25bc8; logs/J5-gate.txt)
| check | result |
|---|---|
| the lock against live main | builds 3264, stages 102, unchanged 95. Changed: 5-1 and 5-2 (the new 5-1, one word in 5-2's old hint) and 0.10.18's 1-7, 4-9, 9-3, 9-5, 10-3, which equal that release's freeze 42186957e (160 builds) |
| 47 toys, every cast bot, both settings, seed 1 | runs 423 bad 0 |
| the same toys, seeds 2 to 12 | runs 4653 bad 1: 5-97, kid, Normal, seed 9 (time ran out; clean on J6a) |
| every piece end to end on one stage, seeds 1 to 4 | runs 36 bad 0 |
| tierBots; generality, known, art, stepfoot, endslab, endcheck | 9 of 9; PASS |
| drawcheck, 14 toys, both ways (code b052053ec) | PASS |
| 14 toys and 5-1 on the real page, both ways | errors 0 |
| validate.test cases 40 to 43 | red, INHERITED: the same four are red on live main |
| the other test files on J5, J5.1's own bar, J5.2's 266 files, buildcheck | STILL RUNNING |

## Found on ENG-W5C's line A def6823b4 (release A's head at that time)
w5RealReach.test is red for 5-2 (stops at the chair ladder, x 14390) and 5-4 (stops at the first singing web, x 3580 to 4133). The bots finish both stages (9 of 9 each).
With ENG-W5D; the test is not to be loosened.

## J6: what each clash settled
- Words and rows of a level (card, journal, clue, find's hint, Dot's lines, loading list): each level's own, never another branch's older copy. 5-7's card and journal page are
  ENG-W5E's (the lead's words), its wayside line ENG-W5C's (line B); directLevel57.test and wayside.test ask for those.
- 5-7 and 5-9 are listed in HAND_STAGES: unlisted, the loading screen took them for the old generator's (five animals fetched, World 5's props not).
- stageSheets.test: World 5 has no generated stage left, so the generator's rule is asked of 5-8's row under an id no plan names, as a climb and as a road.
- The lairs' branch holds older copies of the light's memory work: only what it adds over ENG-LAIRDRAW's bf46a49f1 went in; the light's files are ENG-LIGHT's.
- comesAndGoes.test: DIRECT-59's (leaf pads and moon steps). levelcost.ts: DIRECT-57's, the newest. realReach.ts: ENG-W5D's, which holds all three lanes' moves.
- The trolley's height rule is ENG-W5T's SIGHT.level; ENG-W5G's TROLLEY.level, the same number, is gone. generality's known list is one shorter (gen2's 5-9 row).

## The bar at J6 (code edf699622; logs/J6-gate.txt). It was stopped before its test files were through
| check | result |
|---|---|
| the lock against live main | builds 3264, stages 102, unchanged 90. Moved: 5-1 and 5-5 to 5-9 (new), the old 5-2 (its hint's word, and the note, now on 5-7), 0.10.18's five stages (equal to its freeze, 160 builds) |
| 47 toys, every cast bot, both settings, seed 1; every piece on one stage | runs 423 bad 0; runs 9 bad 0 |
| the bots on the levels, seeds 1 to 3, 27 runs each | 5-5, 5-6, 5-8: 27; 5-7: 26 (kid Normal 2, one rescue); 5-9: 26 (middle Normal 1, one rescue) |
| drawcheck, 5-1 to 5-10 and nine others, both ways | FAIL: 5-9 sideways (x 6715) shrunkOver2_5x 36.75, limit 32; toy 5-49 sideways 48.5 |
| NOT RUN | the page, seeds 2 to 12, clipcheck, buildcheck, most test files, the whole suite |

## J6.1: what was run on it (logs/J6.1-reds.txt)
- On 1b7f4d35f (without ENG-W5G's tree): 22 test files, 21 green. Cured: botsRoomSkills, leap, moonRow, softRow, bloomRow, trolleyRail, waitLine, levels, gen2's game proofs.
- On d314d640e: tsc; greatTree, lightHold, levelHolds, w5LightOnce, w5Rude 59 of 59; drawcheck of 5-9 and 5-49: 5-9 sideways still 36.75, 5-49 12.7 (it swings with the particles in the air).
- NOT RUN on J6.1: the lock, the toys, the rest of drawcheck, the bots on the levels, the page, World 5's other tests, the whole suite.

## J8: `2aefee46341bb50ef3b40d19e34e78059fab1ea7`, and the day's work on it (12-23)
**What is in it, on J7.1:** release 0.10.20's candidate, ENG-W5D's b89e3d260, DIRECT-57's eb2dc1b1f. After it on the same branch: live main ba83039a1, ENG-W5D's dc61d885f, and the four jobs below.

**What each clash settled**
- w5LightLook.ts: the wash is the release's, the sky is ENG-LIGHT's soft stamp; both draw.
- an unlit flag's gold rim is the release's; DIRECT-59's own warm light under it went, one rim and not two.

**The four jobs**
1. heroMidRead 5 and 7: each on the list with one line on why its read is right (the lead's yes).
2. The time model knows rooms (stageTime.ts TIME.roomSec 2.9): 5-9 is 129 s typical, 105 fast. The 2.9 is one level's number until a second level has rooms.
3. realPlay 8 knows a gate: a wall that the way through opens is no wall that shuts him in; two planted faults still fail.
4. The pieces no level lays, code and tests together: `a99f7d30b29ca7de56c6ea9523196f172c429527`, one commit by itself. The list: OLD-PIECES.md section 6.

**The suite on 2aefee463** (stopped at 917 of 1,099 files, when the head it judged was no longer the one to judge): red only heroMidRead (cured, job 1), w5ReachPieces 8 (below) and the old pieces' cases (gone, job 4).
**w5ReachPieces 8, open:** its planted fault bites on no level today, so the test cannot prove itself. ENG-W5D's; the lead: find the place where the rule still decides, never a softer assertion.

### Joined on the way to J9 (each with its lock against the join before it: 3,264 builds, all 102 stages, 16 layouts, both settings)
| tip | what came in | lock |
|---|---|---|
| a99f7d30b | the pieces no level lays, out | nothing moved |
| 0aaf516d3 | Dot's thirteen lines out; ENG-W5D 33b6c0d81 (floorsee's shut floors, a limb with no backdrop, a narrow top holds him: 5-2's settee) | nothing moved |
| 2ea22faa8 | ENG-BOTS2's old-leap line (the 200 recorded runs: as recorded); DIRECT-57's 5-7 dfc130951; verdicts asks 6-7 | only 5-7 |
| c0f8c3eef | ENG-BOTS2's view of Dot's flights | nothing moved |
| 6fbfa2140 | DIRECT-58's 5-8 5e2931f05 (clash in w5Play drawDrift: the moon's posts in, the old petals and spiders stay out) | only 5-8 |
| 59bb735ce | DIRECT-58's 4-9 petals 84b487c76 | only 4-9, its petals |
| 848a662a7 | DIRECT-58's 2f2e03e4e (5-8's light by the door), hand 1.1, the butlers' swings on silk aef955759 ddcdf57c0; five test files ask the played stages, 8-4 in them | nothing moved |
| 8eed7c84d | ENG-STEPFOOT's cart camera ad5a78e43 | nothing moved |
| 7d6e430a4, fe6c05859 | REL-51's strips f4dd3a127 and c6ec58682 | nothing moved |
| 07239fcd2 | DIRECT-58's 8c578a044: four moonflower pools kept (the lead's yes) | nothing moved |
| 77d355947 | DIRECT-58's d7c878a23: a leaf's thread stops at the first bough over it | only 5-7 |
| 57b6ae384, 967e46e5e | DIRECT-58's table cards 0cd7967c8; ENG-W5T's cards 2e21d3815 | nothing moved |
| 0e0e000c6 | DIRECT-58's 5-8 084647761 | only 5-8 Easy |
| 7517b6fe0 | ENG-LIGHT's a2e1a2f98 (his soft light stands on World 5; the gold rim stays elsewhere); ENG-W5T's moonflower 8380ef675; ENG-W5D's test db7a6000f; the test link's data tables in packs | only the mist and light rows of 5-5, 5-8, 5-9 |
| a7121fee4 | DIRECT-55's 5-5 c9cf80369 | only 5-5 |
| 0b0f84985 | DIRECT-57's 5-7 84b0f6a83 (clash in engine.ts drawAir: ENG-LIGHT's condition and 5-7's height, both); DIRECT-58's 5-8 75b5c4ec7; DIRECT-56's 5-6 f84703d85; DIRECT-59's 5-9 e9d030ace (clash in level59.ts: 5-9's hearts, ENG-LIGHT's crown and mist) | only 5-6, 5-7, 5-9 |
| 8e4ff59f4 | ENG-W5T's 7f9b49726: his paws hold every net (4-5's too), the great moonflower's glow | nothing moved |
| 8d5a191f1 | DIRECT-56's final 5-6 8191fab4f; DIRECT-55's last 5-5 b6da92d04; REL-51's 6f791d1d9 (no level opens on an empty sky); ENG-LIGHT's last 9f67f7f8e (the haze in banks) | only 5-5, 5-6 |
| 1a956c44b | ENG-LIGHT's last eafc49b6a: haze among the treetops at 5-5's dusk end | (drawing only: in the next row's lock) |
| be148ce58 | DIRECT-59's 5-9 93a2cdec8 | only 5-9 |
| J9-candidate | TIME.roomSec 2.9 to 1.6, measured again on 5-9's new rooms by its written method (the lead's yes; REL-52's twelve seeds: smallest 1.69); DIRECT-57's last 5-7 6c4083996; DIRECT-59's last c8078d32a (report only) | see "J9-candidate" below |

w3Tower.test.ts gave no verdict in 55 minutes in a trial share: slow, not stuck. Live main's own CI ran the same cases green on 12-23 in 34.5 minutes (run 51320866558, job "test (5)"). share.sh now gives a file started early what is left of the two hours.
It was then run alone on 0b0f84985: 13 of 13 green, 37.5 minutes.
envW2.test.ts did not end once (12-23, all its cases passed, cut off at 280 s on a full machine); nine runs since ended green in 15 to 20 s. Seen once.

### J9-candidate: `b3ffceed29c9c09981a25990b4f984b90b637ae2` (12:22 PM ET, a DRY RUN: it may find, it proves nothing)
Last hashes on it: 5-5 b6da92d04, 5-6 8191fab4f, 5-7 6c4083996, 5-8 75b5c4ec7, 5-9 209f1759e; ENG-LIGHT eafc49b6a, REL-51 6f791d1d9, ENG-W5T 7f9b49726. Lock against the join before it: only 5-7.
On top of it, for the head that ships: 5-9's petal e6cc73106; ENG-W5D's 67bbc3753 (w5ReachPieces: 'note' has a toy of its own, 5-7's chair sits him down now).
Share 2 began at 12:30, not 12:22: this machine's disk was full of its own old share trees and share.sh hid git's reason. The cure (it prints the reason and the disk; and sharesplit can set a file alone) waits as after-B-share-tools.patch: nothing goes into the head without the lead's word.

**The dry run, 1,108 files on b3ffceed2** (share 1 REL-52, 2 this lane, 3 ENG-W5T, 4 REL-51) and what it found:
| red | cause | cure |
|---|---|---|
| artUse 1 | eight pictures of w5-props.webp no level draws (cakeTier, cocoonHanging, cocoonHangingTorn, cupcake, wrappedArmchair2, wrappedChair, wrappedChair2, wrappedCup) | OPEN: waits for Matt's own yes; on no known list |
| w5ReachPieces 5 'note' | 5-7's chair sits him down by itself now, so the plant had lost its example | ENG-W5D 67bbc3753: a toy of its own |
| labelSafe 3 | 5-9's door calls only once he has sat | DIRECT-59 6744ad4ae: quiet before, calls after, proved |
| roomLines 3, 3b | the test stood at an old place of 5-9 and knew no line that may pass a door | ENG-W5T 42ee15427: the place from the level's data; exactly one line may stay, by its words |
| (no test: READ-2 on the page) the light stuck in 5-7 and 5-6 | two lights that share one painting: the finished one let go, every frame, the copies the coming one waited for (REL-51's 6f791d1d9 made it wait) | REL-51 9f86d4d5d, with tools/perf/risecheck.mjs; sky57/ here |

On the candidate: drawcheck 58 of 58, clipcheck, kbdcheck PASS (DIRECT-58). lights.cjs on 750a77914: all nine levels upright, 5-5, 5-6, 5-7, 5-9 sideways, the light drawn is the light asked for.

### The head that ships (0.10.21)
On the candidate: the petal e6cc73106, the five cures above, DIRECT-57's limbs de8d3d15d, REL-52's version and What's New (0ec6953af). Its hash, checks and the full run are in the message to the lead and in the next commit of this report.
The full run: five shares (shares/share-1.txt to share-5.txt, w3Tower alone).
Cut as 852382d716d0e8028e383bc7c2d853fd9595ce81. Lock: against the candidate only 5-9's petal; against live 0.10.20 eleven stages (5-1 to 5-9, 2-8, 4-9), 91 the same. Test page: 417 files of 480, main script 5.27 MB.
Two gates failed on it, on lists of their own and nothing in the game: paintcheck still listed 173 cured faults of the rolled 5-5 (48), 5-7 (66) and 5-9 (59), no breach in any of its three parts;
coveragecheck still listed the ten beats whose pieces a99f7d30b took out (this lane's miss: only the pieces' code and tests were looked through for their names, not reference/design). Both lists are shorter now
(tools/engine/paintcheck.known.json, reference/design/meter-coverage.json); no other file moved.
The plan of the full run had left out seven of CI's gates: coveragecheck, roadmapcheck, timecheck, greencheck, slotcheck, the seed lists, the rolled units. By the lead's word CI itself proves them, on this commit
(candidate.yml runs the whole set on a t- branch); the five shares by hand go on beside it.

**THE HEAD THAT SHIPS: `bdaed9ed4564bb327565a753442e2fab9ffb48d4`.** Over d9f4d8650: reports, and the eight pictures of World 5's prop sheet that no level draws (cakeTier, cocoonHanging,
cocoonHangingTorn, cupcake, wrappedArmchair2, wrappedChair, wrappedChair2, wrappedCup), out by Matt's "Yes", typed in this lane's chat, 6:53 PM ET 12-23. They are blanked in the sheet's alpha and off
the frames, the catalog and the inventory. Left over, named: a little of their colour data stays in the file, unseen, until the sheet is packed again.
| check on bdaed9ed4 | by | result |
|---|---|---|
| CI, everything, first attempt ([run 51469868033](https://github.com/mshaffe1111/Sloths-Adventure-/actions/runs/51469868033)) | GitHub | 31 of 31 jobs green, artUse 1 with them |
| the sheet's kept pixels, old against new | this lane | 0 of 2,740,970 differ; in Chromium too, none outside the eight |
| lock against bdbf0bdde | this lane | nothing moved |
| the store build | REL-52 (REPORTED) | PASS |

Before the pictures the head was `d9f4d86501a1b1b388415d2a08f3b6daf543b54f` (over 852382d71 only the two lists and this report); the table below is on it and on 852382d71. Later commits on this branch are reports, never the head.
| check | on | by | result |
|---|---|---|---|
| the whole suite, five shares (shares/j9-852382d71/) | 852382d71 | REL-52, this lane, ENG-W5T, REL-51, DIRECT-56 | 1,108 of 1,108 files, 1,107 green, 7,807 cases; RED: artUse 1, the eight pictures, waits for Matt |
| CI, everything (run 51411429661) | d9f4d8650 | GitHub | 30 of 31 jobs green; test (4) red, 1,384 of 1,385: artUse 1 alone |
| lock | 852382d71 | this lane | against the candidate one petal of 5-9; against live 11 stages of 102 |
| drawcheck, clipcheck, kbdcheck | 852382d71 | DIRECT-58 | 58 of 58, PASS (83 known), PASS |
| paintcheck, three parts | 852382d71 | ENG-W6MUD, ENG-W6TIDE, ENG-W6HERD | 0 breaches in 6,514 builds; failed on 173 cured entries only, off in the head |
| bots, seeds 1 to 12, both settings | 852382d71 | ENG-W6BASKET, ENG-W6LIGHTS, ENG-W6STROKE | 5-5, 5-7, 5-8 108 of 108; 5-6 107 (child, Normal, seed 10, x 1,672: ruled before); 5-9 107 (middle, Normal, seed 9, x 9,883: ruled the bot by the lead, 12-23, room14/) |
| 200 calibration runs | d9f4d8650 | this lane | 9 of 9, every run as recorded |
| the test page | 852382d71 | this lane | 417 files of 480, opens on 5-9 with no errors |

Looked at besides: ENG-W6MUD's vines that top out inside wood (5-4, 5-7 Easy, 5-9): climbed on the page with UP held, eleven of eleven end standing on the bough, the vine tucked in under it; no fault.

## 0.10.23, the head that ships: `dec7e1748ffbed84557a5cdd97123515daed6b4f` and this report on top (12-24)
On main 406ed7d66 (0.10.22). The six cures of 12-23 (next section), and since then:
| what | from | here |
|---|---|---|
| a jump pressed as 4-9's look down comes home is kept, stepTravel's rule (red 2 of 8 before) | this lane, by the lead's order | 001a8badc |
| 6-6's root bars, by the text of f4ac8d878, five checksums the same | ENG-W6A | 796efc58f |
| 26 sounds play their own recordings, not the log knock; Worlds 5 and 6 keep the soft click by name | ENG-W5T 0b19bd52e, 57dfac7e1, a5ca599bd | 29286a4ea, 07a58a919, e689f7012 |
| the steering hand's thumb is never dead | ENG-W6LIGHTS d820fc7a4 | 6c5682b17 |
| Continue after the last life opens at once, not after 20 s | DIRECT-65 2425fede9 | d4944a24e |
| each release's APK has a name of its own (44 were called app-debug.apk; the lead: saved and worked on Matt's phone under a new name) | this lane, by the lead's order | a4d5e81b8 |
| the map's card and its sideways view, eight commits as one; Matt's yes, told by the lead | ENG-W6MUD edb231457 | 8f7029bf8 |
| 6-7: a plank beside the first raft, where he stood between two walls for good | DIRECT-64 1d175cce9 | 8580d551e |
| that plank from wall to wall: walking left off it he was in the same hole | ENG-W6A 7b221fdea | dec7e1748 |

Clashes: spire.ts's and lookDownPiece.ts's import lines in engine.ts, both kept whole; What's New holds eight lines, so the slide's line went for the map's and the two thumb lines are one.
Found on the way and cured: pieceSounds.test.ts stood in src/game/pieces, where no workflow looks (90e328300); the card check asked for a line of Flicker's on 4-3, where he is not (c4c19a319).
| check | on | result |
|---|---|---|
| lock against 0.10.22 | dec7e1748 | 3,264 builds, 102 stages; moved: 6-6 (the root bars' mark) and 6-7 (one plank, the ids after it), seen platform by platform |
| touched tests | 001a8badc; e689f7012 to 2b926e525 | 205 of 205 files; 30 of 30 |
| the 94 every-level files | 001a8badc | 94 of 94; levels.test.ts again on dec7e1748: 15 of 15; finds.test.ts: green |
| the ten long files | e689f7012 | 10 of 10, darkBots with them |
| the tests that read a whole folder | a4d5e81b8 | 26 of 27; stageQuality, cut there by a 10-minute limit, 26 of 26 cases on dec7e1748 |
| draw check | e689f7012; 6-7 on dec7e1748 | 58 of 58, and 6-6, 4-9; 2 of 2 |
| 6-7's own tests; off the plank both ways on the page, Normal and Easy, both ways up (w0.10.23/walk67.cjs.txt) | dec7e1748 | 16 of 16; 4 of 4, and 0 of 4 on 389eae43c |
| clip check, keyboard | d4fc64c1b | PASS (46 known, 83 before); PASS |
| build, chunk, art, known, green, generality, coverage | d4fc64c1b | PASS |
| slot check, 3,264 builds | dec7e1748 | 0 slots |
| the map on the page | d4fc64c1b | mapnames, six sizes: 0 of 112 names cut; mapside at 568, 667, 844: clean. With 48 px off both sides 568 x 320 alone is not (ten small finds; the lead: ships) |
| two thumbs on the page | 2b926e525, 1-1 and 6-3 | he steers right every time; a flick was lost in 3 of 128 checks, and without the cure in 4 of 56: older. CORRECTED 12-24: it IS the gesture code (ENG-W6LIGHTS f9b0b61c4, World 7): with Jump Help off a slow flick whose thumb stays on the glass did nothing; my timing test counted a jump that came only at the lift. And the row "the other lifts" lifted no finger on the page; restingThumb.test.ts holds it |
| a thumb on every card | c4c19a319 | screen, both ways up: 109 of 109 each; pad: 100 of 100 each |
| Continue on the page | 2b926e525 | 1-3 and in 1-10's fight: open at 1.1 s, gone at 2.0 |
| NOT run here | | paintcheck, roadmapcheck, timecheck, the seed lists, the rolled units, the level bots: GitHub runs all but the last |

**What slipped:** 389eae43c went up for GitHub's run (51649258357, cancelled) with the short plank, on which levels.test.ts 1 and 12 are red. I had put the 94 every-level files last and started the run before they had spoken; touched.ts names only
direct imports; the slot check was from before the plank. FROM NOW ON, whenever a level's file changes, before any push for a run: levels.test.ts whole, slotcheck, the level's own tests, the lock, its draw check. touched.ts now names levels.test.ts and finds.test.ts for every src/game/direct/level*.ts and lay.ts.

### For World 7's join (tried 12-24 on t-eng-w6a f81d17fbb, not kept; 14 files clash)
World 7's side whole: PadController.tsx, padControl.ts, audio.ts, sfxRec.ts and its test, bossOverPad, lookPanel (one of the two same tests), pieceSounds, w7SlideEnd, and engine.ts but for one name.
By hand: engine.ts's import from physics.ts wants `inWall` too (3-9's bat); worldsData.ts keeps `world.lair?.description ??` with main's shorter words, "Wait for the warning, then hit back."; clipknown.json is main's (its list is the
shorter, and World 7 only took one off); cardThumb.mjs is main's CARDS. So settled: types, generality, knowncheck and 28 test files green.

For after: the strike under the title after Continue in 1-10; the boss's name over the lives upright; the right thumb's rest (READ-1: 12 of 8,086 orders); the map on 568 px with a wide notch and on 320 px upright.

## 0.10.23, cures of the live game: `824de44d353eccd875ab1b1b5f9226caedddb977` (12-23)
0.10.21 went live as #98 (main e5ffee51b). On it: World 6's third head 9cbaa5b56 (0.10.22), then six cures, then the number and its What's New (the lead's yes to all five lines).
| cure | from | here |
|---|---|---|
| a boss fight's floor stands clear over the buttons | ENG-STEPFOOT 3d66aa099 | db26d90bb |
| a thumb put down on a card of words still steers; the slow phone's OK is 44 px | ENG-W6MUD 37cefe3e6, da47568dd | dbbc5e8d8, 0c1fd86ca |
| the landing help never sets him into a wall | ENG-W6HERD 11eb0efa3 | 17a08cc63 |
| 7-4's slide ends in daylight | ENG-LIGHT 2ee140597 | 5147024a7 |
| the words over him in 4-9's tower | DIRECT-64 213193bd9 | 3a03fdc21 |
| 3-9's bat never pushes him into the gate | DIRECT-68 f4f3bb66c | 36c7ee635 |

Clashes, each settled so both work: engine.ts's import line from physics.ts, twice (pushTo, setInWall, inWall: all kept); drawPopups, World 6's (no words in a travel look; words that keep off a thing) and DIRECT-64's (words seen
round the spire): both kept, and a thing kept off is taken as far round as its word (`round`, 0 on a flat stage).
| check | on | result |
|---|---|---|
| lock against World 6's 082041f6f | 824de44d3 | 3,264 builds, 102 stages, nothing moved |
| touched tests, the short ones; every-level tests | 824de44d3 | 204 of 204 files; 94 of 94 |
| the ten long touched files | 824de44d3 | 9 green; darkBots NOT FINISHED, stopped at 11:55 PM by the clock after some 25 minutes, no red seen |
| types, generality | 36c7ee635, types 824de44d3 | PASS |
| build, chunkcheck, artcheck, knowncheck | 3a03fdc21 | PASS |
| draw check, clip check | 3a03fdc21 (after it: no drawing code, only the bat's push, the number, the text) | 58 of 58; PASS (83 known) |
| NOT run | | GitHub's whole run, paintcheck, kbdcheck, the bots on the levels |

Open: World 6's final head under it and the checks again; ENG-W6HERD's ledge corner (442a8ea44 has a fault in 2-1, a new hash comes); ENG-STEPFOOT's second half; stepPanelLook losing a jump; the map card (edb231457)
only on Matt's yes, with a sixth line; then GitHub's run, on the lead's word.

### After B
heroMidRead's gate for every file, its three cured; after-B-share-tools.patch; touched.ts learns the tests that go over every level; stageQuality judges laid levels; ENG-BOTS2's four patches (71e2d97ac, w5/j8); ENG-W5D's two tools as files, not a merge, from t-eng-w5d 562aab8399adc41a1a59e879b3920b08f42488bf (tools/perf/floorsee.mjs, tools/perf/floorsee.page.js, tools/engine/heldUp.ts, tools/engine/heldcheck.ts, src/game/heldUp.test.ts; in place of 5f7347fd6 and 49e3056a5); a second row for stageTimeRooms (REL-52); 5-9 room 14: the lily or the door's lip a little nearer (a child went round for up to 87 s, DIRECT-59); What's New: a softer word than "never opens on an empty sky" (READ-2); ENG-BOTS2's bot that turns back in the air there; 5-7: "Warm steam! Open your leaf and ride it." comes back at the three swinging leaves, the steam behind him (the lead).

What slipped, and the cure: 5-5's c9cf80369 turned wayside.test 1 and 5 red, and 5-7's and 5-9's first hashes turned fallEnds 1 and flowerReach 5 red, each after I had pushed the join. I had run only the levels' own tests by name; and tools/team/touched.ts lists direct imports only, so a test that goes over every level is not on it when a level changes. Since 8d5a191f1 each join runs, before the push: the short touched files, the short files that read a whole folder, and the 94 short files that go over every level.

## J7.1: `1e98c9f6942d09bb6448e080625ad0e476ec8283`
**What is in it, on J7:** 5-5 0ea1d80d5, 5-6 507304ec2, 5-7 3f1e67360, 5-8 8b650b261, 5-9 8eefa1f70; ENG-W5D's df3418c8e (no card over a live danger) and 46afd8456 (the door's words); ENG-LIGHT's
36a81ecbe; REL-51's c3918fa2f with e3d276853 (the change of light, one strip at a time); ENG-LAIRDRAW's f6bf2c2d0; and this lane's medals, 2-8's flags, the 25 test files and the cures below.

**What each clash settled**
- scenery.ts, 5-5's light and 5-7's: ENG-LIGHT's file, which holds DIRECT-55's cure word for word and his own fade.
- w5MoonLook.ts, a moon step's post, 5-8's and 5-9's: with ground under it, 5-8's rooted tree; with none, 5-9's stump hung on silk where rooms lie stacked, and else down into the dark as it was.
- stripInkData.ts measured again (202 strips): REL-51 ships each strip's first painted row as data, and 5-7 brought new strips.
- registry.ts: 5-6 stood before 4-9 in the levels' list since an earlier join of mine (helpAt.test 3); now in its place.
- tools/gen2/curate.ts: the toy world keeps its own height and the way it runs; it took them from 5-7, now a tower (curate.test 5).

| check | on | result |
|---|---|---|
| tsc | 1e98c9f69 | PASS |
| generality, build, chunkcheck, artcheck, knowncheck | c9460dc33 (after it only 5-8's level file changed) | PASS |
| the lock against 0.10.20 | c9460dc33 | 3264 builds, 102 stages. Moved: 5-5 to 5-9; 2-8 (flags; Easy's hearts); 5-1 to 5-4 `helpAt` and 5-2's collectibles, accepted by the lead on J7. Nothing else |
| drawcheck 5-1, 5-5 to 5-9, 2-8, both ways up | 1e98c9f69 | PASS, 14 of 14 |
| reach search, 5-1 to 5-9 | Normal c9460dc33; Easy the same, 5-8's last change perhaps in it | Normal 10 of 10. Easy 9 of 10: 5-7, a 12 px slab (x 2060 to 2072, y 2700) level with the floor beside it that he walks over and never stands on; shrine and pickups reached. DIRECT-57 is told |
| five bots, seeds 1 to 3 (the expert Normal only) | 1e98c9f69 | 5-5, 5-6, 5-8, 5-9: 27 of 27. 5-7: 26 of 27 (kid, Normal, seed 1: fell back 3 times at x 1,568, lifted once, finished) |
| 5-6's lines (linesSaid.ts, not the page) | c9460dc33 | all come up but the last, "That was the rudest thing you've ever said."; DIRECT-56 saw it on the page (REPORTED) |
| the whole suite, STOPPED at 1:29 AM by the clock | files run between 12:32 and 1:29 AM on 9d73d7cff, 77028dd40 or 1e98c9f69, not all on one head | of 1,098 files: 858 green (6,199 cases), 9 red (named below), 5 cut off by their time limit (heldBots, stageQuality, vineSelfSwing, w1Overhang, w5ReachPieces), 224 not run, all of them the generator's (gen2/); w5RealReach and its Easy are the row above. Every file: logs/j7.1/suite.txt |
| NOT run | | clipcheck, kbdcheck, paintcheck; no frame time of this lane's |

**Red, by name:** w5RealReachEasy 7 (above); stageQuality's time test (5-9 at 68 s, the model; last seen on 7d381621b, cut off on J7.1); heroMidRead 5 and 7 (two lists kept by name: ENG-W5T changed a listed line of engine.ts, ENG-W5E's
linesSaid.ts is a caller not listed; the lead's yes is needed to list them); realPlay 8 (the 4-8 pit, the test's number); the 12 old-piece cases (w5Fair 9, w5Lips 4, w5Order 4, w5Play 2, w5QA5 1 and 4,
w5QA6 11, w5SpiderView 1 to 5).
**5-7's frame time** 1.95x and 1.73x of 4-3 (REPORTED by DIRECT-57, before its limbs were made lighter): in J7.1 for the look only, not to go out before it is under the bar (the lead).
**Not in J7.1:** World 5's flag glow (it is in 0.10.20's candidate, 4f2bc1710: the next join).

**Looked at** (pics/J7.1-asked.png, J7.1-moon-steps.png): 5-9's butlers stand on DIRECT-56's limb on vines and its tables have legs, the same pieces as 5-6's; 5-7's climb and 5-5's trunk climb stand right. 5-6 and 5-8
lay no plain climb.

## J7
What each clash settled: level49, 51, 53 and 54 are 0.10.20's files whole (so ENG-W5E's later places for lines in 5-3 and 5-4, be5dba3ce and 2d75b02d5, are NOT in); level52 is release B's (a heart and two
petals where Pell's note was, the note being 5-7's). The light: 0.10.20's moods for the mist and its early fetch, with 5-7's light by height; the level's sets are named by how its light goes. The old
builders' table asks the levels' registry through direct/laidLevel.ts: my import of it (J6.2) made a ring of modules that threw in w5Pads.test.
| check | on | result |
|---|---|---|
| tsc, generality, build, chunkcheck | 50bc1c35a | PASS |
| the lock against 0.10.20, both built the same evening | 850452439; 224 builds again on 50bc1c35a, the same | 3264 builds, 102 stages, 93 the same. Moved: 5-5 to 5-9; 5-1 to 5-4 by one number (Dot says the move at the 2nd put-back, W5E c3dd55c28); 5-2 by the heart and petals. Asked of the lead |
| the levels' own tests | 850452439 | 4-9 and 5-1 to 5-9 green |
| the reach search, Normal and Easy, 5-1 to 5-9 | 850452439 | 10 of 10 and 10 of 10 (logs/j7/s-w5RealReach*.txt) |
| drawcheck, the whole set | 50bc1c35a | PASS, 600 s (logs/j7/draw.txt); 1-10's lair and 5-9 with it |
| the toys: bots, and opened on the page both ways | 50bc1c35a | 423 runs, 0 bad; 8 page toys, 0 bad, 0 errors, each way |
| five bots, seeds 1 to 3 (the expert plays Normal only) | 50bc1c35a | 5-5 to 5-8: 27 of 27 each. **5-9: 24 of 27.** All reach the shrine; three stood stuck 20 s and were rescued: x 3,527 to 3,541 Normal (twice), x 6,121 Easy. Told DIRECT-59 |
| World 5's test files | 1d1b60fc8 | 555 pass, 12 red: the ones named in OLD-PIECES.md section 2, none new |
| easyMode 4 | 50bc1c35a | RED: Easy flags with no heart on 5-5 and 5-9; DIRECT-55 and 59 have pushed cures |
| **reds J7 went out with and I had not named** | 50bc1c35a | flagSpan 1 and groundwork 4 (my ring cure took the hand-laid levels from them; cured c92a086a3); perchBody, perchFooting, perchVine, 4 cases (my small copies; cured 75fe01d5e); stageQuality "one species" (a sample with no World 5 left). Two were found by DIRECT-59 and 56. ROOT CAUSE: I ran the files I picked, not the suite. FROM NOW ON: the whole suite before a base is handed out |
| clipcheck | 21ef24994 | PASS (83 known), 667 s |
| the lock, the tip against J7 | 53bbec5d6 | 3264 builds: 2-8 alone moved (Normal: its flags; Easy: its flags and the hearts by them) |
| NOT run on J7 | | kbdcheck, paintcheck, Worlds 1 to 4 and 6 to 10 beyond the lock and drawcheck; the whole suite is running on 75fe01d5e |

**The medals (e3ecf5f2e, 1d1b60fc8), by the lead's order.** What tempts him is read off the level's own rows (src/game/w5Tempt.ts): one he came right by and left is a "no". Measured, 108 bot plays
(logs/medal-counts.txt): one play of World 5 on Normal gives 23 to 30 treats left alone and 3 to 4 orchid flowers of about 8. Cake Dodger 10/40/120 as it was; Orchid Catcher 3/15/40 on a NEW counter
(`roadOrchids`), the old petals kept and read by no medal, the saved ids unchanged (orchids_25, _150, _500). Not One Crumb reads all of World 5; a slipped stage comes off the record by a clean clear, and
the medal's page names it (pics/medal-page-upright.png, medal-page-sideways.png). Tests: w5Tempt 9 of 9, with two saves written by 0.10.19's own code. badges.test: the one-stage test reads its orchid
number off the laid stages (the lead's yes); the counters test was GIVEN the new counter as one more input, what it asks is the same.

**2-8's flags (d12060a0a), by the lead's order.** All 16 layouts had 2 to 5 stretches over 2,300 px, the longest 3,630. easyMode.ts capFlagSpans, the pass that already caps every hand-built stage at
4,000, is asked once more for 2-8 with 2,290 (1,990 before the shrine) and only its banks to stand on, last of all, so nothing else moves. No bot plays 2-8 to the end on any tree (sealed door).
Rough, named: on layout 1 a heart hangs in front of the flag at x 9,299 until he takes it; layout 10 has two flags 456 px apart. pics/2-8-new-flags.png.

**8-4 as played is dark from its first step** (safeStart.test asked with a page): for World 8's rebuild.

## J6.2: made here
- **5-9's draw breach CURED:** a bough, and a puff or spark, is drawn from a small copy near its drawn size (frameCopy.ts, its test 4 of 4), not from the full picture. Sideways at x 6715: 36.75
  shrunk pictures a frame before, 11.75 now, limit 32 untouched; toy 5-49: 48.5 before, 4 now. Looked at in 5-9 and 1-1 before and after, sideways: the same. The first bough of a size makes its copy
  in play (two or three a stage); not timed on a phone.
- **The old builders' table** (protoStage.ts buildProtoStage) hands over the level laid by hand where it has no plan left, or throws; it gave 5-1 to 5-4, 4-7 and 4-8 as empty stages and tests passed
  on them. 4-1 to 4-6 and 4-9 still get their OLD plan there: ENG-AIRREACH's job. tools/inspect/stages.ts lists the laid level.
- **Tests of World 5's old pieces** (soft chairs, cakes, tray butlers, threads, awake spiders, closing orchids, the silk line) are asked on the garden toy, since NO stage lays them: w5FindHarness.ts.
- 5-4's "Did you hear that?" was laid twice by my join of ENG-W5E's line; the old place is out (directLevel54 12 of 12).

## J6.2: what was run
Green: types, generality, w5RealReach (Normal and Easy, 5-1 to 5-9), w5ReachPieces, directLevel51 to 59, finds, findsPlaced, levels, fallEnds, stageSheets, levelHolds, roomLines, dotGuide, dotLines, wayside,
artDress, bankCull, comesAndGoes, dotTips, flagSpan, flowerReach, forgive, builtOnArcs, medalStats, dotStuckHelp, w5Teach. Drawcheck of 5-9, 5-49, 5-76 and 4-9 both ways.
NOT RUN on J6.2: the lock, the toys, the bots on the levels, the rest of drawcheck, the page, 35 of the 47 test files that ask the old table, the whole suite.

| red on J6.2 | what | owner |
|---|---|---|
| petals 3 | 5-5 2,960 px bare from x 14,843 (cured in DIRECT-55 06acf7911de03af7e3d3d66ec7e15041847ea83d, REPORTED, came after the stop); 5-9 3,700 px from 3,090 (cured in DIRECT-59 b8dcd8d79, not to be taken till they have proved it) | DIRECT-55, DIRECT-59 |
| easyMode 4 | Easy, flags with no heart: 5-5 at 650, 4350, 9335, 17570, 19123; 5-9 at all ten | DIRECT-55, DIRECT-59, or the lead's exception |
| stageQuality 1 (REPORTED) | 5-9 reads 68 s, wants 125: the estimate knows no waits in a room; DIRECT-59's plays take 135 to 245 s | stageTime.ts, no owner |
| w5Play 2, w5Order 4 | no cake on open floor on the garden toy | a cake toy, no owner |
| w5QA5 1 and 4, w5QA6 11, w5Fair 9, w5Lips 4, w5SpiderView 1 to 5 | they played the old 5-5 and 5-7 and need their own spot on the toy, or go with the old pieces' code | no owner; the lead: does that code go? |
| drawcheck 1-10 | 561 pictures a frame upright, 419 sideways, limit 400 (ropeArt.ts:113). The same without this lane's cures; NOT asked of live main | ENG-LAIRDRAW |

Seen on 5-9's still, not looked into: "Touch the door!" lies dim behind the progress bar, sideways.

## To finish release B
1. TAKE when its owner says it is proved: DIRECT-55 06acf7911 (5-5's petals, ready; it is on 4cda5837c), ENG-STEPFOOT
   11395e2b55359f670850524040b2dddb2cb87625 (pace and pillars, final, REPORTED accepted by the lead; 11 commits on d271f7b46; it REPLACES 7c8c8ed31, which is not to be taken; it touches
   protoArt.ts, as this lane's bough copy does), DIRECT-59 b8dcd8d79 or newer, ENG-LAIRDRAW
   e73124f92e969a2ac867d4e959b82315a185a767 (5-8's frame, REPORTED passing; by this hash, never that branch's tip; it holds ENG-LIGHT's 953fa9228, but not their later e267efbe9, whose tests are
   not run; it came after the stop), DIRECT-57's, ENG-W5D's iced cakes (b7677a477, f1529bcc2; the lead has not said yes to the cakes here).
2. CURE the reds in the table above.
3. LOOK at every level the way the lead now asks of World 5's drawing.
4. PROVE the joined head: lock, toys seeds 1 to 12, all of World 5 in drawcheck both ways, ENG-LAIRDRAW's frame time on 5-7 and 5-8, the page, then REL-50's whole suite.
