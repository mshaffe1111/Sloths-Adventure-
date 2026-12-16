/**
 * NO CODE RING AT A NET'S KNOT (ENG-45A; the lead 12-15: "the knot's code ring at net knots (the brown ring beside Dot in 4-54): not drawn
 * on a painted net"; w4Play.ts drawKnot, knotRing): a knot that frees a net is the painted bundle's own knot (netArt.ts), so drawKnot draws
 * no code ring there; a vine's knot keeps its ring. Drawn onto a recording context, while Dot picks it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { drawKnot, knotRing } from './w4Play.ts';
import { DOT_HELP, type DotKnot } from './w4Kit.ts';

/** a context that records each arc's radius and the stroke colour in force when it is stroked */
function recorder() {
  const rings: Array<{ r: number; colour: string }> = [];
  let pending: number[] = [];
  const ctx = new Proxy({ strokeStyle: '', fillStyle: '', globalAlpha: 1, lineWidth: 1 } as Record<string, unknown>, {
    get(o, k) {
      if (k in o) return o[k as string];
      if (k === 'arc') return (_x: number, _y: number, r: number) => pending.push(r);
      if (k === 'beginPath') return () => { pending = []; };
      if (k === 'stroke') return () => { for (const r of pending) rings.push({ r, colour: String(o.strokeStyle) }); };
      if (k === 'createRadialGradient') return () => ({ addColorStop() {} });
      return () => undefined;
    },
    set(o, k, v) { o[k as string] = v; return true; },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, rings };
}

const at = { x: 1000, y: 200, x0: 900, x1: 980, ground: 700 };
const knotRings = (k: DotKnot) => {
  const { ctx, rings } = recorder();
  drawKnot(ctx, k, { phase: 'picking', t: 0.3 }, 1.2, DOT_HELP);
  return rings.filter((q) => q.r === 10 && q.colour === '#7c4a1e').length;
};

test("a vine's knot keeps its code ring; a net's knot (the painted bundle's) draws none", () => {
  assert.equal(knotRing({ releases: { kind: 'vine', id: 1 } }), true);
  assert.equal(knotRing({ releases: { kind: 'net', id: 2 } }), false);
  assert.equal(knotRings({ ...at, releases: { kind: 'vine', id: 1 } }), 1, 'the vine knot: its ring');
  assert.equal(knotRings({ ...at, releases: { kind: 'net', id: 2 } }), 0, 'the net knot: no ring');
});
