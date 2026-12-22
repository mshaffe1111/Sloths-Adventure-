/**
 * ENG-W4MID (the lead 12-20): every World 4 wait place's mark tells the truth. The engine's player x is Pokey's MIDDLE (heroSprite.ts
 * draws him round it), so a place counts him while his middle is inside its ends. Its glowing mark's rim is drawn AT those ends
 * (w4Kit.ts SPOT_MARK): his middle anywhere inside the drawn rim counts, centred on the mark counts, and a middle just outside the rim
 * does not. The glow stays soft past the rim. Before: the rim was drawn 10 px past each end (the glow 16), so a middle inside the rim
 * could be off the place (castBots' child on 4-3's fronds: drawn over the rim, waiting for nothing).
 * The places, each read by its own reader: a knot over the ground (underKnot), a knot on a net's mesh (underKnot), a frond (onSpot),
 * a slit's hold place on both settings (atSlit), and the tangle (besideDot: its place is BIGGER than its mark, left as it is: the lead).
 * Drawn onto a recording context; no new export, so this file loads on a base without the change and is RED there by behaviour.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { drawFrondSpot, drawKnot, drawSlit } from './w4Play.ts';
import { onSpot, type PatienceSpot } from './patience.ts';
import { DOT_HELP, besideDot, besidePlace, underKnot, type DotKnot } from './w4Kit.ts';
import { SLIT, SLIT_EASY, atSlit, type Slit, type SlitTimes } from './w4Net.ts';

/** a context that records each ellipse: its middle, its half-width, and whether it was stroked (a rim) or filled (a glow) */
function recorder() {
  const ellipses: Array<{ x: number; y: number; rx: number; stroked?: boolean }> = [];
  let last: { x: number; y: number; rx: number; stroked?: boolean } | null = null;
  const ctx = new Proxy({ strokeStyle: '', fillStyle: '', globalAlpha: 1, lineWidth: 1, lineCap: 'butt' } as Record<string, unknown>, {
    get(o, k) {
      if (k in o) return o[k as string];
      if (k === 'beginPath') return () => { last = null; };
      if (k === 'ellipse') return (x: number, y: number, rx: number) => { last = { x, y, rx }; ellipses.push(last); };
      if (k === 'stroke') return () => { if (last) last.stroked = true; };
      if (k === 'createRadialGradient') return () => ({ addColorStop() {} });
      return () => undefined;
    },
    set(o, k, v) { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, ellipses };
}

/** the drawn rim (the first stroked ellipse) at (x, y): its two ends */
function rimAt(ellipses: ReturnType<typeof recorder>['ellipses'], x: number, y: number): { x0: number; x1: number } {
  const rim = ellipses.find((e) => e.x === x && e.y === y && e.stroked);
  assert.ok(rim, `a rim drawn at ${x}, ${y} (${JSON.stringify(ellipses)})`);
  return { x0: rim.x - rim.rx, x1: rim.x + rim.rx };
}

/** his middle across the drawn rim: centred counts, every middle inside the rim counts, a middle 1 px outside either end does not */
function truthful(name: string, rim: { x0: number; x1: number }, counts: (px: number) => boolean) {
  const mid = (rim.x0 + rim.x1) / 2;
  assert.ok(counts(mid), `${name}: drawn centred on the mark counts`);
  const wrong: number[] = [];
  for (let px = Math.ceil(rim.x0); px <= Math.floor(rim.x1); px++) if (!counts(px)) wrong.push(px);
  assert.deepEqual(wrong, [], `${name}: his middle inside the drawn rim ${rim.x0}..${rim.x1} counts everywhere (not at ${wrong.slice(0, 3).join(', ')}${wrong.length > 3 ? '..' : ''})`);
  assert.ok(!counts(rim.x0 - 1) && !counts(rim.x1 + 1), `${name}: his middle just outside the drawn rim does not count`);
}

/** 4-9's first knot (a vine's, over the ground); 4-5's first knot (on net 2's mesh); 4-5's tangle (a snag knot); 4-3's first frond;
 *  4-5's slit (as their own tests lay them: waitHelpDraw.test.ts, slitCueDraw.test.ts) */
const GROUND: DotKnot = { x: 7384, y: 2945, x0: 7340, x1: 7428, ground: 3244, releases: { kind: 'vine', id: 2 } };
const MESH: DotKnot = { x: 2880, y: 3132, x0: 2640, x1: 2720, ground: 3430, releases: { kind: 'net', id: 3 }, mesh: true };
const TANGLE: DotKnot = { x: 12960, y: 2060, x0: 12900, x1: 12980, ground: 2300, releases: { kind: 'net', id: 14 }, mesh: true, snag: true };
const FROND: PatienceSpot = { kind: 'frond', x0: 4700, x1: 4820, y: 1500, fill: 4, platformId: 20, dir: 1 };
const SL: Slit = { x: 8412, y: 2612, side: -1, x0: 8328, x1: 8368, feet: 2682, knot: 0 };

for (const [name, k] of [['a knot over the ground (4-9)', GROUND], ['a knot on a net (4-5)', MESH]] as const) {
  test(`${name}: his middle inside its drawn rim is in the knot's spot, outside it is not`, () => {
    const { ctx, ellipses } = recorder();
    drawKnot(ctx, k, { phase: 'tied', t: 0 }, 1, DOT_HELP);
    const rim = rimAt(ellipses, (k.x0 + k.x1) / 2, k.ground - 2);
    truthful(name, rim, (px) => underKnot(k, px, k.ground));
  });
}

test("a frond (4-3): his middle inside its drawn rim is on its spot, outside it is not (the child's 4676 was over the old rim)", () => {
  const { ctx, ellipses } = recorder();
  drawFrondSpot(ctx, FROND, { level: 0, stillFor: 0, done: false, lift: 0 }, 1, 0, false);
  const rim = rimAt(ellipses, (FROND.x0 + FROND.x1) / 2, FROND.y - 2);
  truthful('frond', rim, (px) => onSpot(FROND, px, FROND.y));
});

for (const [setting, T] of [['Normal', SLIT], ['Easy', SLIT_EASY]] as Array<[string, SlitTimes]>) {
  test(`a slit's hold place (4-5), ${setting}: his middle inside its drawn rim holds it, outside it does not`, () => {
    const { ctx, ellipses } = recorder();
    drawSlit(ctx, SL, { phase: 'shut', t: 0 }, 1, T);
    const rim = rimAt(ellipses, (SL.x0 + SL.x1) / 2, SL.feet - 2);
    truthful(`slit ${setting}`, rim, (px) => atSlit(SL, px, SL.feet, T));
  });
}

test('the tangle (4-5): its place is bigger than its mark (left as it is), so his middle anywhere inside the drawn rim is beside her', () => {
  const { ctx, ellipses } = recorder();
  drawKnot(ctx, TANGLE, { phase: 'caught', t: 0 }, 1, DOT_HELP);
  const b = besidePlace(TANGLE);
  const rim = rimAt(ellipses, b.x, b.feet - 2);
  assert.ok(besideDot(TANGLE, (rim.x0 + rim.x1) / 2, b.feet), 'drawn centred on the mark counts');
  for (let px = Math.ceil(rim.x0); px <= Math.floor(rim.x1); px++) assert.ok(besideDot(TANGLE, px, b.feet), `his middle at ${px}, inside the rim, counts`);
});
