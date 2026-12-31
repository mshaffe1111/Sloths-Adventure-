/**
 * clawRootPiece — how a marked root LOOKS, and him going round it (clawRoot.ts; ENG-W6CLAW). A CODE-DRAWN STAND-IN until its paint: this world's own
 * root bark, worn through to pale wood where paws go, scored in threes on the top AND round the belly; a curled knob at an end he can go round, a
 * thin bare end where he cannot. It always comes from somewhere: it arches down into the ground or the water, or hangs from a trunk. The engine does the moving (engine.ts clawMove); this only draws.
 */
import { canvasLost } from '../canvasLost.ts';
import { hourAtPlace, layHour, skyHour } from '../skyHours.ts'; // (ENG-W6A)
import { CLAW, earthFoot, roundsAt, TREE_TALL, TREE_TOP, type ClawRoot, type StiltRoot } from '../clawRoot.ts';
import { drawRopeTuck } from '../heroRope.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import { inkContext } from '../inkBox.ts';
import { inkParts, stampParts, type InkPart } from '../inkCells.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const INK = '#1f1a17';
/** the picture's px a world px, sharp on a phone; room round the wood */
const SHARP = 2, PAD = 26;
/** World 6's own root bark (the roots under its shelves and stools): lit, its body, its shade, its dark belly; and the pale wood his claws have worn bare */
const BARK = { lit: '#8d8678', body: '#645d54', shade: '#474139', belly: '#2b2622', pale: '#eadbb6', worn: '#c4ad80' };
/** a steady 0..1 for the nth mark of this root: the same root always looks the same */
const at = (r: ClawRoot, n: number): number => { const s = Math.sin((r.x0 * 0.37 + n * 12.9898) * 43.758) * 1000; return s - Math.floor(s); };
/** how far the wood's middle line leans off straight at t (0..1 along it), px: a long slow bend. The top he stands on stays within 3 px of flat */
const bend = (r: ClawRoot, t: number): number => Math.sin(t * Math.PI * (1.3 + at(r, 1)) + at(r, 2) * 6) * 3;

const partsOf = new WeakMap<HTMLCanvasElement, readonly InkPart[] | null>();
export type Pic = { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number };
type P = readonly [number, number];
/** where a picture drawn round x 0 stands (px of the world) */
let standsAt: number | null = null;
/** a picture over world box x0..x1, y0..y1, drawn in world px */
function sheet(x0: number, y0: number, x1: number, y1: number, draw: (c: CanvasRenderingContext2D) => void, K = SHARP, inHour: boolean | 'mark' = true): Pic {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil((x1 - x0) * K); cv.height = Math.ceil((y1 - y0) * K);
  const c = cv.getContext('2d')!;
  c.scale(K, K); c.translate(-x0, -y0); c.lineCap = c.lineJoin = 'round';
  // (where its paint goes is kept: only that is stamped. A long root was a quarter of the screen of air, twice over; ENG-W6LEAF)
  const ink = inkContext(c);
  draw(ink.ctx);
  partsOf.set(cv, inkParts(ink.cells));
  const hour = inHour ? hourAtPlace(standsAt ?? (x0 + x1) / 2) : null; // (its own place's, where the hour turns as he goes: hourRow.ts)
  if (hour) layHour(c, hour.wood, x0, y0, x1 - x0, y1 - y0);
  // (a marked root is the way on: in a dark hour it keeps some light of its own, or it goes under in the wood behind it (6-9, SCOUT-W6))
  if (hour?.mark && inHour === 'mark') { c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(${hour.edge[0]}, ${hour.edge[1]}, ${hour.edge[2]}, ${hour.mark})`; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalCompositeOperation = 'source-over'; }
  return { cv, x: x0, y: y0, w: cv.width / K, h: cv.height / K };
}
/** a tapering root along points: its two sides, lit from above, its contour lines running with it */
function limb(c: CanvasRenderingContext2D, pts: readonly P[], wide: (u: number) => number, open = false, tone = BARK) {
  const n = pts.length - 1, side = (d: number): P[] => pts.map(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (wide(i / n) / 2) * d;
    return [x + ((b[1] - a[1]) / l) * w, y - ((b[0] - a[0]) / l) * w];
  });
  const A = side(1), B = side(-1);
  c.beginPath(); A.forEach(([x, y]) => c.lineTo(x, y)); [...B].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
  c.fillStyle = tone.body; c.fill();
  c.save(); c.clip();
  for (const [d, col, w] of [[-0.62, tone.belly, 0.5], [-0.25, tone.shade, 0.4], [0.6, tone.lit, 0.26]] as const) { c.beginPath(); side(d).forEach(([x, y]) => c.lineTo(x, y)); c.strokeStyle = col; c.lineWidth = wide(0.3) * w; c.globalAlpha = 0.75; c.stroke(); }
  c.globalAlpha = 1;
  for (const d of [-0.4, 0.1, 0.42]) { c.beginPath(); side(d).forEach(([x, y], i) => c.lineTo(x + Math.sin(i * 0.9 + d * 9) * 1.2, y)); c.strokeStyle = 'rgba(25,20,17,0.55)'; c.lineWidth = 1.3; c.stroke(); }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 2.6;
  for (const s of [A, B]) { c.beginPath(); s.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); }
  if (!open) { c.beginPath(); c.moveTo(...A[n]); c.lineTo(...B[n]); c.stroke(); }
}
const curve = (a: P, b: P, d: P, e: P, n = 18): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * d[0] + t ** 3 * e[0], u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * d[1] + t ** 3 * e[1]]; });

/** A STILT: its body is one tile of STEP px over and over, its bends periodic in it, from its splayed foot up out of the picture, or into a floor */
const STEP = 640, FOOT = 170;
/** over the foot of the earth it stands before, a trunk pales over so many px, from this far over that foot, in so many steps */
const SOFT = { px: 40, over: 22, steps: 10 } as const;
const waver = (s: StiltRoot, y: number): number => { const a = (y / STEP) * Math.PI * 2, k = s.x * 0.013; return s.w * (0.13 * Math.sin(a + k) + 0.06 * Math.sin(a * 2 + k * 3)); };
const swell = (s: StiltRoot, y: number): number => s.w * (1 + 0.07 * Math.sin((y / STEP) * Math.PI * 4 + s.x));
/** `part`: 'foot' its end piece, 'body' the tile. y is measured UP from the foot piece's top (0 there), so the pieces meet */
function stilt(s: StiltRoot, part: 'foot' | 'body'): Pic {
  const h = part === 'body' ? STEP : FOOT + 14, wide = s.w * 0.75 + (part === 'foot' ? 110 : 26);
  // (drawn round x 0, from y 0 at the join, up being less)
  const y0 = part === 'foot' ? 0 : -h;
  standsAt = s.x;
  const made = sheet(-wide, y0, wide, y0 + h, (c) => {
    if (part === 'foot') {
      // its trunk on down into the ground, and its roots leaving its sides low and long, the far ones behind it
      const mid = (y: number) => waver(s, -y), root = (d: number, y0: number, out: number, th: number) => limb(c, curve([mid(y0) + d * (s.w / 2 - 2), y0], [mid(y0) + d * s.w * 0.5, y0 + (FOOT - y0) * 0.5], [d * (s.w * 0.55 + out * 0.4), FOOT - 24], [d * (s.w * 0.5 + out), FOOT + 12], 14), (u) => th * Math.min(1, 0.12 + u * 3.2) * (1 - u * 0.62), true, TREE);
      root(-1, 78, 40, 20); root(1, 70, 46, 20);
      // (from the ground up, as its body is: the light falls on the same side of both)
      limb(c, Array.from({ length: 20 }, (_, i): P => { const y = FOOT + 14 - (i * (FOOT + 44)) / 19; return [mid(y), y]; }), (u) => swell(s, u * (FOOT + 44) - FOOT - 14) * (1 + 0.12 * (1 - u) ** 3), true, TREE);
      for (const d of [-0.3, 0.16, 0.36]) { c.beginPath(); for (let y = -10; y <= FOOT + 14; y += 8) c.lineTo(mid(y) + d * swell(s, -y) + 2 * Math.sin((-y / STEP) * Math.PI * 6 + d * 9), y); c.strokeStyle = d < 0 ? 'rgba(120,113,100,0.35)' : 'rgba(20,16,13,0.55)'; c.lineWidth = 1.6; c.stroke(); }
      root(-1, 26, 66, 26); root(1, 40, 60, 24);
      return;
    }
    const up = (y: number) => -y, pts = Array.from({ length: 41 }, (_, i): P => { const y = 24 - (i * (h + 48)) / 40; return [waver(s, up(y)), y]; });
    limb(c, pts, (u) => swell(s, u * (h + 48) - 24), true, TREE);
    // its long grain
    for (const d of [-0.3, 0.16, 0.36]) { c.beginPath(); for (const [x, y] of pts) c.lineTo(x + d * swell(s, up(y)) + 2 * Math.sin((up(y) / STEP) * Math.PI * 6 + d * 9), y); c.strokeStyle = d < 0 ? 'rgba(120,113,100,0.35)' : 'rgba(20,16,13,0.55)'; c.lineWidth = 1.6; c.stroke(); }
  }, 1.5);
  standsAt = null;
  return made;
}

/** the root itself, and its arching ends down to where they stand */
function paint(r: ClawRoot): Pic {
  const h = r.thick, w = r.x1 - r.x0, feet = r.feet ?? [], grown = r.grown ?? [], SINK = 46, over = grown.length ? 120 : PAD;
  const low0 = Math.max(r.y + h + (grown.length ? 130 : PAD), ...feet.map((f) => f.y + SINK)), wide = feet.length || grown.length ? 130 : PAD;
  return sheet(r.x0 - wide, r.y - over, r.x1 + wide, low0, (c) => {
    const left = roundsAt(r, -1), right = roundsAt(r, 1), step = 12, n = Math.ceil(w / step), stands = (e: -1 | 1) => feet.some((f) => f.end === e) || grown.some((g) => g.end === e);
    // the ends that hold it: each arches out and down, a thinner one beside it, their toes in the earth, or lost in the water
    for (const f of feet) {
      const ex = f.end < 0 ? r.x0 : r.x1, y = r.y + h / 2, drop = f.y - y, d = f.end, foot = f.y + (f.wet ? SINK : 7);
      limb(c, curve([ex - d * 74, y + 2], [ex - d * 30, y + 6], [ex - d * 6, y + drop * 0.35], [ex + d * 4, foot], 14), (u) => 17 - 8 * u);
      limb(c, curve([ex - d * 20, y], [ex + d * 26, y - 3], [f.x + d * 2, y + drop * 0.2], [f.x + d * 4, foot]), (u) => h * 0.92 - (h * 0.92 - 17) * Math.min(1, u * 1.15), f.wet);
      { const L = curve([ex - d * 20, y], [ex + d * 26, y - 3], [f.x + d * 2, y + drop * 0.2], [f.x + d * 4, foot]).slice(1, 9); c.beginPath(); L.forEach(([x, q], i) => c.lineTo(x + d * (i / 8) * 7, q - h * 0.36 * (1 - i / 11))); c.strokeStyle = BARK.pale; c.lineWidth = 5; c.globalAlpha = 0.85; c.stroke(); c.globalAlpha = 1; }
      if (!f.wet) for (const [dx, l] of [[-1, 24], [1, 28], [0.3, 15]] as const) limb(c, curve([f.x + d * 3, f.y - 13], [f.x + dx * l * 0.5, f.y - 9], [f.x + dx * l * 0.9, f.y - 4], [f.x + dx * l * 1.2, f.y + 5], 8), (u) => 10 - 7 * u);
    }
    // under the water's top it goes from sight
    for (const f of feet) if (f.wet) {
      const g = c.createLinearGradient(0, f.y - 2, 0, f.y + SINK - 4); g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(f.end < 0 ? r.x0 - wide : r.x1 - 90, f.y - 2, wide + 90, SINK + 4); c.restore();
    }
    c.translate(r.x0, r.y);
    // (its whole thickness wherever his hands go, CLAW.tip in from a bare end, and to a point past that; swollen a little at each knuckle)
    const thin = (t: number): number => Math.min(left || stands(-1) ? 1 : 0.3 + (0.7 * t * w) / CLAW.tip, right || stands(1) ? 1 : 0.3 + (0.7 * (1 - t) * w) / CLAW.tip, 1);
    const knuckle = (t: number): number => 4 * Math.max(0, Math.sin(t * w * 0.021 + at(r, 3) * 6)) ** 3;
    const top = (t: number) => bend(r, t) + (1 - thin(t)) * h * 0.16 - knuckle(t) * 0.25, low = (t: number) => h * (0.16 + 0.84 * thin(t)) + bend(r, t) * 1.6 + knuckle(t) + thicker(r, r.x0 + t * w);
    const edge = (f: (t: number) => number, back: boolean) => { for (let i = 0; i <= n; i++) { const t = (back ? n - i : i) / n; c.lineTo(t * w, f(t)); } };
    const outline = () => { c.beginPath(); edge(top, false); c.quadraticCurveTo(w + (right ? 20 : 12), (top(1) + low(1)) / 2, w, low(1)); edge(low, true); c.quadraticCurveTo(left ? -20 : -12, (top(0) + low(0)) / 2, 0, top(0)); c.closePath(); };
    outline();
    const g = c.createLinearGradient(0, -3, 0, h + 8);
    for (const [q, k] of [[0, BARK.lit], [0.2, BARK.body], [0.6, BARK.shade], [1, BARK.belly]] as const) g.addColorStop(q, k);
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    // where paws go: the bark worn through to pale wood, a hand's breadth at a time, along the top edge and round the belly
    const worn: Array<{ x: number; under: boolean }> = [];
    // (none on top where wood stands on it, nor right at its foot: no paw goes there)
    const wood = [...(r.stumps ?? []), ...(r.trunk ? [r.trunk] : [])].map((q) => [q.x0 - r.x0 - 34, q.x1 - r.x0 + 34] as const), covered = (x: number) => wood.some(([a, b]) => x > a && x < b);
    for (let i = 0, x = 30; x < w - 24; i++, x += 50 + 30 * at(r, i + 80)) if (i % 2 === 1 || !covered(x)) worn.push({ x, under: i % 2 === 1 });
    for (const [i, q] of worn.entries()) {
      const t = q.x / w, y = q.under ? low(t) : top(t), d = q.under ? -1 : 1, R = 24 + 6 * at(r, i + 90);
      c.beginPath(); c.moveTo(q.x - R, y - d * 4);
      for (let k = 0; k <= 16; k++) c.lineTo(q.x - R + (k / 16) * 2 * R, y + d * (Math.sin((k / 16) * Math.PI) ** 0.6 * 17 + 2.2 * Math.sin(k * 2.1 + i)));
      c.lineTo(q.x + R, y - d * 4); c.closePath();
      const pg = c.createLinearGradient(0, y, 0, y + d * 20); pg.addColorStop(0, q.under ? BARK.worn : BARK.pale); pg.addColorStop(1, q.under ? BARK.pale : BARK.worn);
      c.fillStyle = pg; c.fill(); c.strokeStyle = 'rgba(31,26,23,0.65)'; c.lineWidth = 1.4; c.stroke();
    }
    // the bark's own lines run with the bend and close up toward the belly, broken where it is worn through
    for (const [q, a] of [[0.22, 0.4], [0.38, 0.5], [0.54, 0.55], [0.68, 0.6], [0.8, 0.6]] as const) {
      c.beginPath(); let down = false;
      for (let i = 0; i <= n * 2; i++) {
        const t = i / (n * 2), x = t * w, bare = worn.some((z) => Math.abs(z.x - x) < 24 && (z.under ? q > 0.5 : q < 0.5));
        if (bare) { down = false; continue; }
        const y = top(t) + (low(t) - top(t)) * (q + 0.035 * Math.sin(x * 0.03 + q * 20 + at(r, 7) * 6));
        if (down) c.lineTo(x, y); else c.moveTo(x, y);
        down = true;
      }
      c.strokeStyle = `rgba(25,20,17,${a})`; c.lineWidth = 1.5; c.stroke();
    }
    // THE WAY ON IS THE LIGHTEST WOOD IN THE PICTURE: its top edge worn pale from end to end (the light from above on wood that paws go over), its lower side uneven
    const span = (x0: number, x1: number) => {
      const m = Math.max(2, Math.round((x1 - x0) / 9)), deep = (k: number) => 8.5 + 2.4 * Math.sin(k * 1.7 + at(r, 5) * 6) + 1.6 * Math.sin(k * 0.61);
      const y = (k: number) => top(Math.min(1, Math.max(0, (x0 + ((x1 - x0) * k) / m) / w)));
      c.beginPath(); for (let k = 0; k <= m; k++) c.lineTo(x0 + ((x1 - x0) * k) / m, y(k) - 2);
      for (let k = m; k >= 0; k--) c.lineTo(x0 + ((x1 - x0) * k) / m, y(k) + deep(k)); c.closePath();
      const e = c.createLinearGradient(0, -2, 0, 13); e.addColorStop(0, '#fbf1d3'); e.addColorStop(0.45, BARK.pale); e.addColorStop(1, BARK.worn); c.fillStyle = e; c.fill();
      c.beginPath(); for (let k = 0; k <= m; k++) c.lineTo(x0 + ((x1 - x0) * k) / m, y(k) + deep(k)); c.strokeStyle = 'rgba(31,26,23,0.45)'; c.lineWidth = 1.2; c.stroke();
    };
    let from = -14;
    for (const [a, b] of [...wood].sort((p, q) => p[0] - q[0])) { if (a + 26 > from) span(from, a + 26); from = Math.max(from, b - 26); }
    if (from < w) span(from, w + 14);
    // (under a tree the way on is underneath: there the worn edge runs along its belly, so the pale line goes from end to end)
    for (const [a, b] of wood) {
      const x0 = Math.max(-6, a - 8), x1 = Math.min(w + 6, b + 8), m = Math.max(2, Math.round((x1 - x0) / 9)), y = (k: number) => low(Math.min(1, Math.max(0, (x0 + ((x1 - x0) * k) / m) / w)));
      c.beginPath(); for (let k = 0; k <= m; k++) c.lineTo(x0 + ((x1 - x0) * k) / m, y(k) + 2);
      for (let k = m; k >= 0; k--) c.lineTo(x0 + ((x1 - x0) * k) / m, y(k) - (8 + 2.2 * Math.sin(k * 1.9 + at(r, 6) * 6)) * Math.min(1, k / 2, (m - k) / 2));
      c.closePath(); c.fillStyle = '#dcc89c'; c.fill(); c.strokeStyle = 'rgba(31,26,23,0.4)'; c.lineWidth = 1.2; c.stroke();
    }
    // and his claws in it, in threes
    for (const [i, q] of worn.entries()) {
      const t = q.x / w, y = q.under ? low(t) - 1 : top(t) + 1, d = q.under ? -1 : 1, lean = (at(r, i + 100) - 0.5) * 8;
      for (let k = -1; k <= 1; k++) {
        const len = 15 + 4 * at(r, i * 3 + k + 110) - Math.abs(k) * 2, x = q.x + k * 7.5;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.2, y + d * len * 0.5, x + lean, y + d * len); c.strokeStyle = '#5b412a'; c.lineWidth = 2.6; c.stroke();
      }
    }
    c.restore();
    // (no line across an end that runs on into its arch)
    c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); edge(top, false); c.stroke(); c.beginPath(); edge(low, false); c.stroke();
    if (!stands(1)) { c.beginPath(); c.moveTo(w, top(1)); c.quadraticCurveTo(w + 12, (top(1) + low(1)) / 2, w, low(1)); c.stroke(); }
    if (!stands(-1)) { c.beginPath(); c.moveTo(0, top(0)); c.quadraticCurveTo(-12, (top(0) + low(0)) / 2, 0, low(0)); c.stroke(); }
    // the round end: the root curls in on itself, worn pale at its heart
    for (const [on, t, s] of [[left, 0, -1], [right, 1, 1]] as const) {
      if (!on) continue;
      const x = t * w + s * 2, y = (top(t) + low(t)) / 2, R = h / 2 + 4, k = c.createRadialGradient(x - 4, y - 7, 2, x, y, R);
      for (const [q, col] of [[0, BARK.pale], [0.4, BARK.worn], [0.62, BARK.body], [1, BARK.belly]] as const) k.addColorStop(q, col);
      c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fillStyle = k; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.beginPath(); for (let a = 0; a < Math.PI * 4; a += 0.2) c.lineTo(x + s * Math.cos(a) * (2 + a * 1.25), y + Math.sin(a) * (2 + a * 1.25));
      c.strokeStyle = 'rgba(31,26,23,0.8)'; c.lineWidth = 2; c.stroke();
    }
    c.translate(-r.x0, -r.y);
    // an end grown out of a stilt or a wall: its edges sweep up and down into the wood that holds it, its grain with them, and its tone fades into that wood's: one tree, no seam
    for (const g of grown) {
      const ex = g.end < 0 ? r.x0 : r.x1, d = g.end, y = r.y + h / 2, in0 = ex - d * 46, hold = g.on === 'stilt' ? g.x + d * g.w * 0.1 : g.x + d * 14;
      // (the edge at v, -1 its top .. 1 its underside: along the root, then round and away up or down the holder)
      const edge = (v: number): P[] => curve([in0, y + v * h * 0.47], [ex + (hold - ex) * 0.1, y + v * h * 0.5], [ex + (hold - ex) * 0.72, y + v * (h * 0.5 + 14)], [hold - d * 2 * (1 - Math.abs(v)), y + v * (v < 0 ? 96 : 112)], 16);
      const top = edge(-1), low = edge(1), across = (stops: ReadonlyArray<readonly [number, string]>) => { const k = c.createLinearGradient(in0, 0, hold, 0); for (const [q, col] of stops) k.addColorStop(q, col); return k; };
      c.save(); c.beginPath(); top.forEach(([x, q]) => c.lineTo(x, q)); [...low].reverse().forEach(([x, q]) => c.lineTo(x, q)); c.closePath(); c.clip();
      c.fillStyle = across([[0, 'rgba(70,65,57,0)'], [0.45, TREE.body], [0.72, TREE.body], [1, 'rgba(70,65,57,0)']]); c.fillRect(Math.min(in0, hold), y - 120, Math.abs(hold - in0), 240);
      for (const [v, col, w] of [[-0.8, TREE.lit, 9], [-0.42, TREE.lit, 6], [0.35, TREE.shade, 9], [0.62, TREE.belly, 9], [0.88, TREE.belly, 8]] as const) { c.beginPath(); edge(v).forEach(([x, q]) => c.lineTo(x, q)); c.strokeStyle = across([[0, `${col}00`], [0.5, col], [1, col]]); c.lineWidth = w; c.globalAlpha = 0.7; c.stroke(); }
      c.globalAlpha = 1;
      for (const v of [-0.6, -0.25, 0.08, 0.45, 0.75]) { c.beginPath(); edge(v).forEach(([x, q]) => c.lineTo(x, q)); c.strokeStyle = across([[0, 'rgba(25,20,17,0)'], [0.35, 'rgba(25,20,17,0.7)'], [0.85, 'rgba(25,20,17,0.6)'], [1, 'rgba(25,20,17,0.1)']]); c.lineWidth = 1.6; c.stroke(); }
      c.restore();
      // the two outer edges in ink, thinning out along the holder
      for (const e of [top, low]) for (let i = 1; i < e.length; i++) { c.beginPath(); c.moveTo(...e[i - 1]); c.lineTo(...e[i]); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 2.8 * Math.min(1, 1.7 * (1 - i / e.length) + 0.15); c.stroke(); }
      c.lineCap = 'butt';
    }
  }, SHARP, 'mark');
}

/** the root alone, for a picture that is no stage (How to Play): painted once, then stamped */
export function drawClawRoot(ctx: CanvasRenderingContext2D, r: ClawRoot, had: { pic?: Pic }): void {
  if (!had.pic || canvasLost(had.pic.cv, 'clawRoot')) had.pic = paint(r);
  ctx.drawImage(had.pic.cv, had.pic.x, had.pic.y, had.pic.w, had.pic.h);
}

/** the tree itself, a step darker than the root he takes: never the lightest wood */
const TREE = { ...BARK, lit: '#5d574d', body: '#464139', shade: '#35312b', belly: '#221f1b' };
/** a step dimmer: the stilt roots, back behind him */
const DIM = { ...BARK, lit: '#4d4941', body: '#38342f', shade: '#2b2824', belly: '#1d1a18' };
/** gray water has taken a root this far under its top (px) */
const GONE = 26;
/** the trunk's stilt roots, one picture: arched out of its foot and down to the ground or the bed, dimmer still under clear water, gone under gray */
function stilts(r: ClawRoot): Pic {
  const t = r.trunk!, S = r.stilts ?? [], top = r.y - 30, sunk = S.find((q) => q.water && q.water.tide === undefined && !q.water.clear)?.water, w = t.x1 - t.x0;
  // (still gray water takes them a hand under its top: nothing of the picture is kept below that. It went down to the bed, 400 px of air on every frame: 2.6 of the 6.5 ms these
  //  trees took of 6-2's 20, DIRECT-62)
  const low = Math.min(Math.max(...S.map((q) => q.y)) + 12, sunk ? sunk.y + GONE + 1 : Infinity);
  return sheet(t.x0 - 110, top, t.x1 + 110, low, (c) => {
    // (the outer two last: they stand a little nearer)
    for (const q of [...S].sort((a, b) => Math.abs(a.u - 0.5) - Math.abs(b.u - 0.5))) {
      const d = q.u < 0.5 ? -1 : 1, out = Math.abs(q.u - 0.5) * 2, from: P = [t.x0 + w * (0.14 + 0.72 * q.u), r.y - 16], drop = q.y - from[1], far = q.x - from[0];
      const leg = curve(from, [from[0] + far * (0.5 + 0.5 * out), from[1] + 34 + 30 * (1 - out)], [q.x + d * 12 * out, from[1] + drop * 0.42], [q.x, q.y + 8], 22);
      limb(c, leg, (u) => 24 - 13 * Math.min(1, u * 1.6) + 3 * Math.sin(u * 9 + q.x) * u, true, DIM);
      // a thinner one parts from it on its way down
      const k = 9, off = d * (18 + 16 * at(r, q.x)), P0 = leg[k];
      limb(c, curve(P0, [P0[0] + off * 0.7, P0[1] + 14], [P0[0] + off, P0[1] + drop * 0.25], [q.x + off, q.y + 8], 14), (u) => 10 - 4 * u, true, DIM);
    }
    // (water that moves is not in the picture: it is asked as it is drawn)
    for (const q of S) if (q.water && q.water.tide === undefined) {
      const wide = 110 + w / 2, x = (t.x0 + t.x1) / 2, y = q.water.y;
      c.save(); c.globalCompositeOperation = 'destination-out';
      if (q.water.clear) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(x - wide, y + 3, wide * 2, low - y); }
      else { const g = c.createLinearGradient(0, y, 0, y + GONE); g.addColorStop(0, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(x - wide, y, wide * 2, low - y + 8); }
      c.restore();
      break;
    }
  }, 1.5);
}

/** upright wood growing out of the root, x0 to x1: `kind` a stump broken off at y0; a trunk's foot; or a length of trunk that follows on itself */
const RUN = 340;
/** its bark follows on itself every so many px, and one is laid that far over the other: each runs on 3 px under the next one down. Edge to edge a hair of sky stood between them whenever the
 *  view was not at its plain size */
const ON = RUN - 3;
interface Upright { x0: number; x1: number; up: number; broken?: true }
const uprights = (r: ClawRoot): Upright[] => [...(r.trunk ? [{ ...r.trunk, up: Infinity }] : []), ...(r.stumps ?? [])];
/** how far its foot runs out into the root on side d: about its own width, short of the root's end, and of the next tree's foot */
const reach = (r: ClawRoot, q: Upright, d: -1 | 1): number => {
  const edge = d < 0 ? q.x0 : q.x1, next = Math.min(...uprights(r).filter((o) => o.x0 !== q.x0).map((o) => (d < 0 ? edge - o.x1 : o.x0 - edge)).filter((g) => g >= 0), Infinity);
  return Math.max(0, Math.min(Math.max(64, Math.min(150, (q.x1 - q.x0) * 1.05)), d < 0 ? edge - r.x0 : r.x1 - edge, next * 0.52));
};
/** how much thicker the root is there: most under a tree, nothing at its ends (drawn only: his hands sink a little into it) */
const thicker = (r: ClawRoot, x: number): number => 9 * Math.max(0, ...uprights(r).map((q) => {
  const out = x < q.x0 ? (q.x0 - x) / (reach(r, q, -1) * 1.4 + 1) : x > q.x1 ? (x - q.x1) / (reach(r, q, 1) * 1.4 + 1) : 0;
  return out >= 1 ? 0 : (0.5 + 0.5 * Math.cos(out * Math.PI)) * Math.min(1, (x - r.x0) / 60, (r.x1 - x) / 60);
}));
function upright(r: ClawRoot, q: Upright, y0: number, y1: number, kind: 'stump' | 'foot' | 'run', n: number): Pic {
  const { x0, x1 } = q, w = x1 - x0, cx = (x0 + x1) / 2, flare = kind !== 'run', pad = flare ? PAD : 10, L = flare ? reach(r, q, -1) : 0, R = flare ? reach(r, q, 1) : 0, deep = r.thick;
  // (a length of trunk is as wide as its wood and its ink, no air beside it)
  return sheet(x0 - L - pad, y0 - (kind === 'stump' ? PAD : 0), x1 + R + pad, y1 + (flare ? deep + 16 : 0), (c) => {
    // ONE BODY WITH THE ROOT: every line of its bark comes down the tree, turns, and runs on along the root, the outer ones along its top, the inner ones deeper. u: -1 its left side .. 1 its right
    const wob = (y: number, i: number, a: number) => Math.sin(((y - y0) / ON) * Math.PI * 2 * (1 + (i % 3)) + a * 6) * 3;
    const line = (u: number, i = 0, a = 0, k = 0): P[] => {
      const x = cx + u * (w / 2 - 2), sway = (y: number) => (w < 110 ? 0 : 3.2 * Math.sin(((y - y0) / ON) * Math.PI * 2) + u * 2.4 * Math.sin(((y - y0) / ON) * Math.PI * 4)), d = u < 0 ? -1 : 1, v = Math.abs(u), out = d < 0 ? L : R, rise = Math.min(34 + out * 0.62, (y1 - y0) * 0.62) * (0.45 + 0.55 * v);
      const ys = flare ? y1 - rise : y1 + 8, yr = y1 + 1 + (1 - v) * deep * 0.86, pts: P[] = [];
      for (let y = y0 - 10; y < ys; y += 10) pts.push([x + sway(y) + k * wob(y, i, a), y]);
      const xs = x + sway(ys) + k * wob(ys, i, a);
      return flare ? [...pts, ...curve([xs, ys], [xs, ys + (yr - ys) * 0.72], [x + d * out * v * 0.24, yr - 1], [x + d * out * (0.25 + 0.75 * v), yr], 18)] : [...pts, [xs, ys]];
    };
    const A = line(-1), B = line(1), top = kind === 'stump' ? y0 + 9 : y0 - 10;
    c.beginPath(); c.moveTo(A[0][0], top); A.filter((p) => p[1] > top).forEach((p) => c.lineTo(...p));
    if (flare) { c.lineTo(A.at(-1)![0], y1 + deep + 4); c.lineTo(B.at(-1)![0], y1 + deep + 4); }
    B.filter((p) => p[1] > top).reverse().forEach((p) => c.lineTo(...p)); c.lineTo(B[0][0], top); c.closePath();
    const from = x0 - L, all = w + L + R, at01 = (x: number) => Math.min(1, Math.max(0, (x - from) / all)), g = c.createLinearGradient(from, 0, from + all, 0);
    for (const [k, col] of [[from, TREE.body], [x0 - 1, TREE.body], [x0 + w * 0.24, TREE.lit], [x0 + w * 0.52, TREE.body], [x0 + w * 0.82, TREE.shade], [x1 + 1, TREE.belly], ...(R > 2 ? [[x1 + R * 0.4, TREE.shade], [x1 + R, TREE.body]] as const : [])] as const) g.addColorStop(at01(k), col);
    c.save(); c.clip(); c.fillStyle = g; c.fillRect(from - 12, y0 - 12, all + 24, y1 - y0 + deep + 30); // (as far out as it leans: short of that, a slit of sky stood inside its outline)
    // (light along the top of each spreading foot)
    if (flare) for (const [u, col, wd] of [[-0.93, TREE.lit, 8], [0.93, TREE.lit, 5]] as const) { const p = line(u).slice(-19), k = c.createLinearGradient(0, p[0][1], 0, p.at(-1)![1]); k.addColorStop(0, `${col}00`); k.addColorStop(0.75, col); c.beginPath(); p.forEach((z) => c.lineTo(...z)); c.strokeStyle = k; c.globalAlpha = 0.8; c.lineWidth = wd; c.stroke(); c.globalAlpha = 1; }
    for (let i = 1, k = Math.max(4, Math.round(w / 13)); i < k; i++) { c.beginPath(); line((i / k) * 2 - 1, i, at(r, i * 7 + n), 1).forEach((p) => c.lineTo(...p)); c.strokeStyle = i % 3 ? 'rgba(25,20,17,0.6)' : 'rgba(120,113,100,0.3)'; c.lineWidth = i % 3 ? 1.8 : 1.3; c.stroke(); }
    c.restore();
    // its two sides in ink, thinning out as they go over into the root's own top
    for (const e of [A, B]) for (let i = 1; i < e.length; i++) { if (e[i - 1][1] < top - 1) continue; const k = flare ? Math.max(0, (i - (e.length - 12)) / 12) : 0; c.beginPath(); c.moveTo(...e[i - 1]); c.lineTo(...e[i]); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 3 * (1 - 0.6 * k); c.stroke(); }
    c.lineCap = 'butt';
    if (flare) {
      // it melts into the root: out along both feet, and down into its belly
      c.globalCompositeOperation = 'destination-out';
      for (const [e, f] of [[x0 - L - PAD, x0 - L * 0.42], [x1 + R + PAD, x1 + R * 0.42]] as const) { const k = c.createLinearGradient(e, 0, f, 0); k.addColorStop(0, 'rgba(0,0,0,1)'); k.addColorStop(0.2, 'rgba(0,0,0,0.95)'); k.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = k; c.fillRect(Math.min(e, f), y0 - PAD, Math.abs(f - e), y1 - y0 + PAD + deep + 20); }
      const k = c.createLinearGradient(0, y1 + deep * 0.3, 0, y1 + deep * 0.95); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = k; c.fillRect(x0 - L - PAD, y1 + deep * 0.3, all + PAD * 2, deep + 20);
      c.globalCompositeOperation = 'source-over';
    }
    // a stump's broken top: a rim of bark round pale heartwood, seen a little from above
    if (kind === 'stump') {
      const rim = (k: number, dy: number) => { c.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2; c.lineTo(cx + Math.cos(a) * (w / 2 - 1) * k, y0 + 9 + dy + Math.sin(a) * 9 * k + (Math.sin(a) < 0 ? -3 * at(r, n * 31 + i) : 0)); } c.closePath(); };
      rim(1, 0); c.fillStyle = TREE.shade; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      rim(0.8, 0.5); c.fillStyle = BARK.worn; c.fill(); c.lineWidth = 1.4; c.stroke();
      for (const k of [0.55, 0.3]) { rim(k, 0.5); c.strokeStyle = 'rgba(91,65,42,0.7)'; c.lineWidth = 1.3; c.stroke(); }
    }
  }, SHARP, 'mark');
}

/** he has hung still this long (s) before his toes come up, and they take this long */
const TUCK = { after: 0.12, over: 0.16 } as const;

/** a picture at (x, y), only what lies between world y `a` and `b` of it; with `host`, in ink (ENG-W6STROKE: given on a stage that begins on bare paper alone, so no other clips), which takes whole pictures alone: there a part is clipped */
function stamp(ctx: CanvasRenderingContext2D, host: PieceHost | null, cv: HTMLCanvasElement, x: number, y: number, w: number, h: number, a = -Infinity, b = Infinity) {
  const from = Math.max(a, y), to = Math.min(b, y + h);
  if (to - from <= 0.5) return;
  if (from === y && to === y + h) { if (!host?.inked?.(ctx, cv, x, y, w, h)) paintOnly(ctx, cv, x, y, w, h); return; }
  if (host?.inked) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, from, w, to - from); ctx.clip();
    const done = host.inked(ctx, cv, x, y, w, h);
    ctx.restore();
    if (done) return;
  }
  const k = cv.height / h;
  paintOnly(ctx, cv, x, from, w, to - from, (from - y) * k, (to - from) * k);
}
/** the picture's part from its own `sy` on, `sh` high, where it has paint */
function paintOnly(ctx: CanvasRenderingContext2D, cv: HTMLCanvasElement, x: number, y: number, w: number, h: number, sy = 0, sh = cv.height) {
  const parts = typeof ctx.getTransform === 'function' ? partsOf.get(cv) : null;
  stampParts(ctx, cv, parts, parts ? ctx.getTransform() : ONE, 0, sy, cv.width, sh, x, y, w, h);
}
const ONE = { a: 1, d: 1, e: 0, f: 0 };

/** WHAT GROWS ON A GREAT TRUNK (READ-2 on 6-2: "bare pipes"): a hollow, a broken bough, a cushion of moss, a knot, one every 200 to 300 px up it, never low enough to look like a way
 *  up (his best jump is 194; nothing under DRESS.from). The same tree always wears the same ones; drawn once each, over the bark that follows on itself */
const DRESS = { from: 262, step: 196, more: 96, top: 1900 } as const;
type Grown = 'hollow' | 'bough' | 'moss' | 'knot' | 'toe';
const GROWS: readonly Grown[] = ['bough', 'hollow', 'moss', 'bough', 'knot', 'moss', 'hollow'];
const MOSS = ['#4c5434', '#66703f', '#87905a'] as const;
/** in a dark hour: that hour lays its hue over all of a picture and leaves its lights, so pale moss came out as gray smoke on a dark trunk (6-9, READ-2). No lighter than the bark, and greener by
 *  itself, some of which stays */
const NIGHT_MOSS = ['#17300c', '#24480f', '#386314'] as const;
export const mossNow = (): readonly string[] => (skyHour()?.mark ? NIGHT_MOSS : MOSS);
/** the lightest of a great trunk's bark */
export const barkLit = (): string => TREE.lit;
const HALF: Readonly<Record<Grown, readonly [number, number, number]>> = { hollow: [44, 62, 66], bough: [120, 104, 66], moss: [46, 52, 60], knot: [32, 34, 34], toe: [44, 84, 92] };
/** a cushion of moss along these points: lobes, dark under, light on top */
function moss(c: CanvasRenderingContext2D, pts: readonly P[], size: number, seed: number) {
  for (const [k, [dy, z]] of ([[3, 1.12], [0, 1], [-3, 0.68]] as const).entries()) {
    c.fillStyle = mossNow()[k];
    for (const [i, [x, y]] of pts.entries()) { const w = size * z * (0.72 + 0.4 * Math.abs(Math.sin(i * 2.3 + seed * 9))); c.beginPath(); c.ellipse(x, y + dy, w, w * 0.72, 0, 0, Math.PI * 2); c.fill(); }
  }
}
function grownOn(r: ClawRoot, q: Upright, kind: Grown, y: number, n: number): Pic {
  const side: -1 | 1 = kind === 'toe' ? (q.x1 > r.x1 - TIP ? 1 : -1) : at(r, n * 5 + 40) < 0.5 ? -1 : 1, w = q.x1 - q.x0, edge = side < 0 ? q.x0 : q.x1, u = at(r, n * 5 + 41);
  const x = kind === 'bough' || kind === 'toe' ? edge : kind === 'moss' ? edge - side * 9 : (q.x0 + q.x1) / 2 + (u - 0.5) * Math.max(0, w - 110), [hx, up, down] = HALF[kind];
  return sheet(x - (kind === 'bough' && side > 0 ? 40 : hx), y - up, x + (kind === 'bough' && side < 0 ? 40 : hx), y + down, (c) => {
    const ring = (rx: number, ry: number, k: number, dx = 0, dy = 0) => { c.beginPath(); for (let i = 0; i <= 30; i++) { const a = (i / 30) * Math.PI * 2; c.lineTo(x + dx + Math.cos(a) * rx * (1 + k * Math.sin(a * 3 + n)), y + dy + Math.sin(a) * ry * (1 + k * Math.cos(a * 2 + n * 2))); } c.closePath(); };
    if (kind === 'hollow' || kind === 'knot') {
      const big = kind === 'hollow', rx = big ? 21 + 5 * u : 11 + 4 * u, ry = big ? 35 + 9 * u : 14 + 4 * u;
      // the bark parts and goes round it, a lip swollen by the years
      for (const d of [-1, 1]) for (const [k, v] of [[1.8, 0.62], [1.5, 0.8]] as const) { c.beginPath(); for (let i = -8; i <= 8; i++) { const a = (i / 8) * v * Math.PI * 0.5; c.lineTo(x + d * Math.cos(a) * rx * k, y + Math.sin(a) * ry * (k + 0.25)); } c.strokeStyle = '#2a2420'; c.lineWidth = 1.6; c.stroke(); }
      ring(rx * 1.28, ry * 1.2, 0.04); c.fillStyle = TREE.shade; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
      c.save(); c.clip(); ring(rx * 1.24, ry * 1.18, 0.04, -3.5, -4); c.strokeStyle = TREE.lit; c.lineWidth = 6; c.stroke(); c.restore();
      if (big) {
        ring(rx, ry, 0.06); const g = c.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#0f0c0b'); g.addColorStop(0.7, '#1b1613'); g.addColorStop(1, '#2f2822'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
        moss(c, Array.from({ length: 6 }, (_, i): P => [x - rx * 1.05 + (i / 5) * rx * 2.1, y + ry * 1.12 - Math.abs(i / 5 - 0.5) * 9]), 9, u);
      } else for (const k of [0.8, 0.45]) { ring(rx * k, ry * k, 0.08); c.fillStyle = k > 0.6 ? TREE.body : TREE.belly; c.fill(); c.strokeStyle = 'rgba(25,20,17,0.8)'; c.lineWidth = 1.5; c.stroke(); }
    } else if (kind === 'toe') {
      // a tree at the very tip of its root: a toe of it curls over the end and hangs, a thinner one by it. It was cut off square there
      const h = r.thick, out = x + side * 9, grows = (from: number, wide: number, tip: number) => (t: number) => (t < 0.42 ? from + (wide - from) * Math.sin((t / 0.42) * Math.PI * 0.5) : wide - (wide - tip) * ((t - 0.42) / 0.58) ** 0.8);
      limb(c, curve([x - side * 12, y - 58], [x + side * 0, y - 34], [out + side * 5, y - 2], [x + side * 5, y + h + 30], 20), grows(1, 11, 3), true, TREE);
      limb(c, curve([x - side * 15, y - 76], [x - side * 7, y - 44], [out + side * 4, y - 12], [out - side * 9, y + h + 6], 22), grows(1, 25, 5), true, TREE);
      moss(c, [0, 1, 2].map((i): P => [x + side * (1 + i * 4), y - 24 + i * 7]), 6, u);
    } else if (kind === 'moss') {
      // small tufts grown together round the trunk's edge, two swells of them, thinning out over the bark (nine round lobes one over another were a plume of smoke; READ-2 on 6-9)
      const tones = mossNow(), top = y - 42, long = 84, waist = 0.42 + 0.16 * u, rnd = (k: number) => at(r, n * 31 + k + 70);
      const thick = (v: number) => (v < waist ? 0.62 * Math.sin((Math.PI * v) / waist) ** 0.7 : 1) * (v >= waist ? Math.sin((Math.PI * (v - waist * 0.72)) / (1 - waist * 0.72)) ** 0.7 : 1) + 0.12;
      const tufts = Array.from({ length: 34 }, (_, s) => { const v = (s + 0.5) / 34, w = Math.max(0, thick(v)) || 0.12, d = -9 + 21 * rnd(s); return { x: x + side * d * w, y: top + long * v, z: 3.4 + 3.6 * w * (0.6 + 0.8 * rnd(s + 40)) }; });
      for (const [k, [dx, dy, z]] of ([[0.8, 1.6, 1.25], [0, 0, 0.95], [-0.8, -1.8, 0.48]] as const).entries()) {
        c.fillStyle = tones[k];
        for (const [s, q] of tufts.entries()) if (k < 2 || s % 3 !== 1) { c.beginPath(); c.ellipse(q.x + side * dx, q.y + dy, q.z * z, q.z * z * 0.82, 0, 0, Math.PI * 2); c.fill(); }
      }
      // a few threads hang from it
      c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const px = x + side * (i * 5 - 8), l = 14 + 9 * at(r, n * 9 + i + 60); c.beginPath(); c.moveTo(px, y + 40); c.quadraticCurveTo(px + side * 2, y + 40 + l * 0.5, px - side, y + 40 + l); c.strokeStyle = mossNow()[i % 2]; c.lineWidth = 2; c.stroke(); }
    } else {
      // a bough that broke off long ago: up and away from behind the trunk, its end pale
      const long = 62 + 34 * u, end: P = [x + side * long, y - 30 - 34 * u], line = curve([x - side * 26, y + 26], [x - side * 4, y + 16], [x + side * long * 0.45, y - 2], end, 16);
      limb(c, line, (t) => 36 - 19 * Math.min(1, t * 1.25), true, TREE);
      const k = line[9], twig = curve(k, [k[0] + side * 9, k[1] - 14], [k[0] + side * 10, k[1] - 26], [k[0] + side * (20 + 8 * u), k[1] - 40], 8);
      limb(c, twig, (t) => 8 - 5 * t, false, TREE);
      const a = Math.atan2(end[1] - line[14][1], end[0] - line[14][0]);
      c.save(); c.translate(...end); c.rotate(a); c.beginPath(); c.moveTo(0, -8.5); for (const [dx, dy] of [[6, -5], [2, -1], [9, 1], [3, 4], [5, 8]] as const) c.lineTo(dx, dy); c.lineTo(0, 8.5); c.closePath(); c.fillStyle = BARK.worn; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore();
      moss(c, line.slice(3, 9).map(([px, py]): P => [px, py - 15]), 7.5, u);
    }
  }, SHARP, 'mark');
}
/** a tree this near its root's end (px) stands on the tip of it */
const TIP = 20;
/** does its tree stand on this root's bare tip: no arch, no knob, no wood it grows out of there */
const onTip = (r: ClawRoot, q: Pick<Upright, 'x0' | 'x1'>): boolean => ([[-1, q.x0 - r.x0], [1, r.x1 - q.x1]] as const).some(([e, gap]) => gap < TIP && !roundsAt(r, e) && !(r.feet ?? []).some((f) => f.end === e) && !(r.grown ?? []).some((g) => g.end === e));
/** what grows on this tree, from low to high: its kind and where (y) */
export function dressOf(r: ClawRoot, q: Pick<Upright, 'x0' | 'x1' | 'up'>): Array<{ kind: Grown; y: number }> {
  const out: Array<{ kind: Grown; y: number }> = [], first = Math.floor(at(r, q.x0 * 0.01 + 30) * GROWS.length);
  if (q.x1 - q.x0 < 110) return out;
  for (let n = 0, up: number = DRESS.from; up < Math.min(q.up - 90, DRESS.top); n++, up += DRESS.step + DRESS.more * at(r, n + 50)) out.push({ kind: GROWS[(first + n) % GROWS.length], y: r.y - up });
  return out;
}

/** a stilt on bare paper (ENG-W6STROKE): whole this far over and under a root it holds, then gone over `fade` (px) */
const SHOWN = { whole: 130, fade: 170 } as const;
/** the stretches of it that are seen round the roots it holds (their middles, y); two that would meet are one */
const shown = (at: readonly number[]): Array<[number, number]> => {
  const out: Array<[number, number]> = [], R = SHOWN.whole + SHOWN.fade;
  for (const y of [...at].sort((a, b) => a - b)) { const l = out.at(-1); if (l && y - R < l[1]) l[1] = y + R; else out.push([y - R, y + R]); }
  return out;
};
/** one such stretch, one picture: the stilt as it stands there, run out into the paper at both ends (and into gray water a hand under its top) */
function heldStilt(s: StiltRoot, y0: number, y1: number): Pic {
  const body = stilt(s, 'body'), foot = stilt(s, 'foot'), join = s.foot - FOOT;
  const low = Math.min(y1, s.water && !s.water.clear && s.water.tide === undefined ? s.water.y + 60 : Infinity, s.foot + 14), top = Math.max(y0, s.top), at = join < low ? foot : body, x0 = s.x + at.x, wide = at.w;
  const pic = sheet(x0, top, x0 + wide, low, (c) => {
    for (let y = join; y > top; y -= STEP) if (y - STEP < low) c.drawImage(body.cv, s.x + body.x, y + body.y, body.w, body.h);
    if (join < low) c.drawImage(foot.cv, s.x + foot.x, join + foot.y, foot.w, foot.h);
    c.globalCompositeOperation = 'destination-out';
    for (const [a, b] of [[top, top + SHOWN.fade], [low, low - (low < y1 ? 60 : SHOWN.fade)]] as const) {
      const g = c.createLinearGradient(0, a, 0, b);
      for (const [u, k] of [[0, 1], [0.3, 0.8], [0.65, 0.35], [1, 0]] as const) g.addColorStop(u, `rgba(0, 0, 0, ${k})`);
      c.fillStyle = g;
      c.fillRect(x0, Math.min(a, b), wide, Math.abs(b - a));
    }
    c.globalCompositeOperation = 'source-over';
  }, 1.5, false); // (its two pictures have the stage's hour already)
  body.cv.width = foot.cv.width = 0;
  return pic;
}

class ClawRootPiece implements StagePiece {
  readonly kind = 'clawRoot';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  /** the stilts, behind the floors and him: each its foot and its body's tile */
  private readonly stilts: Array<{ s: StiltRoot; foot: Pic | null; body: Pic | null }>;
  /** on bare paper (stroke.ts): what is seen of them, only by the roots they hold */
  private readonly held: Array<{ x: number; y0: number; y1: number; make: () => Pic; pic: Pic | null; water: StiltRoot['water'] }> = [];
  /** each picture, the box it shows in, and where (a trunk's run is one picture, drawn one over another up out of the view) */
  private readonly rows: Array<{ x0: number; x1: number; y0: number; y1: number; run?: number; make: () => Pic; pic: Pic | null; /** drawn behind the floors: a tree that goes up into a storey (its picture hangs lower than its solid) */ behind?: boolean; /** it stands in water that moves */ wet?: StiltRoot['water'] }>;
  constructor(roots: readonly ClawRoot[], behind: readonly StiltRoot[], /** the stage's own open waters: a tide moves its row */ private readonly waters: ReadonlyArray<{ y: number; kind: string }>, private readonly paper = false) {
    this.stilts = paper ? [] : behind.map((s) => ({ s, foot: null, body: null }));
    if (paper) for (const s of behind) for (const [y0, y1] of shown(roots.filter((r) => r.grown?.some((g) => g.on === 'stilt' && g.x === s.x)).map((r) => r.y + r.thick / 2))) this.held.push({ x: s.x, y0, y1, make: () => heldStilt(s, y0, y1), pic: null, water: s.water });
    this.rows = roots.flatMap((r) => {
      const t = r.trunk, foot = r.y - 160, low = Math.max(r.y + r.thick + PAD, ...(r.feet ?? []).map((f) => f.y + 50));
      return [
        ...(t && r.stilts?.length ? [{ x0: t.x0 - 110, x1: t.x1 + 110, y0: r.y - 30, y1: Math.max(...r.stilts.map((q) => q.y)) + 12, make: () => stilts(r), pic: null, wet: r.stilts.find((q) => q.water?.tide !== undefined)?.water }] : []),
        { x0: r.x0 - 130, x1: r.x1 + 130, y0: r.y - (r.grown?.length ? 120 : 0), y1: low + (r.grown?.length ? 110 : 0), make: () => paint(r), pic: null },
        ...uprights(r).flatMap((q, n) => {
          const L = reach(r, q, -1) + PAD, R = reach(r, q, 1) + PAD;
          if (q.up <= TREE_TALL || q.broken) return [{ x0: q.x0 - L, x1: q.x1 + R, y0: r.y - q.up - PAD, y1: r.y + r.thick + 16, make: () => upright(r, q, r.y - q.up, r.y, 'stump', n), pic: null }];
          return [
            ...dressOf(r, q).filter((g) => g.kind === 'bough').map((g, k) => ({ x0: q.x0 - HALF.bough[0], x1: q.x1 + HALF.bough[0], y0: g.y - HALF.bough[1], y1: g.y + HALF.bough[2], behind: r.y - q.up > TREE_TOP, make: () => grownOn(r, q, g.kind, g.y, n * 20 + 10 + k), pic: null })),
            { x0: q.x0, x1: q.x1, y0: r.y - q.up > TREE_TOP ? r.y - q.up - 15 : -Infinity, y1: foot, run: foot, behind: r.y - q.up > TREE_TOP, make: () => upright(r, q, foot - ON, foot - ON + RUN, 'run', n), pic: null },
            { x0: q.x0 - L, x1: q.x1 + R, y0: foot, y1: r.y + r.thick + 16, make: () => upright(r, q, foot, r.y, 'foot', n), pic: null },
            ...(onTip(r, q) ? [{ x0: q.x0 - 44, x1: q.x1 + 44, y0: r.y - 84, y1: r.y + 92, make: () => grownOn(r, q, 'toe', r.y, n * 20 + 19), pic: null }] : []),
            ...dressOf(r, q).filter((g) => g.kind !== 'bough').map((g, k) => ({ x0: q.x0 - HALF[g.kind][0], x1: q.x1 + HALF[g.kind][0], y0: g.y - HALF[g.kind][1], y1: g.y + HALF[g.kind][2], behind: r.y - q.up > TREE_TOP, make: () => grownOn(r, q, g.kind, g.y, n * 20 + k), pic: null })),
          ];
        }),
      ];
    });
  }
  step() { /* the engine moves him (engine.ts clawMove) */ }
  private made = false;
  /** every picture of theirs, and its ink, made at the first frame drawn, which is under the title card (stageReady.ts): each made as he first came by it, the
   *  frame that showed him a new root was the slowest of the climb (100 ms; the lead, 12-23) */
  private makeAll(host: PieceHost) {
    this.made = true;
    const one = document.createElement('canvas');
    one.width = one.height = 1;
    const c = one.getContext('2d');
    for (const q of this.stilts) { q.foot ??= stilt(q.s, 'foot'); q.body ??= stilt(q.s, 'body'); }
    for (const q of [...this.held, ...this.rows]) {
      const p = (q.pic ??= q.make()), run = (q as { run?: number }).run;
      if (this.paper && c) host.inked?.(c, p.cv, p.x, run === undefined ? p.y : run - ON, p.w, p.h);
    }
    one.width = 0;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w + 60, y0 = v.y - 60, y1 = v.y + v.h + 60;
    if (!this.made) this.makeAll(host);
    // (pictures near the size they are drawn at: plain smoothing looks the same, at two thirds of the time; as openWaterPiece.ts drawPatches)
    const fine = ctx.imageSmoothingQuality;
    ctx.imageSmoothingQuality = 'low';
    if (layer === 'back') {
      for (const q of this.stilts) this.drawStilt(ctx, host, q, x0, x1, y0, y1);
      for (const q of this.held) {
        if (q.x + 170 < x0 || q.x - 170 > x1 || q.y1 < y0 || q.y0 > y1) continue;
        if (canvasLost(q.pic?.cv, 'clawRoot')) q.pic = null;
        // (over a tide, as the water stands now)
        this.wet(ctx, host, (q.pic ??= q.make()), 0, 0, q.water?.tide === undefined ? undefined : q.water);
      }
    }
    for (const q of this.rows) {
      if (!!q.behind !== (layer === 'back') || q.x1 < x0 || q.x0 > x1 || q.y1 < y0 || q.y0 > y1) continue;
      if (canvasLost(q.pic?.cv, 'clawRoot')) q.pic = null;
      const { cv, x, y, w, h } = (q.pic ??= q.make());
      if (q.wet) { this.wet(ctx, host, q.pic, 0, 0, q.wet); continue; }
      // (a tree that ends in a storey over it stops there: only that much of its last length)
      if (q.run === undefined) stamp(ctx, this.paper ? host : null, cv, x, y, w, h);
      else for (let b = q.run; b > Math.max(y0, q.y0); b -= ON) if (b - ON < y1) stamp(ctx, this.paper ? host : null, cv, x, b - ON, w, h, q.y0);
    }
    ctx.imageSmoothingQuality = fine;
  }
  private readonly fades = new WeakMap<Pic, { cv: HTMLCanvasElement; key: number; ink?: boolean }>();
  /** a picture standing in water, as the water stands NOW: whole over its top; under it paler and down to the foot in clear water, and lost a hand under the top in gray */
  private wet(ctx: CanvasRenderingContext2D, host: PieceHost, p: Pic, x: number, y: number, water: StiltRoot['water'], cut = 0, earth: StiltRoot['earth'] = undefined) {
    const live = water?.tide !== undefined ? this.waters[water.tide] : undefined, top = live?.y ?? water?.y ?? Infinity, before = earthFoot(earth, top), W = before === undefined ? top : before - SOFT.over, clear = live ? live.kind === 'clear' : water?.clear;
    const a = y + p.y + cut, b = y + p.y + p.h, was = ctx.globalAlpha;
    const strip = (from: number, to: number, how: PieceHost | null = this.paper ? host : null) => stamp(ctx, how, p.cv, x + p.x, y + p.y, p.w, p.h, from, to);
    strip(a, Math.min(b, W));
    if (b <= W) return;
    // (before a bank that hangs down into the water it is whole as far as that earth goes, and pales over its ragged foot: paled from the water's height it stood on the earth as a dark box
    //  with a ruled top, 6-7; READ-1)
    if (clear && before !== undefined) for (let i = 0; i < SOFT.steps; i++) { const y0 = Math.max(a, W + (SOFT.px * i) / SOFT.steps), y1 = Math.min(b, W + (SOFT.px * (i + 1)) / SOFT.steps); if (y1 > y0) { ctx.globalAlpha = was * (1 - (0.5 * (i + 0.5)) / SOFT.steps); strip(y0, y1, null); } }
    if (clear) { ctx.globalAlpha = was * 0.5; strip(Math.max(a, before === undefined ? W : W + SOFT.px), b, null); ctx.globalAlpha = was; return; } // (the ink's stamp sets the alpha itself)
    // (its last hand's breadth, faded, is a small picture of its own: made again only as the water moves, and on a stage in ink six times a second, as its colour comes)
    const deep = 60, k = p.cv.width / p.w, from = W - y - p.y, wide = Math.round(from * 2);
    let f = this.fades.get(p);
    const key = wide + (f?.ink ? (Math.floor(host.t * 6) % 1000) * 1e6 : 0);
    if (!f) { f = { cv: document.createElement('canvas'), key: NaN }; f.cv.width = p.cv.width; f.cv.height = Math.ceil(deep * k); this.fades.set(p, f); }
    if (f.key !== key || canvasLost(f.cv, 'clawRoot')) {
      const c = f.cv.getContext('2d')!;
      f.key = key; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, f.cv.width, f.cv.height);
      c.save(); c.scale(k, k); c.translate(-x - p.x, -W);
      f.ink = this.paper && !!host.inked?.(c, p.cv, x + p.x, y + p.y, p.w, p.h);
      if (!f.ink) c.drawImage(p.cv, x + p.x, y + p.y, p.w, p.h);
      c.restore();
      const g = c.createLinearGradient(0, 0, 0, f.cv.height); g.addColorStop(0, 'rgba(0,0,0,0.2)'); g.addColorStop(0.5, 'rgba(0,0,0,0.65)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, 0, f.cv.width, f.cv.height);
    }
    ctx.drawImage(f.cv, x + p.x, W, p.w, f.cv.height / k);
  }
  private drawStilt(ctx: CanvasRenderingContext2D, host: PieceHost, q: ClawRootPiece['stilts'][number], x0: number, x1: number, y0: number, y1: number) {
    const { s } = q, join = s.foot - FOOT, tip = s.top, out = s.w + 110;
    if (s.x + out < x0 || s.x - out > x1 || s.top > y1 || s.foot < y0) return;
    const put = (part: 'foot' | 'body', y: number, cut = 0) => {
      if (canvasLost(q[part]?.cv, 'clawRoot')) q[part] = null;
      const p = (q[part] ??= stilt(s, part));
      // (a top that runs into a floor stops there)
      this.wet(ctx, host, p, s.x, y, s.water, cut, s.earth);
    };
    for (let y = join; y > tip; y -= STEP) if (y - STEP < y1 && y > y0) put('body', y, Math.max(0, tip - (y - STEP)));
    if (s.foot + 20 > y0 && join < y1) put('foot', join);
  }
  /** going round it he is a ball of fur: his own tucked turn (the double jump's), one whole turn from the top to hanging */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player, u = p.clawTurn;
    // (hanging still, his toes come up under him: ENG-W6A's drawing, heroRope.ts)
    if (p.hanging && (p.clawStill ?? 0) > TUCK.after) return drawRopeTuck(ctx, p, host.t, Math.min(1, (p.clawStill! - TUCK.after) / TUCK.over));
    if (u === undefined || !p.hanging) return false;
    return drawHeroSprite(ctx, { ...p, hanging: false, isDoubleJumping: true, somersaultAngle: p.facing * u * Math.PI * 2 }, host.t);
  }
}

export const CLAW_ROOT_PIECE: PieceKind = { id: 'clawRoot', start: (stage) => (stage.emberBranch && !stage.gray ? null /* (9-3 in paint draws its own: canopyPaint.ts) */ : stage.clawRoots?.length || stage.stiltRoots?.length ? new ClawRootPiece((stage.clawRoots ?? []).filter((r) => !r.alive), stage.stiltRoots ?? [], stage.openWater ?? [], !!stage.stroke) : null) };
