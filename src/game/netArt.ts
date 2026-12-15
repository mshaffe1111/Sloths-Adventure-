/**
 * netArt — the climbable net drawn (net.ts). A CODE STAND-IN (ENG-45A) until the lead's painted net set lands (the taut tile 256x256 with
 * ~32 px cells, the border rope, the pegs, the slack bundle, the torn holes): knotted hemp lines on a square mesh, a thicker rope round its
 * edge, the holes left open with frayed ends, and a net still tied up drawn as a rolled bundle under its top. NOT READY to ship as art.
 */
import type { Net } from './net.ts';

/** the mesh's cell (px): Pokey (89 px) is about 2.8 cells tall, a hand spans one */
export const NET_CELL = 32;
const ROPE = '#8a6a3f';
const ROPE_DARK = '#4a3720';
const KNOT = '#a98656';

const inHole = (n: Net, x: number, y: number) => (n.holes ?? []).some((h) => x > h.x0 && x < h.x1 && y > h.y0 && y < h.y1);

/** a line of the mesh from (x0, y0) to (x1, y1), broken where it crosses a hole (a frayed end each side) */
function meshLine(ctx: CanvasRenderingContext2D, n: Net, x0: number, y0: number, x1: number, y1: number) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(len / 8));
  let down = false;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u;
    if (inHole(n, x, y)) {
      down = false;
      continue;
    }
    if (!down) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    down = true;
  }
  ctx.stroke();
}

/** each net painted once into its own canvas (redrawn only when it changes: tied up, untied), then one drawImage a frame */
const BAKE_PAD = 8;
const bakes = new Map<number, { key: string; cv: HTMLCanvasElement }>();
const bakeKey = (n: Net) => `${n.x0},${n.x1},${n.top},${n.bottom},${n.off ? 1 : 0},${(n.holes ?? []).map((h) => `${h.x0}/${h.x1}/${h.y0}/${h.y1}`).join(';')}`;

export function drawNets(ctx: CanvasRenderingContext2D, nets: readonly Net[], view: { x0: number; x1: number }) {
  for (const n of nets) {
    if (n.x1 < view.x0 - 40 || n.x0 > view.x1 + 40) continue;
    const key = bakeKey(n);
    let b = bakes.get(n.id);
    if (!b || b.key !== key) {
      const cv = b?.cv ?? document.createElement('canvas');
      cv.width = Math.ceil(n.x1 - n.x0 + BAKE_PAD * 2);
      cv.height = Math.ceil(n.bottom - n.top + BAKE_PAD * 2);
      const c = cv.getContext('2d');
      if (!c) continue;
      c.translate(BAKE_PAD - n.x0, BAKE_PAD - n.top);
      paintNet(c, n);
      b = { key, cv };
      bakes.set(n.id, b);
    }
    ctx.drawImage(b.cv, n.x0 - BAKE_PAD, n.top - BAKE_PAD);
  }
}

function paintNet(ctx: CanvasRenderingContext2D, n: Net) {
  {
    ctx.save();
    if (n.off) {
      // tied up: the net rolled into a bundle under its top, its loose ends hanging
      const cx = (n.x0 + n.x1) / 2;
      const w = Math.min(220, n.x1 - n.x0);
      ctx.fillStyle = ROPE_DARK;
      ctx.beginPath();
      ctx.ellipse(cx, n.top + 34, w / 2, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ROPE;
      ctx.lineWidth = 3;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(cx + i * (w / 8), n.top + 34, w / 14, 30, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    ctx.lineCap = 'round';
    // the mesh: a square lattice, the lines a little slack between knots
    ctx.strokeStyle = ROPE;
    ctx.lineWidth = 2.5;
    for (let x = n.x0; x <= n.x1 + 0.5; x += NET_CELL) meshLine(ctx, n, x, n.top, x, n.bottom);
    for (let y = n.top; y <= n.bottom + 0.5; y += NET_CELL) meshLine(ctx, n, n.x0, y, n.x1, y);
    // the knots where they cross
    ctx.fillStyle = KNOT;
    for (let x = n.x0; x <= n.x1 + 0.5; x += NET_CELL)
      for (let y = n.top; y <= n.bottom + 0.5; y += NET_CELL) {
        if (inHole(n, x, y)) continue;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    // the edge rope
    ctx.strokeStyle = ROPE_DARK;
    ctx.lineWidth = 6;
    meshLine(ctx, n, n.x0, n.top, n.x1, n.top);
    ctx.lineWidth = 4;
    meshLine(ctx, n, n.x0, n.top, n.x0, n.bottom);
    meshLine(ctx, n, n.x1, n.top, n.x1, n.bottom);
    ctx.restore();
  }
}
