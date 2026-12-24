/** 7-8's tower and its own sky (waysArt.ts skyBands, pieces/waysPiece.ts covers; ENG-W6LEAF, 12-23): plain bands in place of a gradient over the whole picture, and no backdrop painted behind them */
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawTower, skyBands } from './waysArt.ts';
import { waysRow, waysToyLayout, WAYS_TOY } from './direct/waysHarness.ts';
import { layDirect } from './direct/lay.ts';
import { layout78 } from './direct/level78.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { WAYS_PIECE, WaysPiece } from './pieces/waysPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import type { WaterCover } from './protoArt.ts';

const rgb = (c: string) => c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g)!.map(Number), SKY = ['#7b3f55', '#c46a5c', '#f0a070'].map(rgb);
const should = (u: number) => { const k = u < 0.5 ? 0 : 1; return SKY[k].map((v, i) => v + (SKY[k + 1][i] - v) * (Math.min(1, Math.max(0, u)) * 2 - k)); };

test('THE SKY IN BANDS is the gradient it was, to two steps of 255, and no step from band to band is one to be seen, whether the tower is low or high', () => {
  for (const [top, foot] of [[0, 740], [-340, 2740], [60, 7240]] as const) {
    const L = skyBands(top, foot), B = (foot - top) / L.length;
    for (let i = 0; i < L.length; i++) { const c = rgb(L[i]), w = should((i + 0.5) / L.length); c.forEach((v, k) => assert.ok(Math.abs(v - w[k]) <= 2, `${foot - top} high, band ${i}: ${c} for ${w}`)); if (i) rgb(L[i - 1]).forEach((v, k) => assert.ok(Math.abs(v - c[k]) <= 2, `a step at band ${i}`)); }
    assert.ok(B >= 3.9 && B <= 12.1 && L.length >= 180, `${L.length} bands of ${B.toFixed(1)} px`); assert.equal(skyBands(top, foot), L, 'counted once');
  }
});
const row = waysRow('normal'), stage = layDirect(threadFixtureLevel(WAYS_TOY), waysToyLayout('normal'), 'normal') as unknown as { ways: ConstructorParameters<typeof WaysPiece>[0] };
type Fill = { x0: number; x1: number; y0: number; y1: number; c: string };
/** what a tower's drawing fills with plain color, in its order; whatever else is asked of the brush does nothing. It may ask for no gradient */
function fills(v: { x0: number; y0: number; x1: number; y1: number }): Fill[] {
  const L: Fill[] = [], own: Record<string, unknown> = { fillStyle: '' }, g = new Proxy(own, { get: (o, k: string) => k === 'fillRect' ? (x: number, y: number, w: number, h: number) => { L.push({ x0: x, y0: y, x1: x + w, y1: y + h, c: String(o.fillStyle) }); } : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => assert.fail('a gradient made in a frame') : k in o ? o[k] : () => {}, set: (o, k: string, x) => { o[k] = x; return true; } });
  const r = stage.ways[0], w = r.stands.map((q) => q.wall); drawTower(g as unknown as CanvasRenderingContext2D, r, [Math.min(...w), Math.max(...w)], [], null, v); return L;
}
test('NOWHERE A HOLE: over all of the view, at every height of the tower, over it and under it, something solid is painted; and no gradient is made', () => {
  const r = stage.ways[0], top = r.top - 340;
  for (const y0 of [top - 900, top - 300, top - 5, (top + r.foot) / 2 + 0.37, r.foot - 700.4, r.foot + 40]) for (const [x0, w] of [[r.x0 - 200, 700], [r.x1 - 90, 1300], [r.x0 - 900, 2600]] as const) {
    const v = { x0, y0, x1: x0 + w, y1: y0 + 900 }, L = fills(v).filter((q) => !q.c.startsWith('rgba'));
    for (let x = v.x0 + 0.5; x < v.x1; x += 23) for (let y = v.y0 + 0.5; y < v.y1; y += 7) assert.ok(L.some((q) => q.x0 <= x && q.x1 >= x && q.y0 <= y && q.y1 >= y), `nothing painted at ${x}, ${y} of a view from ${y0}`);
  }
});
test('THE BACKDROP BEHIND IT IS NOT ASKED FOR while a tower is in view, over the whole of the view; past it, it is', () => {
  const k = WAYS_PIECE.start(stage as never, { easy: false } as unknown as PieceHost) as WaysPiece, r = stage.ways[0]; assert.ok(row);
  const at = (x: number): WaterCover[] => { const out: WaterCover[] = [], view = { x, y: 500, w: 652, h: 1410, zoom: 1.2 }; k.covers({ view } as unknown as PieceHost, out); return out; };
  const platforms = (stage as unknown as { platforms: unknown[] }).platforms; k.step(1 / 30, new Proxy({ platforms, view: { x: 0, y: 0, w: 652, h: 1410, zoom: 1 }, t: 0, easy: false, standingOnId: -1, player: { x: r.x0 - 100, y: r.foot, vx: 0, vy: 0, grounded: true, facing: 1 } } as Record<string, unknown>, { get: (o, q: string) => (q in o ? o[q] : () => {}) }) as unknown as PieceHost);
  const [c] = at(r.x0 - 100); assert.ok(c && c.x0 <= r.x0 - 102 && c.x1 >= r.x0 - 98 + 652 && c.top < 500 && c.foot === Infinity); assert.deepEqual(at(r.x1 + 61), []); assert.deepEqual(at(r.x0 - 61 - 652), []); assert.equal(at(r.x1 + 59).length, 1);
});
/** a brush that notes where each picture, rect and round lands (moves only: what is turned or bent is left out), in world px */
function brush(): { g: CanvasRenderingContext2D; L: string[]; calls: () => number } {
  const L: string[] = []; let n = 0, at = { x: 0, y: 0, odd: 0 }; const was: Array<typeof at> = [], own: Record<string, unknown> = { fillStyle: '', strokeStyle: '' };
  const box = (k: string, x: number, y: number, w: number, h: number) => { n++; if (!at.odd) L.push(`${k} ${(x + at.x).toFixed(1)} ${(y + at.y).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`); };
  const does: Record<string, (...a: number[]) => unknown> = { save: () => { was.push({ ...at }); }, restore: () => { at = was.pop()!; }, translate: (x, y) => { at.x += x; at.y += y; }, rotate: () => { at.odd = 1; }, scale: () => { at.odd = 1; }, transform: () => { at.odd = 1; }, fillRect: (x, y, w, h) => box('rect', x, y, w, h), ellipse: (x, y, a, b) => box('round', x - a, y - b, 2 * a, 2 * b), arc: (x, y, a) => box('round', x - a, y - a, 2 * a, 2 * a), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) };
  return { g: new Proxy(own, { get: (o, k: string) => does[k] ?? (k in o ? o[k] : () => {}), set: (o, k: string, x) => { o[k] = x; return true; } }) as unknown as CanvasRenderingContext2D, L, calls: () => n };
}
test('ONLY WHAT IS IN THE PICTURE is drawn of a high tower, and all of that: at any height, with stones out, tiles falling, faces awake and his floors on their way, what lands in the view is what a view of all of it would show there', () => {
  const st = layDirect(threadFixtureLevel(WAYS_TOY), layout78('normal'), 'normal') as unknown as { ways: ConstructorParameters<typeof WaysPiece>[0]; platforms: unknown[] }, r = st.ways[0], k = WAYS_PIECE.start(st as never, { easy: false } as unknown as PieceHost) as WaysPiece;
  const host = (y: number, h: number, px = r.x0 - 100, py = r.foot): PieceHost => new Proxy({ platforms: st.platforms, view: { x: r.x0 - 60, y, w: 760, h, zoom: 1 }, t: 3, easy: false, standingOnId: -1, player: { x: px, y: py, vx: 0, vy: 0, grounded: true, facing: 1 } } as Record<string, unknown>, { get: (o, q: string) => (q in o ? o[q] : () => {}) }) as unknown as PieceHost;
  k.step(1 / 30, host(0, 900)); const s = k.runs[0] as unknown as { stones: Array<{ out: number; heard: number }>; cracks: Array<{ t: number; gone: number }>; treads: Array<{ eyes: number }>; liftY: number[] };
  s.stones.forEach((q, i) => { q.out = [0, 0.4, 1][i % 3]; q.heard = i % 4 ? NaN : 0.5; }); s.cracks.forEach((q, i) => { q.t = 0.3; q.gone = [0, 0.2, 0.45][i % 3]; }); s.treads.forEach((q, i) => { q.eyes = (i % 5) / 4; });
  const all = r.foot - r.top; let seen = 0, most = 0;
  for (const lift of [0.1, 0.5, 0.9]) { s.liftY.forEach((_y, i) => { s.liftY[i] = r.top + all * lift + i; });
    for (const layer of ['world', 'front'] as const) { const W = brush(); k.draw(W.g, layer, host(r.top - 600, all + 900));
      for (let y = r.top - 340; y < r.foot; y += 23) { const B = brush(); k.draw(B.g, layer, host(y, 850)); most = Math.max(most, B.calls());
        // (the sky, the bricks' wall and the floors are cut to the view, drawTower's own: only what is small is compared)
        const inside = (L: string[]) => L.filter((q) => { const [, , b, w, h] = q.split(' ').map(Number); return b + h > y && b < y + 850 && w < 200 && h < 240; }).sort();
        const a = inside(B.L), w = inside(W.L); seen += w.length; for (const q of w) assert.ok(a.includes(q), `${layer}, view from ${y}, his floor at ${lift}: missing ${q}`); } } }
  assert.ok(seen > 4000, `${seen} things looked at`); assert.ok(most < 330, `${most} strokes and pictures in one view`);
});
