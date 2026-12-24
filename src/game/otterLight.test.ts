/** HIS LANTERN'S LIGHT ON THE OTTER WHO LOOKS (basketArt.ts lightOtter, ENG-LIGHT, the lead 12-23): warm, on the lamp's side, no outline, and only while the lamp is lit. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LIT_LAMP, lightOtter } from './basketArt.ts';

const N = 256;
/** a dark otter-sized shape, with a pale chest */
const shape = () => {
  const d = new Uint8ClampedArray(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot((x - 128) / 40, (y - 160) / 80) < 1) d.set(Math.hypot((x - 128) / 14, (y - 160) / 30) < 1 ? [186, 176, 168, 255] : [64, 50, 48, 255], (y * N + x) * 4);
  return d;
};
const at = (d: Uint8ClampedArray, x: number, y: number) => [...d.slice((y * N + x) * 4, (y * N + x) * 4 + 4)];
const sum = (c: number[]) => c[0] + c[1] + c[2];

test('the light lies on the lamp\'s side, warm, and thins away down him: no line round him', () => {
  for (const pose of ['ears', 'look'] as const) for (const side of [-1, 1] as const) {
    const was = shape(), d = shape();
    lightOtter(d, pose, side);
    const up = 128 - 26, near = side > 0 ? 128 + 26 : up, far = side > 0 ? up : 128 + 26;
    assert.ok(sum(at(d, near, 100)) > sum(at(d, far, 100)) + 12, `${pose} ${side}: the lamp's side ${at(d, near, 100)} is the lighter, ${at(d, far, 100)}`);
    const c = at(d, near, 100), w = at(was, near, 100);
    assert.ok(c[0] - w[0] > c[2] - w[2], 'warm');
    // (his edge by his feet, and the one away from the lamp, are his own still: no outline)
    assert.ok(sum(at(d, 128, 238)) - sum(at(was, 128, 238)) < 40, `${pose} ${side}: his foot is not ringed`);
    assert.deepEqual(at(d, 4, 4), [0, 0, 0, 0], 'nothing beside him');
    for (let i = 3; i < d.length; i += 4) assert.equal(d[i], was[i], 'his shape is his own');
  }
});

test('his pale chest is not burnt out', () => {
  const d = shape();
  lightOtter(d, 'look', 1);
  assert.ok(Math.max(...at(d, 128, 150).slice(0, 3)) < 240, `${at(d, 128, 150)}`);
  assert.ok(LIT_LAMP.reach < N, 'the light ends on him');
});

test('only the one whose lamp is lit, in the two poses he has then', () => {
  const p = fs.readFileSync(new URL('./pieces/basketPiece.ts', import.meta.url), 'utf8');
  assert.equal((p.match(/putOtter\([^\n;]*, out\);/g) ?? []).length, 2);
  assert.match(p, /putOtter\(ctx, 'ears', [^;]*, out\);/);
  assert.match(p, /putOtter\(ctx, 'look', [^;]*, out\);/);
});
