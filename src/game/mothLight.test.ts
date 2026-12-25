/** MOTHS GO TO LIGHT (pieces/mothLightPiece.ts; ENG-W5F): 8-5's lamps in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import type { MothLightPiece } from './pieces/mothLightPiece.ts';

/** at lamp `k` he lets go after `deg` of her round (0: where she comes on to it, on the near side; 90: the top, or the foot where she goes round the other way), with this thumb after it; `before`: where he let go
 *  at the lamp before, over the same gap */
const go = (k: number, deg: number, after: Pad, before = 90) => {
  const sim = chairToy(MOTH_TOY, (z) => mothLayout('light', z), 'normal'), p = sim.p, big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), piece = (sim.e.pieces as unknown as MothLightPiece[]).find((q) => q.kind === 'mothLight')!;
  const L = piece.lamps, first = L[k].after ? k - 1 : k, bank = L.slice(0, first).filter((z) => !z.after).length, round = () => (Math.abs(piece.a - Math.PI) * 180) / Math.PI;
  sim.stand(big[bank].x + big[bank].width - 200, big[bank].y);
  if (first) { sim.frame({}); piece.m.x = L[first].waits.x; piece.m.y = L[first].waits.y; }
  let off = false, one = first === k;
  for (let t = 0; t < 16; t += DT) {
    const pad: Pad = off ? { ...after } : piece.has || !p.grounded ? {} : { right: true };
    if (!one && piece.has && piece.at === first && round() >= before) { pad.press = pad.jump = true; one = true; }
    if (piece.has && piece.at === k && !off && round() >= deg) { pad.press = pad.jump = true; off = true; }
    sim.frame(pad);
    const end = piece.log.some((l) => l.what === 'fell') ? 'fell' : !off || pad.press ? '' : piece.has ? (piece.at > k ? 'the next lamp' : 'her hands') : p.grounded && p.x > big[bank + 1].x - 12 ? 'over' : '';
    if (end) return { end, petal: piece.got[0] > 0, at: piece.at };
  }
  return { end: piece.has ? 'still with her' : 'nowhere', petal: piece.got[0] > 0, at: piece.at };
};
const RIGHT: Pad = { right: true, jump: true };

test('a lamp by itself: over the top of the circle he lets go and is over, a quarter of the round long', () => {
  for (const k of [0, 1]) for (const deg of [65, 80, 95, 110, 130]) assert.equal(go(k, deg, RIGHT).end, 'over', `lamp ${k + 1}, ${deg}`);
});
test('on the way down and along the foot he falls; who never lets go is carried round five times, and then the fireflies go to sleep and he falls', () => {
  for (const k of [0, 1]) for (const deg of [165, 200, 250]) assert.equal(go(k, deg, RIGHT).end, 'fell', `lamp ${k + 1}, ${deg}`);
  assert.equal(go(0, 1e9, {}).end, 'fell');
  assert.equal(go(0, 4 * 360 + 95, RIGHT).end, 'over', 'in the fifth round he still can');
});
test('the petal: a little early he has it, and is over as well', () => {
  for (const deg of [60, 75, 90]) assert.deepEqual(go(1, deg, RIGHT), { end: 'over', petal: true, at: 1 }, `${deg}`);
  assert.equal(go(1, 125, RIGHT).petal, false);
});
test('from lamp to lamp: he lets go at the first, into the dark, and she comes after him, whatever his thumb does', () => {
  for (const pad of [{}, { right: true }, RIGHT]) for (const deg of [75, 100, 130]) assert.deepEqual(go(2, deg, pad), { end: 'the next lamp', petal: false, at: 3 }, `${deg} ${JSON.stringify(pad)}`);
});
test('round the last one she goes the other way: what was right before is wrong here, and up its far side is right', () => {
  for (const deg of [80, 100, 120]) assert.equal(go(3, deg, RIGHT).end, 'fell', `${deg}`);
  for (const deg of [170, 200, 230, 250]) assert.equal(go(3, deg, RIGHT).end, 'over', `${deg}`);
});
test('who falls at the last lamp is back on the bank before both, and she with him', () => { assert.equal(go(3, 100, RIGHT).at, 2); });
