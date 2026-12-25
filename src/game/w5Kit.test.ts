import test from 'node:test';
import assert from 'node:assert/strict';
import { anyCakeEaten, CAKE_KEY, loadCakes, onScreen, parseCakes, queenCakeLine, recordCake, shakyLetters, W5_TEACH } from './w5Kit.ts';
import { swapLine } from './dotLines.ts';

test("the cake record: none eaten in a new game, any cake is remembered, a damaged record is none, and the Queen's line follows it", () => {
  const m = new Map<string, string>();
  const store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
  assert.equal(anyCakeEaten(store), false);
  assert.match(queenCakeLine(false), /Nobody has ever not eaten the cake/);
  recordCake('5-2', store);
  recordCake('5-2', store);
  assert.deepEqual(loadCakes(store), { v: 1, eaten: 2, stages: ['5-2'] });
  assert.equal(anyCakeEaten(store), true);
  assert.match(queenCakeLine(true), /You ate the cake, darling\. Everyone does\./);
  m.set(CAKE_KEY, '{nope');
  assert.equal(anyCakeEaten(store), false);
  assert.equal(parseCakes(JSON.stringify({ v: 1, eaten: 3, stages: ['5-1', 'x', 9] })).stages.join(), '5-1');
  // (no storage at all: nothing breaks)
  assert.equal(anyCakeEaten(null), false);
});

test('onScreen: the whole body inside the view, and `inset` px inside every edge', () => {
  const v = { x0: 100, x1: 468, y0: 0, y1: 900 }, EDGE = 30;
  assert.ok(onScreen(v, 200, 500, 34, 22));
  assert.ok(!onScreen(v, 110, 500, 34, 22), 'half off the left edge');
  assert.ok(onScreen(v, 118, 500, 34, 22) && !onScreen(v, 118, 500, 34, 22, EDGE), 'on, but at the very edge');
  assert.ok(onScreen(v, 100 + 17 + EDGE, 500, 34, 22, EDGE));
  assert.ok(!onScreen(v, 460, 500, 34, 22, EDGE));
});

test("Meeca's letters shake the same way every time", () => {
  const a = shakyLetters('POKEY.', 3);
  assert.deepEqual(a, shakyLetters('POKEY.', 3));
  assert.notDeepEqual(a, shakyLetters('POKEY.', 4));
  assert.equal(a.map((l) => l.ch).join(''), 'POKEY.');
  for (const l of a) assert.ok(Math.abs(l.dy) <= 3 && Math.abs(l.rot) <= 0.12 && l.k > 0.9 && l.k < 1.1);
});

test('every World 5 line has its new-look words: a move tip of 8 words or fewer that names the thumb move, and the old look keeps the old', () => {
  const words = (s: string) => s.split(/\s+/).filter((t) => /[A-Za-z0-9]/.test(t)).length;
  const THUMB = /\b(slide|flick|tap|thumb)\b/i;
  for (const [k, old] of Object.entries(W5_TEACH)) {
    const sw = swapLine(old);
    assert.ok(sw && sw.text, `${k}: no new-look line`);
    if (sw.line.kind === 'move') {
      assert.ok(words(sw.text) <= 8, `${k}: ${sw.text}`);
      assert.ok(THUMB.test(sw.text), `${k} names no thumb move: ${sw.text}`);
    }
    // the old look's words name the touch move too
    if (sw.line.kind === 'move') assert.ok(THUMB.test(old), `${k} (old): ${old}`);
  }
});
