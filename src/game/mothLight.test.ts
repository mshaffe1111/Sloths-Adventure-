/** MOTHS GO TO LIGHT (pieces/mothLightPiece.ts; ENG-W5F): 8-5's side trial in gray, on the real engine */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type Pad } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { MOTH_TOY, mothLayout } from './direct/mothHarness.ts';
import type { MothLightPiece } from './pieces/mothLightPiece.ts';

/** at lamp `k` he lets go as she comes through `deg` (180 the near side, 270 the top, 360 the far side) with this thumb after it */
const go = (k: number, deg: number, after: Pad) => {
  const sim = chairToy(MOTH_TOY, (z) => mothLayout('light', z), 'normal'), p = sim.p, big = sim.platforms.filter((q) => q.height > 120).sort((a, b) => a.x - b.x), piece = (sim.e.pieces as unknown as MothLightPiece[]).find((q) => q.kind === 'mothLight')!;
  sim.stand(big[k].x + big[k].width - 200, big[k].y);
  if (k) { sim.frame({}); piece.m.x = piece.lamps[k].waits.x; piece.m.y = piece.lamps[k].waits.y; }
  let off = false;
  for (let t = 0; t < 14; t += DT) {
    const pad: Pad = off ? { ...after } : piece.has ? {} : { right: true };
    if (piece.has && !off && (piece.a * 180) / Math.PI >= deg) { pad.press = pad.jump = true; off = true; }
    sim.frame(pad);
    const end = !off || pad.press ? '' : piece.has ? 'her hands' : piece.log.some((l) => l.what === 'fell') ? 'fell' : p.grounded && p.x > big[k + 1].x - 12 ? 'over' : '';
    if (end) return { end, petal: piece.got[0] > 0 };
  }
  return { end: piece.has ? 'still with her' : 'nowhere', petal: piece.got[0] > 0 };
};
const RIGHT: Pad = { right: true, jump: true };

test('over the top of the circle he lets go and is over: at both lamps, a quarter of the way round is right', () => {
  for (const k of [0, 1]) for (const deg of [215, 235, 255, 275, 295]) assert.equal(go(k, deg, RIGHT).end, 'over', `lamp ${k + 1}, ${deg}`);
});
test('on the way down and along the bottom he falls; who never lets go is carried round', () => {
  for (const k of [0, 1]) for (const deg of [340, 380, 430]) assert.equal(go(k, deg, RIGHT).end, 'fell', `lamp ${k + 1}, ${deg}`);
  assert.equal(go(0, 1e9, {}).end, 'still with her');
});
test('the petal over the second lamp: early he takes it and is over as well, or drops back into her hands; at the top he is too late for it', () => {
  assert.deepEqual(go(1, 215, RIGHT), { end: 'over', petal: true });
  assert.deepEqual(go(1, 210, {}), { end: 'her hands', petal: true });
  assert.deepEqual(go(1, 275, RIGHT), { end: 'over', petal: false });
});
