/**
 * openWaterArt — OPEN WATER drawn (openWater.ts, ENG-SWIM), every picture of it a CODE-DRAWN, NAMED STAND-IN (WATER_FRAMES) for the painted
 * frame of the same name: baked once at its drawn size and stamped, no gradient, filter or path made in a frame (PERFORMANCE-RULES §2).
 *
 * The two waters are told apart by SHAPE first, colour second:
 *   clear   a scalloped, moving top; see-through; sand in dunes, weed, small fish, a net of light sliding over the bottom
 *   gray    a ruler-straight top that never moves; solid; nothing in it but the trees upside down
 * One lookup (`pic`) hands out every picture, so a painted frame drops in by name.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { OpenWaterRow } from './openWater.ts';

/** the stand-ins, by the painted frame's name: size in game px (Pokey stands 89), how many pictures, what it is */
export const WATER_FRAMES = {
  clearBody: { w: 512, h: 380, n: 1, what: 'the clear water behind him: light at the top, blue-green below, far roots, shafts of sun; repeats across' },
  clearTop: { w: 256, h: 30, n: 1, what: 'the clear water\'s top edge: scalloped, bright; repeats across, slides' },
  sand: { w: 512, h: 74, n: 1, what: 'the sand bed laid over a floor\'s top: dunes, ripples, pebbles, a shell; repeats across' },
  sandEnd: { w: 64, h: 74, n: 1, what: 'the sand running out at a bed\'s right end (mirrored for the left)' },
  lightWeb: { w: 256, h: 46, n: 1, what: 'the net of light lying on the sand, soft, gone at its top and foot; repeats across, two copies slide over each other' },
  weed: { w: 46, h: 84, n: 3, what: 'water weed, three plants, each swayed by code from its foot' },
  fish: { w: 36, h: 20, n: 6, what: 'small fish facing right: three kinds, two tail beats each' },
  ring: { w: 128, h: 30, n: 1, what: 'a ripple ring lying on the water' },
  drop: { w: 10, h: 14, n: 1, what: 'one drop of water, thrown or shaken off' },
  bubble: { w: 12, h: 12, n: 1, what: 'one bubble' },
  grayBody: { w: 640, h: 380, n: 1, what: 'the gray water: solid, a ruler-straight pale top line, the trees upside down under it; repeats across' },
  mudEdge: { w: 240, h: 380, n: 1, what: 'the gray\'s edge as it comes, billowing, solid at its left and gone at its right (mirrored for the other way)' },
} as const;
export type WaterFrame = keyof typeof WATER_FRAMES;

/** the baked pictures' px per world px */
const DENSITY = 2;
const baked = new Map<string, HTMLCanvasElement>();

function pic(name: WaterFrame, i = 0): HTMLCanvasElement | null {
  const key = `${name}${i}`;
  const had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = WATER_FRAMES[name];
  const c = document.createElement('canvas');
  c.width = f.w * DENSITY;
  c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h, i, c);
  baked.set(key, c);
  return c;
}
/** bake them all as the stage starts, never in play */
export function warmOpenWater(gray: boolean): void {
  for (const n of Object.keys(WATER_FRAMES) as WaterFrame[]) if (gray || (n !== 'grayBody' && n !== 'mudEdge')) for (let i = 0; i < WATER_FRAMES[n].n; i++) pic(n, i);
}

/** a small repeatable random */
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** draw a shape three times across a repeating tile, so it meets itself at the seam */
const wrapX = (g: CanvasRenderingContext2D, w: number, draw: () => void) => {
  for (const d of [-w, 0, w]) { g.save(); g.translate(d, 0); draw(); g.restore(); }
};

/** the gray's own colour, top to bottom: pale where the sky lies in it, darker down */
function grayWash(g: CanvasRenderingContext2D, w: number, h: number) {
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, '#929c9c');
  s.addColorStop(0.45, '#7b8587');
  s.addColorStop(1, '#4f5a5f');
  g.fillStyle = s;
  g.fillRect(0, 0, w, h);
}
/** what the gray mirrors: the mangrove's painted trees (its middle backdrop strip): the picture's rows from the crowns to its water line */
const MIRROR = { url: new URL('../assets/backdrops/w6-mid.webp', import.meta.url).href, top: 290, line: 1062 } as const;
let mirrorImg: HTMLImageElement | null = null, mirrorOk = false;
function mirror(): HTMLImageElement | null {
  if (!mirrorImg && typeof Image !== 'undefined') {
    const im = (mirrorImg = new Image());
    // (its tile is made again with the trees in it once they are here: as the stage loads)
    const gone = () => { mirrorImg = null; mirrorOk = false; };
    trackAtlas(im, MIRROR.url, () => { mirrorOk = true; baked.delete('grayBody0'); }, gone, gone);
  }
  return mirrorOk ? mirrorImg : null;
}

const PAINT: Record<WaterFrame, (g: CanvasRenderingContext2D, w: number, h: number, i: number, c: HTMLCanvasElement) => void> = {
  clearBody(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#b4ead6');
    sky.addColorStop(0.1, '#83cfc0');
    sky.addColorStop(0.45, '#4a9f9d');
    sky.addColorStop(1, '#2a7078');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    // far roots, softer the further off
    const r = rnd(77);
    for (let k = 0; k < 9; k++) {
      const x = r() * w, a = 0.1 + r() * 0.12, th = 7 + r() * 13, lean = (r() - 0.5) * 90;
      wrapX(g, w, () => {
        g.strokeStyle = `rgba(20, 84, 98, ${a})`;
        g.lineWidth = th;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, -20);
        g.bezierCurveTo(x + lean * 0.2, h * 0.35, x + lean, h * 0.6, x + lean * 1.3, h + 30);
        g.stroke();
      });
    }
    // shafts of sun
    for (let k = 0; k < 5; k++) {
      const x = (k + 0.3 + r() * 0.4) * (w / 5), sw = 26 + r() * 34;
      const l = g.createLinearGradient(0, 0, 0, h * 0.85);
      l.addColorStop(0, 'rgba(255, 255, 220, 0.1)');
      l.addColorStop(1, 'rgba(255, 255, 226, 0)');
      wrapX(g, w, () => {
        g.fillStyle = l;
        // (soft sides: the same shaft laid narrower over itself)
        for (let e = 0; e < 6; e++) {
          const d = e * sw * 0.08;
          g.beginPath();
          g.moveTo(x + d, 0);
          g.lineTo(x + sw - d, 0);
          g.lineTo(x + sw * 0.5 - 60 - d * 1.4, h);
          g.lineTo(x - sw * 0.9 - 60 + d * 1.4, h);
          g.fill();
        }
      });
    }
  },
  clearTop(g, w, h) {
    // scallops: a bright lip with a soft under-edge
    const top = (x: number) => 7 + 3.4 * Math.sin((x / w) * Math.PI * 8) + 1.8 * Math.sin((x / w) * Math.PI * 14 + 1);
    const band = (dy: number, th: number, style: string) => {
      g.fillStyle = style;
      g.beginPath();
      for (let x = 0; x <= w; x += 2) g.lineTo(x, top(x) + dy);
      for (let x = w; x >= 0; x -= 2) g.lineTo(x, top(x) + dy + th * (1 + 0.5 * Math.sin((x / w) * Math.PI * 8 + 1.2)));
      g.fill();
    };
    band(0, 15, 'rgba(172, 240, 226, 0.5)');
    band(0, 7, 'rgba(214, 252, 240, 0.75)');
    band(0, 2.4, 'rgba(255, 255, 255, 0.95)');
  },
  sand(g, w, h) {
    const top = (x: number) => 14 + 5 * Math.sin((x / w) * Math.PI * 4) + 3 * Math.sin((x / w) * Math.PI * 10 + 2);
    const s = g.createLinearGradient(0, 6, 0, h);
    s.addColorStop(0, '#fbeec2');
    s.addColorStop(0.35, '#eed79c');
    s.addColorStop(0.75, 'rgba(206, 176, 118, 0.85)');
    s.addColorStop(1, 'rgba(170, 140, 96, 0)');
    g.fillStyle = s;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) g.lineTo(x, top(x));
    g.lineTo(w, h);
    g.fill();
    g.strokeStyle = 'rgba(255, 251, 226, 0.9)';
    g.lineWidth = 2.5;
    g.beginPath();
    for (let x = 0; x <= w; x += 4) g.lineTo(x, top(x) + 1);
    g.stroke();
    const r = rnd(1234);
    g.lineCap = 'round';
    for (let k = 0; k < 22; k++) {
      const x = r() * w, y = 26 + r() * 22, l = 16 + r() * 26;
      wrapX(g, w, () => {
        g.strokeStyle = 'rgba(190, 154, 96, 0.4)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - l / 2, y);
        g.quadraticCurveTo(x, y - 5, x + l / 2, y);
        g.stroke();
      });
    }
    for (let k = 0; k < 9; k++) {
      const x = r() * w, y = top(x) + 3 + r() * 12, a = 4 + r() * 6;
      const col = ['#c7b7a0', '#a7b6ac', '#d9a58c'][k % 3];
      wrapX(g, w, () => {
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(x, y, a, a * 0.62, 0, 0, 7);
        g.fill();
        g.fillStyle = 'rgba(255, 255, 255, 0.4)';
        g.beginPath();
        g.ellipse(x - a * 0.25, y - a * 0.25, a * 0.4, a * 0.18, 0, 0, 7);
        g.fill();
      });
    }
    // a shell
    g.fillStyle = '#f7b7a3';
    g.beginPath();
    g.moveTo(330, 32);
    g.arc(330, 32, 11, Math.PI * 1.05, Math.PI * 1.95);
    g.fill();
    g.strokeStyle = 'rgba(190, 104, 92, 0.7)';
    g.lineWidth = 1.2;
    for (const a of [1.2, 1.37, 1.5, 1.63, 1.8]) { g.beginPath(); g.moveTo(330, 32); g.lineTo(330 + 11 * Math.cos(a * Math.PI), 32 + 11 * Math.sin(a * Math.PI)); g.stroke(); }
  },
  sandEnd(g, w, h) {
    const c = pic('sand');
    if (!c) return;
    g.drawImage(c, 0, 0, w * DENSITY, h * DENSITY, 0, 0, w, h);
    // (it slopes away and thins out toward its end)
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath();
    g.moveTo(w * 0.3, -1);
    g.quadraticCurveTo(w * 0.75, 12, w + 1, h * 0.62);
    g.lineTo(w + 1, -1);
    g.fill();
    const l = g.createLinearGradient(w * 0.35, 0, w, 0);
    l.addColorStop(0, 'rgba(0, 0, 0, 0)');
    l.addColorStop(1, 'rgba(0, 0, 0, 1)');
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
  },
  lightWeb(g, w, h, _i, c) {
    // the net: the ridges between the nearest two of a scatter of points, bent into curves, wrapped across
    const r = rnd(4242), pts = Array.from({ length: 16 }, () => [r() * w, r() * (h + 30) - 15]);
    const W = c.width, H = c.height, im = g.createImageData(W, H), T = (Math.PI * 2) / w;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const x0 = px / DENSITY, y0 = py / DENSITY;
      const x = x0 + 5 * Math.sin(y0 * 0.21 + 1) + 3 * Math.sin(x0 * T * 9), y = y0 + 4 * Math.sin(x0 * T * 5) + 2.5 * Math.sin(x0 * T * 11 + 2);
      let a = 1e9, b = 1e9;
      for (const [qx, qy] of pts) {
        let dx = Math.abs(x - qx) % w;
        if (dx > w / 2) dx = w - dx;
        const dy = (y - qy) * 2.1, d = dx * dx + dy * dy;
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      const k = Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 13), o = (py * W + px) * 4;
      im.data[o] = im.data[o + 1] = 255;
      im.data[o + 2] = 226;
      im.data[o + 3] = Math.round(k * k * 170 * Math.min(1, y0 / 8, (h - y0) / 18));
    }
    g.putImageData(im, 0, 0);
  },
  weed(g, w, h, i) {
    const r = rnd(500 + i * 31), n = 4 + i;
    for (let k = 0; k < n; k++) {
      const x = w / 2 + (k - (n - 1) / 2) * 7, tip = (r() - 0.5) * 22, len = h * (0.5 + r() * 0.46);
      g.strokeStyle = ['#3f9a62', '#57b56a', '#2f7f63'][(k + i) % 3];
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, h);
      g.bezierCurveTo(x - 9, h - len * 0.35, x + 9 + tip * 0.3, h - len * 0.7, x + tip, h - len + 4);
      g.stroke();
      g.strokeStyle = 'rgba(214, 255, 196, 0.4)';
      g.lineWidth = 1.6;
      g.stroke();
    }
  },
  fish(g, w, h, i) {
    const [body, belly, fin] = [['#ff9d4d', '#ffe0a8', '#e8703a'], ['#ffd84a', '#fff4bd', '#e0a51f'], ['#5cc8f2', '#dbf6ff', '#2c8fc4']][Math.floor(i / 2)];
    const beat = i % 2 ? 3.2 : -3.2, y = h / 2;
    g.fillStyle = fin;
    g.beginPath();
    g.moveTo(11, y);
    g.quadraticCurveTo(5, y - 5 + beat, 1, y - 7 + beat);
    g.quadraticCurveTo(4, y + beat, 1, y + 7 + beat);
    g.quadraticCurveTo(6, y + 4, 11, y);
    g.fill();
    g.beginPath();
    g.moveTo(15, y - 5);
    g.quadraticCurveTo(20, y - 11, 26, y - 5);
    g.fill();
    g.fillStyle = body;
    g.beginPath();
    g.ellipse(21, y, 12.5, 6.8, 0, 0, 7);
    g.fill();
    g.fillStyle = belly;
    g.beginPath();
    g.ellipse(21, y + 2.6, 10, 3.6, 0, 0, 7);
    g.fill();
    g.strokeStyle = 'rgba(60, 38, 30, 0.75)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(21, y, 12.5, 6.8, 0, 0, 7);
    g.stroke();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(28, y - 1.5, 2.7, 0, 7);
    g.fill();
    g.fillStyle = '#2a1c18';
    g.beginPath();
    g.arc(28.7, y - 1.5, 1.5, 0, 7);
    g.fill();
  },
  ring(g, w, h) {
    for (const [k, a, lw] of [[1, 0.95, 2.6], [0.72, 0.55, 1.8]]) {
      g.strokeStyle = `rgba(255, 255, 255, ${a})`;
      g.lineWidth = lw;
      g.beginPath();
      g.ellipse(w / 2, h / 2, (w / 2 - 3) * k, (h / 2 - 3) * k, 0, 0, 7);
      g.stroke();
    }
  },
  drop(g, w, h) {
    g.fillStyle = '#c9f0f2';
    g.strokeStyle = 'rgba(52, 118, 128, 0.85)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(w / 2, 1);
    g.bezierCurveTo(w / 2 + 1, h * 0.4, w - 1.5, h * 0.5, w - 1.5, h * 0.68);
    g.arc(w / 2, h * 0.68, w / 2 - 1.5, 0, Math.PI);
    g.bezierCurveTo(1.5, h * 0.5, w / 2 - 1, h * 0.4, w / 2, 1);
    g.fill();
    g.stroke();
    g.fillStyle = '#fff';
    g.beginPath();
    g.ellipse(w * 0.38, h * 0.66, 1.3, 2, 0, 0, 7);
    g.fill();
  },
  bubble(g, w, h) {
    g.fillStyle = 'rgba(230, 255, 252, 0.4)';
    g.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(w / 2, h / 2, w / 2 - 1, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(w * 0.36, h * 0.36, 1.5, 0, 7);
    g.fill();
  },
  grayBody(g, w, h) {
    grayWash(g, w, h);
    // the trees upside down: the mangrove's own painted trees, from their water line up, laid head down under the top (its strip repeats
    // across, so the tile does)
    const m = mirror();
    if (m) {
      const f = MIRROR, th = (w * (f.line - f.top)) / m.naturalWidth;
      g.save();
      g.globalAlpha = 0.62;
      g.translate(0, th);
      g.scale(1, -1);
      g.drawImage(m, 0, f.top, m.naturalWidth, f.line - f.top, 0, 0, w, th);
      g.restore();
    }
    g.fillStyle = 'rgba(134, 144, 146, 0.2)';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#dde3e2';
    g.fillRect(0, 0, w, 2.5);
    g.fillStyle = 'rgba(40, 48, 52, 0.45)';
    g.fillRect(0, 2.5, w, 2);
  },
  mudEdge(g, w, h, _i, c) {
    const r = rnd(321);
    for (let k = 0; k < 190; k++) {
      const u = r(), x = u * u * w * 0.94 - 14, y = r() * (h + 40) - 10, a = 20 + (1 - x / w) * 46 * r() + 12;
      const l = g.createRadialGradient(x, y, 0, x, y, a);
      const o = 0.62 * (1 - Math.max(0, x) / w);
      l.addColorStop(0, `rgba(126, 134, 136, ${o})`);
      l.addColorStop(1, 'rgba(126, 134, 136, 0)');
      g.fillStyle = l;
      g.fillRect(x - a, y - a, a * 2, a * 2);
    }
    const s = g.createLinearGradient(0, 0, w * 0.4, 0);
    s.addColorStop(0, 'rgba(126, 134, 136, 1)');
    s.addColorStop(1, 'rgba(126, 134, 136, 0)');
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
    // (its colour is the gray's own, top to bottom, so the two are one water)
    const m = document.createElement('canvas');
    m.width = c.width;
    m.height = c.height;
    const k = m.getContext('2d')!;
    k.scale(DENSITY, DENSITY);
    grayWash(k, w, h);
    k.fillStyle = 'rgba(134, 144, 146, 0.2)';
    k.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-in';
    g.drawImage(m, 0, 0, w, h);
  },
};

/** the view, world px */
export interface WaterView { x0: number; x1: number; y0: number; y1: number }

/** `name` repeated from a to b (world px), its top at y, `h` px of it drawn, slid `shift`, laid from the world's own origin so it never swims with the view */
function tile(ctx: CanvasRenderingContext2D, name: WaterFrame, a: number, b: number, y: number, h: number, shift = 0) {
  const c = pic(name);
  if (!c || b <= a || h <= 0) return;
  const W = WATER_FRAMES[name].w, H = Math.min(h, WATER_FRAMES[name].h);
  for (let x = Math.floor((a - shift) / W) * W + shift; x < b; x += W) {
    // (cut to a..b by the source box: no clip)
    const l = Math.max(a, x), q = Math.min(b, x + W);
    if (q - l > 0.01) ctx.drawImage(c, (l - x) * DENSITY, 0, (q - l) * DENSITY, H * DENSITY, l, y, q - l, H);
  }
}

/** one picture, its middle at (x, y), `s` times its size, turned by `rot`, facing `dir` */
export function stamp(ctx: CanvasRenderingContext2D, name: WaterFrame, i: number, x: number, y: number, s = 1, dir: 1 | -1 = 1, rot = 0) {
  const c = pic(name, i);
  if (!c) return;
  const f = WATER_FRAMES[name], w = f.w * s, h = f.h * s;
  if (dir === 1 && rot === 0) { ctx.drawImage(c, x - w / 2, y - h / 2, w, h); return; }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(c, -w / 2, -h / 2, w, h);
  ctx.restore();
}

/** a bank's painted face leans back under its top: the water behind the ground runs on this far under it (px) */
const UNDER_BANK = 70;

/** behind the ground: a clear water's body */
export function drawClearBody(ctx: CanvasRenderingContext2D, r: OpenWaterRow, v: WaterView) {
  tile(ctx, 'clearBody', Math.max(v.x0, r.x0 - UNDER_BANK), Math.min(v.x1, r.x1 + UNDER_BANK), r.y, r.bed + 20 - r.y);
}

/** the last px of the waves before the mud's flat gray */
const CALMING = 150;
/** the sand's picture starts this far over the bed it lies on (px) */
const SAND_UP = 19;
/** a bed's stretch: a floor's top under the water */
export interface Bed { x0: number; x1: number; y: number; /** its stretch of open water, bank to bank (its sand runs on in under the faces) */ w0: number; w1: number; /** the bed runs out in the open at this end (a shelf's edge): its sand is worn off there */ endL?: boolean; endR?: boolean }
/** behind him, over the ground: the weed on each bed */
export function drawClearBed(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], time: number, v: WaterView) {
  for (const b of beds) {
    const a = Math.max(v.x0, b.x0), q = Math.min(v.x1, b.x1);
    if (q <= a || b.y - 20 > v.y1) continue;
    const deep = b.y - r.y > 90;
    if (deep) for (let k = Math.floor(a / 190); k * 190 < q + 60; k++) {
      const x = k * 190 + ((k * 73) % 90), i = Math.abs(k) % 3;
      if (x < b.w0 + 30 || x > b.w1 - 30) continue;
      const c = pic('weed', i), f = WATER_FRAMES.weed;
      if (!c) continue;
      const sway = Math.sin(time * 1.3 + k * 1.7) * 0.13;
      ctx.save();
      ctx.transform(1, 0, -sway, 1, x, b.y + 4);
      ctx.drawImage(c, -f.w / 2, -f.h, f.w, f.h);
      ctx.restore();
    }
  }
}
/** over him and the veil: the sand on each bed (his toes in it, wading), and the net of light sliding over it */
export function drawSand(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], time: number, v: WaterView) {
  for (const b of beds) {
    const a = Math.max(v.x0, b.x0), q = Math.min(v.x1, b.x1);
    if (q <= a || b.y - 20 > v.y1) continue;
    const e = WATER_FRAMES.sandEnd.w, S = WATER_FRAMES.sand.h;
    tile(ctx, 'sand', b.endL ? Math.max(a, b.x0 + e) : a, b.endR ? Math.min(q, b.x1 - e) : q, b.y - SAND_UP, S);
    if (b.endR) stamp(ctx, 'sandEnd', 0, b.x1 - e / 2, b.y - SAND_UP + S / 2);
    if (b.endL) stamp(ctx, 'sandEnd', 0, b.x0 + e / 2, b.y - SAND_UP + S / 2, 1, -1);
    // (the light lies on the sand itself, short of its worn ends)
    const wa = Math.max(a, b.x0 + (b.endL ? e * 0.7 : 0)), wq = Math.min(q, b.x1 - (b.endR ? e * 0.7 : 0)), h = Math.min(46, b.y - r.y + 14);
    const g = ctx.globalAlpha;
    ctx.globalAlpha = g * 0.5;
    tile(ctx, 'lightWeb', wa, wq, b.y - 1, h, time * 9);
    ctx.globalAlpha = g * 0.36;
    tile(ctx, 'lightWeb', wa, wq, b.y - 1, h, 90 - time * 13);
    ctx.globalAlpha = g;
  }
}

/** over him: the clear veil from the waterline down and the scalloped top; `flat`: where mud has gone gray the top is not drawn */
export function drawClearFront(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], time: number, v: WaterView, clearFrom: number, clearTo: number) {
  const a = Math.max(v.x0, r.x0, clearFrom), b = Math.min(v.x1, r.x1, clearTo);
  if (b <= a) return;
  // (down to each bed's sand: the earth under a shelf is not under water)
  ctx.fillStyle = 'rgba(58, 150, 150, 0.2)';
  for (const q of beds) {
    const l = Math.max(a, q.w0), e = Math.min(b, q.w1);
    if (e > l) ctx.fillRect(l, r.y + 4, e - l, Math.min(v.y1, q.y + 8) - r.y - 4);
  }
  const bob = Math.sin(time * 1.1) * 1.4, slide = Math.sin(time * 0.45) * 22 + time * 6, H = WATER_FRAMES.clearTop.h;
  // (where the mud comes, the waves die down to its flat top over CALMING px, in steps)
  const l = clearFrom > r.x0, e = clearTo < r.x1;
  tile(ctx, 'clearTop', l ? Math.max(a, clearFrom + CALMING) : a, e ? Math.min(b, clearTo - CALMING) : b, r.y - 9 + bob, H, slide);
  if (!l && !e) return;
  const g = ctx.globalAlpha, n = 6, w = CALMING / n;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n, x = l ? clearFrom + k * w : clearTo - (k + 1) * w;
    if (x + w < a || x > b) continue;
    ctx.globalAlpha = g * u;
    ctx.save();
    ctx.translate(0, r.y - 9 * u + bob * u);
    ctx.scale(1, 0.25 + 0.75 * u);
    tile(ctx, 'clearTop', Math.max(a, x), Math.min(b, x + w), 0, H, slide);
    ctx.restore();
  }
  ctx.globalAlpha = g;
}

/** over everything in it: gray water, or the gray part of a muddied one, from a to b */
export function drawGray(ctx: CanvasRenderingContext2D, r: OpenWaterRow, v: WaterView, x0 = r.x0, x1 = r.x1) {
  tile(ctx, 'grayBody', Math.max(v.x0, r.x0, x0), Math.min(v.x1, r.x1, x1), r.y, r.bed + 20 - r.y);
}
/** behind the ground: gray water's body from a to b, running on under a bank it meets, and down past the view's foot */
export function drawGrayBody(ctx: CanvasRenderingContext2D, r: OpenWaterRow, v: WaterView, a: number, b: number) {
  const x0 = Math.max(v.x0, a <= r.x0 ? r.x0 - UNDER_BANK : a), x1 = Math.min(v.x1, b >= r.x1 ? r.x1 + UNDER_BANK : b), H = WATER_FRAMES.grayBody.h;
  tile(ctx, 'grayBody', x0, x1, r.y, H);
  if (r.kind === 'gray' && x1 > x0 && v.y1 > r.y + H) {
    ctx.fillStyle = '#525c60';
    ctx.fillRect(x0, r.y + H - 1, x1 - x0, v.y1 - r.y - H + 1);
  }
}
/** the mud's soft edge: solid at `front`, gone MUD.edge px on the way it goes (`dir`), kept inside the water */
export function drawMudEdge(ctx: CanvasRenderingContext2D, r: OpenWaterRow, front: number, dir: 1 | -1, v: WaterView) {
  const c = pic('mudEdge');
  if (!c) return;
  const w = WATER_FRAMES.mudEdge.w, h = Math.min(WATER_FRAMES.mudEdge.h, r.bed + 20 - r.y);
  const x0 = Math.max(r.x0, dir > 0 ? front : front - w), x1 = Math.min(r.x1, dir > 0 ? front + w : front);
  if (x1 <= x0 || x1 < v.x0 || x0 > v.x1) return;
  // (how far along the picture each end is, from its solid side)
  const u0 = dir > 0 ? x0 - front : front - x1, uw = x1 - x0;
  ctx.save();
  if (dir > 0) ctx.drawImage(c, u0 * DENSITY, 0, uw * DENSITY, h * DENSITY, x0, r.y, uw, h);
  else {
    ctx.translate(x1, r.y);
    ctx.scale(-1, 1);
    ctx.drawImage(c, u0 * DENSITY, 0, uw * DENSITY, h * DENSITY, 0, 0, uw, h);
  }
  ctx.restore();
}
