/** crossArt — the look of the court crossed from above (cross.ts): flat gray and code-drawn, the toy's look until its paint. The floor is seen from
 *  above and everybody on it from in front (the lead's ruling): a giant is his feet and his shins like tree trunks, going up out of the
 *  picture and fading, so nobody small is ever hidden. Drawn in cells. */
import { CROSS, type CrossGame, type LaneNow, type Walker } from './cross.ts';
import type { Square } from './picture.ts';
import type { Material } from './materials.ts';
import { TAU, dot, drawHim } from './himArt.ts';

/** a shin fades out over this many squares above its foot, in this many flat steps (no gradient made per frame) */
const SHIN = { up: 1.5, steps: 6, wide: 0.27 } as const;

function floor(ctx: CanvasRenderingContext2D, g: CrossGame, C: Material) {
  ctx.fillStyle = C.open;
  ctx.fillRect(-0.5, -0.5, g.cols, g.rows);
  for (const l of g.lanes) {
    ctx.fillStyle = C.ground; ctx.fillRect(-0.5, l.y - 0.5, g.cols, 1);
    // (which way they walk, worn into the floor)
    ctx.strokeStyle = C.fleck; ctx.lineWidth = 0.06;
    ctx.beginPath();
    for (let x = 0; x < g.cols; x++) { ctx.moveTo(x - 0.12 * l.way, l.y - 0.16); ctx.lineTo(x + 0.12 * l.way, l.y); ctx.lineTo(x - 0.12 * l.way, l.y + 0.16); }
    ctx.stroke();
  }
  ctx.fillStyle = C.edge;
  for (const l of g.lanes) { ctx.fillRect(-0.5, l.y - 0.53, g.cols, 0.05); ctx.fillRect(-0.5, l.y + 0.48, g.cols, 0.05); }
}

/** the five small ones he carries, told apart by their ears: 0 round, 1 tall, 2 a crest, 3 none and a shell, 4 a beak. They look where they are told to; `arms`, 0 to 1:
 *  both stretched up */
function small(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, s: number, C: Material, look = { x: 0, y: 0.01 }, arms = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = C.beast;
  if (k === 3) { ctx.beginPath(); ctx.arc(0, 0.08, 0.36, Math.PI, 0); ctx.closePath(); ctx.fill(); }
  if (k === 0) { dot(ctx, -0.19, -0.26, 0.12, C.beast); dot(ctx, 0.19, -0.26, 0.12, C.beast); }
  if (k === 1) for (const d of [-0.11, 0.11]) { ctx.beginPath(); ctx.ellipse(d, -0.36, 0.07, 0.2, d, 0, TAU); ctx.fill(); }
  if (k === 2) { ctx.beginPath(); ctx.moveTo(-0.2, -0.2); ctx.lineTo(-0.12, -0.46); ctx.lineTo(0, -0.26); ctx.lineTo(0.12, -0.46); ctx.lineTo(0.2, -0.2); ctx.fill(); }
  if (arms) {
    ctx.strokeStyle = C.beast; ctx.lineWidth = 0.1; ctx.lineCap = 'round';
    ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(0.16 * d, 0.06); ctx.lineTo(0.34 * d, 0.06 - 0.2 * arms); ctx.lineTo((0.36 - 0.06 * arms) * d, 0.1 - 0.52 * arms); } ctx.stroke();
  }
  dot(ctx, 0, 0.12, 0.24, C.beast); dot(ctx, 0, -0.1, 0.21, C.beast); dot(ctx, 0, 0.16, 0.14, C.loose);
  for (const d of [-0.08, 0.08]) { dot(ctx, d, -0.12, 0.055, C.light); dot(ctx, d + look.x, -0.12 + look.y, 0.03, C.ink); }
  if (k === 4) { ctx.fillStyle = C.pick; ctx.beginPath(); ctx.moveTo(-0.06, -0.05); ctx.lineTo(0.06, -0.05); ctx.lineTo(0, 0.07); ctx.fill(); }
  ctx.restore();
}

function chairs(ctx: CanvasRenderingContext2D, g: CrossGame, C: Material) {
  for (let x = 0; x < g.cols; x++) {
    if (!g.spec.chairs.includes(x)) {
      ctx.fillStyle = C.hard; ctx.fillRect(x - 0.5, -0.5, 1, 1);
      ctx.fillStyle = C.hardTop; ctx.fillRect(x - 0.42, -0.42, 0.84, 0.1);
      continue;
    }
    const at = g.squares.findIndex((q) => q.x === x);
    ctx.fillStyle = C.edge; ctx.fillRect(x - 0.5, -0.5, 1, 1);
    // (a stone chair: its back, its arms, its seat; empty, the seat is worn pale)
    ctx.fillStyle = C.looseEdge; ctx.beginPath(); ctx.roundRect(x - 0.42, -0.46, 0.84, 0.92, [0.2, 0.2, 0.05, 0.05]); ctx.fill();
    ctx.fillStyle = C.loose; ctx.beginPath(); ctx.roundRect(x - 0.36, -0.4, 0.72, 0.84, [0.16, 0.16, 0.03, 0.03]); ctx.fill();
    ctx.fillStyle = at < 0 ? C.light : C.edge; ctx.beginPath(); ctx.roundRect(x - 0.22, -0.02, 0.44, 0.36, 0.06); ctx.fill();
    ctx.fillStyle = C.looseEdge; ctx.fillRect(x - 0.42, 0.02, 0.13, 0.42); ctx.fillRect(x + 0.29, 0.02, 0.13, 0.42);
    if (at >= 0) small(ctx, x, 0.02, at, 0.95, C);
  }
}

/** a foot, by who it is: three claws, a round paw, a talon, the oldest one's own (and his stick) */
function foot(ctx: CanvasRenderingContext2D, x: number, y: number, who: Walker, stick: boolean, lift: number, C: Material) {
  ctx.save();
  ctx.translate(x, y + 0.08 - lift);
  if (stick) {
    ctx.fillStyle = C.edge; ctx.fillRect(-0.09, -0.2, 0.18, 0.5); dot(ctx, 0, 0.3, 0.13, C.edge);
    ctx.restore();
    return;
  }
  ctx.fillStyle = C.looseEdge;
  if (who === 'crocodile') { ctx.beginPath(); ctx.moveTo(-0.46, 0.38); ctx.lineTo(-0.3, -0.05); ctx.lineTo(0.3, -0.05); ctx.lineTo(0.46, 0.38); ctx.lineTo(0.2, 0.24); ctx.lineTo(0, 0.4); ctx.lineTo(-0.2, 0.24); ctx.fill(); }
  else if (who === 'panther') { ctx.beginPath(); ctx.ellipse(0, 0.14, 0.42, 0.25, 0, 0, TAU); ctx.fill(); for (const d of [-0.28, -0.1, 0.1, 0.28]) dot(ctx, d, 0.29, 0.11, C.looseEdge); }
  else if (who === 'owl') { ctx.strokeStyle = C.looseEdge; ctx.lineWidth = 0.14; ctx.lineCap = 'round'; ctx.beginPath(); for (const d of [-0.36, 0, 0.36]) { ctx.moveTo(0, 0); ctx.lineTo(d, 0.32); } ctx.stroke(); }
  else { ctx.beginPath(); ctx.roundRect(-0.32, -0.08, 0.66, 0.44, [0.1, 0.22, 0.12, 0.12]); ctx.fill(); for (const d of [-0.22, -0.05, 0.12, 0.26]) dot(ctx, d, 0.33, 0.075, C.open); }
  ctx.restore();
}
function shin(ctx: CanvasRenderingContext2D, x: number, y: number, stick: boolean, lift: number, C: Material) {
  ctx.fillStyle = stick ? C.edge : C.looseEdge;
  const w = stick ? 0.075 : SHIN.wide, h = SHIN.up / SHIN.steps, was = ctx.globalAlpha;
  for (let i = 0; i < SHIN.steps; i++) { ctx.globalAlpha = was * 0.8 * (1 - i / SHIN.steps); ctx.fillRect(x - w * (1 + i * 0.05), y + 0.05 - lift - h * (i + 1), 2 * w * (1 + i * 0.05), h + 0.004); }
  ctx.globalAlpha = was;
}
/** which of a row's feet is the oldest one's stick: the last of his three */
const stick = (l: LaneNow, x: number) => { const n = l.ring.length, i = (((x - l.way * l.steps) % n) + n) % n; return l.who === 'oldest' && i === l.ring.lastIndexOf('f'); };

export function drawCross(ctx: CanvasRenderingContext2D, g: CrossGame, cell: number, C: Material) {
  const h = g.him, S = g.spec;
  ctx.save();
  ctx.scale(cell, cell);
  ctx.beginPath(); ctx.rect(0, 0, g.cols, g.rows); ctx.clip();
  ctx.translate(0.5, 0.5);
  floor(ctx, g, C);
  // (the way out, at his feet where he starts)
  ctx.fillStyle = C.light; ctx.fillRect(S.start.x - 0.34, S.start.y + 0.34, 0.68, 0.16);
  // the shadow of the next foot, before it comes down
  for (const l of g.lanes) for (let x = 0; x < g.cols; x++) if (g.shadow(l, x)) {
    const u = 1 - (g.beat(l) - l.t) / S.shadow;
    ctx.globalAlpha = 0.25 + 0.45 * u; ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.ellipse(x, l.y + 0.18, 0.24 + 0.22 * u, 0.14 + 0.12 * u, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  const feet = (f: (l: LaneNow, x: number, lift: number) => void) => g.lanes.forEach((l, i) => {
    for (let x = 0; x < g.cols; x++) if (g.foot(l, x)) {
      const land = l.t < CROSS.land ? (1 - l.t / CROSS.land) * 0.3 : 0, bow = g.bow && g.bow.lane === i ? Math.sin(Math.min(1, g.bow.t) * Math.PI) * 0.35 : 0;
      f(l, x, Math.max(land, bow));
    }
  });
  // (every shin first, then the chairs, every foot, and everybody small last: no leg ever hides a chair, a small one or him)
  feet((l, x, lift) => shin(ctx, x, l.y, stick(l, x), lift, C));
  chairs(ctx, g, C);
  feet((l, x, lift) => foot(ctx, x, l.y, l.who, stick(l, x), lift, C));
  // (the small ones still waiting; the next one is the one on his back)
  const on = g.squares.length;
  S.waiting.forEach((q: Square, i) => {
    if (i < on) return;
    // (they all watch him; the next one bounces and stretches both arms up to him)
    const dx = h.x - q.x, dy = h.y - q.y, far = Math.hypot(dx, dy) || 1, next = i === on, b = Math.abs(Math.sin(g.t * (next ? 5 : 2) + i));
    small(ctx, q.x, q.y - b * (next ? 0.1 : 0.03), i + 1, 0.95, C, { x: (dx / far) * 0.028, y: (dy / far) * 0.028 }, next ? 0.75 + 0.25 * b : 0);
  });
  const u = h.hop, x = h.fromX + (h.x - h.fromX) * u, y = h.fromY + (h.y - h.fromY) * u - Math.sin(u * Math.PI) * 0.22;
  if (h.state !== 'sit') {
    if (u < 1) { ctx.globalAlpha = 0.25; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(h.fromX + (h.x - h.fromX) * u, h.fromY + (h.y - h.fromY) * u + 0.34, 0.22, 0.09, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    const whole = h.state === 'rub' ? 1 - h.t / CROSS.rub : h.state === 'drawn' ? h.t / CROSS.drawn : 1;
    if (whole > 0.6 && on < S.chairs.length) small(ctx, x - (h.facing === 'left' ? -0.2 : 0.2), y - 0.36, on, 0.62, C);
    drawHim(ctx, { x, y, facing: h.facing === 'up' || h.facing === 'down' ? 'right' : h.facing, moving: u < 1, t: g.t, faint: false, whole, rubbing: h.state === 'rub' }, C);
  }
  // the chips he has left before he is put out: small marks at his feet's edge
  for (let i = 0; i < CROSS.chips; i++) dot(ctx, S.start.x - 0.24 + i * 0.24, S.start.y + 0.42, 0.055, i < CROSS.chips - g.chips ? C.ink : C.edge);
  ctx.restore();
}
