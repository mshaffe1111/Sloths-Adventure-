/** World 6's thin floors, cut from the painted deck (w6Deck.ts): never stretched, and never twins in a row */
import test from 'node:test';
import assert from 'node:assert/strict';
import { DECK, deckCut, type DeckCut } from './w6Deck.ts';

const ends = (c: DeckCut) => c.ends.join();
test('its three lengths are the floor, whole px of the paint, none stretched and none shorter than nothing', () => {
  for (let width = 40; width <= 1200; width += 7) for (const x of [0, 311, 9042]) {
    const c = deckCut({ x, y: 1200, width }), all = Math.round((width + DECK.over * 2) * DECK.k);
    assert.equal(c.wide[0] + c.wide[1] + c.wide[2], all, `${width} px`);
    assert.ok(c.wide.every((n) => Number.isInteger(n) && n >= 0) && c.wide[0] <= DECK.snap && c.wide[2] <= DECK.snap);
    assert.ok(c.from >= DECK.run[0] && c.from < DECK.run[1]);
    if (c.ends[0] && c.ends[1]) assert.ok(c.wide[1] >= 60, 'two snapped ends only with a run between');
  }
});
test('a row of floors, short or long, wherever it lies: none has the ends of either of its two neighbours, and all the ways turn up', () => {
  const seen = new Set<string>();
  for (const width of [100, 130, 160, 340, 890]) for (let x0 = 0; x0 < 20000; x0 += 777) {
    const row: DeckCut[] = [];
    for (let i = 0; i < 8; i++) { const c = deckCut({ x: x0 + i * (width + 150), y: 1300 + (i % 3) * 40, width }, [...row].reverse()); for (const q of row.slice(-2)) assert.notEqual(ends(c), ends(q), `${width} px, floor ${i} of the row at ${x0}`); row.push(c); seen.add(`${width > 200} ${ends(c)}`); }
  }
  assert.equal(seen.size, 7, [...seen].join(' | '));
});
test('the same floor in the same place is cut the same', () => assert.deepEqual(deckCut({ x: 640, y: 900, width: 200 }), deckCut({ x: 640, y: 900, width: 200 })));
