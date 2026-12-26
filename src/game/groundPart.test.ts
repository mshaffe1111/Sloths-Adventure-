/**
 * A SQUARE TAKES ITS OWN PART OF A WIDE PICTURE (ENG-LIGHT, 12-24; groundPaint.ts partFor): a bank's painted underside is one wide picture, and every square of the ground it crosses
 * drew all of it (7-2 sideways: about 20 ms a square, 80 frames of 2,052 over 50 ms; 28 with this). The part lies where the whole one had it, covers the square, and is on whole px.
 *   npx tsx --test src/game/groundPart.test.ts
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { partFor } from './groundPaint.ts';

const on = { x: -212.4, y: 905.7, w: 1301.3, h: 61.9 }, pw = Math.ceil(on.w * 3), ph = Math.ceil(on.h * 3), SQ = 188;

test('each square\'s part is on whole px of the picture, lies where the whole picture has it, and covers all of the square the picture reaches', () => {
  let seen = 0;
  for (let gx = -600; gx < 1500; gx += SQ) for (let gy = 700; gy < 1200; gy += SQ) {
    const box = { x0: gx, y0: gy, x1: gx + SQ, y1: gy + SQ }, q = partFor(box, on, pw, ph);
    const meets = box.x1 >= on.x && box.x0 <= on.x + on.w && box.y1 >= on.y && box.y0 <= on.y + on.h;
    assert.equal(!!q, meets, `the square at ${gx}, ${gy}`);
    if (!q) continue;
    seen++;
    for (const v of [q.sx, q.sy, q.sw, q.sh]) assert.equal(v, Math.round(v), 'whole px');
    assert.ok(q.sx >= 0 && q.sy >= 0 && q.sx + q.sw <= pw && q.sy + q.sh <= ph && q.sw > 0 && q.sh > 0, 'inside the picture');
    // (a px of the picture stands at the same place of the world, drawn as a part or whole)
    const at = (sx: number, sy: number) => [q.x + ((sx - q.sx) / q.sw) * q.w, q.y + ((sy - q.sy) / q.sh) * q.h], whole = (sx: number, sy: number) => [on.x + (sx / pw) * on.w, on.y + (sy / ph) * on.h];
    for (const [sx, sy] of [[q.sx, q.sy], [q.sx + q.sw, q.sy + q.sh], [q.sx + q.sw / 3, q.sy + q.sh / 2]]) { const a = at(sx, sy), b = whole(sx, sy); assert.ok(Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6, 'the same place'); }
    const e = 1e-6;
    assert.ok(q.x <= Math.max(box.x0, on.x) + e && q.x + q.w >= Math.min(box.x1, on.x + on.w) - e && q.y <= Math.max(box.y0, on.y) + e && q.y + q.h >= Math.min(box.y1, on.y + on.h) - e, 'all the square sees of it');
  }
  assert.ok(seen >= 7, `${seen} squares looked at`);
});
