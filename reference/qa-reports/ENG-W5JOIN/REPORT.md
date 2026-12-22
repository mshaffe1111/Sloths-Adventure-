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

**Not yet possible:** a line that waits on the web's or the light's moments (`says: [{ on: 'bow' }]`, `'pads:<id>:crossed'`, `'light:dusk'`): the
maker throws. Told ENG-W5E and ENG-LIGHT; their fix comes in a later join.

## The joins
| join | commit | what |
|---|---|---|
| base | 4748d2b0ea0d069ab2913884245d1501583d68af | t-direct-51 (5-1, W5A, W5B) |
| J1.1 | b58a8fd5c44ee63c5f263b1a497dd5e45dc4c4fa | ENG-W5C 0343e473ebfb795be10674778bb329a26aab3fb1 |
| J1.2 | 1de7e1ae06bb4705e0049046c317e3ca3b6cdf03 | ENG-W5E 28b4d546554928af4fb674dc68ba72d98fbfa7a1 |
| J1.3 | 3edf6696bd92a56c6f2165b4b11c93fe2b99c6de | ENG-LIGHT bfb95700cbf1ff6fa9929fb5e1fb92e8c1fcc4e8 |
| J1 | ed98b793b91ab7a67d797207770a7cbee108ffd1 | petals.test names every bare stretch at once, the limit unchanged |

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
