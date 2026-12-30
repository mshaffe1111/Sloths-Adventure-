/** crossArt — the look of the court crossed from above (cross.ts): carved stone (crossPaint.ts, ENG-W6MUD); flat gray and code-drawn until that picture is in. The floor is seen from
 *  above and everybody on it from in front (the lead's ruling): a giant is his feet and his shins like tree trunks, going up out of the
 *  picture and fading, so nobody small is ever hidden. Drawn in cells. */
import { CROSS, type CrossGame, type LaneNow, type Walker } from './cross.ts';
import type { Square } from './picture.ts';
import type { Material } from './materials.ts';
import { TAU, dot, drawHim } from './himArt.ts';
import { drawAnimal } from '../animalArt.ts'; // [ENG-W6LIGHTS]
import { drawFloor, drawRaft, drawStill, drawStream, footOf, legOf, loadCross, put, putHim, putLowLeg } from './crossPaint.ts'; // [ENG-W6MUD]
import { MATERIALS } from './materials.ts'; // [ENG-W6MUD]

/** [ENG-W6MUD] this frame is drawn in carved stone (crossPaint.ts); not: the flat gray look below, until the picture is in, and in any other material */
let stone = false;

/** a shin fades out over this many squares above its foot, in this many flat steps (no gradient made per frame) */
const SHIN = { up: 1.5, steps: 6, wide: 0.27 } as const;

/** how fast the water runs (squares a second): about as fast as what floats on it */
const STREAM = 0.65;

function floor(ctx: CanvasRenderingContext2D, g: CrossGame, C: Material) {
  if (stone && drawFloor(ctx, g)) {
    for (const l of g.lanes) if (l.water) drawStream(ctx, g, l.y, l.way, g.t * STREAM);
    for (const e of g.landings) { if (e.x0 > 0) drawStill(ctx, -0.5, e.x0 - 0.7, e.y, g.t); if (e.x1 < g.cols - 1) drawStill(ctx, e.x1 + 0.7, g.cols - 0.5, e.y, g.t); }
    return;
  }
  ctx.fillStyle = C.open;
  ctx.fillRect(-0.5, -0.5, g.cols, g.rows);
  for (const l of g.lanes) {
    if (l.water) {
      ctx.fillStyle = C.water; ctx.fillRect(-0.5, l.y - 0.5, g.cols, 1);
      // (it runs the way its row goes, each wave a little crest that leans there: he sees which way before he hops)
      ctx.strokeStyle = C.ripple; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const n = g.cols + 1, x = ((((i * 1.13 + g.t * STREAM * l.way) % n) + n) % n) - 1 + 0.5, y = l.y - 0.33 + ((i * 3) % 5) * 0.165;
        ctx.moveTo(x - 0.34 * l.way, y + 0.05); ctx.quadraticCurveTo(x - 0.12 * l.way, y + 0.06, x, y - 0.04); ctx.quadraticCurveTo(x + 0.03 * l.way, y + 0.06, x + 0.12 * l.way, y + 0.05);
      }
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = C.ground; ctx.fillRect(-0.5, l.y - 0.5, g.cols, 1);
    // (which way they walk, worn into the floor)
    ctx.strokeStyle = C.fleck; ctx.lineWidth = 0.06;
    ctx.beginPath();
    for (let x = 0; x < g.cols; x++) { ctx.moveTo(x - 0.12 * l.way, l.y - 0.16); ctx.lineTo(x + 0.12 * l.way, l.y); ctx.lineTo(x - 0.12 * l.way, l.y + 0.16); }
    ctx.stroke();
  }
  // (a bank that ends: still water beside it, and its own cut side, thick as no slab is, so that it is ground that stops and nothing that goes)
  for (const q of g.landings) for (const [a, b, at, d] of [[-0.5, q.x0 - 0.5, q.x0 - 0.5, -1], [q.x1 + 0.5, g.cols - 0.5, q.x1 + 0.5, 1]] as const) {
    if (b - a < 0.01) continue;
    ctx.fillStyle = C.water; ctx.fillRect(a, q.y - 0.5, b - a, 1);
    ctx.strokeStyle = C.ripple; ctx.lineWidth = 0.05; ctx.lineCap = 'round'; ctx.beginPath();
    // (it goes nowhere: short lines that only breathe)
    for (let i = 0; i < Math.round((b - a) * 1.4); i++) { const x = a + 0.5 + ((i * 1.37) % Math.max(0.1, b - a - 0.9)), y = q.y - 0.28 + ((i * 3) % 4) * 0.19, w = 0.1 + 0.04 * Math.sin(g.t * 1.6 + i * 1.9); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); }
    ctx.stroke();
    ctx.fillStyle = C.ground; ctx.fillRect(at - (d < 0 ? 0.16 : 0), q.y - 0.5, 0.16, 1);
    ctx.fillStyle = C.edge; ctx.fillRect(at + (d < 0 ? -0.2 : 0.14), q.y - 0.5, 0.06, 1); ctx.fillRect(at - 0.03, q.y - 0.5, 0.06, 1);
  }
  ctx.fillStyle = C.edge;
  for (const l of g.lanes) if (!l.water) { ctx.fillRect(-0.5, l.y - 0.53, g.cols, 0.05); ctx.fillRect(-0.5, l.y + 0.48, g.cols, 0.05); }
}

/** [ENG-W6LIGHTS] the small ones he carries, the same ten that sit on the chairs outside (animalArt.ts), all head on a little body: `k` which. They look where they are told to; `arms`,
 *  0 to 1: both stretched up */
function small(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, s: number, C: Material, look = { x: 0, y: 0.01 }, arms = 0, back = false) {
  ctx.save();
  // (`back`: turned the other way, on his back with its face out past his head)
  ctx.translate(x, y); ctx.scale(back ? -s : s, s);
  if (arms) for (const line of stone ? [C.ink, '#8a6f56'] : [C.beast]) {
    ctx.strokeStyle = line; ctx.lineWidth = stone && line === C.ink ? 0.15 : 0.1; ctx.lineCap = 'round';
    ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(0.14 * d, 0.3); ctx.lineTo(0.38 * d, 0.3 - 0.24 * arms); ctx.lineTo((0.46 - 0.04 * arms) * d, 0.3 - 0.66 * arms); } ctx.stroke();
  }
  if (stone) put(ctx, 'body', 0, 0.31, false, 1.1); else { dot(ctx, 0, 0.3, 0.17, C.beast); dot(ctx, 0, 0.33, 0.1, C.loose); }
  drawAnimal(ctx, k, 0, -0.06, 0.82, { how: 'flat', fur: C.beast, pale: C.mark, light: C.light, ink: C.ink }, { open: 1, x: look.x * 30, y: look.y * 30 });
  ctx.restore();
}

function chairs(ctx: CanvasRenderingContext2D, g: CrossGame, C: Material) {
  if (stone) {
    for (const x of g.spec.chairs) {
      const at = g.squares.findIndex((q) => q.x === x);
      put(ctx, g.turned(x) ? 'chairShut' : at < 0 ? 'chairEmpty' : 'chairTaken', x, 0);
      if (at >= 0) small(ctx, x, 0.02, at + (g.spec.first ?? 0), 0.95, C);
    }
    return;
  }
  for (let x = 0; x < g.cols; x++) {
    if (!g.spec.chairs.includes(x)) {
      ctx.fillStyle = C.hard; ctx.fillRect(x - 0.5, -0.5, 1, 1);
      ctx.fillStyle = C.hardTop; ctx.fillRect(x - 0.42, -0.42, 0.84, 0.1);
      continue;
    }
    const at = g.squares.findIndex((q) => q.x === x);
    ctx.fillStyle = C.edge; ctx.fillRect(x - 0.5, -0.5, 1, 1);
    if (g.turned(x)) {
      // (its back to him: a bare slab with a ring cut in it, no seat to be seen)
      ctx.fillStyle = C.looseEdge; ctx.beginPath(); ctx.roundRect(x - 0.42, -0.46, 0.84, 0.92, [0.2, 0.2, 0.05, 0.05]); ctx.fill();
      ctx.fillStyle = C.fleck; ctx.beginPath(); ctx.roundRect(x - 0.36, -0.4, 0.72, 0.84, [0.16, 0.16, 0.03, 0.03]); ctx.fill();
      ctx.strokeStyle = C.looseEdge; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.arc(x, 0, 0.2, 0, TAU); ctx.stroke();
      continue;
    }
    // (a stone chair: its back, its arms, its seat; empty, the seat is worn pale)
    ctx.fillStyle = C.looseEdge; ctx.beginPath(); ctx.roundRect(x - 0.42, -0.46, 0.84, 0.92, [0.2, 0.2, 0.05, 0.05]); ctx.fill();
    ctx.fillStyle = C.loose; ctx.beginPath(); ctx.roundRect(x - 0.36, -0.4, 0.72, 0.84, [0.16, 0.16, 0.03, 0.03]); ctx.fill();
    ctx.fillStyle = at < 0 ? C.light : C.edge; ctx.beginPath(); ctx.roundRect(x - 0.22, -0.02, 0.44, 0.36, 0.06); ctx.fill();
    ctx.fillStyle = C.looseEdge; ctx.fillRect(x - 0.42, 0.02, 0.13, 0.42); ctx.fillRect(x + 0.29, 0.02, 0.13, 0.42);
    if (at >= 0) small(ctx, x, 0.02, at + (g.spec.first ?? 0), 0.95, C);
  }
}

/** how far a thing on the water still is from its square, just after its step (squares): it goes there in CROSS.land */
const slide = (l: LaneNow) => (l.water && l.t < CROSS.land ? -l.way * (1 - l.t / CROSS.land) : 0);
/** the eleventh chair: plain, nothing cut in it, no wall round it */
function plain(ctx: CanvasRenderingContext2D, q: Square, C: Material) {
  if (stone) { put(ctx, 'plain', q.x, q.y); return; }
  ctx.fillStyle = C.edge; ctx.beginPath(); ctx.roundRect(q.x - 0.36, q.y - 0.44, 0.72, 0.88, 0.08); ctx.fill();
  ctx.fillStyle = C.loose; ctx.beginPath(); ctx.roundRect(q.x - 0.3, q.y - 0.38, 0.6, 0.4, 0.05); ctx.fill();
  ctx.beginPath(); ctx.roundRect(q.x - 0.3, q.y + 0.06, 0.6, 0.3, 0.05); ctx.fill();
}
/** a row over water: the ripples where things are coming, then the slabs or the turtles themselves */
function floats(ctx: CanvasRenderingContext2D, g: CrossGame, l: LaneNow, C: Material) {
  const off = slide(l), h = g.him, on = h.state === 'in' && h.hop >= 1 && h.y === l.y ? g.pair(l, h.x) : -1;
  for (let x = 0; x < g.cols; x++) if (g.shadow(l, x) && !g.foot(l, x)) {
    const u = 1 - (g.beat(l) - l.t) / g.spec.shadow;
    if (stone) { put(ctx, 'ring', x, l.y + 0.04, false, 0.5 + 0.42 * u, 0.35 + 0.65 * u); continue; }
    ctx.strokeStyle = C.ripple; ctx.lineWidth = 0.05; ctx.globalAlpha = 0.3 + 0.7 * u;
    for (const r of [0.2, 0.36]) { ctx.beginPath(); ctx.ellipse(x, l.y + 0.04, r * (0.7 + 0.4 * u), r * 0.55 * (0.7 + 0.4 * u), 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (stone && l.who === 'slab') { drawRaft(ctx, g, l, off); return; }
  // (one more square than the board at each side, so nothing pops in or out as it slides)
  for (let x = -1; x <= g.cols; x++) {
    if (!g.foot(l, x)) continue;
    const X = x + off;
    if (l.who === 'slab') {
      const left = !g.foot(l, x - 1), right = !g.foot(l, x + 1);
      ctx.fillStyle = C.looseEdge; ctx.fillRect(X - (left ? 0.45 : 0.505), l.y - 0.36, (left ? 0.45 : 0.505) + (right ? 0.45 : 0.505), 0.78);
      ctx.fillStyle = C.loose; ctx.fillRect(X - (left ? 0.39 : 0.505), l.y - 0.34, (left ? 0.39 : 0.505) + (right ? 0.39 : 0.505), 0.6);
      ctx.fillStyle = C.edge; if (!right) ctx.fillRect(X + 0.32, l.y - 0.34, 0.07, 0.6);
      continue;
    }
    // (a turtle: its shell, its head out the way it swims; about to go down it pulls it in, and gone it is a shade under the water)
    const under = l.under.get(g.pair(l, x)), going = under === undefined && g.pair(l, x) === on && g.stood > CROSS.sink - CROSS.warn, low = going ? 0.05 + Math.sin(g.t * 26) * 0.02 : 0;
    if (stone) {
      const sunk = under === undefined ? 0 : Math.min(1, under * 1.8);
      if (sunk > 0) put(ctx, 'turtleUnder', X, l.y + 0.05, l.way < 0, 0.94, sunk);
      if (sunk < 1) put(ctx, going || sunk > 0 ? 'turtleIn' : 'turtle', X, l.y + low, l.way < 0, 1, 1 - sunk);
      continue;
    }
    ctx.globalAlpha = under === undefined ? 1 : under < 0.4 ? 1 - under * 1.8 : 0.28;
    if (!going && under === undefined) { dot(ctx, X + 0.38 * l.way, l.y - 0.02, 0.13, C.beast); dot(ctx, X + 0.42 * l.way, l.y - 0.06, 0.035, C.mark); }
    for (const d of [-0.24, 0.24]) if (!going) dot(ctx, X + d, l.y + 0.28, 0.1, C.beast);
    ctx.fillStyle = C.beast; ctx.beginPath(); ctx.ellipse(X, l.y + low, 0.38, 0.32 - low, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = C.edge; ctx.beginPath(); ctx.ellipse(X, l.y - 0.03 + low, 0.29, 0.22 - low, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = C.beast; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(X, l.y - 0.24 + low); ctx.lineTo(X, l.y + 0.18); ctx.moveTo(X - 0.27, l.y + low); ctx.lineTo(X + 0.27, l.y + low); ctx.stroke();
    ctx.globalAlpha = 1;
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
  stone = C === MATERIALS.stone && loadCross(); // [ENG-W6MUD]
  floor(ctx, g, C);
  // (the way out, at his feet where he starts)
  if (stone) put(ctx, 'way', S.start.x, S.start.y + 0.4); else { ctx.fillStyle = C.light; ctx.fillRect(S.start.x - 0.34, S.start.y + 0.34, 0.68, 0.16); }
  for (const l of g.lanes) if (l.water) floats(ctx, g, l, C);
  if (S.eleventh) plain(ctx, S.eleventh, C);
  // the shadow of the next foot, before it comes down
  for (const l of g.lanes) if (!l.water) for (let x = 0; x < g.cols; x++) if (g.shadow(l, x)) {
    const u = 1 - (g.beat(l) - l.t) / S.shadow;
    if (stone) { put(ctx, 'shade', x, l.y + 0.2, false, 0.8 + 0.3 * u, 0.4 + 0.6 * u); continue; }
    ctx.globalAlpha = 0.25 + 0.45 * u; ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.ellipse(x, l.y + 0.18, 0.24 + 0.22 * u, 0.14 + 0.12 * u, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  const feet = (f: (l: LaneNow, x: number, lift: number) => void) => g.lanes.forEach((l, i) => {
    if (l.water) return;
    for (let x = 0; x < g.cols; x++) if (g.foot(l, x)) {
      const land = l.t < CROSS.land ? (1 - l.t / CROSS.land) * 0.3 : 0, bow = g.bow && g.bow.lane === i ? Math.sin(Math.min(1, g.bow.t) * Math.PI) * 0.35 : 0;
      // (stopped for him: every other foot is held in the air)
      const wait = l.held > 0 && x % 2 ? 0.26 : 0;
      f(l, x, Math.max(land, bow, wait));
    }
  });
  // (every shin first, then the chairs, every foot, and everybody small last: no leg ever hides a chair, a small one or him)
  feet((l, x, lift) => { if (!stone) shin(ctx, x, l.y, stick(l, x), lift, C); else if (!stick(l, x) && l.y !== 1) put(ctx, legOf(l.who as Walker), x, l.y - lift, l.way < 0, 1, 0.92); });
  chairs(ctx, g, C);
  // (the row right under the chairs: its legs fade before them. Behind the chairs they ended in a flat cut at the chairs' feet)
  if (stone) feet((l, x, lift) => { if (l.y === 1 && !stick(l, x)) putLowLeg(ctx, l.who as Walker, x, l.y - lift, l.way < 0, 0.92); });
  feet((l, x, lift) => { if (stone) put(ctx, stick(l, x) ? 'stick' : footOf(l.who as Walker), x, l.y + 0.06 - lift, l.way < 0); else foot(ctx, x, l.y, l.who as Walker, stick(l, x), lift, C); });
  // (the small ones still waiting; the next one is the one on his back)
  const on = g.squares.length;
  S.waiting.forEach((w, i) => {
    if (i < on) return;
    // (one rides by on its slab, and round again)
    const l = w.rides && g.lane(w.y), n = l ? l.ring.length : 1, q = l ? { x: ((((w.x + l.way * l.steps) % n) + n) % n) + slide(l), y: w.y } : w;
    if (q.x > g.cols) return;
    // (they all watch him; the next one bounces and stretches both arms up to him)
    const dx = h.x - q.x, dy = h.y - q.y, far = Math.hypot(dx, dy) || 1, next = i === on, b = Math.abs(Math.sin(g.t * (next ? 5 : 2) + i));
    small(ctx, q.x, q.y - b * (next ? 0.1 : 0.03), i + 1 + (S.first ?? 0), 0.95, C, { x: (dx / far) * 0.028, y: (dy / far) * 0.028 }, next ? 0.75 + 0.25 * b : 0);
  });
  // (carried, he slides with what he stands on)
  const own = g.lane(h.y), along = own && h.state === 'in' && h.hop >= 1 ? slide(own) : 0;
  const lean = g.lean, u = h.hop, x = h.fromX + (h.x - h.fromX) * u + along + lean.x, y = h.fromY + (h.y - h.fromY) * u - Math.sin(u * Math.PI) * 0.22 + lean.y;
  if (h.state !== 'sit') {
    if (u < 1) { ctx.globalAlpha = 0.25; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(h.fromX + (h.x - h.fromX) * u, h.fromY + (h.y - h.fromY) * u + 0.34, 0.22, 0.09, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    if (h.state === 'rub' && g.wet(Math.round(h.x), h.y)) {
      // (in the water: rings go out from where he went in)
      ctx.strokeStyle = C.light; ctx.lineWidth = 0.06;
      for (const k of [0, 0.35]) { const v = h.t / CROSS.rub - k; if (v > 0) { ctx.globalAlpha = Math.max(0, 1 - v); ctx.beginPath(); ctx.ellipse(h.x, h.y + 0.1, 0.3 + v * 0.7, 0.16 + v * 0.36, 0, 0, TAU); ctx.stroke(); } }
      ctx.globalAlpha = 1;
    }
    const whole = h.state === 'rub' ? 1 - h.t / CROSS.rub : h.state === 'drawn' ? h.t / CROSS.drawn : 1;
    // (over the little one on his back, the tries it has left: three with each new one; the one just lost goes as he is rubbed out)
    if (on < S.chairs.length && h.state !== 'drawn') for (let i = 0; i < CROSS.chips; i++) {
      const left = CROSS.chips - g.chips, lost = h.state === 'rub' && i === left, cx = x + (h.facing === 'left' ? 0.2 : -0.2) + (i - 1) * 0.2, cy = y - 0.74 - (i === 1 ? 0.05 : 0);
      if (i >= left && !lost) continue;
      ctx.globalAlpha = lost ? 1 - h.t / CROSS.rub : 1;
      dot(ctx, cx, cy - (lost ? h.t : 0) * 0.6, 0.09, C.looseEdge); dot(ctx, cx, cy - (lost ? h.t : 0) * 0.6, 0.062, C.pick);
      ctx.globalAlpha = 1;
    }
    if (whole > 0.6 && on < S.chairs.length) small(ctx, x - (h.facing === 'left' ? -0.3 : 0.3), y - 0.36, on + (S.first ?? 0), 0.62, C, undefined, 0, h.facing !== 'left');
    if (stone) {
      if (whole > 0) putHim(ctx, x, y, h.facing === 'left', u < 1, h.facing === 'up' ? -1 : h.facing === 'down' ? 1 : 0, whole);
      // (the dust of the stone he is rubbed out of)
      if (h.state === 'rub') for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.7 * whole; dot(ctx, x + Math.cos(i * 2.1) * 0.5, y + 0.6 - 1.2 * whole + Math.sin(i * 3.3) * 0.14, 0.13, '#d8ccb0'); }
      ctx.globalAlpha = 1;
    } else drawHim(ctx, { x, y, facing: h.facing === 'up' || h.facing === 'down' ? 'right' : h.facing, moving: u < 1, t: g.t, faint: false, whole, rubbing: h.state === 'rub' }, C);
  }
  ctx.restore();
}
