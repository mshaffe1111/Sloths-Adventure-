/**
 * w5PadsLook — how 5-4's musical web looks (ENG-W5E; the rules and the state: w5Pads.ts): the web behind each group and the silk each leaf hangs
 * by, the leaves in their four states, the ripple the far bell sends up the web, and the spider who bows.
 *
 * ONE LOOKUP: every painted piece is asked for by its name in `WEB_ART`. ART-W5C's sheet is not in yet, so each name draws a NAMED STAND-IN from
 * art the game already has, at the size the piece needs beside Pokey (89 px). When the sheet lands, only WEB_ART changes.
 */
import { drawW5, type W5Piece } from './w5Art.ts';
import { drawLeafPiece } from './leafSprites.ts';
import { silkEnd } from './hungSilk.ts';
import { drawHangingSpider } from './w5Creatures.ts';
import { drawFx } from './bossFx.ts';
import { MOOD_LOOK } from './w5LightLook.ts';
import { openDrops } from './w5GapMist.ts';
import type { Platform } from './types.ts';
import { BELL, BOW, bowDepth, PADS, type W5Pads } from './w5Pads.ts';

/** a frame of the sheet: its size as drawn (px), where its stand line is under its top (`top`, a leaf's), and its stand-in. A `leaf` is laid turned
 *  by `lay` and `flat` of its height (the paintings lie on a slant), in a pale rim, with a light behind it (`glow`: r, g, b, strength); `dye`: a colour laid over the painting */
type WebFrame = { w: number; h: number; top?: number; leaf?: string; lay?: number; flat?: number; glow?: readonly [number, number, number, number]; dye?: string; w5?: W5Piece };
export const WEB_ART = {
  /** a leaf shut: rolled on its thread (his feet pass it by), dark, no light: where one will be */
  padShut: { w: 26, h: 50, leaf: 'big_C10_0' },
  /** a bud: the same leaf fat, in a pale light, about to burst */
  padBud: { w: 46, h: 66, leaf: 'big_C10_0', glow: [255, 246, 205, 0.9] },
  /** a leaf open: his own glide leaf, broad, flat and deep green in a pale rim (he stands on it) */
  padOpen: { w: 118, h: 38, top: 9, leaf: 'big_C09_0', lay: -0.52, flat: 0.55, glow: [255, 246, 205, 0.85] },
  /** a leaf folding: gone yellow, its light out (still a floor) */
  padFold: { w: 112, h: 38, top: 9, leaf: 'big_C11_2', lay: 0.46, flat: 0.62, dye: 'rgba(255, 206, 40, 0.5)' },
  /** the web behind a group */
  webPanel: { w: 300, h: 304, w5: 'doily' },
} as const satisfies Record<string, WebFrame>;
export type WebPiece = keyof typeof WEB_ART;

/** the leaves as drawn, each baked once at BAKE px a unit: the painting laid level, a pale rim round it, its light behind it, one picture */
//  (BAKE: over the most a phone shows of a world px here, 1.7; the margin only as wide as what is in it: a light, or the rim alone)
const BAKE = 2, RIM = 2.4, marginOf = (f: WebFrame, next: boolean): number => (f.glow && !next ? 46 : 6);
const baked = new Map<string, HTMLCanvasElement>();
/** (`next`: his next leaf, its rim gold and wider, its light goldLight's) */
function bakedLeaf(name: WebPiece, next = false): HTMLCanvasElement | null {
  const key = next ? `${name}:next` : name, rimW = next ? RIM * 1.7 : RIM, hit = baked.get(key);
  if (hit?.width) return hit;
  if (typeof document === 'undefined') return null;
  const f: WebFrame = WEB_ART[name], cut = document.createElement('canvas');
  cut.width = cut.height = 480;
  const c = cut.getContext('2d', { willReadFrequently: true });
  if (!c) return null;
  // (laid level, then cut to its own edges, so its size is the leaf's and not its box's)
  c.translate(240, 240);
  c.scale(1, f.flat ?? 1);
  c.rotate(f.lay ?? 0);
  if (!drawLeafPiece(c, f.leaf!, 0, 0, 330, 0)) return null;
  const px = c.getImageData(0, 0, 480, 480).data;
  let x0 = 480, x1 = 0, y0 = 480, y1 = 0;
  for (let y = 0; y < 480; y++) for (let x = 0; x < 480; x++) if (px[(y * 480 + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 <= x0) return null;
  const PAD = marginOf(f, next);
  const W = (f.w + PAD * 2) * BAKE, H = (f.h + PAD * 2) * BAKE, layer = () => { const q = document.createElement('canvas'); q.width = W; q.height = H; return q; };
  const shape = layer(), sc = shape.getContext('2d')!, out = layer(), o = out.getContext('2d')!;
  sc.imageSmoothingQuality = 'high';
  sc.drawImage(cut, x0, y0, x1 - x0 + 1, y1 - y0 + 1, PAD * BAKE, PAD * BAKE, f.w * BAKE, f.h * BAKE);
  if (f.dye) {
    sc.globalCompositeOperation = 'source-atop';
    sc.fillStyle = f.dye;
    sc.fillRect(0, 0, W, H);
  }
  if (f.glow && !next) {
    const [r, g, b, a] = f.glow;
    o.save();
    o.translate(W / 2, H / 2);
    o.scale(1, H / W);
    const light = o.createRadialGradient(0, 0, W * 0.12, 0, 0, W / 2);
    for (const [at, k] of [[0, 1], [0.4, 0.62], [0.7, 0.2], [1, 0]]) light.addColorStop(at, `rgba(${r}, ${g}, ${b}, ${a * k})`);
    o.fillStyle = light;
    o.fillRect(-W / 2, -W / 2, W, W);
    o.restore();
  }
  const rim = layer(), rc = rim.getContext('2d')!;
  for (let k = 0; k < 20; k++) rc.drawImage(shape, Math.cos((k / 20) * Math.PI * 2) * rimW * BAKE, Math.sin((k / 20) * Math.PI * 2) * rimW * BAKE);
  rc.globalCompositeOperation = 'source-in';
  rc.fillStyle = next ? 'rgb(255, 206, 58)' : name === 'padShut' ? 'rgb(236, 226, 196)' : 'rgb(255, 250, 222)';
  rc.fillRect(0, 0, W, H);
  o.drawImage(rim, 0, 0);
  o.drawImage(shape, 0, 0);
  baked.set(key, out);
  return out;
}

/** draw one piece with its middle at x and its top at y (a leaf's stand line at y), `k` its size share, turned `rot`, `sy` its height's share */
export function drawWebPiece(ctx: CanvasRenderingContext2D, name: WebPiece, x: number, y: number, o: { k?: number; sy?: number; rot?: number; alpha?: number; flip?: boolean; next?: boolean } = {}): boolean {
  const f: WebFrame = WEB_ART[name], k = o.k ?? 1;
  const h = f.h * k * (o.sy ?? 1), top = (f.top ?? 0) * k * (o.sy ?? 1);
  if (!f.leaf) return drawW5(ctx, f.w5!, x, y + h, f.w * k, { rot: o.rot, alpha: o.alpha, flip: o.flip });
  const cv = bakedLeaf(name, o.next);
  if (!cv) return false;
  ctx.save();
  ctx.translate(x, y - top + h / 2);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.flip ? -1 : 1) * k, k * (o.sy ?? 1));
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  const PAD = marginOf(f, !!o.next);
  ctx.drawImage(cv, -f.w / 2 - PAD, -f.h / 2 - PAD, f.w + PAD * 2, f.h + PAD * 2);
  ctx.restore();
  return true;
}

/**
 * THE WEB IN THE GOLD LIGHT (ENG-LIGHT, by the lead's word: white lace on a cream sky was gone): the same painting, its thread gone to World 5's
 * own rose, darker than the sky and redder than Pokey. Made once and kept; the two cross-fade as the evening turns. Dusk is as it was.
 */
export const GOLD_WEB = { thread: 'rgb(142, 82, 94)', white: 0.12, rose: 0.24 } as const;
let roseWeb: HTMLCanvasElement | null = null;
function rosePanel(): HTMLCanvasElement | null {
  if (roseWeb || typeof document === 'undefined') return roseWeb;
  const f = WEB_ART.webPanel, c = document.createElement('canvas');
  c.width = f.w * 2;
  c.height = f.h * 2;
  const g = c.getContext('2d');
  if (!g || !drawW5(g, f.w5, f.w, f.h * 2, f.w * 2)) return null;
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = GOLD_WEB.thread;
  g.fillRect(0, 0, c.width, c.height);
  return (roseWeb = c);
}
/** one panel of the web, `gold` how much of the gold light there is (0 dusk or none .. 1) */
function drawPanel(ctx: CanvasRenderingContext2D, x: number, top: number, gold: number) {
  const rose = gold > 0.01 ? rosePanel() : null, f = WEB_ART.webPanel;
  if (!rose || gold < 0.99) drawWebPiece(ctx, 'webPanel', x, top, { alpha: GOLD_WEB.white * (rose ? 1 - gold : 1) });
  if (!rose) return;
  ctx.save();
  ctx.globalAlpha *= GOLD_WEB.rose * gold;
  ctx.drawImage(rose, x - f.w / 2, top, f.w, f.h);
  ctx.restore();
}

/** the lit thread's glow and its core (colour, px wide) */
const LIT = [['rgba(255, 222, 140, 0.45)', 8], ['rgba(255, 252, 240, 1)', 2.8]] as const;
/** and on the gold sky, where white and gold are both lost: the same bright thread in a rose edge */
const LIT_GOLD = [['rgba(142, 82, 94, 0.75)', 9], ['rgba(255, 252, 240, 1)', 4]] as const;
/** a leaf's two threads meet this far over it (px); the thread of light comes down from THREAD over it */
const KNOT = 74, THREAD = 150;

/** a silk line's own thread going up out of sight, so it hangs from the web over the screen and never from nothing (its strand: w5Look.ts drawSilkStrand) */
function drawSilkUp(ctx: CanvasRenderingContext2D, web: W5Pads, view: { x0: number; x1: number }) {
  for (const v of web.vines) {
    if (v.x < view.x0 - 40 || v.x > view.x1 + 40) continue;
    ctx.save();
    for (const [c, lw] of [['rgba(70, 50, 90, 0.55)', 5], ['rgba(251, 246, 255, 0.85)', 2.6]] as const) {
      ctx.strokeStyle = c;
      ctx.lineWidth = lw * (1 - 0.6 * v.slip!.thin);
      ctx.beginPath();
      ctx.moveTo(v.x, v.topY - 1400);
      ctx.lineTo(v.x, v.topY + 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * THE AIR BEHIND THE LEAVES: the painted strips there are as crisp and as bright as the leaves he must step on (cream orchids at their very
 * height), so a soft pocket of the evening's own haze lies between: the leaves are the sharpest thing in it. One picture for each light
 */
const HAZE = { gold: [246, 219, 188], dusk: [226, 184, 196], goldA: 0.78, duskA: 0.6, side: 130, over: 130, under: 100 } as const;
const hazes = new Map<string, HTMLCanvasElement>();
function hazePic(of: 'gold' | 'dusk'): HTMLCanvasElement | null {
  const hit = hazes.get(of);
  if (hit?.width) return hit;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  if (!c) return null;
  const px = c.createImageData(128, 128), ease = (v: number) => { const u = Math.min(1, Math.max(0, v)); return u * u * (3 - 2 * u); };
  // (a wide soft box, never an oval: whole over the leaves, gone by its edges)
  const d = (v: number) => ease((1 - Math.abs(v - 63.5) / 63.5) / 0.62);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const i = (y * 128 + x) * 4;
    for (let j = 0; j < 3; j++) px.data[i + j] = HAZE[of][j];
    px.data[i + 3] = Math.round(255 * d(x) * d(y));
  }
  c.putImageData(px, 0, 0);
  hazes.set(of, cv);
  return cv;
}

/**
 * THE GARDEN'S BANK UNDER A WEB IS FAR BELOW (the lead, 12-22): the painted strip's mossy bank stands lit just under the leaves, and read as a
 * floor where a fall costs a heart. A dusky mist lies across its edge and the shade under it goes down with it; the flowers over
 * it and, faint, the roots under it stay. Where a real floor lies under the web (Easy's
 * soft beds, the first webs' moss) it is drawn over the shade, and stands out as the bright one. Its ends run `past` the drop's sides and fade over `fade` px (over a high web nothing hides them). It begins `under` px beneath the web's lowest leaf (the strip goes with the view, so it is each web's own, not the pit's)
 */
export const BANK_VEIL = { under: 0, w: 480, h: 240, wisp: 34, edge: 0.88, deep: 0.66, past: 120, fade: 170 } as const;
export interface Veil { i: number; x0: number; x1: number; y: number; /** no other web hangs under it: its veil is always there; one over it, only while he is at it */ always: boolean }
/** the webs' veils on a stage, one for each: across the open drop under it, or, over a real floor, from lip to lip behind that floor (drawn over it) */
export function bankVeils(web: Pick<W5Pads, 'groups'>, platforms: readonly Platform[], foot: number, bankTop = -Infinity): Veil[] {
  // (`bankTop`: on a level that climbs, the bank stays at the ground (highBackdrop.ts) and the tops of the forest stand behind him from this height up:
  //  a web over it has no bank to hide. Its veil ran on down through every storey under it, a brown band with two upright edges in the open sky, 5-7)
  const drops = openDrops(platforms, foot);
  const rows = web.groups.map((g, i) => {
    const xs = g.pads.map((p) => p.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2, d = drops.find((q) => q.x0 < mid && q.x1 > mid) ?? { x0: Math.min(g.from.x, g.to.x), x1: Math.max(g.from.x, g.to.x) };
    return { i, x0: Math.min(d.x0, ...xs) - BANK_VEIL.past, x1: Math.max(d.x1, ...xs) + BANK_VEIL.past, y: Math.max(...g.pads.map((p) => p.y)) + BANK_VEIL.under };
  });
  return rows.filter((v) => v.y > bankTop).map((v, _i, rows) => ({ ...v, always: !rows.some((q) => q !== v && q.y > v.y && q.x0 < v.x1 - 300 && q.x1 > v.x0 + 300) }));
}
const veils = new Map<string, HTMLCanvasElement>();
/** one repeat of it; `l`, `r`: fading in from its left, out to its right */
function veilPic(of: 'gold' | 'dusk', l: boolean, r: boolean): HTMLCanvasElement | null {
  const key = `${of}${l ? 'l' : ''}${r ? 'r' : ''}`, hit = veils.get(key);
  if (hit?.width) return hit;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'), W = 160, H = 80;
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  if (!c) return null;
  const px = c.createImageData(W, H), { mist, deep } = MOOD_LOOK[of], ease = (v: number) => { const u = Math.min(1, Math.max(0, v)); return u * u * (3 - 2 * u); };
  for (let x = 0; x < W; x++) {
    const w = (x / W) * Math.PI * 2;
    for (let y = 0; y < H; y++) {
      const d = (y / (H - 1)) * BANK_VEIL.h, i = (y * W + x) * 4, wisp = BANK_VEIL.wisp * (0.5 + 0.24 * Math.sin(w * 2 + d / 50) + 0.16 * Math.sin(w * 5 + 1.7 - d / 70) + 0.1 * Math.sin(w * 9 + 0.6)), e = d - wisp;
      // (over the moss's edge the mist, already dusky; from there down the drop's own dark, the roots faint in it)
      const s = 0.34 + 0.66 * ease((e - 6) / 96), a = ease(e / 42) * (BANK_VEIL.edge + (BANK_VEIL.deep - BANK_VEIL.edge) * ease((e - 60) / 90));
      for (let j = 0; j < 3; j++) px.data[i + j] = Math.round(mist[j] + (deep[j] - mist[j]) * s);
      const u = (x + 0.5) / W * BANK_VEIL.w, end = (l ? ease(u / BANK_VEIL.fade) : 1) * (r ? ease((BANK_VEIL.w - u) / BANK_VEIL.fade) : 1);
      px.data[i + 3] = Math.round(255 * a * end);
    }
  }
  c.putImageData(px, 0, 0);
  veils.set(key, cv);
  return cv;
}
function drawVeils(ctx: CanvasRenderingContext2D, web: W5Pads, rows: readonly Veil[], view: { x0: number; x1: number; y1: number }, gold: number) {
  // (the picture ends and its last row's shade goes on from one whole device pixel: half a pixel of both, one veil over the other, stood as a
  //  dark level line in the air: DIRECT-55, seen from under 5-5's leaves)
  const V = BANK_VEIL, m = ctx.getTransform?.(), on = (y: number) => (m && m.d > 0 ? (Math.round(y * m.d + m.f) - m.f) / m.d : y);
  for (const v of rows) {
    const near = v.always ? 1 : web.focus[v.i] ?? 0;
    if (near < 0.02 || v.x1 <= view.x0 || v.x0 >= view.x1 || v.y >= view.y1) continue;
    // (whole repeats, each a little wider or narrower, so its two ends are its own)
    const n = Math.max(1, Math.round((v.x1 - v.x0) / V.w)), w = (v.x1 - v.x0) / n, foot = on(v.y + V.h), h = Math.min(V.h, view.y1 - v.y);
    for (const of of ['gold', 'dusk'] as const) {
      const k = near * (of === 'gold' ? gold : 1 - gold);
      if (k <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha *= k;
      ctx.imageSmoothingQuality = 'low';
      for (let q = 0; q < n; q++) {
        const x = v.x0 + q * w, pic = x + w <= view.x0 || x >= view.x1 ? null : veilPic(of, q === 0, q === n - 1);
        if (!pic) continue;
        if (view.y1 <= foot) ctx.drawImage(pic, 0, 0, pic.width, (h / V.h) * pic.height, x, v.y, w, h);
        else {
          ctx.drawImage(pic, x, v.y, w, foot - v.y);
          ctx.drawImage(pic, 0, pic.height - 1, pic.width, 1, x, foot, w, view.y1 - foot);
        }
      }
      ctx.restore();
    }
  }
}

/** that haze (world space, over the backdrop and under the ground and the mist: what he stands on stays as sharp as the leaves) */
export function drawPadsAir(ctx: CanvasRenderingContext2D, web: W5Pads, view: { x0: number; x1: number; y1: number }, gold = 0, rows: readonly Veil[] = []) {
  drawVeils(ctx, web, rows, view, gold);
  for (const [i, g] of web.groups.entries()) {
    const near = web.focus[i] ?? 0;
    if (near < 0.02) continue;
    const xs = g.pads.map((p) => p.x), ys = g.pads.map((p) => p.y);
    const x0 = Math.min(...xs) - HAZE.side, x1 = Math.max(...xs) + HAZE.side, y0 = Math.min(...ys) - HAZE.over, y1 = Math.max(...ys) + HAZE.under;
    if (x1 < view.x0 || x0 > view.x1) continue;
    for (const of of ['gold', 'dusk'] as const) {
      const a = HAZE[`${of}A`] * near * (of === 'gold' ? gold : 1 - gold), pic = a > 0.01 ? hazePic(of) : null;
      if (!pic) continue;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(pic, x0, y0, x1 - x0, y1 - y0);
      ctx.restore();
    }
  }
}

/** a lantern stands lit on the far bark of every web: where he is going, seen from the near lip */
const FAR = { w: 46, in: 20, glow: 150 } as const;
let glowPic: HTMLCanvasElement | null = null;
function farGlow(): HTMLCanvasElement | null {
  if (glowPic?.width || typeof document === 'undefined') return glowPic;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 96;
  const c = cv.getContext('2d');
  if (!c) return null;
  const g = c.createRadialGradient(48, 48, 4, 48, 48, 48);
  for (const [at, a] of [[0, 0.85], [0.35, 0.42], [1, 0]]) g.addColorStop(at, `rgba(255, 206, 96, ${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 96, 96);
  return (glowPic = cv);
}
/** the gold light behind his next leaf: soft, warm, gone to nothing long before its picture's edge */
let goldPic: HTMLCanvasElement | null = null;
function goldLight(): HTMLCanvasElement | null {
  if (goldPic?.width || typeof document === 'undefined') return goldPic;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  if (!c) return null;
  const px = c.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const d = Math.min(1, Math.hypot(x - 63.5, y - 63.5) / 63.5), i = (y * 128 + x) * 4, a = (1 - d) * (1 - d) * (1 + 2 * d);
    px.data[i] = 255;
    px.data[i + 1] = Math.round(206 - 40 * d);
    px.data[i + 2] = Math.round(64 - 40 * d);
    px.data[i + 3] = Math.round(255 * a);
  }
  c.putImageData(px, 0, 0);
  return (goldPic = cv);
}
function drawFarLantern(ctx: CanvasRenderingContext2D, g: { dir: -1 | 1; to: { by: string; x: number; y: number } }, t: number) {
  if (g.to.by !== 'bark') return;
  const x = g.to.x + g.dir * FAR.in, y = g.to.y, light = farGlow(), h = FAR.w * 2.2;
  if (light) {
    ctx.save();
    ctx.globalAlpha *= 0.86 + 0.14 * Math.sin(t * 2.2 + x);
    ctx.drawImage(light, x - FAR.glow / 2, y - h * 0.52 - FAR.glow / 2, FAR.glow, FAR.glow);
    ctx.restore();
  }
  drawW5(ctx, 'lantern2', x, y + 5, FAR.w);
}

/** the web and its leaves, behind Pokey */
export function drawPadsBack(ctx: CanvasRenderingContext2D, web: W5Pads, t: number, view: { x0: number; x1: number }, gold = 0) {
  const vis = (x: number, pad = 140) => x > view.x0 - pad && x < view.x1 + pad;
  drawSilkUp(ctx, web, view);
  // (every picture here is made near the size it is drawn at, or is soft: the plain smoothing is as good, and much cheaper)
  const quality = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = 'low';
  web.groups.forEach((g, i) => {
    const s = web.st[i], easyNext = web.nextBeat(i), a = g.pads[0], z = g.pads[g.pads.length - 1];
    if (!vis(Math.max(Math.min(a.x, z.x), Math.min(Math.max(a.x, z.x), (view.x0 + view.x1) / 2)), 300)) return;
    // (the web, pale, behind the leaves: its panels side by side over the group, never one over another, so a leaf and a bud stand out on it)
    const x0 = Math.min(a.x, z.x), wide = Math.abs(z.x - a.x), n = Math.max(1, Math.round((wide + PADS.w) / WEB_ART.webPanel.w)), top = Math.min(...g.pads.map((p) => p.y)) - 190;
    drawFarLantern(ctx, g, t);
    // (a web he is not at stands back: its lace, its threads and its shut leaves dim)
    const near = web.focus[i] ?? 0, dim = 0.45 + 0.55 * near;
    ctx.save();
    ctx.globalAlpha *= dim;
    for (let k = 0; k < n; k++) {
      const x = x0 + wide / 2 + (k - (n - 1) / 2) * WEB_ART.webPanel.w * 0.94;
      if (vis(x, 200)) drawPanel(ctx, x, top, gold);
    }
    ctx.restore();
    // (each leaf's two threads, in one stroke)
    ctx.save();
    ctx.globalAlpha *= 0.28 + 0.72 * near;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [k, p] of g.pads.entries()) {
      if (!vis(p.x)) continue;
      // (they part as the leaf opens, and draw in on it shut)
      const { phase, u } = web.at(i, k), part = phase === 'open' ? 34 : phase === 'fold' ? 34 - 26 * u * u : 7;
      const sway = Math.sin(t * 1.1 + p.x * 0.02) * 2;
      for (const d of [-1, 1]) {
        ctx.moveTo(p.x + d * part, p.y + (part > 8 ? 4 : -8));
        ctx.quadraticCurveTo(p.x + d * part * 0.8 + sway, p.y - KNOT * 0.6, p.x, p.y - KNOT);
      }
      // (and the one they make goes on up out of sight, as the web does: nothing here hangs from the air)
      ctx.lineTo(p.x, silkEnd(p.x, p.y, p.y - 1400));
    }
    ctx.strokeStyle = 'rgba(58, 44, 84, 0.5)';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250, 246, 255, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    // (THE THREAD LIGHTS UP: as a bud swells, brightness runs down the web to it and meets it as it opens: which leaf is next, with no sound)
    g.pads.forEach((p, k) => {
      const { phase, u } = web.at(i, k), since = s.t - web.timesOf(i).open[k];
      const lit = phase === 'bud' ? 1 : phase === 'open' && since < 0.35 ? 1 - since / 0.35 : 0;
      if (!lit || !vis(p.x)) return;
      const to = p.y - 26, from = silkEnd(p.x, p.y, p.y - THREAD - 130), foot = phase === 'bud' ? from + (to - from) * Math.min(1, u * 1.15) : to;
      ctx.save();
      ctx.lineCap = 'butt';
      // (a fine thread, faint where it comes out of the web and brightest at the leaf: four plain strokes, never a gradient made each frame)
      for (let q = 0; q < 4; q++) {
        const y0 = from + ((to - from) * q) / 4, y1 = Math.min(foot, from + ((to - from) * (q + 1)) / 4);
        if (y1 <= y0) break;
        ctx.globalAlpha = lit * (gold > 0.5 ? [0.45, 0.7, 0.9, 1] : [0.18, 0.45, 0.8, 1])[q];
        for (const [c, lw] of gold > 0.5 ? LIT_GOLD : LIT) {
          ctx.strokeStyle = c;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(p.x, y0);
          ctx.lineTo(p.x, y1);
          ctx.stroke();
        }
      }
      ctx.restore();
      drawFx(ctx, `spark${Math.floor(t * 12) % 6}` as 'spark0', p.x, foot, 40, { alpha: lit });
    });
    // (a note played shows: a ring runs out over the web from its leaf, so the tune is read with the sound off)
    g.pads.forEach((p, k) => {
      const u = s.rang[k] / PADS.ringOut;
      if (u >= 1 || !vis(p.x)) return;
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.9;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 4, 34 + 74 * u, 14 + 40 * u, 0, 0, Math.PI * 2);
      if (gold > 0.5) {
        ctx.strokeStyle = GOLD_WEB.thread;
        ctx.lineWidth = 7 - 3 * u;
        ctx.stroke();
      }
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 3.2 - 1.8 * u;
      ctx.stroke();
      ctx.restore();
    });
    // (HIS next leaf is edged in gold with a slow warm light behind it, shut, swelling and open: where to start from the bark, and on from each leaf)
    const his = web.hisNext(i), gp = his >= 0 ? g.pads[his] : null;
    if (gp && vis(gp.x)) {
      const ph = web.at(i, his).phase, flat = ph === 'open' || ph === 'fold', light = goldLight(), w = flat ? 290 : 210, h = flat ? 170 : 210, y = gp.y + (flat ? 6 : 14);
      if (light) {
        ctx.save();
        ctx.globalAlpha *= 0.86 + 0.14 * Math.sin(t * 2.6);
        ctx.drawImage(light, gp.x - w / 2, y - h / 2, w, h);
        ctx.restore();
      }
    }
    g.pads.forEach((p, k) => {
      if (!vis(p.x)) return;
      const { phase, u } = web.at(i, k);
      const next = k === his, flip = k % 2 === 1, dip = web.dipOf(i, k);
      if (phase === 'shut') drawWebPiece(ctx, 'padShut', p.x, p.y - 8, { rot: Math.sin(t * 1.3 + k) * 0.12, flip, next, alpha: next ? 1 : 0.85 * dim });
      // (it swells, and trembles the last of the way)
      else if (phase === 'bud') drawWebPiece(ctx, 'padBud', p.x, p.y - 42 * (0.45 + 0.65 * u), { k: 0.45 + 0.65 * u, rot: Math.sin(t * 26) * 0.09 * u * u, next });
      else if (phase === 'open') {
        // (it springs open wide)
        const since = s.t - web.timesOf(i).open[k], pop = since < 0.22 ? 0.55 + 0.6 * Math.sin((since / 0.22) * 1.9) : 1;
        drawWebPiece(ctx, 'padOpen', p.x, p.y + dip, { k: Math.min(1.08, pop), flip, next });
        if (since < 0.3) drawFx(ctx, `spark${Math.min(5, Math.floor(since * 20))}` as 'spark0', p.x, p.y - 16, 66);
      } else {
        // (going: yellow, shaking harder, its edges drawing in; whole under his feet until it is shut)
        const shake = Math.sin(t * (18 + 16 * u) + k) * (0.02 + 0.05 * u);
        drawWebPiece(ctx, 'padFold', p.x, p.y + dip, { k: 1 - 0.22 * u * u, sy: 1 + 0.35 * u, rot: shake, flip, next });
      }
      // (Easy: the next leaf of the tune sparkles; and the hum back runs a sparkle along the leaves)
      const sung = s.sang >= 0 && Math.abs(s.sang - 0.25 - p.beat * PADS.hum) < 0.16;
      if ((easyNext === p.beat && phase === 'shut') || sung) drawFx(ctx, `spark${Math.floor(t * 10 + k) % 6}` as 'spark0', p.x, p.y - 10, sung ? 62 : 48);
    });
  });
  ctx.imageSmoothingQuality = quality;
}

/** over Pokey: the ripple running up the web from a touched line, and the spider on its thread */
export function drawPadsFront(ctx: CanvasRenderingContext2D, web: W5Pads, t: number, view: { x0: number; x1: number; y0: number; y1: number }) {
  for (const r of web.ripples) {
    if (r.x < view.x0 - 80 || r.x > view.x1 + 80) continue;
    const u = r.t / BELL.ripple, y = r.y + (view.y0 - 20 - r.y) * u * (2 - u);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = Math.min(1, (1 - u) * 2.5);
    // (a bright shiver up the strand, and a ring that opens as it goes)
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) ctx.lineTo(r.x + Math.sin(k * 1.6 + r.t * 40) * 7 * (1 - k / 9), y + k * 13);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, y, 14 + 70 * u, 5 + 22 * u, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const b = web.bow, s = web.bowSt;
  if (!b || s.phase === 'wait' || s.phase === 'gone' || b.x < view.x0 - 120 || b.x > view.x1 + 120) return;
  const y = b.floor - BOW.over - s.h * BOW.high - s.lift * BOW.lift;
  if (y < view.y0 - 60) return;
  drawHangingSpider(ctx, b.x, y, web.bowFace, bowDepth(s), t, view.y0 - 20);
}
