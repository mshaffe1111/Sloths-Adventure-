/**
 * tideArt — WATER TO A MARK drawn (tide.ts, ENG-W6TIDE): what openWaterArt.ts does not draw. Every picture is a NAMED STAND-IN: the floats through one
 * lookup, FLOAT_FRAMES (an atlas cut from pictures the game has: tools/art/w6tide/cut.py), the rest through TIDE_FRAMES, baked once and stamped. No frame
 * makes a gradient, a filter or a clip (PERFORMANCE-RULES §2).
 */
import { trackAtlas } from './atlasLoader.ts';
import type { FloatKind, MastRow } from './tide.ts';
import { DRY, FLOATS, MAST, mastTurn } from './tide.ts';
import { TANK, type TankRow } from './tank.ts';
import type { OpenWaterRow } from './openWater.ts';
import { skyHour, skyHourKey, thin } from './skyHours.ts';
import { clearFoot, drawBankToes, drawClearBody, drawClearFront, drawMud, drawSand, grayFoot, WATER_FRAMES, type Bed, type WaterView } from './openWaterArt.ts';

/** the floats' pictures: where on the sheet, how far down the picture its deck lies (a share of its height), how much wider than its floor it is drawn */
export const FLOAT_URL = new URL('../assets/w6/tide-floats.webp', import.meta.url).href;
export const FLOAT_FRAMES: Record<FloatKind | 'mast', { x: number; y: number; w: number; h: number; deck: number; over: number; what: string }> = {
  raft: { x: 0, y: 0, w: 286, h: 101, deck: 0.34, over: 1.08, what: 'a raft of lashed logs, side on: afloat, and lying in the mud' },
  canoe: { x: 0, y: 105, w: 400, h: 167, deck: 0.44, over: 1.12, what: 'an old canoe, side on, a board across it to stand on' },
  barrel: { x: 0, y: 276, w: 129, h: 132, deck: 0.03, over: 1.04, what: 'a barrel standing on its end, afloat to its middle' },
  boat: { x: 0, y: 412, w: 369, h: 158, deck: 0.1, over: 1.04, what: 'a flat fishing boat, side on, decked over' },
  mast: { x: 0, y: 574, w: 760, h: 84, deck: 0.28, over: 1, what: 'a ship\'s mast, lying: its foot at the left, 34 px thick to walk on, any length to 520 px; it stands up on that foot. Its nest is the barrel for now' },
};
let sheet: HTMLImageElement | null = null, sheetOk = false;
function floatsReady(): boolean {
  if (!sheet && typeof Image !== 'undefined') {
    const im = (sheet = new Image()), gone = () => { sheet = null; sheetOk = false; };
    trackAtlas(im, FLOAT_URL, () => { sheetOk = true; }, gone, gone);
  }
  return sheetOk && !!sheet;
}

export const TIDE_FRAMES = {
  murk: { w: 64, h: 110, what: 'the gray that is still there under clear water: its soft top, from nothing to solid; repeats across' },
  deepFade: { w: 64, h: 170, what: 'clear water\'s foot, coming in over its picture: its far roots go into the deep instead of ending on a line; repeats across' },
  puddle: { w: 170, h: 16, what: 'a puddle left on the wet sand' },
  gush: { w: 150, h: 140, what: 'water bursting from a hole in a wall, to the right, falling as it goes (mirrored for the left)' },
  foam: { w: 150, h: 44, what: 'the foam where it comes down' },
} as const;
export type TideFrame = keyof typeof TIDE_FRAMES;
const DENSITY = 2;
const baked = new Map<TideFrame, HTMLCanvasElement>();
type G = CanvasRenderingContext2D;
const PAINT: Record<TideFrame, (g: G, w: number, h: number) => void> = {
  murk(g, w, h) {
    const s = g.createLinearGradient(0, 0, 0, h), c = grayFoot().join(', ');
    for (let k = 0; k <= 8; k++) { const u = k / 8; s.addColorStop(u, `rgba(${c}, ${(0.97 * u * u * (3 - 2 * u)).toFixed(3)})`); }
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
  },
  deepFade(g, w, h) {
    g.fillStyle = clearFoot();
    g.fillRect(0, 0, w, h);
    const s = g.createLinearGradient(0, 0, 0, h);
    for (let k = 0; k <= 8; k++) { const u = k / 8; s.addColorStop(u, `rgba(0, 0, 0, ${(u * u * (3 - 2 * u)).toFixed(3)})`); }
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  },
  puddle(g, w, h) {
    const s = g.createRadialGradient(0, 0, 4, 0, 0, w / 2);
    // (what lies in it is the sky: the hour's, as in the clear water's top)
    const c = skyHour()?.clear;
    s.addColorStop(0, c ? thin(c[0], 0.85) : 'rgba(206, 232, 222, 0.85)'); s.addColorStop(0.7, c ? thin(c[1], 0.7) : 'rgba(150, 190, 186, 0.7)'); s.addColorStop(1, c ? thin(c[1], 0) : 'rgba(120, 150, 140, 0)');
    g.save(); g.translate(w / 2, h / 2); g.scale(1, h / w); g.fillStyle = s; g.beginPath(); g.arc(0, 0, w / 2, 0, 7); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255, 255, 246, 0.8)'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (const [x, y, l] of [[0.3, 0.4, 26], [0.52, 0.58, 34], [0.66, 0.36, 18]] as const) { g.beginPath(); g.moveTo(w * x, h * y); g.lineTo(w * x + l, h * y); g.stroke(); }
  },
  gush(g, w, h) {
    const path = (top: number, foot: number, end: number) => { g.beginPath(); g.moveTo(0, top); g.quadraticCurveTo(w * 0.62, top, end, h); g.lineTo(end - foot, h); g.quadraticCurveTo(w * 0.36, top + 46, 0, top + 46); g.closePath(); };
    path(6, 78, w - 8); const c = skyHour()?.clear; g.fillStyle = c ? thin(c[1], 0.92) : 'rgba(120, 196, 186, 0.92)'; g.fill();
    path(16, 40, w - 26); g.fillStyle = c ? thin(c[0], 0.9) : 'rgba(190, 236, 222, 0.9)'; g.fill();
    g.strokeStyle = 'rgba(255, 255, 250, 0.92)'; g.lineWidth = 3; g.lineCap = 'round';
    for (const [t, e] of [[8, 10], [22, 34], [36, 62], [46, 84]] as const) { g.beginPath(); g.moveTo(0, t); g.quadraticCurveTo(w * (0.62 - t / 170), t, w - e, h); g.stroke(); }
  },
  foam(g, w, h) {
    g.fillStyle = 'rgba(244, 255, 250, 0.94)';
    for (let k = 0; k < 11; k++) { const x = 12 + k * ((w - 24) / 10), r = 7 + ((k * 5) % 7) * 1.5; g.beginPath(); g.arc(x, h - r - 2 - ((k * 3) % 4) * 3, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(170, 220, 208, 0.8)'; g.fillRect(8, h - 7, w - 16, 5);
  },
};
let madeIn = '';
function pic(n: TideFrame): HTMLCanvasElement | null {
  // (another stage's hour makes them again, skyHours.ts)
  if (madeIn !== skyHourKey()) { madeIn = skyHourKey(); baked.clear(); }
  const had = baked.get(n);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = TIDE_FRAMES[n], c = document.createElement('canvas');
  c.width = f.w * DENSITY; c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[n](g, f.w, f.h);
  baked.set(n, c);
  return c;
}
/** all of it baked as the stage starts, never in play */
export function warmTide(floats: readonly string[]): void {
  for (const n of Object.keys(TIDE_FRAMES) as TideFrame[]) pic(n);
  if (floats.length) floatsReady();
}

/** behind the ground: what a clear water deeper than its picture has under that picture (never the picture twice: it is light at its top) */
export function drawDeepWater(ctx: G, r: OpenWaterRow, bed: number, v: WaterView): void {
  const foot = r.y + WATER_FRAMES.clearBody.h - 1;
  if (r.kind !== 'clear' || r.y >= DRY || foot >= bed + 20) return;
  const x0 = Math.max(v.x0, r.x0 - 70), x1 = Math.min(v.x1, r.x1 + 70), y0 = Math.max(v.y0, foot), y1 = Math.min(v.y1, bed + 20);
  if (x1 <= x0) return;
  const c = pic('deepFade'), f = TIDE_FRAMES.deepFade;
  if (c && foot > v.y0 && foot - f.h < v.y1) ctx.drawImage(c, 0, 0, c.width, c.height, x0, foot - f.h + 1, x1 - x0, f.h);
  if (y1 <= y0) return;
  ctx.fillStyle = clearFoot();
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/** behind the ground: its top and its veil run on in under a bank's face that leans back, as its body does (a tall one's shows that strip as the water rises) */
export function drawUnderBanks(ctx: G, r: OpenWaterRow, front: number | undefined, time: number, v: WaterView): void {
  for (const [a, b] of [[r.x0 - 70, r.x0], [r.x1, r.x1 + 70]] as const) if (b > v.x0 && a < v.x1) {
    const strip = { ...r, x0: a, x1: b };
    drawClearFront(ctx, strip, [{ x0: a, x1: b, w0: a, w1: b, y: r.bed }], time, v);
    // (and the mud with it, where it has come: clear water stood between it and the bank)
    if (front !== undefined) drawMud(ctx, strip, front, r.mud!.from === 'left' ? 1 : -1, time, v);
  }
}
/** the water is out: its sand lies there wet, a puddle here and there (the same sand as under water, so nothing changes under his feet as it comes) */
export function drawWetFloor(ctx: G, r: { x0: number; x1: number; bed: number }, beds: readonly Bed[], time: number, v: WaterView): void {
  drawSand(ctx, { kind: 'clear', x0: r.x0, x1: r.x1, y: r.bed - 40, bed: r.bed }, beds, time, v, []);
  drawBankToes(ctx, beds, v);
  const c = pic('puddle'), f = TIDE_FRAMES.puddle;
  if (!c) return;
  for (const b of beds) for (let k = Math.ceil(Math.max(v.x0 - 170, b.w0 + 110) / 430); k * 430 < Math.min(v.x1 + 170, b.w1 - 110); k++) {
    const w = f.w * (0.7 + ((k * 37) % 5) * 0.1);
    ctx.drawImage(c, k * 430 - w / 2 + ((k * 61) % 90), b.y - 5, w, f.h);
  }
}
/** over everything in it: the gray that has not cleared yet, from `y` down */
export function drawMurk(ctx: G, r: { x0: number; x1: number }, y: number, bed: number, time: number, v: WaterView): void {
  const c = pic('murk'), f = TIDE_FRAMES.murk, x0 = Math.max(v.x0, r.x0), x1 = Math.min(v.x1, r.x1), top = y - 70 + Math.sin(time * 0.9) * 3;
  if (!c || x1 <= x0 || top > v.y1) return;
  if (top + f.h > v.y0) ctx.drawImage(c, 0, 0, c.width, c.height, x0, top, x1 - x0, f.h);
  const y0 = Math.max(v.y0, top + f.h - 0.5), y1 = Math.min(v.y1, bed + 24);
  if (y1 <= y0) return;
  ctx.fillStyle = `rgba(${grayFoot().join(', ')}, 0.97)`;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/** it pours in at (g.x, g.y), the way g.dir, down to `y`; `k` 0..1 as it starts and stops */
export function drawGush(ctx: G, g: { x: number; y: number; dir: -1 | 1 }, y: number, time: number, k: number, v: WaterView): void {
  const c = pic('gush'), m = pic('foam'), f = TIDE_FRAMES.gush, F = TIDE_FRAMES.foam;
  if (!c || !m || k <= 0 || g.x < v.x0 - 220 || g.x > v.x1 + 220) return;
  // (from in under the bank's painted face, which leans back)
  const h = Math.max(26, Math.min(f.h * 2.2, y - g.y + 23)), w = f.w * (0.8 + 0.2 * k) + Math.sin(time * 19) * 4 + 110, a = ctx.globalAlpha;
  ctx.save();
  ctx.globalAlpha = a * k;
  ctx.translate(g.x - g.dir * 110, g.y - 23);
  ctx.scale(g.dir, 1);
  ctx.drawImage(c, 0, 0, w, h + 8);
  ctx.drawImage(m, w - 100 + Math.sin(time * 13) * 5, h - F.h + 12, F.w, F.h * (0.9 + 0.2 * Math.sin(time * 23)));
  ctx.restore();
}
/** one float, its deck's left end at (x, y), `w` wide; `bob` -1..1 afloat */
export function drawFloat(ctx: G, kind: FloatKind, x: number, y: number, w: number, bob: number, k: number, v: WaterView): void {
  const f = FLOAT_FRAMES[kind], dw = w * f.over, h = (dw * f.h) / f.w, m = x + w / 2;
  if (m + dw < v.x0 || m - dw > v.x1 || !floatsReady()) return;
  ctx.save();
  ctx.translate(m, y);
  if (bob) ctx.rotate(bob * 0.012);
  if (k % 2) ctx.scale(-1, 1);
  ctx.drawImage(sheet!, f.x, f.y, f.w, f.h, -dw / 2, -h * f.deck, dw, h);
  ctx.restore();
}
/** a mast on its foot, `up` 0 (it lies) to 1 (it stands), swinging heavily; its nest at its head */
export function drawMast(ctx: G, m: MastRow, up: number, time: number, v: WaterView): void {
  if (m.x + m.long + 80 < v.x0 || m.x - m.long - 80 > v.x1 || !floatsReady()) return;
  const f = FLOAT_FRAMES.mast, b = FLOAT_FRAMES.barrel, h = MAST.thick / (1 - f.deck), mid = MAST.thick / 2, turn = mastTurn(up), u = turn / (Math.PI / 2), w = m.w * b.over, bh = w * 0.74;
  ctx.save();
  // (standing, the middle of its wood is over its foot; afloat round its foot it never stands quite still)
  ctx.translate(m.x, m.floor);
  ctx.scale(m.lies, 1);
  ctx.translate(mid * u, 0);
  ctx.rotate(-turn + (up > 0 && up < 1 ? Math.sin(time * 5) * 0.012 : 0));
  ctx.drawImage(sheet!, f.x, f.y, f.w, f.h, 0, -h, m.long - 6, h);
  ctx.translate(m.long, -mid);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(sheet!, b.x, b.y, b.w, b.h, -w / 2, -bh * b.deck, w, bh);
  ctx.restore();
}
/** THE TANK (tank.ts): behind him its water and its far boards, then its raft, then its walls and gate and the water's shine. Its wood is the mast's for now */
export function drawTank(ctx: G, t: TankRow, y: number, shut: number, speed: number, layer: 'back' | 'world' | 'front', time: number, v: WaterView): void {
  const W = TANK.wall, foot = t.low + TANK.pit;
  if (t.x1 + W < v.x0 || t.x0 - W > v.x1 || foot + TANK.floor < v.y0 || t.high - 60 > v.y1 || !floatsReady()) return;
  const top = y + FLOATS.raft.free, water = { kind: 'clear' as const, x0: t.x0, x1: t.x1, y: top, bed: foot };
  if (layer === 'back') {
    ctx.fillStyle = 'rgba(38, 30, 24, 0.55)';
    ctx.fillRect(t.x0, t.high, t.x1 - t.x0, foot - t.high);
    ctx.strokeStyle = 'rgba(24, 18, 14, 0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 1; k < 4; k++) { const x = t.x0 + ((t.x1 - t.x0) * k) / 4; ctx.moveTo(x, t.high + 6); ctx.lineTo(x, foot); }
    ctx.stroke();
    // (its body runs 70 px on under a bank by itself: here it ends at the walls)
    drawClearBody(ctx, { ...water, x0: t.x0 + 70, x1: t.x1 - 70 }, v);
    return;
  }
  if (layer === 'world') { drawFloat(ctx, 'raft', t.x0 + 3, y, t.x1 - t.x0 - 6, speed > 4 ? Math.sin(time * 5) : Math.sin(time * 1.1), 0, v); return; }
  drawClearFront(ctx, water, [{ x0: t.x0, x1: t.x1, w0: t.x0, w1: t.x1, y: foot }], time, v);
  const f = FLOAT_FRAMES.mast, wood = (x: number, y0: number, len: number) => {
    if (len <= 0) return;
    ctx.save();
    ctx.translate(x, y0 + len);
    ctx.rotate(-Math.PI / 2);
    // (a post: the trunk's own piece of it, never squeezed; its bark's width over the wall's by a hair)
    const s = (W + 6) / (f.h * (1 - f.deck)), w = Math.min(f.w, len / s);
    for (let at = 0; at < len; at += w * s) { const l = Math.min(w, (len - at) / s); ctx.drawImage(sheet!, f.x + 8, f.y + f.h * f.deck, l - 0.5, f.h * (1 - f.deck), at, -3, l * s + 0.5, W + 6); }
    ctx.restore();
  };
  const L = t.x0 - W, R = t.x1, d = t.door < 0 ? L : R, o = t.door < 0 ? R : L, gate = TANK.gate;
  wood(d, t.high, t.low - gate - t.high);
  wood(d, t.low, foot + TANK.floor - t.low);
  wood(o, t.high, foot + TANK.floor - t.high);
  // (the gate comes up out of the wall's foot)
  if (shut > 0.02) wood(d, t.low - gate * shut, gate * shut);
}
