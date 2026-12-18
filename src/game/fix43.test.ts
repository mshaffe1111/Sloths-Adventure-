/**
 * ENG-43FIX: Matt played the 0.10.14 candidate (freeze 3 579a85d8c) and held it for two faults in 4-3.
 *   1 THE FERN BRIDGE VANISHES HALFWAY. A frond was culled by its root alone (w4Play.ts drawBack, `near(s.x1)` with a 300 px pad): once
 *     he was past halfway across its 700 px bridge the whole painting was skipped and he walked on air over a solid bridge. Now it is
 *     drawn by its whole drawn span (frondSpan), wherever any of it is on screen, either way it unrolls.
 *   2 THE MIST NEVER CLEARS ON THE LEDGES. The mist rose again as soon as he moved off its spot (patience.ts, the ebb), so on the ledges
 *     he was guessing. The lead's ruling: what it has done stays. Once fully settled it stays settled; a part-settled mist stops where
 *     it is. Played on 4-3 itself by the real engine (RealPlay): he stands until it settles, walks on to the second hidden ledge, and
 *     waits there; the mist is still down and the ledges still show.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import * as w4Mod from './w4Play.ts';
import { W4Play } from './w4Play.ts';
import { RealPlay } from './realPlay.ts';
import { mistReveal, type PatienceSpot, type PatienceState } from './patience.ts';
import type { Platform } from './types.ts';

/** a context that draws nothing and counts every call */
function counting() {
  let n = 0;
  const ctx: unknown = new Proxy(function () {}, {
    get: (_t, k) => (k === 'getTransform' ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : k === 'measureText' ? () => ({ width: 10 }) : (...a: unknown[]) => { n++; return a.length ? undefined : 0; }),
    set: () => true,
  });
  return { ctx: ctx as CanvasRenderingContext2D, calls: () => n };
}

const plat = (id: number, x: number, y: number, width: number): Platform => ({ id, x, y, width, height: 24, type: 'solid' } as unknown as Platform);

test('1 a frond unrolled across a 700 px gap is drawn wherever any of its bridge is on screen, and not when none is', () => {
  // (a stand 120 wide, its bridge 700 long past its edge, as 4-3's GAP)
  const y = 1000, GAP = 700;
  const spot = { kind: 'frond', x0: 980, x1: 1100, y, fill: 3, platformId: 7, dir: 1 } as PatienceSpot;
  const bridge = plat(7, 1100, y, GAP);
  const platforms = [bridge];
  const w = new W4Play({ patience: [spot] } as never, platforms, []);
  (w as unknown as { patience: PatienceState[] }).patience[0] = { level: 1, stillFor: 0, done: true, lift: 0 };
  const at = (x0: number) => {
    const c = counting();
    w.drawBack(c.ctx, 1, { x0, x1: x0 + 440, y0: y - 600, y1: y + 350 }, [], platforms);
    return c.calls();
  };
  // (the view over the bridge's far half only, as upright with him past halfway: its root 500 px and more behind)
  assert.ok(at(bridge.x + 500) > 0, `the frond is not drawn with the view over its far half (root at ${spot.x1})`);
  // (and well past its far end it is not drawn: the cull still culls)
  assert.equal(at(bridge.x + bridge.width + 800), 0, 'the frond is drawn with none of it near the view');
});

test("1b a frond's drawn span runs from its root to the far end of its bridge, either way it unrolls (frondSpan)", () => {
  const span = (w4Mod as { frondSpan?: (s: PatienceSpot, p: readonly Platform[]) => [number, number] }).frondSpan;
  assert.ok(span, 'no frondSpan: a frond is culled by one point');
  const y = 1000;
  const right = span({ kind: 'frond', x0: 980, x1: 1100, y, fill: 3, platformId: 7, dir: 1 } as PatienceSpot, [plat(7, 1100, y, 700)]);
  assert.ok(right[0] <= 980 && right[1] >= 1800, `rightward ${right}`);
  const left = span({ kind: 'frond', x0: 1800, x1: 1920, y, fill: 3, platformId: 7, dir: -1 } as PatienceSpot, [plat(7, 1100, y, 700)]);
  assert.ok(left[0] <= 1100 && left[1] >= 1920, `leftward ${left}`);
});

test('2 4-3, played: the mist settles while he stands, and stays settled while he walks on to the second hidden ledge and waits there', () => {
  const r = new RealPlay('4-3', 1);
  const w4 = r.w4 as unknown as W4Play;
  const spots = (w4 as unknown as { w4: { patience: PatienceSpot[] } }).w4.patience;
  const i = spots.findIndex((s) => s.kind === 'mist');
  assert.ok(i >= 0, '4-3 has no mist spot');
  const s = spots[i];
  const ledges = (s.hides ?? []).map((id: number) => r.platforms.find((q) => q.id === id)!).sort((a: Platform, b: Platform) => a.x - b.x);
  assert.ok(ledges.length >= 2, 'the mist hides fewer than two ledges');
  // (he stands on the spot until it has settled)
  r.stand((s.x0 + s.x1) / 2, s.y);
  let f = 0;
  for (; f < 30 * 20 && w4.spot(i).level < 1; f++) r.frame();
  assert.equal(w4.spot(i).level, 1, `the mist never settled in 20 s (${w4.spot(i).level.toFixed(2)})`);
  // (he goes on to the second hidden ledge, and waits there, then walks about on it)
  const l2 = ledges[1];
  r.stand(l2.x + l2.width / 2, l2.y);
  for (let k = 0; k < 30 * 10; k++) r.frame(k % 60 < 30 ? { right: k % 120 < 60 } : { left: true });
  r.stand(l2.x + l2.width / 2, l2.y);
  for (let k = 0; k < 30 * 5; k++) r.frame();
  const st = w4.spot(i);
  assert.equal(st.level, 1, `on the second ledge the mist rose again (${st.level.toFixed(2)}): he is guessing where to step`);
  assert.equal(mistReveal(st), 1, 'the hidden ledges no longer show');
});
