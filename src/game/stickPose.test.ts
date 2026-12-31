/** WHERE EACH PART OF THE STICK INSECT IS (stickPose.ts; ENG-W9FIRE): three pairs, a foot that has hold does not slide, three always have hold; in fear it sinks, and never with him on it or hanging from it */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chairToy } from './direct/chairsToy.ts';
import { LEVEL_93, level93Layout, S93 as T } from './direct/level93.ts';
import type { StickInsectPiece } from './pieces/stickInsectPiece.ts';
import { STICK } from './stickInsect.ts';
import { handFor, won } from '../../tools/difficulty/fireHands.ts';
import { bones, POSE, stickPose } from './stickPose.ts';

const at = (gone: number, fear = 0, up = 112, long = 380) => stickPose(1000 + gone, 1000 + gone + long, 760 + POSE.sinks * fear, () => 760 - up - POSE.bough.in, gone, STICK.stride, fear);
test('at rest: three pairs, near and far, their hips in its body, every foot on the bough, every knee between them, on its own side, thigh and shin as long as they are painted; the far ones come first, for they are drawn behind it; the same after every whole step', () => {
  for (const long of [350, 380, 424]) for (const up of [112, 250]) for (const fear of [0, 1]) for (const k of [0, 1, 7]) {
    const q = at(k * STICK.stride, fear, up, long), x0 = 1000 + k * STICK.stride; assert.equal(q.legs.length, 6); assert.deepEqual(q.legs.map((l) => l.far), [true, true, true, false, false, false]); assert.deepEqual(q.legs.map((l) => l.pair), [0, 1, 2, 0, 1, 2]);
    for (const l of q.legs) { assert.ok(l.hip[0] > x0 + 40 && l.hip[0] < x0 + long - 20, `${l.hip[0] - x0}`); assert.ok(l.hip[1] > 760 + POSE.sinks * fear && l.hip[1] < 798 + POSE.sinks * fear); assert.ok(Math.abs(l.foot[1] - (760 - up - 6)) < 0.01 && l.up < 0.01); assert.ok(l.knee[1] < l.hip[1] - 15 && l.knee[1] > l.foot[1] + 30, `knee ${l.knee[1]}`); assert.equal(Math.sign((l.foot[0] - l.hip[0]) * (l.knee[1] - l.hip[1]) - (l.foot[1] - l.hip[1]) * (l.knee[0] - l.hip[0])), l.way, 'its own side'); const b = bones(up), one = Math.hypot(l.knee[0] - l.hip[0], l.knee[1] - l.hip[1]), two = Math.hypot(l.foot[0] - l.knee[0], l.foot[1] - l.knee[1]); assert.ok(one <= b.thigh * 1.12 && one > b.thigh - 0.1 && two <= b.shin * 1.12 && two > b.shin - 0.1, `${up} px, fear ${fear}: ${one.toFixed(0)} and ${two.toFixed(0)}`); }
    const near = q.legs.filter((l) => !l.far); assert.ok(near[1].hip[0] - near[0].hip[0] > 90 && near[2].hip[0] - near[1].hip[0] > 90, 'three pairs, apart');
  }
});
test('as it walks: a foot that has hold stays where it is, to the pixel; three at least have hold at any time; and it never tears: no foot is further from its hip than its legs are long in the picture', () => {
  let was = at(0).legs; for (let g = 1; g <= 4 * STICK.stride; g++) { const q = at(g).legs; assert.ok(q.filter((l) => l.up < 0.001).length >= 3, `${g} px on`); q.forEach((l, i) => { if (l.up < 0.001 && was[i].up < 0.001) assert.ok(Math.abs(l.foot[0] - was[i].foot[0]) < 0.01, `${g}: foot ${i} slid ${l.foot[0] - was[i].foot[0]}`); assert.ok(Math.abs(l.foot[0] - l.hip[0]) < 108, `${g}: ${l.foot[0] - l.hip[0]}`); }); was = q; }
});
test('its fear in the real engine: he comes upon it, and it has sunk so far that it is seen at phone size, its head back; before he can stand on it it is up; with him on it, or hanging from it, on every ride, it is where it is; and what he stands on never moved for it', () => {
  for (const set of ['normal', 'easy'] as const) {
    const r = chairToy(LEVEL_93, level93Layout, set), K = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'stickInsect') as unknown as StickInsectPiece, root = K.roots[0]; r.stand(root.x0 - 200, T.y); for (let i = 0; i < 90; i++) r.frame({}); assert.ok(K.fear[0] > 0.95, `${K.fear[0]}`); assert.equal(root.y, T.y); assert.equal(POSE.sinks, 24);
    let n = 0, worst = 0; while (r.p.x < root.x1 - 80 && n++ < 200) { r.frame({ right: true }); if (r.p.x > root.x0 - 10) worst = Math.max(worst, K.fear[0] * POSE.sinks); } assert.ok(worst < 2, `${set}: ${worst.toFixed(1)} px under him as he steps on it`);
    r.frame({ punch: true }); for (let i = 0; i < 40; i++) { r.frame({}); assert.equal(Math.round(K.fear[0] * POSE.sinks), 0); }
  }
});
test('ALL THE PAINT NEEDS, from the real engine: the faces come in the order of the story, the first one stiff as a branch, but for an eye that opens now and then; its leaf is where the rule has it; the bough runs wherever a foot goes, on every ride', () => {
  const r = chairToy(LEVEL_93, level93Layout, 'normal'), K = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'stickInsect') as unknown as StickInsectPiece, host = (r.e as unknown as { pieceHost: never }).pieceHost, hand = handFor('child'), seen: string[][] = [[], [], []], leaves: string[][] = [[], [], []]; let n = 0, off = 0;
  while (!won(r.e as never) && n++ < 30 * 200) { r.frame(hand(r.e as never)); for (const i of [0, 1, 2]) { const q = K.look(i, host); if (!q || Math.abs(r.p.x - (q.x0 + q.x1) / 2) > 900) continue; if (seen[i].at(-1) !== q.face) seen[i].push(q.face); if (leaves[i].at(-1) !== q.leaf) leaves[i].push(q.leaf); for (const l of q.legs) { const x = q.turned < 0 ? q.x0 + q.x1 - l.foot[0] : l.foot[0]; if (l.up < 0.01 && !K.hangs.some((b) => x > b.x0 && x < b.x1 && Math.abs(b.y + ((b.y1 - b.y) * (x - b.x0)) / (b.x1 - b.x0) - l.foot[1]) < 1)) off++; } } }
  assert.ok(won(r.e as never)); { const k = seen[0].indexOf('wide'); assert.ok(k > 1 && seen[0].slice(0, k).includes('brave') && seen[0].slice(0, k).every((q, i, all) => ['asleep', 'brave'].includes(q) && (!i || q !== all[i - 1])), `before she has met him an eye opens now and then: ${seen[0].slice(0, k)}`); assert.equal(seen[0][k + 1], 'hides'); } for (const f of ['winces', 'brave', 'glad']) assert.ok(seen[0].includes(f), `${f}: ${seen[0]}`); assert.equal(seen[0].at(-1), 'glad'); assert.ok(seen[1].includes('hides')); assert.equal(seen[2].at(-1), 'glad');
  assert.deepEqual(leaves[0], ['none']); for (const f of ['hat', 'over', 'down', 'tail']) assert.ok(leaves[1].includes(f), `${f}: ${leaves[1]}`); assert.deepEqual(leaves[2], ['hat']); assert.equal(off, 0, 'every foot that has hold has it on a bough');
});
