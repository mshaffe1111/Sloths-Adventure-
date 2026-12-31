/**
 * HE IS THE SHAPE HE IS PAINTED. The squeeze of a landing (engine.ts "Squash on landing") belongs to the step he comes down on, and runs out. It was set anew on every
 * step he stood on a floor, so he stood and ran 11 % too wide and 11 % too low in every level (ENG-W6HERD found it).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';

const off = (p: { squashX: number; squashY: number }) => Math.max(Math.abs(p.squashX - 1), Math.abs(p.squashY - 1));

for (const id of ['1-1', '4-3', '9-3']) {
  test(`${id}: standing and running he is his painted shape; a landing squeezes him, and it is gone within half a second`, () => {
    const r = new RealPlay(id, 1);
    for (let i = 0; i < 30; i++) r.frame({});
    for (let i = 0; i < 10; i++) { r.frame({}); assert.ok(r.p.grounded && off(r.p) < 0.01, `standing: ${r.p.squashX} x ${r.p.squashY}`); }
    for (let i = 0; i < 10; i++) { r.frame({ right: true }); assert.ok(r.p.grounded && off(r.p) < 0.01, `running: ${r.p.squashX} x ${r.p.squashY}`); }
    r.frame({ jump: true, press: true });
    let n = 0; while (!r.p.grounded && n++ < 90) r.frame({});
    assert.ok(r.p.grounded && r.p.squashX > 1.1 && r.p.squashY < 0.9, `as he lands: ${r.p.squashX} x ${r.p.squashY}`);
    for (let i = 0; i < 15; i++) r.frame({});
    assert.ok(r.p.grounded && off(r.p) < 0.01, `half a second on: ${r.p.squashX} x ${r.p.squashY}`);
  });
}
