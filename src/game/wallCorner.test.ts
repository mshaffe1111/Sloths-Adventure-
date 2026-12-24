/**
 * OVER THE CORNER AND INTO THE CLIFF (ENG-W6HERD, 12-23). On Normal he creeps off a ledge, drops a few px with his middle just past the edge, pulls back, and walked on into the cliff
 * he had just left: the walls stopped only one who came from beside them, and he had never been beside this one. Now, with his middle outside, he gets no deeper in (physics.ts
 * noDeeper, engine.ts's wall loop). He is not pushed out, nothing holds one who moves away, and in a slot narrower than he is he gets out as ever.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { noDeeper } from './physics.ts';
import { setDifficulty } from './difficulty.ts';
import type { Platform } from './types.ts';

const G = 2000, EDGE = 1000, UP = 200;
const solid = (id: number, x: number, w: number, y = G, h = 4000): Platform => ({ id, x, y, width: w, height: h, type: 'solid' });

for (const s of ['normal', 'easy'] as const) test(`${s}: creeping off a ledge and pulling back, at any pace, any frame, off either end: never into the cliff; and he can still walk away from it`, () => {
  setDifficulty(s);
  try {
    for (const stage of ['2-1', '4-3', '5-2']) for (const d of [1, -1] as const) {
      const r = new RealPlay(stage, 1); r.bare([d > 0 ? solid(1, EDGE - 600, 600, G - UP) : solid(1, EDGE, 600, G - UP), solid(2, EDGE - 900, 1800)]);
      for (let v = 20; v <= 285; v += 15) for (let wait = 0; wait < 8; wait++) {
        r.stand(EDGE - d * 20, G - UP); r.frame({}); Object.assign(r.p, { x: EDGE - d * 2, vx: d * v });
        for (let k = 0; k < 40 && r.p.grounded; k++) { r.p.vx = d * v; r.frame({}); }
        for (let k = 0; k < wait; k++) r.frame({});
        for (let k = 0; k < 24; k++) { r.frame(d > 0 ? { left: true } : { right: true }); const past = (EDGE - r.p.x) * d; assert.ok(past < 19 || r.p.y <= G - UP + 6, `${stage}, ${v} px/s, ${wait} frames: ${past.toFixed(0)} px into the cliff, ${(r.p.y - G + UP).toFixed(0)} under its top`); }
        const x = r.p.x; if (r.p.y > G - 10) { for (let k = 0; k < 10; k++) r.frame(d > 0 ? { right: true } : { left: true }); assert.ok((r.p.x - x) * d > 30, 'and he walks away'); }
      }
    }
  } finally { setDifficulty('normal'); }
});

test('a landing on the very corner, his thumb toward it, goes as one well inside, to the pixel (in the frame he lands his feet are under the top for a moment)', () => {
  for (const s of ['normal', 'easy'] as const) for (const stage of ['1-1', '4-3']) for (const d of [1, -1] as const) {
    setDifficulty(s);
    try {
      const r = new RealPlay(stage, 1); r.bare([d > 0 ? solid(1, EDGE - 600, 600, G - UP) : solid(1, EDGE, 600, G - UP), solid(2, EDGE - 900, 1800)]);
      const goes = (x: number, up: number, vy: number) => { r.stand(EDGE - d * 300, G - UP); r.frame({}); Object.assign(r.p, { x: EDGE + d * x, y: G - UP - up, vx: 0, vy, grounded: false }); const way: number[] = []; for (let k = 0; k < 14; k++) { r.frame(d > 0 ? { left: true } : { right: true }); way.push(+((r.p.x - EDGE) * d - x).toFixed(3)); } return way; };
      for (const x of [2, 5, 8]) for (const up of [6, 12, 19]) for (const vy of [300, 500, 800]) { const a = goes(x, up, vy), b = goes(-60, up, vy); assert.ok(a.every((q, k) => Math.abs(q - b[k]) <= 1.01), `${s}, ${stage}, ${x} past, ${up} up, ${vy}: ${a} | ${b}`); }
    } finally { setDifficulty('normal'); }
  }
});

test('World 5: a little under the lip, his thumb toward it, the lip still takes him up before anything holds him', () => {
  for (const s of ['normal', 'easy'] as const) { setDifficulty(s);
    try {
      let up = 0, all = 0;
      for (const d of [1, -1] as const) {
        const r = new RealPlay('5-2', 1); r.bare([d > 0 ? solid(1, EDGE - 600, 600, G - UP) : solid(1, EDGE, 600, G - UP), solid(2, EDGE - 900, 1800)]);
        for (const x of [11, 14, 17]) for (const under of [8, 13, 16, 19]) for (const vy of [0, 60, 120]) { r.stand(EDGE + d * 200, G); r.frame({}); Object.assign(r.p, { x: EDGE + d * x, y: G - UP + under, vx: -d * 60, vy, grounded: false }); r.frame(d > 0 ? { left: true } : { right: true }); all++; if (Math.abs(r.p.y - G + UP) < 1) up++; }
      }
      assert.equal(up, all, `${s}: ${up} of ${all}`);
    } finally { setDifficulty('normal'); } }
});

test('the question itself: deeper in from either side, yes; away, standing still, his middle in it already, or a slot narrower than he is, no', () => {
  const wall = solid(1, 400, 600, G - UP), ask = (was: number, x: number, more: Platform[] = []) => noDeeper([wall, ...more], wall, was, x, G - 50, 60);
  assert.equal(ask(1008, 1000), true); assert.equal(ask(392, 399), true); assert.equal(ask(1008, 1016), false); assert.equal(ask(1008, 1008), false); assert.equal(ask(995, 985), false);
  const near = solid(2, 1024, 300, G - UP); assert.equal(ask(1012, 1004, [near]), false, 'a slot 24 px wide'); assert.equal(ask(1012, 1004, [{ ...near, broken: true }]), true); assert.equal(ask(1012, 1004, [solid(3, 1040, 300, G - UP)]), true, 'room for him');
  // (a log 28 px under its bank: a step, he walks up it, standing on it or coming down on it; 60 px under, a wall)
  const log = (under: number, broken = false): Platform => ({ id: 4, x: 990, y: G - UP + under, width: 200, height: 28, type: 'drift', broken }), at = (feet: number, l: Platform) => noDeeper([wall, l], wall, 1008, 1000, feet, 60);
  assert.equal(at(G - UP + 28, log(28)), false); assert.equal(at(G - UP + 21, log(28)), false); assert.equal(at(G - UP + 60, log(60)), true); assert.equal(at(G - UP + 28, log(28, true)), true);
});
