/** WHERE EACH PART OF THE STICK INSECT IS (stickPose.ts; ENG-W9FIRE): three pairs, a foot that has hold does not slide, three always have hold; in fear it sinks, and never with him on it or hanging from it */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts';
import { STICK } from './stickInsect.ts';
import { POSE, stickPose } from './stickPose.ts';

const at = (gone: number, fear = 0, up = 112, long = 380) => stickPose(1000 + gone, 1000 + gone + long, 760, () => 760 - up, gone, STICK.stride, fear);
test('at rest: three pairs, near and far, their hips in its body, every foot on the bough, every knee between them; the far ones come first, for they are drawn behind it; the same after every whole step', () => {
  for (const long of [350, 380, 424]) for (const up of [112, 250]) for (const fear of [0, 1]) for (const k of [0, 1, 7]) {
    const q = at(k * STICK.stride, fear, up, long), x0 = 1000 + k * STICK.stride; assert.equal(q.legs.length, 6); assert.deepEqual(q.legs.map((l) => l.far), [true, true, true, false, false, false]); assert.deepEqual(q.legs.map((l) => l.pair), [0, 1, 2, 0, 1, 2]);
    for (const l of q.legs) { assert.ok(l.hip[0] > x0 + 40 && l.hip[0] < x0 + long - 20, `${l.hip[0] - x0}`); assert.ok(l.hip[1] > 760 && l.hip[1] < 798); assert.ok(Math.abs(l.foot[1] - (760 - up)) < 0.01 && l.up < 0.01); assert.ok(l.knee[1] < l.hip[1] - 15 && l.knee[1] > l.foot[1] + 30, `knee ${l.knee[1]}`); }
    const near = q.legs.filter((l) => !l.far); assert.ok(near[1].hip[0] - near[0].hip[0] > 90 && near[2].hip[0] - near[1].hip[0] > 90, 'three pairs, apart');
  }
});
test('as it walks: a foot that has hold stays where it is, to the pixel; three at least have hold at any time; and it never tears: no foot is further from its hip than its legs are long in the picture', () => {
  let was = at(0).legs; for (let g = 1; g <= 4 * STICK.stride; g++) { const q = at(g).legs; assert.ok(q.filter((l) => l.up < 0.001).length >= 3, `${g} px on`); q.forEach((l, i) => { if (l.up < 0.001 && was[i].up < 0.001) assert.ok(Math.abs(l.foot[0] - was[i].foot[0]) < 0.01, `${g}: foot ${i} slid ${l.foot[0] - was[i].foot[0]}`); assert.ok(Math.abs(l.foot[0] - l.hip[0]) < 108, `${g}: ${l.foot[0] - l.hip[0]}`); }); was = q; }
});
test('its fear in the real engine: he comes upon it, and it has sunk a third of its thickness on folded knees, its head back; before he can stand on it it is up; with him on it, or hanging from it, on every ride, it is where it is; and what he stands on never moved for it', () => {
  for (const set of ['normal', 'easy'] as const) {
    const r = chairToy(LEVEL_93, level93Layout, set), K = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'stick') as unknown as StickInsectPiece, root = K.roots[0]; r.stand(root.x0 - 200, T.y); for (let i = 0; i < 90; i++) r.frame({}); assert.ok(K.fear[0] > 0.95, `${K.fear[0]}`); assert.equal(root.y, T.y); assert.equal(POSE.sinks, 13);
    let n = 0, worst = 0; while (r.p.x < root.x1 - 80 && n++ < 200) { r.frame({ right: true }); if (r.p.x > root.x0 - 10) worst = Math.max(worst, K.fear[0] * POSE.sinks); } assert.ok(worst < 2, `${set}: ${worst.toFixed(1)} px under him as he steps on it`);
    r.frame({ punch: true }); for (let i = 0; i < 40; i++) { r.frame({}); assert.equal(Math.round(K.fear[0] * POSE.sinks), 0); }
  }
});
