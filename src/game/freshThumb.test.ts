/** SET BACK, HE STANDS TILL A FRESH THUMB MOVES HIM (freshThumb.ts), on the real engine: a floor with a hole, and a piece that puts back whoever falls in. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FreshThumb, setBackX } from './freshThumb.ts';
import { RealPlay } from './realPlay.ts';
import type { PieceHost, StagePiece } from './stagePiece.types.ts';
import type { Platform } from './types.ts';

const floor = { id: 1, x: 0, y: 800, width: 600, height: 40, type: 'solid' } as Platform;
function hole(waits: boolean) {
  const r = new RealPlay('1-1', 1);
  r.bare([floor]);
  const e = r.e as unknown as { pieces: StagePiece[]; pieceHost: PieceHost }, fresh = new FreshThumb(e.pieceHost), was = { falls: 0 };
  e.pieces = [{
    kind: 'hole', layers: [],
    step(_dt, host) { if (host.player.y > 960) { was.falls++; host.setDown!(setBackX(floor, host.player.x), 800, 1); fresh.setBack(); } },
    holdsHim() { return waits && fresh.holds(); },
  }];
  r.stand(500, 800);
  return { r, was, run: (secs: number, pad: object) => { for (let i = 0; i < secs * 30; i++) r.frame(pad); } };
}
test('a thumb that never lets go: without it he falls again and again; with it he falls once, and stands two bodies from the edge', () => {
  const bad = hole(false), good = hole(true);
  bad.run(8, { right: true });
  good.run(8, { right: true });
  assert.ok(bad.was.falls > 3, `the fault itself: ${bad.was.falls} falls`);
  assert.equal(good.was.falls, 1);
  assert.ok(good.r.p.grounded && Math.abs(good.r.p.x - 500) < 6, `${good.r.p.x}`);
});
test('let go and pushed again, he runs; turned round, he runs the other way at once; a flick with the thumb still down counts as new', () => {
  for (const [name, pads, moved] of [
    ['let go', [{}, {}, { right: true }], (d: number) => d > 5],
    ['turned', [{ left: true }], (d: number) => d < -5],
    ['a flick', [{ right: true, press: true, jump: true }, { right: true, jump: true }], (d: number) => d > 5],
  ] as const) {
    const t = hole(true);
    t.run(3, { right: true });
    const x = t.r.p.x;
    assert.ok(t.was.falls === 1 && Math.abs(x - 500) < 6, name);
    for (const p of pads) t.r.frame(p);
    for (let i = 0; i < 8; i++) t.r.frame(pads[pads.length - 1]);
    assert.ok(moved(t.r.p.x - x), `${name}: ${x} to ${t.r.p.x}`);
  }
});
test('put back with no thumb down, nothing waits for anything', () => {
  const t = hole(true);
  t.run(0.35, { right: true });
  while (!t.was.falls && t.r.t < 4) t.r.frame(t.r.p.grounded ? { right: true } : {});
  t.run(0.5, {});
  assert.equal(t.was.falls, 1);
  t.run(0.2, { right: true });
  assert.ok(t.r.p.x > 505);
});
test('where: two bodies in from the end he left by, or the middle of a short floor; where he was if that is further in', () => {
  assert.deepEqual([setBackX(floor, 640), setBackX(floor, -20), setBackX(floor, 300), setBackX({ x: 100, width: 120 }, 230)], [500, 100, 300, 160]);
});
