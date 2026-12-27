/** What a piece's own solid stone hides of the sky behind it (backdropOpen.ts solidBand; 7-9's halls and the great face, hallArt.ts hallHides, browArt.ts browHides): never a box that reaches into what is open. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { openBoxes, solidBand } from './backdropOpen.ts';
import { setLean } from './lean.ts';

test('the hidden band is clear of every opening, and is the largest there is', () => {
  const v = { x0: 0, x1: 1000, y0: 0, y1: 500 };
  assert.deepEqual(solidBand(v, []), v, 'nothing open: all of it');
  const win = { x0: 400, x1: 460, y0: 40, y1: 140 };
  assert.deepEqual(solidBand(v, [win]), { x0: 0, x1: 1000, y0: 140, y1: 500 }, 'under a window, from side to side');
  assert.deepEqual(solidBand(v, [{ x0: 900, x1: 2000, y0: -9, y1: 999 }]), { x0: 0, x1: 900, y0: 0, y1: 500 }, 'beside the open air, from top to foot');
  assert.equal(solidBand(v, [{ x0: -9, x1: 1009, y0: -9, y1: 509 }]), null, 'all open: none');
  let z = 7; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 400; n++) {
    const open = Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => { const x = rnd() * 1100 - 100, y = rnd() * 600 - 100; return { x0: x, x1: x + rnd() * 300, y0: y, y1: y + rnd() * 200 }; }), h = solidBand(v, open);
    if (h) for (const q of open) assert.ok(q.x0 >= h.x1 || q.x1 <= h.x0 || q.y0 >= h.y1 || q.y1 <= h.y0, 'never over an opening');
  }
});

test('a picture drawn at another size is cut by a band from side to side only in a stage drawn lean', () => {
  const q = { l: 0, r: 800, t: 300, f: 400, w: 800, h: 400 };
  assert.deepEqual(openBoxes(q, 1, 800, 400, false), [[0, 800, 0, 400]], 'every other stage as ever');
  setLean(true);
  try { assert.deepEqual(openBoxes(q, 1, 800, 400, false), [[0, 800, 0, 303]]); assert.deepEqual(openBoxes({ ...q, r: 500 }, 1, 800, 400, false), [[0, 800, 0, 400]], 'and never where two parts would meet'); } finally { setLean(false); }
});
