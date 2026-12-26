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
import { bodyPast, clearFoot, drawBankToes, drawClearBody, drawClearFront, drawSand, grayFoot, WATER_FRAMES, type Bed, type WaterView, underBank, UNDER_BED } from './openWaterArt.ts';

/** the floats' pictures: where on the sheet, how far down the picture its deck lies (a share of its height), how much wider than its floor it is drawn */
export const FLOAT_URL = new URL('../assets/w6/tide-floats.webp', import.meta.url).href;
export const FLOAT_FRAMES: Record<FloatKind | 'mast', { x: number; y: number; w: number; h: number; deck: number; over: number; what: string }> = {
  raft: { x: 0, y: 0, w: 286, h: 101, deck: 0.34, over: 1.08, what: 'a raft of lashed logs, side on: afloat, and lying in the mud' },
  canoe: { x: 0, y: 105, w: 400, h: 167, deck: 0.44, over: 1.12, what: 'an old canoe, side on, a board across it to stand on' },
  barrel: { x: 0, y: 276, w: 129, h: 132, deck: 0.03, over: 1.04, what: 'a barrel standing on its end, afloat to its middle' },
  boat: { x: 0, y: 412, w: 369, h: 158, deck: 0.1, over: 1.04, what: 'a flat fishing boat, side on, decked over' },
  mast: { x: 0, y: 574, w: 760, h: 84, deck: 0.28, over: 1, what: "a ship's mast, lying: its foot at the left, 34 px thick to walk on, any length to 520 px; it stands up on that foot. Its nest, bands and rope: TIDE_FRAMES" },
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
  murkFoot: { w: 64, h: 34, what: 'the same gray thinning out again over the bed, from solid to nothing; repeats across' },
  murk: { w: 64, h: 110, what: 'the gray that is still there under clear water: its soft top, from nothing to solid; repeats across' },
  deepFade: { w: 64, h: 170, what: 'clear water\'s foot, coming in over its picture: its far roots go into the deep instead of ending on a line; repeats across' },
  nest: { w: 190, h: 190, what: 'a crow\'s nest seen from the side, for a floor 100 px across (its deck 112 px down the picture): a tub of planks with two iron hoops, a rail behind him broken on one side, a rag of flag on its own stick' },
  band: { w: 46, h: 13, what: 'an iron band round the mast, a bolt in it' },
  rope: { w: 34, h: 110, what: 'a rope cut through, hanging from the mast\'s head, its end frayed' },
  puddle: { w: 170, h: 16, what: 'a puddle left on the wet sand' },
  gush: { w: 150, h: 140, what: 'water bursting from a hole in a wall, to the right, falling as it goes (mirrored for the left)' },
  cap: { w: 40, h: 13, what: 'a board over a post\'s sawn end, a little wider than the post, its corners worn' },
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
  murkFoot(g, w, h) {
    const s = g.createLinearGradient(0, 0, 0, h), c = grayFoot().join(', ');
    for (let k = 0; k <= 8; k++) { const u = 1 - k / 8; s.addColorStop(k / 8, `rgba(${c}, ${(0.97 * u * u * (3 - 2 * u)).toFixed(3)})`); }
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
  nest(g) {
    const INK = '#1d1510', D = 112, C = 95, line = (pts: ReadonlyArray<readonly [number, number]>, close = false) => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
    g.lineJoin = g.lineCap = 'round';
    /** a stick from a to b, `t` thick, inked round */
    const stick = (x0: number, y0: number, x1: number, y1: number, t: number, wood: string) => { line([[x0, y0], [x1, y1]]); g.strokeStyle = INK; g.lineWidth = t + 5; g.stroke(); g.strokeStyle = wood; g.lineWidth = t; g.stroke(); g.strokeStyle = 'rgba(214, 182, 140, 0.35)'; g.lineWidth = 1.6; line([[x0 - t * 0.25, y0], [x1 - t * 0.25, y1]]); g.stroke(); };
    // the flag's stick and its rag, torn along its free edge
    stick(C + 40, D - 6, C + 46, D - 104, 5, '#77583c');
    line([[C + 46, D - 102], [C + 22, D - 98], [C - 2, D - 104], [C - 26, D - 97], [C - 18, D - 88], [C - 30, D - 82], [C - 12, D - 76], [C - 22, D - 66], [C + 2, D - 68], [C + 24, D - 64], [C + 44, D - 68]], true);
    g.fillStyle = '#8c3f38'; g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(40, 14, 16, 0.28)'; for (const x of [C + 30, C + 6, C - 16]) { g.beginPath(); g.ellipse(x, D - 80, 6, 26, 0.2, 0, 7); g.fill(); } g.fillStyle = 'rgba(29, 21, 16, 0.85)'; g.beginPath(); g.ellipse(C + 14, D - 84, 5, 4, 0.4, 0, 7); g.fill(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    // the rail behind him: whole on the right, on the left one post stands and one is snapped, its top rail hanging
    for (const [x, up] of [[C + 48, 40], [C + 18, 42], [C - 14, 42]] as const) stick(x, D, x, D - up, 7, '#6d5139');
    stick(C - 46, D, C - 47, D - 17, 7, '#6d5139');
    line([[C - 51, D - 17], [C - 48, D - 25], [C - 46, D - 18], [C - 43, D - 23], [C - 42, D - 15]]); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke();
    stick(C + 54, D - 40, C - 18, D - 42, 7, '#80613f');
    stick(C - 18, D - 41, C - 44, D - 27, 6, '#80613f');
    // the tub: planks, narrower at its foot, two hoops
    line([[C - 56, D], [C + 56, D], [C + 44, D + 62], [C - 44, D + 62]], true);
    g.fillStyle = '#6f5238'; g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(214, 178, 132, 0.2)'; g.fillRect(C - 56, D, 44, 62);
    g.fillStyle = 'rgba(24, 14, 8, 0.32)'; g.fillRect(C + 22, D, 40, 62); g.fillRect(C - 60, D + 46, 120, 18);
    g.strokeStyle = 'rgba(29, 21, 16, 0.75)'; g.lineWidth = 2;
    for (const u of [-0.66, -0.33, 0, 0.33, 0.66]) { line([[C + 56 * u, D], [C + 44 * u, D + 62]]); g.stroke(); }
    for (const [y, t] of [[D + 14, 8], [D + 43, 8]] as const) { g.fillStyle = '#3b3a3d'; g.fillRect(C - 60, y, 120, t); g.fillStyle = 'rgba(190, 196, 200, 0.35)'; g.fillRect(C - 60, y + 1, 70, 2); g.fillStyle = 'rgba(29, 21, 16, 0.9)'; g.fillRect(C - 60, y - 1.4, 120, 1.4); g.fillRect(C - 60, y + t, 120, 1.4); }
    g.restore();
    line([[C - 56, D], [C + 56, D], [C + 44, D + 62], [C - 44, D + 62]], true); g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke();
    // its rim: the board he stands on
    stick(C - 57, D + 3, C + 57, D + 3, 6, '#93714c');
  },
  band(g, w, h) {
    g.fillStyle = '#1d1510'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#434246'; g.fillRect(1.5, 2, w - 3, h - 4);
    g.fillStyle = 'rgba(200, 206, 210, 0.4)'; g.fillRect(3, 3, w * 0.5, 2);
    g.fillStyle = '#1d1510'; g.beginPath(); g.arc(w * 0.62, h / 2, 2.4, 0, 7); g.fill();
  },
  rope(g, w, h) {
    const path = () => { g.beginPath(); g.moveTo(w * 0.6, 0); g.bezierCurveTo(w * 0.15, h * 0.3, w * 0.95, h * 0.55, w * 0.45, h * 0.84); };
    g.lineCap = 'round';
    path(); g.strokeStyle = '#1d1510'; g.lineWidth = 9; g.stroke();
    path(); g.strokeStyle = '#a98c5c'; g.lineWidth = 5; g.stroke();
    path(); g.setLineDash([3, 5]); g.strokeStyle = 'rgba(70, 48, 26, 0.8)'; g.lineWidth = 5; g.stroke(); g.setLineDash([]);
    for (const [x, y] of [[-7, 13], [-2, 16], [3, 14], [8, 11]] as const) { g.beginPath(); g.moveTo(w * 0.45, h * 0.83); g.lineTo(w * 0.45 + x, h * 0.83 + y); g.strokeStyle = '#1d1510'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#a98c5c'; g.lineWidth = 1.8; g.stroke(); }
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
  cap(g, w, h) {
    g.beginPath(); g.moveTo(4, 2); g.lineTo(w - 6, 1.6); g.quadraticCurveTo(w - 1.6, 2, w - 1.8, h * 0.5); g.lineTo(w - 3.5, h - 2); g.lineTo(w * 0.4, h - 1.8); g.lineTo(3, h - 2.4); g.quadraticCurveTo(1.4, h * 0.5, 4, 2); g.closePath();
    g.fillStyle = '#7d5c40'; g.fill();
    g.fillStyle = 'rgba(232, 200, 158, 0.32)'; g.fillRect(5, 3, w - 12, 2.4);
    g.strokeStyle = 'rgba(29, 21, 16, 0.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(9, h * 0.62); g.lineTo(w * 0.6, h * 0.58); g.stroke();
    g.strokeStyle = '#1d1510'; g.lineWidth = 2.4; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(4, 2); g.lineTo(w - 6, 1.6); g.quadraticCurveTo(w - 1.6, 2, w - 1.8, h * 0.5); g.lineTo(w - 3.5, h - 2); g.lineTo(w * 0.4, h - 1.8); g.lineTo(3, h - 2.4); g.quadraticCurveTo(1.4, h * 0.5, 4, 2); g.closePath(); g.stroke();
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
  if (r.kind !== 'clear' || r.y >= DRY || foot >= bed + UNDER_BED) return;
  const x0 = Math.max(v.x0, r.x0 - Math.min(70, bodyPast(r, 'l'))), x1 = Math.min(v.x1, r.x1 + Math.min(70, bodyPast(r, 'r'))), y0 = Math.max(v.y0, foot), y1 = Math.min(v.y1, bed + UNDER_BED);
  if (x1 <= x0) return;
  const c = pic('deepFade'), f = TIDE_FRAMES.deepFade;
  if (c && foot > v.y0 && foot - f.h < v.y1) ctx.drawImage(c, 0, 0, c.width, c.height, x0, foot - f.h + 1, x1 - x0, f.h);
  if (y1 <= y0) return;
  ctx.fillStyle = clearFoot();
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/** behind the ground: its top and its veil run on in under a bank's face that leans back, as its body does (a tall one's shows that strip as the water rises) */
export function drawUnderBanks(ctx: G, r: OpenWaterRow, time: number, v: WaterView): void {
  for (const [a, b] of [[r.x0 - underBank(), r.x0], [r.x1, r.x1 + underBank()]] as const) if (b > v.x0 && a < v.x1) {
    const strip = { ...r, x0: a, x1: b };
    drawClearFront(ctx, strip, [{ x0: a, x1: b, w0: a, w1: b, y: Math.min(r.bed, ((b === r.x0 ? r.past?.l : r.past?.r) ?? Infinity) - 8) }], time, v);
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
/** how far over the bed the murk before him has thinned out: the ground's own top is seen there, against the murk behind it */
const MURK_FOOT = 34, MURK_UP = 70, /** the two lie this far over each other at a bank, or a light hair shows between them */ LAP = 1;
/** from this height down (y) nothing is seen through murk that lies from `y` down */
export const murkShut = (y: number): number => y - MURK_UP + TIDE_FRAMES.murk.h;
/** murk over x0..x1, down to `foot` */
function murkOn(ctx: G, x0: number, x1: number, top: number, foot: number, v: WaterView): void {
  const c = pic('murk'), f = TIDE_FRAMES.murk, h = Math.min(f.h, foot - top), y0 = Math.max(v.y0, top + f.h - 0.5), y1 = Math.min(v.y1, foot);
  x0 = Math.max(v.x0, x0); x1 = Math.min(v.x1, x1);
  if (!c || x1 <= x0 || top > v.y1) return;
  if (h > 0 && top + h > v.y0) ctx.drawImage(c, 0, 0, c.width, (c.height * h) / f.h, x0, top, x1 - x0, h);
  if (y1 <= y0) return;
  ctx.fillStyle = `rgba(${grayFoot().join(', ')}, 0.97)`;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/** the gray that has not cleared yet, from `y` down, over all that lies in it. Where it has shut over the bed it thins out just over the ground, so the ground's own top stands before it (murkBehind) */
export function drawMurk(ctx: G, r: { x0: number; x1: number }, y: number, bed: number, time: number, v: WaterView): void {
  const top = y - MURK_UP + Math.sin(time * 0.9) * 3, foot = bed - MURK_FOOT, m = murkShut(y) + 3 <= foot ? pic('murkFoot') : null;
  murkOn(ctx, r.x0, r.x1, top, m ? foot : bed + 24, v);
  const x0 = Math.max(v.x0, r.x0), x1 = Math.min(v.x1, r.x1);
  if (m && x1 > x0 && foot < v.y1 && bed > v.y0) ctx.drawImage(m, 0, 0, m.width, m.height, x0, foot - 0.5, x1 - x0, MURK_FOOT);
}
/** the same behind the ground: at each end on in under the bank's painted face, which leans back from the water's end (it ended there on an upright line, clear water beside it), and along the
 *  bed behind the ground's top */
export function murkBehind(ctx: G, r: { x0: number; x1: number }, y: number, bed: number, time: number, v: WaterView): void {
  const top = y - MURK_UP + Math.sin(time * 0.9) * 3, foot = bed + 24;
  murkOn(ctx, r.x0 - underBank(), r.x0 + LAP, top, foot, v);
  murkOn(ctx, r.x1 - LAP, r.x1 + underBank(), top, foot, v);
  const x0 = Math.max(v.x0, r.x0), x1 = Math.min(v.x1, r.x1), y0 = Math.max(v.y0, bed - MURK_FOOT - 2), y1 = Math.min(v.y1, foot);
  if (murkShut(y) + 3 > bed - MURK_FOOT || x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = `rgba(${grayFoot().join(', ')}, 0.97)`;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/** it pours in at (g.x, g.y), the way g.dir, down to `y`; `k` 0..1 as it starts and stops */
export function drawGush(ctx: G, g: { x: number; y: number; dir: -1 | 1 }, y: number, time: number, k: number, v: WaterView): void {
  const c = pic('gush'), m = pic('foam'), f = TIDE_FRAMES.gush, F = TIDE_FRAMES.foam;
  if (!c || !m || k <= 0 || g.x < v.x0 - 220 || g.x > v.x1 + 220) return;
  // (from in under the bank's painted face, which leans back)
  const h = Math.max(26, Math.min(f.h * 2.2, y - g.y + 23)), w = f.w * (0.8 + 0.2 * k) + Math.sin(time * 19) * 4 + 136, a = ctx.globalAlpha;
  ctx.save();
  ctx.globalAlpha = a * k;
  ctx.translate(g.x - g.dir * 136, g.y - 23);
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
  const f = FLOAT_FRAMES.mast, h = MAST.thick / (1 - f.deck), mid = MAST.thick / 2, turn = mastTurn(up), u = turn / (Math.PI / 2);
  ctx.save();
  // (standing, the middle of its wood is over its foot; afloat round its foot it never stands quite still)
  ctx.translate(m.x, m.floor);
  ctx.scale(m.lies, 1);
  ctx.translate(mid * u, 0);
  ctx.rotate(-turn + (up > 0 && up < 1 ? Math.sin(time * 5) * 0.012 : 0));
  ctx.drawImage(sheet!, f.x, f.y, f.w, f.h, 0, -h, m.long - 6, h);
  // (iron bands round it, a third and two thirds up)
  const band = pic('band'), B = TIDE_FRAMES.band;
  if (band) for (const k of [0.22, 0.52, 0.78]) { ctx.save(); ctx.translate(m.long * k, -mid); ctx.rotate(Math.PI / 2); ctx.drawImage(band, -B.w / 2, -B.h / 2, B.w, B.h); ctx.restore(); }
  ctx.translate(m.long, -mid);
  // (the cut rope: down from its head, whichever way that lies)
  const rope = pic('rope'), R = TIDE_FRAMES.rope;
  if (rope) { ctx.save(); ctx.translate(-30, 10); ctx.rotate(turn + Math.sin(time * 0.9) * 0.05); ctx.drawImage(rope, -R.w * 0.6 + 26 * u, 0, R.w, R.h); ctx.restore(); }
  ctx.rotate(Math.PI / 2);
  const nest = pic('nest'), N = TIDE_FRAMES.nest, s = m.w / 108;
  if (nest) ctx.drawImage(nest, -N.w / 2 * s, -112 * s, N.w * s, N.h * s);
  ctx.restore();
}
/** a tank's back: upright boards, dark and whole, each sawn at its own height, two rails across them. Baked once a size as the stage starts (warmTank) */
const BOARDS = { over: 14, wide: 38 } as const;
const backs = new Map<string, HTMLCanvasElement>();
function boards(t: Pick<TankRow, 'x0' | 'x1' | 'low' | 'high'>): HTMLCanvasElement | null {
  const w = t.x1 - t.x0 + 8, h = t.low + TANK.pit - t.high + BOARDS.over, key = `${w}|${h}`, had = backs.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w * DENSITY; c.height = h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  g.lineJoin = g.lineCap = 'round';
  const n = Math.max(3, Math.round(w / BOARDS.wide)), step = w / n, tops = [5, 1, 9, 3, 12, 6], woods = ['#4a3d35', '#43372f', '#4f4138', '#463a32'];
  for (let k = 0; k < n; k++) {
    const x = k * step, a = tops[k % tops.length], b = a + (k % 2 ? 4 : -2);
    g.beginPath(); g.moveTo(x, h + 4); g.lineTo(x, a + 3); g.lineTo(x + step * 0.3, a); g.lineTo(x + step * 0.62, (a + b) / 2 + 3); g.lineTo(x + step, b + 2); g.lineTo(x + step, h + 4); g.closePath();
    g.fillStyle = woods[k % woods.length]; g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(214, 186, 150, 0.1)'; g.fillRect(x, 0, 6, h);
    g.fillStyle = 'rgba(16, 10, 8, 0.22)'; g.fillRect(x + step - 8, 0, 8, h);
    g.strokeStyle = 'rgba(22, 15, 11, 0.38)'; g.lineWidth = 1.4;
    for (const [u, y0, l] of [[0.3, 0.1, 0.34], [0.55, 0.3, 0.42], [0.42, 0.66, 0.28], [0.72, 0.05, 0.2]] as const) { const y = h * (y0 + ((k * 7) % 5) * 0.03); g.beginPath(); g.moveTo(x + step * u, y); g.quadraticCurveTo(x + step * (u + 0.07), y + (h * l) / 2, x + step * u, y + h * l); g.stroke(); }
    g.restore();
    g.strokeStyle = '#1d1510'; g.lineWidth = 2.4; g.stroke();
  }
  // (the rails that hold them, a nail in each board)
  for (const y of [34, h * 0.56]) {
    g.fillStyle = '#54453a'; g.fillRect(-4, y, w + 8, 13); g.fillStyle = 'rgba(214, 186, 150, 0.16)'; g.fillRect(-4, y + 1, w + 8, 3);
    g.strokeStyle = '#1d1510'; g.lineWidth = 2.2; g.strokeRect(-4, y, w + 8, 13);
    g.fillStyle = '#1d1510'; for (let k = 0; k < n; k++) { g.beginPath(); g.arc((k + 0.5) * step, y + 7, 1.8, 0, 7); g.fill(); }
  }
  backs.set(key, c);
  return c;
}
export function warmTank(rows: readonly TankRow[]): void { backs.clear(); for (const t of rows) boards(t); }

/** THE TANK (tank.ts): behind him its water and its far boards, then its raft, then its walls and gate and the water's shine. Its wood is the mast's for now */
export function drawTank(ctx: G, t: TankRow, y: number, shut: number, speed: number, layer: 'back' | 'world' | 'front', time: number, v: WaterView): void {
  const W = TANK.wall, foot = t.low + TANK.pit;
  if (t.x1 + W < v.x0 || t.x0 - W > v.x1 || foot + TANK.floor < v.y0 || t.high - 60 > v.y1 || !floatsReady()) return;
  const top = y + FLOATS.raft.free, water = { kind: 'clear' as const, x0: t.x0, x1: t.x1, y: top, bed: foot };
  if (layer === 'back') {
    const c = boards(t);
    if (c) ctx.drawImage(c, t.x0 - 4, t.high - BOARDS.over, t.x1 - t.x0 + 8, foot - t.high + BOARDS.over);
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
  // (every sawn end wears a board: they were cut flat)
  const cap = pic('cap'), C = TIDE_FRAMES.cap;
  if (cap) for (const [x, at] of [[d, t.high], [o, t.high], [d, t.low - gate - C.h + 2], [d, t.low - gate * (shut > 0.02 ? shut : 0)]] as const) ctx.drawImage(cap, x + W / 2 - C.w / 2, at - 2, C.w, C.h);
}
