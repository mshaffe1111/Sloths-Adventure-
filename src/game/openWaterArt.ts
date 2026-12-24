/**
 * openWaterArt — OPEN WATER drawn (openWater.ts, ENG-SWIM), every picture of it a CODE-DRAWN, NAMED STAND-IN (WATER_FRAMES) for the painted
 * frame of the same name: baked once at its drawn size and stamped, no gradient, filter or path made in a frame (PERFORMANCE-RULES §2).
 *
 * The two waters are told apart by SHAPE first, colour second:
 *   clear   a scalloped, moving top; see-through; sand in dunes, weed, the dim shapes of small fish, a net of light sliding over the bottom
 *   gray    a ruler-straight top that never moves; solid; nothing in it but the trees upside down
 * One lookup (`pic`) hands out every picture, so a painted frame drops in by name.
 */
import type { Platform } from './types.ts';
import { filterFor, WATER_PLAIN } from './plainDraw.ts';
import { css, layHour, skyHour, skyHourKey, thin } from './skyHours.ts';
import { keepSmall, trackAtlas } from './atlasLoader.ts';
import { mudStart, type OpenWaterRow } from './openWater.ts';

/** the stand-ins, by the painted frame's name: size in game px (Pokey stands 89), how many pictures, what it is */
export const WATER_FRAMES = {
  clearBody: { w: 512, h: 380, n: 1, what: 'the clear water behind him: light at the top, blue-green below, far roots, shafts of sun; repeats across' },
  clearTop: { w: 256, h: 30, n: 1, what: 'the clear water\'s top edge: scalloped, bright; repeats across, slides' },
  sand: { w: 512, h: 74, n: 1, what: 'the sand bed laid over a floor\'s top: dunes, ripples, pebbles, a shell; repeats across' },
  sandBar: { w: 128, h: 74, n: 2, what: 'the wet sand lying on a shelf or a bar: ripples, grains, a ragged foot that runs down into the earth; level at both sides; repeats across, pulled a little to fit' },
  sandEnd: { w: 58, h: 74, n: 4, what: 'its open right end: it thins out over the step\'s edge and trickles down it (mirrored for the left; no two beside each other alike)' },
  bankToe: { w: 56, h: 92, n: 1, what: 'the foot of a low bank over the water\'s and the sand\'s end beside it: earth, small roots and grass hanging over (mirrored for the other way)' },
  sandUnder: { w: 64, h: 74, n: 1, what: 'the sand thinning out to the right where it runs in under a bank\'s face (mirrored for the left)' },
  barUnder: { w: 46, h: 74, n: 1, what: 'the slab\'s end against a bank: it thins and slopes away to the right, its foot with it (mirrored for the left; ENG-W6HERD)' },
  lightWeb: { w: 256, h: 46, n: 1, what: 'the net of light lying on the sand, soft, gone at its top and foot; repeats across, two copies slide over each other' },
  weed: { w: 46, h: 84, n: 3, what: 'water weed, three plants, each swayed by code from its foot' },
  fish: { w: 36, h: 20, n: 6, what: 'small fish facing right, dim shapes in the deep colour: three builds, two tail beats each' },
  ring: { w: 128, h: 30, n: 1, what: 'a ripple ring lying on the water' },
  drop: { w: 10, h: 14, n: 1, what: 'one drop of water, thrown or shaken off' },
  bubble: { w: 12, h: 12, n: 1, what: 'one bubble' },
  grayBody: { w: 640, h: 380, n: 1, what: 'the gray water: solid, a ruler-straight pale top line, the trees upside down under it; repeats across' },
  mudBody: { w: 64, h: 380, n: 1, what: 'the gray coming: stirred water in the hour\'s own gray, thick at the bottom, thinner at the top, shapes in it still showing; repeats across' },
  mudTrees: { w: 320, h: 118, n: 1, what: 'the drowned trees in it, as in the gray water, nothing round them; laid at twice its size, so soft; repeats across' },
  mudEdge: { w: 420, h: 380, n: 1, what: 'its edge as it comes: round rolls one over the other, short under the waves and longer the deeper, long tongues feeling ahead along the sand, gone at its right (mirrored for the other way)' },
  mudPuff: { w: 150, h: 120, n: 3, what: 'a billow of mud, three, rolling up off the sand along the edge' },
} as const;
export type WaterFrame = keyof typeof WATER_FRAMES;

/** the baked pictures' px per world px */
const DENSITY = 2;
const baked = new Map<string, HTMLCanvasElement>();
/** the hour the pictures kept here were made in (skyHours.ts): another stage's hour makes them again */
let madeIn = '';
function sameHour(): void {
  if (madeIn === skyHourKey()) return;
  madeIn = skyHourKey();
  baked.clear();
  deepPics.clear();
}

function pic(name: WaterFrame, i = 0): HTMLCanvasElement | null {
  sameHour();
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
/** the sand's own picture from `from` on, thinning out to the right, or to the left */
function cutTail(g: CanvasRenderingContext2D, w: number, h: number, from: number, dir: 1 | -1 = 1): void {
  const c = pic('sand'), W = WATER_FRAMES.sand.w;
  if (!c) return;
  for (const at of [0, W]) g.drawImage(c, 0, 0, c.width, c.height, at - from, 0, W, h);
  if (dir === -1) { g.translate(w, 0); g.scale(-1, 1); }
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
}
/**
 * A bed's end that runs in under a face, `x` where the whole sand stops, `dir` the way it runs in: the sand of that very place going on and thinning out. One
 * picture for every end was a slice from elsewhere: its ripples, its dune and its light met the bed's on an upright line (6-1, x 21,444; the lead). `x` and `x + w` or `x - w` are its two sides, never mirrored.
 */
export function sandTail(x: number, dir: 1 | -1, face?: Face): HTMLCanvasElement | null {
  sameHour();
  if (face) return facedTail('sandUnder', x, dir, face);
  const W = WATER_FRAMES.sand.w, { w, h } = WATER_FRAMES.sandUnder, at = ((Math.round((dir === 1 ? x : x - w) * DENSITY) / DENSITY) % W + W) % W, key = `tail${at}|${dir}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'), g = ((c.width = w * DENSITY), (c.height = h * DENSITY), c.getContext('2d'));
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  cutTail(g, w, h, at, dir);
  baked.set(key, c);
  return c;
}
/**
 * THE PAINTED FACE AT A BED'S END (the lead and READ-2, 12-23: the sand ran on over the roots beside it and thinned out there, a soft gray smear at the foot of every bank in
 * 6-6 and 6-4): where that bank's painted soil begins, row by row, FACE_STEP px a row from the sand's top down; px from the end of its floor, the way in (Infinity: nowhere near).
 * An end that has one is whole up to the rock, a little shaded against it, and never lies on it.
 */
export interface Face { at: readonly number[]; /** the end of the floor it is counted from (world x) */ from: number; /** the least and the most of it where sand is seen */ least: number; most: number; /** its end picture's width: from whole sand, well before the rock, to the sand's own end */ wide?: number; /** under a gray: the murk lies over its foot, and its corner is not worn */ murk?: true }
export const FACE_STEP = 2, FACE_ROWS = 37;
/** how unevenly it lies against the rock (px), so a straight side leaves no ruled line, and how far its shade reaches */
const LIES = 2.5, SHADE = 13;
const uneven = (y: number, x: number): number => (Math.sin(y * 0.1 + x * 0.7) * 0.75 + Math.sin(y * 0.29 + x * 1.3) * 0.25) * LIES;
/** what of the picture in `g` lies on the rock is taken away, and a little shade laid against it. `off`: from the picture's own inner side to where the face is counted from; `heap`: sand, whose
 *  lower corner is worn round in the floor's earth */
function cutAtRock(g: CanvasRenderingContext2D, w: number, h: number, dir: 1 | -1, off: number, face: Face, heap: boolean): void {
  // (the rock's edge, top to foot, in the picture; where there is none near, past its end)
  const pts = face.at.map((a, i) => { const y = i * FACE_STEP; return [Math.min(w + 40, (Number.isFinite(a) ? a : 999) + off + (heap ? uneven(y, face.from) - (face.murk ? 1.5 : 0) - (face.murk ? 0 : 13) * Math.max(0, (y - SAND_UP - 4) / 34) ** 1.7 : 0)), y] as const; });
  const X = (a: number) => (dir === 1 ? a : w - a);
  const edge = () => { g.beginPath(); g.moveTo(X(pts[0][0]), -20); for (const [a, y] of pts) g.lineTo(X(a), y); g.lineTo(X(pts[pts.length - 1][0]), h + 20); };
  g.lineJoin = 'round';
  if (heap) {
    g.globalCompositeOperation = 'source-atop';
    g.strokeStyle = 'rgba(38, 24, 30, 0.055)';
    for (let s = SHADE; s > 1; s -= 2) { g.lineWidth = s * 2; edge(); g.stroke(); }
  }
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  edge();
  g.lineTo(X(w + 60), h + 20); g.lineTo(X(w + 60), -20);
  g.fill();
  g.globalCompositeOperation = 'source-over';
}
const faceWide = (face: Face | undefined, kind: WaterFrame): number => face?.wide ?? WATER_FRAMES[kind].w;
/** the end picture of one bed against its own bank. `x`: where the whole sand stops */
function facedTail(kind: 'sandUnder' | 'barUnder', x: number, dir: 1 | -1, face: Face): HTMLCanvasElement | null {
  const key = `face${kind}|${x}|${dir}|${face.from}|${face.least}|${face.most}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const h = WATER_FRAMES[kind].h, w = faceWide(face, kind), c = document.createElement('canvas'), g = ((c.width = w * DENSITY), (c.height = h * DENSITY), c.getContext('2d'));
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  // (counted from the picture's own inner side, the way in)
  const off = (face.from - x) * dir, W = WATER_FRAMES.sand.w;
  if (kind === 'sandUnder' && face.most + off < w) {
    const from = ((Math.round((dir === 1 ? x : x - w) * DENSITY) / DENSITY) % W + W) % W, sand = pic('sand');
    if (sand) for (const at of [0, W]) g.drawImage(sand, 0, 0, sand.width, sand.height, at - from, 0, W, h);
  } else if (kind === 'sandUnder') { g.save(); cutTail(g, w, h, ((Math.round((dir === 1 ? x : x - w) * DENSITY) / DENSITY) % W + W) % W, dir); g.restore(); } else {
    // (a wall that near: the slab's own sand up to it, its dune's level side; else its end that thins away)
    const near = face.most + off < w, bar = pic(near ? 'sandBar' : 'barUnder');
    g.save();
    if (dir === -1) { g.translate(w, 0); g.scale(-1, 1); }
    // (from a hair in: the picture's own side thins, a dark hair at the join)
    if (bar) g.drawImage(bar, -LAP, 0, WATER_FRAMES[near ? 'sandBar' : 'barUnder'].w, h);
    // (against the rock it lies thin: its foot comes up to it, soft and uneven, no square corner on the bank's earth)
    if (near && bar) {
      const at = face.least + off;
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0, 0, 0, 0.3)';
      for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(at - 30 + k * 1.5, h); g.quadraticCurveTo(at - 20 + k, 50 + k * 1.4, at - 9, 41 + k * 1.2); g.quadraticCurveTo(at - 3, 36 + k, at + 8, 24 + k * 0.8); g.lineTo(w + 40, 24); g.lineTo(w + 40, h); g.fill(); }
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  cutAtRock(g, w, h, dir, off, face, true);
  baked.set(key, c);
  return c;
}
/** a stage's own ends, gone with it */
export function dropTails(): void { for (const k of baked.keys()) if (k.startsWith('face')) baked.delete(k); }
/** cut every bed's ends as they are fitted, never in play */
export function warmTails(beds: readonly Bed[]): void {
  const w = WATER_FRAMES.sandUnder.w;
  for (const b of beds) if (!b.bare && b.endL !== 'open' && b.endR !== 'open') { if (b.endL) sandTail(b.x0 + (b.faceL?.wide ?? w), -1, b.faceL); if (b.endR) sandTail(b.x1 - (b.faceR?.wide ?? w), 1, b.faceR); }
  const n = WATER_FRAMES.barUnder.w;
  for (const b of beds) if (!b.bare) { if (b.endR === 'open' && b.endL === 'under' && b.faceL) facedTail('barUnder', b.x0 + (b.faceL.wide ?? n), -1, b.faceL); if (b.endL === 'open' && b.endR === 'under' && b.faceR) facedTail('barUnder', b.x1 - (b.faceR.wide ?? n), 1, b.faceR); }
}
/** the pictures only gray water or mud needs */
const GRAY_ONLY: ReadonlySet<WaterFrame> = new Set(['grayBody', 'mudBody', 'mudTrees', 'mudEdge', 'mudPuff']);
/** bake them all as the stage starts, never in play */
export function warmOpenWater(gray: boolean): void {
  for (const n of Object.keys(WATER_FRAMES) as WaterFrame[]) if (gray || !GRAY_ONLY.has(n)) for (let i = 0; i < WATER_FRAMES[n].n; i++) pic(n, i);
}

/** the sand's colours, top to foot: by day, or the hour's (skyHours.ts) */
const SAND = ['#fbeec2', '#eed79c', '#d3b67c', '#a98d5f'] as const;
const sandNow = (): readonly string[] => skyHour()?.sand ?? SAND;
/** a small repeatable random */
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** draw a shape three times across a repeating tile, so it meets itself at the seam */
const wrapX = (g: CanvasRenderingContext2D, w: number, draw: () => void) => {
  for (const d of [-w, 0, w]) { g.save(); g.translate(d, 0); draw(); g.restore(); }
};

/** the gray's colours, top to bottom, and what lies thinly over all of it: by day, or the hour's (skyHours.ts) */
const GRAY = ['#929c9c', '#7b8587', '#4f5a5f'] as const, GRAY_VEIL = '#869092';
const grayNow = (): { c: readonly string[]; veil: string } => { const h = skyHour(); return h ? { c: h.gray, veil: h.gray[1] } : { c: GRAY, veil: GRAY_VEIL }; };
/** the gray's colours now, top to bottom, for what is made of it (grayShallows.ts, ENG-W6MUD) */
export const grayTones = (): readonly string[] => grayNow().c;
/** the gray body's last line, for what is filled on down under it */
export const grayFoot = (): readonly [number, number, number] => { const { c, veil } = grayNow(), at = (s: string, k: number) => parseInt(s.slice(k, k + 2), 16); return [1, 3, 5].map((k) => Math.round(at(c[2], k) * 0.8 + at(veil, k) * 0.2)) as unknown as [number, number, number]; };
/** what a clear water deeper than its picture has under that picture */
export const clearFoot = (): string => skyHour()?.clear[3] ?? CLEAR[3];
/** the gray's own colour, top to bottom: pale where the sky lies in it, darker down */
export function grayWash(g: CanvasRenderingContext2D, w: number, h: number) {
  const s = g.createLinearGradient(0, 0, 0, h), { c } = grayNow();
  [0, 0.45, 1].forEach((u, k) => s.addColorStop(u, c[k]));
  g.fillStyle = s;
  g.fillRect(0, 0, w, h);
}
/** the coming gray's colours, top to bottom: the hour's gray with a breath of the stirred bed in it (it was olive, and the world's one danger sign says GRAY: the lead,
 *  12-23), thinner where it nears the top, so he and a root's knees still show in it; shut from half way down, so its bed is no more seen than gray water's: Dot says she
 *  cannot see the bottom, and there lay the sand with its shells (READ-2, 12-23) */
const STIRRED = [100, 106, 96] as const;
const stir = (k: number, light = 0): string => { const s = grayNow().c[k]; return [1, 3, 5].map((i, j) => Math.round(Math.min(255, (parseInt(s.slice(i, i + 2), 16) + light) * 0.86 + STIRRED[j] * 0.14))).join(', '); };
function mudWash(g: CanvasRenderingContext2D, w: number, h: number) {
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, `rgba(${stir(0)}, 0.78)`);
  s.addColorStop(0.35, `rgba(${stir(1)}, 0.94)`);
  s.addColorStop(0.6, `rgba(${stir(1)}, 1)`);
  s.addColorStop(1, `rgba(${stir(2)}, 1)`);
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
    trackAtlas(im, MIRROR.url, () => { mirrorOk = true; baked.delete('grayBody0'); baked.delete('mudTrees0'); for (const k of deepPics.keys()) if (k.startsWith('body')) deepPics.delete(k); }, gone, gone);
  }
  return mirrorOk ? mirrorImg : null;
}

/** the bed's sand: how far down its picture its top lies at x (it repeats every picture); its ends' own top lies level at SAND_LEVEL */
const dune = (x: number) => { const u = x / WATER_FRAMES.sand.w; return 14 + 5 * Math.sin(u * Math.PI * 4) + 3 * Math.sin(u * Math.PI * 10 + 2); };
const SAND_LEVEL = 17;
/** (ENG-W6HERD) the sand picture's stones and its shell, [x, half its width]: no end of a bed is joined on through one of them, half a stone showed there.
 *  The same draws as `sand` makes, 3 for each of its 22 ripples first */
const SAND_STONES: readonly (readonly [number, number])[] = (() => {
  const r = rnd(1234), out: [number, number][] = [[330, 13]];
  for (let k = 0; k < 66; k++) r();
  for (let k = 0; k < 9; k++) { const x = r() * WATER_FRAMES.sand.w; r(); out.push([x, 5 + r() * 6]); }
  return out;
})();
/** does a line down the sand at x (world px, or the picture's own) go through no stone? */
export const sandClear = (x: number) => SAND_STONES.every(([at, a]) => { const W = WATER_FRAMES.sand.w, d = (((x - at) % W) + W) % W; return Math.min(d, W - d) > a; });
/** where in the sand picture a bed's end is cut from: level with the end's top, and through no stone */
export const UNDER_FROM = (() => { for (let x = 0; x < WATER_FRAMES.sand.w - 64; x++) if (Math.abs(dune(x) - SAND_LEVEL) < 0.4 && sandClear(x)) return x; return 0; })();
/** clear water's colours, top to foot, by day */
const CLEAR = ['#b4ead6', '#83cfc0', '#4a9f9d', '#2a7078'] as const;
/** THE COMING GRAY'S EDGE, `u` of the way down (0 the waves, 1 the sand), in a picture `w` px wide: how far its rolls have come, longer the deeper; in a deep water it is pulled
 *  tall, and a gentle slope stood there as an upright wall (6-4: the lead, 12-23) */
export const edgeRolls = (u: number, w: number): number => w * (0.08 + 0.4 * Math.pow(u, 1.5)) + (16 + 26 * u) * Math.abs(Math.sin(u * Math.PI * 7 + 0.3));
/** its tongues, feeling ahead: how deep each lies (0..1), how far it reaches (of `w`), how thick at its root (of the height) */
const TONGUES = [[0.86, 0.96, 0.08], [0.66, 0.64, 0.066], [0.43, 0.42, 0.055]] as const;
/** how solid it is at x: soft from the rolls' rims out, uneven */
export function edgeCloud(x: number, u: number, w: number): number {
  const lump = 7 * Math.sin(x * 0.11 + u * 23) + 5 * Math.sin(x * 0.23 - u * 47 + 1.3) + 4 * Math.sin(u * 95 + x * 0.05);
  let f = (edgeRolls(u, w) + lump - x) / 42;
  for (const [at, far, thick] of TONGUES) {
    const s = x / (w * far);
    if (s >= 1) continue;
    // (it winds a little, and thins to its tip)
    const lie = at + 0.012 * Math.sin(x * 0.03 + at * 9) + 0.02 * (1 - s), half = thick * Math.pow(1 - s, 0.55) * (1 + 0.1 * Math.sin(x * 0.05 + at * 5));
    f = Math.max(f, (half - Math.abs(u - lie)) / 0.045);
  }
  const k = Math.min(1, Math.max(0, f));
  return k * k * (3 - 2 * k);
}
/** ... and how far out any of it lies in a slice u0..u1 of its height (of `w`): past that there is nothing to draw */
export function edgeFar(u0: number, u1: number, w: number): number {
  let m = 0;
  for (let k = 0; k <= 4; k++) m = Math.max(m, edgeRolls(u0 + ((u1 - u0) * k) / 4, w) + 20);
  for (const [at, far, thick] of TONGUES) if (u1 > at - thick * 1.3 - 0.02 && u0 < at + thick * 1.3 + 0.04) m = Math.max(m, w * far);
  return Math.min(1, m / w);
}
/** the trees upside down: the mangrove's own painted trees, from their water line up, laid head down under the top (its strip repeats across, so the tile does) */
function drownTrees(g: CanvasRenderingContext2D, w: number, a: number, how: GlobalCompositeOperation) {
  const m = mirror();
  if (!m) return;
  const f = MIRROR, th = (w * (f.line - f.top)) / m.naturalWidth;
  g.save();
  g.globalAlpha = a;
  g.globalCompositeOperation = how;
  g.translate(0, th);
  g.scale(1, -1);
  g.drawImage(m, 0, f.top, m.naturalWidth, f.line - f.top, 0, 0, w, th);
  g.restore();
}
/** the coming gray's foot let go into the earth under the sand, not cut */
function mudShut(g: CanvasRenderingContext2D, w: number, h: number) {
  const s = g.createLinearGradient(0, h * 0.9, 0, h);
  s.addColorStop(0, 'rgba(0, 0, 0, 0)');
  s.addColorStop(1, 'rgba(0, 0, 0, 1)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = s;
  g.fillRect(0, h * 0.9, w, h * 0.1 + 1);
  g.globalCompositeOperation = 'source-over';
}
/** where the sand on a step runs down into the earth under it: [where, half its width, how far below its foot], px; it is SAND_FOOT deep at its sides */
const SAND_FOOT = 43;
const RUNS = {
  bar: [[[19, 11, 9], [41, 6, 3], [60, 13, 14], [84, 6, 5], [104, 11, 10]], [[24, 13, 12], [50, 7, 4], [73, 10, 10], [94, 6, 3], [109, 8, 7]]],
  end: [[[14, 9, 10], [30, 6, 4], [42, 9, 11]], [[20, 12, 13], [37, 6, 5], [48, 6, 8]], [[12, 7, 5], [28, 10, 12], [45, 7, 6]], [[17, 8, 7], [34, 9, 12], [47, 6, 5]]],
} as const satisfies Record<string, ReadonlyArray<ReadonlyArray<readonly [number, number, number]>>>;
/** WET SAND LYING ON EARTH, no line round it: its light goes out toward its foot, ripples and grains in it, darker where it is wettest, and its foot is ragged. At its sides it is
 *  the same in every picture, so any two of them meet. `out`: its right side is its end */
function laySand(g: CanvasRenderingContext2D, w: number, h: number, seed: number, top: (x: number) => number, runs: ReadonlyArray<readonly [number, number, number]>, out: boolean) {
  const c = sandNow(), r = rnd(seed), side = (x: number) => Math.min(1, x / 7, out ? 1 : (w - x) / 7);
  const foot = (x: number) => {
    let d = 1.9 * Math.sin(x * 0.43 + seed) * side(x) + 1.5 * Math.sin(x * 0.97 + seed * 2) * side(x) + 0.9 * Math.sin(x * 2.1 + seed * 3) * side(x);
    for (const [at, half, far] of runs) d += far * Math.exp(-(((x - at) / half) ** 2) * 1.6);
    return out ? Math.min(h - 3, SAND_FOOT + d * side(x) - 13 * Math.pow(Math.max(0, x / w - 0.5) / 0.5, 2)) : SAND_FOOT + d * side(x);
  };
  const end = out ? w - 2 : w + 1, shape = () => { g.beginPath(); for (let x = -1; x <= end; x += 1.5) g.lineTo(x, top(x)); for (let x = end; x >= -1; x -= 1) g.lineTo(x, foot(x)); g.closePath(); };
  const l = g.createLinearGradient(0, 14, 0, h - 6);
  l.addColorStop(0, c[0]); l.addColorStop(0.14, c[1]); l.addColorStop(0.5, c[2]); l.addColorStop(0.72, thin(c[3], 0.92)); l.addColorStop(1, thin(c[3], 0.2));
  g.fillStyle = l; shape(); g.fill();
  g.globalCompositeOperation = 'source-atop';
  g.lineCap = 'round'; g.lineJoin = 'round';
  // (wettest at its foot, and where it thins out: soft, in many thin goes)
  for (let wide = 25; wide > 2; wide -= 2) { g.strokeStyle = thin(mixDark(c[3]), 0.028 + 0.05 / wide); g.lineWidth = wide; g.beginPath(); for (let x = -8; x <= end; x += 1) g.lineTo(x, foot(Math.max(0, x)) + 1); if (out) g.lineTo(end + 1, top(end) - 1); else g.lineTo(w + 8, foot(w) + 1); g.stroke(); }
  // (ripples: each a shade with its light under it; none through a side)
  for (let k = 0; k < (out ? 5 : 11); k++) {
    const len = 13 + r() * 21, x = 8 + r() * Math.max(1, (out ? w * 0.62 : w - 16) - len), y = 23 + (k % 5) * 4.6 + r() * 2.4, up = 1.6 + r() * 1.8;
    for (const [dy, ink, lw] of [[0, thin(c[3], 0.5), 1.5], [1.7, thin(c[0], 0.42), 1.2]] as const) { g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y + dy); g.quadraticCurveTo(x + len * 0.3, y - up + dy, x + len * 0.55, y + dy); g.quadraticCurveTo(x + len * 0.78, y + up * 0.7 + dy, x + len, y - 0.4 + dy); g.stroke(); }
  }
  // (grains)
  for (let k = 0; k < w * 3.4; k++) { const x = r() * w, y = top(x) + 1.5 + r() * (h - top(x) - 4), a = 0.35 + r() * 0.45; g.fillStyle = r() < 0.55 ? thin(mixDark(c[3]), 0.34) : thin(c[0], 0.5); g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); }
  // (the light along its top: a breath of it, no line)
  for (const [dy, lw, a] of [[1.6, 4.4, 0.3], [0.9, 1.7, 0.55]] as const) { g.strokeStyle = thin(c[0], a); g.lineWidth = lw; g.beginPath(); for (let x = -2; x <= (out ? w * 0.86 : w + 2); x += 2) g.lineTo(x, top(x) + dy); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  // (a pebble or two, half sunk)
  if (!out) for (const [x, y, a] of [[24 + (seed % 2) * 60, 21, 4.6], [90 - (seed % 2) * 44, 24, 3]] as const) { g.fillStyle = thin(mixDark(c[3]), 0.75); g.beginPath(); g.ellipse(x, y, a, a * 0.55, 0, Math.PI, 0); g.fill(); g.fillStyle = thin(c[1], 0.55); g.beginPath(); g.ellipse(x - a * 0.2, y - a * 0.2, a * 0.5, a * 0.2, 0, 0, 7); g.fill(); }
  // (and what has trickled off it, grain by grain)
  for (let k = 0; k < (out ? 34 : 46); k++) { const x = 3 + r() * (w - 6), y = foot(x) + 0.5 + r() * r() * 11; if (y > h - 1.5) continue; g.fillStyle = thin(k % 3 ? c[2] : c[1], 0.8); g.beginPath(); g.arc(x, y, 0.45 + r() * 0.6, 0, 7); g.fill(); }
}
/** a sand's darkest, wet through */
const mixDark = (hex: string): string => `#${[1, 3, 5].map((k) => Math.round(parseInt(hex.slice(k, k + 2), 16) * 0.55).toString(16).padStart(2, '0')).join('')}`;
const PAINT: Record<WaterFrame, (g: CanvasRenderingContext2D, w: number, h: number, i: number, c: HTMLCanvasElement) => void> = {
  clearBody(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h), c = skyHour()?.clear ?? CLEAR;
    [0, 0.1, 0.45, 1].forEach((u, k) => sky.addColorStop(u, c[k]));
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
    const lit = skyHour()?.top;
    band(0, 15, lit ? css(lit[0]) : 'rgba(172, 240, 226, 0.5)');
    band(0, 7, lit ? css(lit[1]) : 'rgba(214, 252, 240, 0.75)');
    band(0, 2.4, 'rgba(255, 255, 255, 0.95)');
  },
  sand(g, w, h) {
    const top = dune;
    const s = g.createLinearGradient(0, 6, 0, h);
    const c = sandNow(), hour = skyHour();
    s.addColorStop(0, c[0]);
    s.addColorStop(0.35, c[1]);
    s.addColorStop(0.75, hour ? thin(c[2], 0.85) : 'rgba(206, 176, 118, 0.85)');
    s.addColorStop(1, hour ? thin(c[3], 0) : 'rgba(170, 140, 96, 0)');
    g.fillStyle = s;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) g.lineTo(x, top(x));
    g.lineTo(w, h);
    g.fill();
    // (the light along its top, a breath of it, and its grains: as on the steps, laySand)
    g.globalCompositeOperation = 'source-atop';
    for (const [dy, lw, a] of [[1.6, 4.4, 0.3], [0.9, 1.7, 0.55]] as const) { g.strokeStyle = thin(c[0], a); g.lineWidth = lw; g.beginPath(); for (let x = -4; x <= w + 4; x += 4) g.lineTo(x, top(x) + dy); g.stroke(); }
    const q = rnd(77);
    for (let k = 0; k < w * 3; k++) { const x = q() * w, y = top(x) + 1.5 + q() * 44, a = 0.35 + q() * 0.45; g.fillStyle = q() < 0.55 ? thin(mixDark(c[3]), 0.34) : thin(c[0], 0.5); g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    const r = rnd(1234);
    g.lineCap = 'round';
    for (let k = 0; k < 22; k++) {
      const x = r() * w, y = 26 + r() * 22, l = 16 + r() * 26;
      wrapX(g, w, () => {
        for (const [dy, ink, lw] of [[0, thin(c[3], 0.5), 1.5], [1.7, thin(c[0], 0.42), 1.2]] as const) { g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(x - l / 2, y + dy); g.quadraticCurveTo(x - l * 0.2, y - 2.6 + dy, x + l * 0.05, y + dy); g.quadraticCurveTo(x + l * 0.3, y + 1.8 + dy, x + l / 2, y - 0.4 + dy); g.stroke(); }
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
  sandBar(g, w, h, i) {
    const low = (x: number) => 1 - Math.cos((x / w) * Math.PI * 2);
    laySand(g, w, h, 40 + i, (x) => 17 - 1.8 * low(x), RUNS.bar[i], false);
  },
  sandEnd(g, w, h, i) {
    // (it carries on from the sand's own side, level, then thins out over the step's edge)
    laySand(g, w, h, 60 + i, (x) => 17 + 15 * Math.pow(Math.max(0, x / w - 0.5) / 0.5, 2.4), RUNS.end[i], true);
  },
  bankToe(g, w, h) {
    // (it grows out of the bank's own face on its left, leans out over the water, and thins away at its foot)
    const out = [[0, 9], [14, 5], [27, 9], [34, 18], [29, 27], [32, 38], [24, 48], [26, 59], [17, 69], [14, 81], [4, 90], [0, 92]];
    g.beginPath();
    g.moveTo(-6, 9);
    for (let i = 0; i < out.length - 1; i++) { const [x, y] = out[i], [x2, y2] = out[i + 1]; g.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); }
    g.lineTo(-6, h);
    const l = g.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, '#4a3626');
    l.addColorStop(0.45, '#3f2d21');
    l.addColorStop(1, '#35261c');
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#1a110b';
    g.lineWidth = 2.2;
    g.stroke();
    g.lineCap = 'round';
    for (const [x, y, x2, y2, c, k] of [[2, 30, 27, 50, '#5f4530', 3.2], [2, 56, 19, 70, '#5a412d', 2.6], [31, 26, 36, 58, '#2c1f16', 2.2], [23, 50, 27, 76, '#2c1f16', 1.8]] as const) {
      g.strokeStyle = c;
      g.lineWidth = k;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x2, y + 4, x2, y2);
      g.stroke();
    }
    // (into the bank: no line where the two meet)
    g.globalCompositeOperation = 'destination-out';
    const f = g.createLinearGradient(0, 0, 13, 0);
    f.addColorStop(0, 'rgba(0, 0, 0, 1)');
    f.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = f;
    g.fillRect(0, 0, 13, h);
    g.globalCompositeOperation = 'source-over';
    // the grass over its lip, rooted along it, each blade its own length
    const r = rnd(77);
    for (let k = 0; k < 30; k++) {
      const u = r(), x = 1 + u * 31, y = 9 + 10 * u * u + r() * 5, lean = 3 + r() * 15, up = 3 + r() * 6, drop = -4 + r() * 20;
      g.strokeStyle = ['#2f3a1e', '#4a5630', '#5d6636', '#3a4526'][k % 4];
      g.lineWidth = 1.4 + r() * 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + lean * 0.5, y - up, Math.min(w - 3, x + lean), y + drop);
      g.stroke();
    }
    const hour = skyHour();
    if (hour) layHour(g, hour.earth, 0, 0, w, h);
  },
  sandUnder(g, w, h) { cutTail(g, w, h, UNDER_FROM); },
  barUnder(g, w, h) {
    const c = pic('sandBar');
    if (!c) return;
    g.drawImage(c, 0, 0, w * DENSITY, h * DENSITY, 0, 0, w, h);
    // (its top slopes down and its foot comes up to meet it: a tongue of sand, soft at its tip)
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath(); g.moveTo(w * 0.1, -1); g.quadraticCurveTo(w * 0.4, 8, w + 1, 40); g.lineTo(w + 1, -1); g.fill();
    g.beginPath(); g.moveTo(w * 0.2, h); g.lineTo(w * 0.2, 53); g.quadraticCurveTo(w * 0.7, 50, w + 1, 36); g.lineTo(w + 1, h); g.fill();
    const l = g.createLinearGradient(0, 0, w, 0);
    for (const [at, k] of [[0, 0], [0.15, 0.03], [0.35, 0.2], [0.55, 0.5], [0.75, 0.8], [0.9, 0.96], [1, 1]] as const) l.addColorStop(at, `rgba(0, 0, 0, ${k})`);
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
    // (gone the hour's way with all that grows, its light left in it: skyHours.ts)
    const hour = skyHour();
    if (hour) layHour(g, hour.wood, 0, 0, w, h, 0);
  },
  fish(g, w, h, i) {
    // (a dim shape in the water's own deep colour, the hour's: no line round it, no eye. Three builds, two tail beats each)
    const k = [1, 0.84, 1.12][Math.floor(i / 2)], beat = i % 2 ? 2.6 : -2.6, y = h / 2;
    g.translate(w / 2, y);
    g.scale(k, k * [1, 0.86, 0.94][Math.floor(i / 2)]);
    g.translate(-w / 2, -y);
    g.fillStyle = thin((skyHour()?.clear ?? CLEAR)[3], 0.46);
    g.beginPath();
    g.moveTo(33, y + 0.6);
    g.bezierCurveTo(28, y - 6, 20, y - 7, 11, y - 1.2);
    g.quadraticCurveTo(6, y - 5 + beat, 2, y - 6 + beat);
    g.quadraticCurveTo(5, y + beat, 2, y + 6 + beat);
    g.quadraticCurveTo(7, y + 4 + beat * 0.6, 11, y + 1.4);
    g.bezierCurveTo(20, y + 6, 28, y + 6, 33, y + 0.6);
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
    // (a drop of this water, in its hour: skyHours.ts)
    const c = skyHour()?.clear;
    g.fillStyle = c ? c[0] : '#c9f0f2';
    g.strokeStyle = c ? thin(c[3], 0.8) : 'rgba(52, 118, 128, 0.85)';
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
    // (in an hour of its own they lend it their light and shade and none of their colour: the strip they come from is daylight's, and its browns
    //  over the night's gray made it nearly black earth)
    drownTrees(g, w, skyHour() ? 0.42 : 0.62, skyHour() ? 'luminosity' : 'source-over');
    g.fillStyle = thin(grayNow().veil, 0.2);
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#dde3e2';
    g.fillRect(0, 0, w, 2.5);
    g.fillStyle = 'rgba(40, 48, 52, 0.45)';
    g.fillRect(0, 2.5, w, 2);
  },
  mudBody(g, w, h) {
    mudWash(g, w, h);
    mudShut(g, w, h);
  },
  mudTrees(g, w, h) {
    if (!mirror()) return;
    // (their light and shade alone, no colour: a wash with none in it, and their own shape cut out again)
    drownTrees(g, w, 1, 'source-over');
    g.globalCompositeOperation = 'saturation';
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    drownTrees(g, w, 1, 'destination-in');
  },
  mudEdge(g, w, h, _i, c) {
    // its mask, a soft shape and no cut-out (edgeCloud), at half the picture's px
    const r = rnd(321), mw = Math.round(w), mh = Math.round(h), mask = document.createElement('canvas');
    mask.width = mw;
    mask.height = mh;
    const mg = mask.getContext('2d')!, px = mg.createImageData(mw, mh);
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) px.data[(y * mw + x) * 4 + 3] = 255 * edgeCloud(x, y / mh, w);
    mg.putImageData(px, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(mask, 0, 0, w, h);
    // (its colour is the coming gray's own, top to bottom, so the two are one cloud)
    const m = document.createElement('canvas');
    m.width = c.width;
    m.height = c.height;
    const k = m.getContext('2d')!;
    k.scale(DENSITY, DENSITY);
    mudWash(k, w, h);
    g.globalCompositeOperation = 'source-in';
    g.drawImage(m, 0, 0, w, h);
    // (and the light lies on each roll's upper side, its foot in shade, as on a painted cloud)
    g.globalCompositeOperation = 'source-atop';
    for (let q = 0; q < 46; q++) {
      const y = (q + r()) * (h / 46), e = edgeRolls(y / h, w), a = Math.min(20 + r() * 24, e * 0.42), x = Math.max(a + 3, e - 26 - r() * 70), up = q % 2 === 0; // (none over its solid side: the body goes on from there)
      const l = g.createRadialGradient(x, y - (up ? 8 : -9), 0, x, y, a);
      l.addColorStop(0, up ? `rgba(${stir(0, 40)}, 0.36)` : `rgba(${stir(2)}, 0.3)`);
      l.addColorStop(1, `rgba(${stir(up ? 0 : 2)}, 0)`);
      g.fillStyle = l;
      g.fillRect(x - a, y - a, a * 2, a * 2);
    }
    mudShut(g, w, h);
  },
  mudPuff(g, w, h, i) {
    // a roll of small round billows, lighter on their upper left, as a painted cloud is
    const r = rnd(900 + i * 77);
    for (let k = 0; k < 15; k++) {
      const a = (k / 15) * Math.PI * 2, d = k % 3 === 0 ? 0.25 * r() : 0.5 + 0.35 * r(), x = w / 2 + Math.cos(a) * w * 0.26 * d, y = h / 2 + Math.sin(a) * h * 0.24 * d, s = 22 + r() * 17;
      const l = g.createRadialGradient(x - s * 0.25, y - s * 0.3, 0, x, y, s);
      l.addColorStop(0, `rgba(${stir(0, 14)}, 0.42)`);
      l.addColorStop(0.55, `rgba(${stir(1)}, 0.34)`);
      l.addColorStop(1, `rgba(${stir(1)}, 0)`);
      g.fillStyle = l;
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  },
};

/** paint one stand-in onto a canvas's 2D context (the tests': a picture that throws stops the stage from starting) */
export function paintWater(name: WaterFrame, i: number, g: CanvasRenderingContext2D, c: HTMLCanvasElement): void {
  PAINT[name](g, WATER_FRAMES[name].w, WATER_FRAMES[name].h, i, c);
}

/** the view, world px */
export interface WaterView { x0: number; x1: number; y0: number; y1: number }

/** `name` repeated from a to b (world px), its top at y, `h` px of it drawn, slid `shift`, laid from the world's own origin so it never swims with the view */
function tile(ctx: CanvasRenderingContext2D, name: WaterFrame, a: number, b: number, y: number, h: number, shift = 0, from = 0) {
  const c = pic(name);
  // (`from`: only from this far down the picture)
  if (!c || b <= a || h <= from) return;
  const W = WATER_FRAMES[name].w, H = Math.min(h, WATER_FRAMES[name].h), q0 = ctx.imageSmoothingQuality;
  if (H <= from) return;
  ctx.imageSmoothingQuality = filterFor(DENSITY, 1, WATER_PLAIN);
  for (let x = Math.floor((a - shift) / W) * W + shift; x < b; x += W) {
    // (cut to a..b by the source box: no clip)
    const l = Math.max(a, x), q = Math.min(b, x + W);
    if (q - l > 0.01) ctx.drawImage(c, (l - x) * DENSITY, from * DENSITY, (q - l) * DENSITY, (H - from) * DENSITY, l, y + from, q - l, H - from);
  }
  ctx.imageSmoothingQuality = q0;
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

/** a bank's painted face leans back under its top: the water behind the ground runs on this far under it (px). In an hour of its own (World 6) to past where the deepest face's
 *  soil counts as whole (73 px back, and protoArt.ts COVER.edge): 70 left a slit of the backdrop there, and all of the backdrop under the water drawn for it (6-9, ENG-LIGHT) */
const UNDER_BANK = 70, UNDER_FACE = 84;
export const underBank = (): number => (skyHour() ? UNDER_FACE : UNDER_BANK);

/** the water behind the ground goes on this far under its bed: past where the ground's own soil is whole (protoArt.ts COVER.top), so no strip between the two is open */
export const UNDER_BED = 44;
/** how far that body goes on past the water's ends and under its bed: in a channel of planks no further than into the wood (trough.ts) */
export const bodyPast = (r: Pick<OpenWaterRow, 'trough' | 'past'>, side?: 'l' | 'r'): number => (r.trough ? 14 : side && r.past?.[side] !== undefined ? 0 : underBank());
export const bodyUnder = (r: Pick<OpenWaterRow, 'trough'>): number => (r.trough ? 14 : UNDER_BED);
/** a bank's underside is ragged: the picture behind it ends this far over it (px) */
const RAGGED = 20;
/** down to where the earth at each end of a water hides its picture, if that is not all the way (`top`: the highest the water ever stands). Its body went on under a thin bank down to its own
 *  bed, and stood in the open cellar behind it, a flat blue block cut straight (6-7; SCOUT-W6). There the body ends at the water's end, and only its part over this height runs on */
export function openUnder(r: Pick<OpenWaterRow, 'x0' | 'x1' | 'bed'>, top: number, platforms: readonly Pick<Platform, 'x' | 'y' | 'width' | 'height' | 'type'>[]): { l?: number; r?: number } | undefined {
  const solid = platforms.filter((p) => p.type === 'solid' && p.height > 40), foot = r.bed + UNDER_BED - 4;
  const earthTo = (x: number): number => { let y = top; for (let more = true; more && y < foot; ) { more = false; for (const p of solid) if (x >= p.x - 1 && x <= p.x + p.width + 1 && p.y <= y + 1 && p.y + p.height > y) { y = p.y + p.height; more = true; } } return y; };
  const down = (end: number, dir: 1 | -1): number | undefined => { let y = Infinity; for (let d = 2; d <= UNDER_FACE; d += 2) y = Math.min(y, earthTo(end + dir * d)); return y < foot && y > top + 60 ? y - RAGGED : undefined; };
  const l = down(r.x0, -1), e = down(r.x1, 1);
  return l === undefined && e === undefined ? undefined : { ...(l !== undefined ? { l } : {}), ...(e !== undefined ? { r: e } : {}) };
}
/** behind the ground: a clear water's body */
export function drawClearBody(ctx: CanvasRenderingContext2D, r: OpenWaterRow, v: WaterView) {
  tile(ctx, 'clearBody', Math.max(v.x0, r.x0 - bodyPast(r, 'l')), Math.min(v.x1, r.x1 + bodyPast(r, 'r')), r.y, r.bed + bodyUnder(r) - r.y);
  for (const [down, x0, x1] of [[r.past?.l, r.x0 - underBank(), r.x0], [r.past?.r, r.x1, r.x1 + underBank()]] as const) if (down !== undefined && down > r.y && x1 > v.x0 && x0 < v.x1) tile(ctx, 'clearBody', Math.max(v.x0, x0), Math.min(v.x1, x1), r.y, down - r.y);
}

/** the sand's picture starts this far over the bed it lies on (px) */
export const SAND_UP = 19;
/** a bed's stretch: a floor's top under the water */
export interface Bed { /** the bank's painted face at that end, where the sand stops (fitBeds) */ faceL?: Face; faceR?: Face; /** a low bank over it at that side: its top */ lowL?: number; lowR?: number; x0: number; x1: number; y: number; /** its stretch of open water, bank to bank (its sand runs on in under the faces) */ w0: number; w1: number; /** how the bed's sand ends there: at an 'open' edge, or running in 'under' a bank's face that leans back; unset, flush */ endL?: 'open' | 'under'; endR?: 'open' | 'under'; /** a floor under something that hangs in the water: and where its water's tint takes up: at that thing's own top, for its painted wood is narrower than its floor (ENG-W6TIDE) */ top?: number; /** the sand on both sides runs on through under it already: only its water is its own */ bare?: true; /** a wreck's deck: nothing grows on it */ wood?: true }
/** behind him, over the ground: the weed on each bed */
export function drawClearBed(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], time: number, v: WaterView) {
  for (const b of beds) {
    const a = Math.max(v.x0, b.x0), q = Math.min(v.x1, b.x1);
    if (q <= a || b.y - 20 > v.y1 || b.wood) continue;
    const deep = b.y - (b.top ?? r.y) > 90;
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
/** how far out from a light's middle its net lies on the sand, a share of its width at the top: where the murk has closed over it again */
const WEB = 0.5;
/** it goes out over this much at an end (px), in this many steps */
const WEB_OUT = 40, WEB_STEPS = 4;
const LAP = 3;
/** how much of the sand that runs in under the banks at a water's two ends is still seen, 0..1 (MUD_PAST) */
export interface SandPast { l: number; r: number }
/** the mud lies over the water alone: the sand beyond its two ends goes with it as its edge comes by, over this much (px). It stood there bright beside gray, cut upright
 *  (6-1, x 21,430; READ-2) */
const MUD_PAST = 70;
export function sandPast(r: Pick<OpenWaterRow, 'x0' | 'x1'>, front: number | undefined, left: boolean): SandPast {
  if (front === undefined) return { l: 1, r: 1 };
  const k = (d: number) => Math.max(0, Math.min(1, 1 - d / MUD_PAST));
  // (it starts at one end, spreading, and its tongues reach the other before it does)
  return left ? { l: k(front - r.x0), r: k(front - (r.x1 - MUD_PAST)) } : { l: k(r.x0 + MUD_PAST - front), r: k(r.x1 - front) };
}
/** over him and the veil: the sand on each bed (his toes in it, wading), and the net of light sliding over it */
export function drawSand(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], time: number, v: WaterView, lamps?: readonly LampOn[], past?: SandPast) {
  for (const b of beds) {
    const a = Math.max(v.x0, b.x0), q = Math.min(v.x1, b.x1);
    if (q <= a || b.y - 20 > v.y1 || b.bare) continue;
    const sL = past && b.endL && b.w0 <= r.x0 + 6 ? past.l : 1, sR = past && b.endR && b.w1 >= r.x1 - 6 ? past.r : 1, g0 = ctx.globalAlpha;
    const S = WATER_FRAMES.sand.h, y = b.y - SAND_UP, slab = b.endL === 'open' || b.endR === 'open';
    const kind = (k?: 'open' | 'under') => (k === 'open' ? 'sandEnd' : slab ? 'barUnder' : 'sandUnder');
    // (a bar too narrow for a dune between its ends is the two ends alone, each half of it)
    const half = b.endL === 'open' && b.endR === 'open' && b.x1 - b.x0 < WATER_FRAMES.sandEnd.w * 2 + 64 ? (b.x1 - b.x0) / 2 : 0;
    const eL = half || (b.endL ? faceWide(b.faceL, kind(b.endL)) : 0), eR = half || (b.endR ? faceWide(b.faceR, kind(b.endR)) : 0);
    const which = Math.abs(Math.round(b.x0 / 10)) + Math.abs(Math.round(b.y / 10));
    if (slab) {
      // (whole dunes between its ends, pulled a little to fit, so each side meets its end level)
      const m0 = b.x0 + eL, m1 = b.x1 - eR, n = Math.max(1, Math.round((m1 - m0) / WATER_FRAMES.sandBar.w)), one = (m1 - m0) / n, c = pic('sandBar', which & 1);
      // (ENG-W6HERD: too narrow for a dune, it is not squeezed, that made a pinch: the dune's own level side, and the same turned about)
      if (c && one > 1 && one < WATER_FRAMES.sandBar.w * 0.45) {
        // (a hair in from its edge, which thins there, and lapped over both ends)
        const h2 = one / 2 + LAP, m = m0 + one / 2;
        ctx.drawImage(c, LAP * DENSITY, 0, h2 * DENSITY, S * DENSITY, m0 - LAP, y, h2 + 0.5, S);
        ctx.save(); ctx.translate(m1 + LAP, 0); ctx.scale(-1, 1); ctx.drawImage(c, LAP * DENSITY, 0, h2 * DENSITY, S * DENSITY, 0, y, m1 + LAP - m, S); ctx.restore();
      } else if (c && one > 1) for (let k = 0; k < n; k++) if (m0 + k * one < q && m0 + (k + 1) * one > a) ctx.drawImage(c, LAP * DENSITY, 0, c.width - 2 * LAP * DENSITY, c.height, m0 + k * one, y, one + 0.5, S);
    } else {
      const m0 = snap(b.x0 + eL), m1 = snap(b.x1 - eR), i0 = sL < 1 ? Math.max(m0, snap(b.w0)) : m0, i1 = sR < 1 ? Math.min(m1, snap(b.w1)) : m1;
      tile(ctx, 'sand', Math.max(a, i0), Math.min(q, i1), y, S);
      if (sL > 0 && i0 > m0) { ctx.globalAlpha = g0 * sL; tile(ctx, 'sand', Math.max(a, m0), Math.min(q, i0), y, S); }
      if (sR > 0 && i1 < m1) { ctx.globalAlpha = g0 * sR; tile(ctx, 'sand', Math.max(a, i1), Math.min(q, m1), y, S); }
      ctx.globalAlpha = g0;
    }
    for (const [k, x, w, dir, seen, face] of [[b.endL, b.x0 + eL, eL, -1, sL, b.faceL], [b.endR, b.x1 - eR, eR, 1, sR, b.faceR]] as const) {
      if (!k || (seen <= 0 && slab && !(face && k === 'under' && !half)) || Math.max(x, x + dir * w) < v.x0 || Math.min(x, x + dir * w) > v.x1) continue;
      if (!slab || (face && k === 'under' && !half)) {
        const c = slab ? facedTail('barUnder', x, dir, face!) : sandTail(x, dir, face), p = dir === 1 ? snap(x) : snap(x) - w;
        // (gone under the bank where the gray has come over it; in the open water it lies there still: a dark gap stood in it, 6-4's door)
        const at = Math.max(p, Math.min(p + w, dir === 1 ? b.w1 : b.w0));
        if (c) for (const [l, e, k] of seen >= 1 ? [[p, p + w, 1]] : dir === 1 ? [[p, at, 1], [at, p + w, seen]] : [[p, at, seen], [at, p + w, 1]]) {
          if (e - l < 0.5 || k <= 0) continue;
          ctx.globalAlpha = g0 * k;
          ctx.drawImage(c, ((l - p) / w) * c.width, 0, ((e - l) / w) * c.width, c.height, l, y, e - l, S);
        }
        ctx.globalAlpha = g0;
        continue;
      }
      // (left and right are never one picture turned about, nor a step like the next)
      const c = pic(kind(k), k === 'open' ? (which % 2) * 2 + (dir === 1 ? 0 : 1) : 0);
      if (!c) continue;
      ctx.save();
      ctx.globalAlpha = g0 * seen;
      // (a hair over the middle, and level with it; from a hair in, as the dunes are: the picture's own side thins, a dark hair at the join)
      ctx.translate(x - dir * 0.5, y);
      ctx.scale(dir, 1);
      ctx.drawImage(c, LAP * DENSITY, 0, c.width - LAP * DENSITY, c.height, 0, 0, w + 0.5, S);
      ctx.restore();
    }
    // (nor on a bar all but its ends: the web's own sides showed on it, cut square; ENG-W6HERD)
    if (half || (slab && b.x1 - b.x0 - eL - eR < WATER_FRAMES.sandBar.w * 0.45)) continue;
    // (the light lies on the sand itself, short of its worn ends, and goes out over its last WEB_OUT px: it stopped on an upright line)
    const h = Math.min(slab ? 27 : 46, b.y - r.y + 14), g = ctx.globalAlpha;
    const lay = (x0: number, x1: number, k: number) => {
      const l = Math.max(a, x0), e = Math.min(q, x1);
      if (e <= l) return;
      ctx.globalAlpha = g * 0.5 * k;
      tile(ctx, 'lightWeb', l, e, b.y - 1, h, time * 9);
      ctx.globalAlpha = g * 0.36 * k;
      tile(ctx, 'lightWeb', l, e, b.y - 1, h, 90 - time * 13);
    };
    const web = (x0: number, x1: number, outL: boolean, outR: boolean) => {
      const one = Math.min(WEB_OUT, (x1 - x0) / 2) / WEB_STEPS, l = outL ? one * WEB_STEPS : 0, e = outR ? one * WEB_STEPS : 0;
      for (let k = 0; k < WEB_STEPS; k++) {
        const u = (k + 0.5) / WEB_STEPS;
        if (outL) lay(x0 + k * one, x0 + (k + 1) * one, u);
        if (outR) lay(x1 - (k + 1) * one, x1 - k * one, u);
      }
      lay(x0 + l, x1 - e, 1);
    };
    // (under murk only where a light reaches the bed)
    const w0 = Math.max(b.x0 + eL * 0.7, sL < 1 ? b.w0 : b.faceL ? b.w0 - b.faceL.least : -Infinity), w1 = Math.min(b.x1 - eR * 0.7, sR < 1 ? b.w1 : b.faceR ? b.w1 + b.faceR.least : Infinity);
    if (!lamps) web(w0, w1, !!b.endL, !!b.endR);
    else for (const l of lamps) { const l0 = l.x - l.r * WEB, l1 = l.x + l.r * WEB; if (l1 > w0 && l0 < w1) web(Math.max(w0, l0), Math.min(w1, l1), l0 > w0 || !!b.endL, l1 < w1 || !!b.endR); }
    ctx.globalAlpha = g;
  }
}
/** over the water's top: the foot of each low bank, where the water and the sand run in under it */
export function drawBankToes(ctx: CanvasRenderingContext2D, beds: readonly Bed[], v: WaterView) {
  const c = pic('bankToe'), w = WATER_FRAMES.bankToe.w;
  if (!c) return;
  for (const b of beds) for (const [x, top, dir] of [[b.w0, b.lowL, 1], [b.w1, b.lowR, -1]] as const) {
    if (top === undefined || x < v.x0 - w || x > v.x1 + w) continue;
    ctx.save();
    ctx.translate(x - dir * 12, top - 3);
    ctx.scale(dir, 1);
    // (from the bank's top down past the sand's foot; the side that fades lies over the bank itself)
    ctx.drawImage(c, 0, 0, w, b.y + 40 - top);
    ctx.restore();
  }
}

/** [ENG-W6TIDE] what hangs into a water and may stand out of it: its top, and where the open water begins again under it; `l`, `r`: it hangs on the land at the water's
 *  left or right end */
export interface Stand { x0: number; x1: number; top: number; foot: number; l?: true; r?: true }
const NONE: readonly Stand[] = [];
/** THE SHORE: what stands out of the water with its top at y and is one with the land at its end, itself or by the next one, is land: the water goes behind it, no top across
 *  its earth and no tint on it (both ended on an upright line inside the bank it hangs on). A pillar out in the water is none: its tint is what puts it IN the sea */
export function shore(y: number, stands: readonly Stand[]): readonly Stand[] {
  if (!stands.length) return NONE;
  const up = stands.filter((s) => s.top < y - 4 && s.foot > y + 4), on = up.filter((s) => s.l || s.r);
  for (let k = 0; k < on.length; k++) for (const s of up) if (!on.includes(s) && (Math.abs(s.x1 - on[k].x0) < 2 || Math.abs(s.x0 - on[k].x1) < 2)) on.push(s);
  return on;
}
/** behind the ground: the water's top and tint where something stands out of it (its painted sides lean in under its top) */
export function drawClearBehind(ctx: CanvasRenderingContext2D, r: OpenWaterRow, stands: readonly Stand[], time: number, v: WaterView) {
  for (const s of shore(r.y, stands)) if (s.x1 > v.x0 && s.x0 < v.x1) drawClearFront(ctx, { ...r, x0: Math.max(r.x0, s.x0), x1: Math.min(r.x1, s.x1) }, [{ x0: s.x0, x1: s.x1, w0: s.x0, w1: s.x1, y: s.foot - 8 }], time, v);
}
/** the stretches of a..b where its top is seen: over a floor that lies under it, and not across what stands out of it */
export function topRuns(r: OpenWaterRow, beds: readonly Bed[], out: readonly Stand[], a: number, b: number): Array<[number, number]> {
  let runs: Array<[number, number]> = [];
  for (const q of [...beds].sort((x, y) => x.w0 - y.w0)) {
    const l = Math.max(a, q.w0), e = Math.min(b, q.w1), last = runs[runs.length - 1];
    if (e <= l || q.y < r.y - 1) continue;
    if (last && l <= last[1] + 0.5) last[1] = Math.max(last[1], e);
    else runs.push([l, e]);
  }
  for (const s of out) runs = runs.flatMap(([l, e]) => (s.x1 <= l || s.x0 >= e ? [[l, e] as [number, number]] : [[l, s.x0] as [number, number], [s.x1, e] as [number, number]].filter(([p, q]) => q > p)));
  return runs;
}

/** over him: the clear veil from the waterline down and the scalloped top */
export function drawClearFront(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], time: number, v: WaterView, stands: readonly Stand[] = NONE) {
  const a = Math.max(v.x0, r.x0), b = Math.min(v.x1, r.x1);
  if (b <= a) return;
  // (down to each bed's sand: the earth under a shelf is not under water)
  ctx.fillStyle = veilNow();
  const out = shore(r.y, stands), m = ctx.getTransform?.(), k = m?.a || 0;
  // (each side on a whole px of the canvas: two floors' veils side by side met in a light hair)
  const px = (x: number) => (k ? (Math.round(x * k + m.e) - m.e) / k : x);
  for (const q of beds) {
    const l = Math.max(a, q.w0), e = Math.min(b, q.w1), foot = Math.min(v.y1, q.y + 8);
    const fill = (c: number, d: number, top: number) => { const x0 = px(c), x1 = px(d); if (x1 > x0 && foot > top) ctx.fillRect(x0, top, x1 - x0, foot - top); };
    const s = out.length ? out.filter((k) => k.x1 > l && k.x0 < e).sort((x, y) => x.x0 - y.x0) : NONE;
    let x = l;
    for (const k of s) { fill(x, k.x0, Math.max(q.top ?? 0, r.y + 4)); fill(Math.max(x, k.x0), Math.min(e, k.x1), k.foot); x = Math.max(x, Math.min(e, k.x1)); }
    fill(x, e, Math.max(q.top ?? 0, r.y + 4));
  }
  // (a floor that ends over a deeper one: its turf's lip hangs past its end, half of it veiled and half not, parted by an upright line. The veil goes on in over the lip, thinning out)
  if (skyHour()) for (let i = 0; i + 1 < beds.length; i++) {
    const p = beds[i], q = beds[i + 1];
    if (Math.abs(p.w1 - q.w0) > 1 || Math.abs(p.y - q.y) < 40 || p.top !== undefined || q.top !== undefined || p.w1 < a || p.w1 > b) continue;
    const dir = p.y < q.y ? -1 : 1, y = Math.min(p.y, q.y) + 8, g = ctx.globalAlpha;
    for (let c = 0; c < LIP.cols; c++) for (let n = 0; n < LIP.rows; n++) {
      const x0 = p.w1 + dir * LIP.w * (c / LIP.cols), x1 = p.w1 + dir * LIP.w * ((c + 1) / LIP.cols), l = px(Math.min(x0, x1)), w = px(Math.max(x0, x1)) - l;
      ctx.globalAlpha = g * (1 - (c + 0.5) / LIP.cols) * (n < LIP.rows - 2 ? 1 : (LIP.rows - n - 0.5) / 2);
      ctx.fillRect(l, y + (LIP.h * n) / LIP.rows, w, LIP.h / LIP.rows);
    }
    ctx.globalAlpha = g;
  }
  for (const [l, e] of topRuns(r, beds, out, a, b)) clearTop(ctx, r, l, e, time);
}
/** a drowned floor's turf hangs so far in from its end and so far down (px), and the veil over it thins out in so many steps */
const LIP = { w: 48, h: 56, cols: 8, rows: 6 } as const;
/** the water's own thin colour over what is in it: by day, or the hour's (skyHours.ts) */
const veilNow = (): string => { const h = skyHour(); return h ? thin(h.clear[2], 0.2) : 'rgba(58, 150, 150, 0.2)'; };
const clearTop = (ctx: CanvasRenderingContext2D, r: OpenWaterRow, a: number, b: number, time: number) => tile(ctx, 'clearTop', a, b, r.y - 9 + Math.sin(time * 1.1) * 1.4, WATER_FRAMES.clearTop.h, Math.sin(time * 0.45) * 22 + time * 6);
/** behind the ground, on from where it ends over him: the same veil and the same top in under a bank whose face leans back from its lip (`l`, `r`: which ends lie at
 *  one). Without them both stopped in an upright line a hand short of the earth (DIRECT-63) */
export function drawClearEnds(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], time: number, v: WaterView, at: { l: boolean; r: boolean }) {
  for (const [on, x0, x1, q] of [[at.l, r.x0 - underBank(), r.x0, beds.find((b) => b.w0 <= r.x0 + 1)], [at.r, r.x1, r.x1 + underBank(), beds.findLast((b) => b.w1 >= r.x1 - 1)]] as const) {
    const a = Math.max(v.x0, x0), b = Math.min(v.x1, x1);
    if (!on || b <= a) continue;
    ctx.fillStyle = veilNow();
    const foot = Math.min(v.y1, (q?.y ?? r.bed) + 8, (x1 === r.x0 ? r.past?.l : r.past?.r) ?? Infinity);
    if (foot > r.y + 4) ctx.fillRect(a, r.y + 4, b - a, foot - r.y - 4);
    clearTop(ctx, r, a, b, time);
  }
}

/** behind the ground: where one floor of a water stands over the next, its bank's face leans back under its lip, and the veil over him, laid floor by floor, ends at the lip: the water
 *  under it stood there darker, a box with ruled sides (6-4 with the sea in, over the dry puddles; READ-2). The same veil on in under the lip */
export function drawClearSteps(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], v: WaterView) {
  ctx.fillStyle = veilNow();
  const m = ctx.getTransform?.(), k = m?.a || 0, px = (x: number) => (k ? (Math.round(x * k + m.e) - m.e) / k : x);
  for (let i = 0; i + 1 < beds.length; i++) {
    const p = beds[i], q = beds[i + 1];
    if (Math.abs(p.w1 - q.w0) > 1 || Math.abs(p.y - q.y) < 40 || p.top !== undefined || q.top !== undefined) continue;
    // (a wreck's deck, or whatever hangs in the water: no bank under it but water, which has its own veil. Under the hull's end this lay twice, a pale box round its post; 6-4, SCOUT-W6)
    const up = p.y < q.y ? p : q, side = p.y < q.y ? p.w1 - 1 : q.w0 + 1;
    if (beds.some((b) => b.top !== undefined && Math.abs(b.top - up.y - 8) < 1 && b.x0 <= side && b.x1 >= side)) continue;
    const at = p.w1, high = Math.max(Math.min(p.y, q.y) + 8, r.y + 4, v.y0), low = Math.min(Math.max(p.y, q.y) + 8, v.y1), a = Math.max(v.x0, p.y < q.y ? Math.max(at - underBank(), p.w0) : at), b = Math.min(v.x1, p.y < q.y ? at : Math.min(at + underBank(), q.w1));
    if (px(b) > px(a) && low > high) ctx.fillRect(px(a), high, px(b) - px(a), low - high);
  }
}

/** over everything in it: gray water, or the gray part of a muddied one, from a to b */
export function drawGray(ctx: CanvasRenderingContext2D, r: OpenWaterRow, v: WaterView, x0 = r.x0, x1 = r.x1, h = r.bed + 20 - r.y) {
  tile(ctx, 'grayBody', Math.max(v.x0, r.x0, x0), Math.min(v.x1, r.x1, x1), r.y, h);
}
/** behind the ground: gray water's body from a to b, running on under a bank it meets, and down past the view's foot */
export function drawGrayBody(ctx: CanvasRenderingContext2D, r: OpenWaterRow, v: WaterView, a: number, b: number) {
  const x0 = Math.max(v.x0, a <= r.x0 ? r.x0 - underBank() : a), x1 = Math.min(v.x1, b >= r.x1 ? r.x1 + underBank() : b), H = WATER_FRAMES.grayBody.h;
  tile(ctx, 'grayBody', x0, x1, r.y, H);
  if (r.kind === 'gray' && x1 > x0 && v.y1 > r.y + H) {
    ctx.fillStyle = `rgb(${grayFoot().join(', ')})`;
    ctx.fillRect(x0, r.y + H - 1, x1 - x0, v.y1 - r.y - H + 1);
  }
}
// (slices and patches lie side by side: each side on a whole pixel of the canvas, or every joint between two shows as a hair)
let snapS = 0, snapE = 0, snapF = 0;
/** read where the world lies on this canvas, once a layer, before a lit gray is drawn */
export function snapWater(ctx: CanvasRenderingContext2D) { const m = ctx.getTransform?.(); snapS = m?.a || 0; snapE = m?.e || 0; snapF = m?.f || 0; }
const snapY = (y: number) => (snapS ? (Math.round(y * snapS + snapF) - snapF) / snapS : y);
/** a tall picture that is only so wide at each height (`wide(u)`, a share of its width, u down it 0..1), `half` px each side of x: laid in bands, so its empty
 *  sides are not painted; a..b: only that much of it */
const BANDS = 5;
export function drawBands(ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, x: number, half: number, y: number, h: number, wide: (u: number) => number, a = -Infinity, b = Infinity) {
  const s = c.width / (2 * half), q = c.height / h;
  for (let k = 0; k < BANDS; k++) {
    const w = Math.min(1, Math.max(wide(k / BANDS), wide((k + 1) / BANDS)) + 0.01) * half, x0 = snap(Math.max(a, x - w)), x1 = snap(Math.min(b, x + w));
    const y0 = Math.max(y, snapY(y + (h * k) / BANDS)), y1 = k === BANDS - 1 ? y + h : Math.max(y, snapY(y + (h * (k + 1)) / BANDS));
    if (x1 > x0 && y1 > y0) ctx.drawImage(c, Math.max(0, (x0 - x + half) * s), (y0 - y) * q, Math.min(c.width, (x1 - x0) * s), (y1 - y0) * q, x0, y0, x1 - x0, y1 - y0);
  }
}
const snap = (x: number) => (snapS > 0 ? (Math.round(x * snapS + snapE) - snapE) / snapS : x);
// ── GRAY WATER A LIGHT FALLS ON (waterLight.ts; the lead, 12-23: "earth cannot come and go with a lamp") ──
// The bed, its sand, its weed and the ground under it are ALWAYS there, lying where they lie, and the gray over them thins from the bed down: in the dark
// they are a dim shape under murk. A light opens a soft gap in that murk, and its water hangs over it: widest at the top, narrower and fainter as it goes
// down, gone into the gray by its last fifth. All baked once for each depth of water, and stamped: no gradient, clip or scratch layer in a frame.
/** the murk's strip starts this far over the bed and is gone this far under it (px); how thick it lies on the bed itself */
const MURK = { up: 62, down: 112, on: 0.8 } as const;
/** the light's water at its foot, as a share of its width at the top; the share of the way down it starts to melt */
const CONE = { foot: 0.56, melt: 0.78, /** solid this far out from its middle, a share of its width there: nothing under it is drawn */ solid: 0.74 } as const;
const deepPics = new Map<string, HTMLCanvasElement>();
type DeepPic = 'body' | 'murk' | 'gap' | 'end' | 'cone' | 'bodyIn' | 'murkIn';
const DEEP_W: Record<DeepPic, number> = { body: 640, murk: 64, gap: 256, end: 84, cone: 320, bodyIn: 96, murkIn: 96 };
const ease = (u: number) => { const q = Math.max(0, Math.min(1, u)); return q * q * (3 - 2 * q); };
/** how wide the light's water is `u` of the way down, a share of its width at the top */
const coneAt = (u: number) => 1 - (1 - CONE.foot) * Math.pow(Math.max(0, Math.min(1, u)), 1.15);
/** how thick the murk is `y` px down its strip, 0..1 */
const murkAt = (y: number) => (y < MURK.up - 22 ? 1 : y < MURK.up ? 1 - (1 - MURK.on) * ease((y - MURK.up + 22) / 22) : MURK.on * (1 - ease((y - MURK.up) / MURK.down)));
/** (`from`, `dir`: 'bodyIn' only: where in the gray's own picture it starts, and which side the clear water is, so the trees run on unbroken) */
function deepPic(kind: DeepPic, depth: number, from = 0, dir: 1 | -1 = 1): HTMLCanvasElement | null {
  sameHour();
  const key = `${kind}${depth}${kind === 'bodyIn' ? `:${from}:${dir}` : ''}`, had = deepPics.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const W = DEEP_W[kind], strip = kind === 'murk' || kind === 'gap' || kind === 'end' || kind === 'murkIn', H = strip ? MURK.up + MURK.down : kind === 'cone' ? depth : depth - MURK.up + 26;
  const c = document.createElement('canvas');
  c.width = W * DENSITY; c.height = H * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  /** keep only what `a(x, y)` says, 0..1, in rows `step` px high with a stop every sixteenth */
  const keep = (a: (x: number, y: number) => number, step = 2) => {
    // (into a mask of its own, then the picture through it once: a row at a time would rub the others out)
    const m = document.createElement('canvas');
    m.width = c.width; m.height = c.height;
    const k = m.getContext('2d');
    if (!k) return;
    k.scale(DENSITY, DENSITY);
    for (let y = 0; y < H; y += step) {
      const s = k.createLinearGradient(0, 0, W, 0);
      for (let q = 0; q <= 32; q++) s.addColorStop(q / 32, `rgba(0, 0, 0, ${Math.max(0, Math.min(1, a((q / 32) * W, y + step / 2))).toFixed(3)})`);
      k.fillStyle = s;
      k.fillRect(0, y, W, step);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(m, 0, 0);
    g.globalCompositeOperation = 'source-over';
  };
  if (kind === 'body') {
    // (the gray's own picture, its trees and all, its foot let go into the murk's strip under it)
    PAINT.grayBody(g, W, WATER_FRAMES.grayBody.h, 0, c);
    keep((_x, y) => 1 - ease((y - (H - 26)) / 26));
  } else if (kind === 'bodyIn') {
    // (where clear water meets it: the gray's picture coming in out of nothing)
    const all = deepPic('body', depth);
    if (!all) return null;
    for (const x of [-from, DEEP_W.body - from]) g.drawImage(all, x, 0, DEEP_W.body, H);
    keep((x) => ease(dir > 0 ? x / W : 1 - x / W));
  } else if (strip) {
    // (the gray's own colours at that depth, plain: it is stretched and parted, so nothing is drawn in it)
    g.translate(0, MURK.up - depth);
    grayWash(g, W, WATER_FRAMES.grayBody.h);
    g.fillStyle = thin(grayNow().veil, 0.2);
    g.fillRect(0, 0, W, WATER_FRAMES.grayBody.h);
    g.translate(0, depth - MURK.up);
    if (kind === 'murk') keep((_x, y) => murkAt(y));
    else if (kind === 'murkIn') keep((x, y) => murkAt(y) * ease(x / W));
    else if (kind === 'end') keep((x, y) => murkAt(y) * ease(x / W) * ease((y - (MURK.up - 40)) / 14));
    else keep((x, y) => {
      // (the gap: open under the light's own foot, soft, closed again at its sides)
      const d = Math.abs(x / W - 0.5) * 2, w = coneAt((depth - MURK.up + y) / depth);
      return murkAt(y) * ease((d - w * 0.5) / (w * 0.5));
    });
  } else {
    // (the light's water: the clear body's own picture, let through in the light's shape)
    PAINT.clearBody(g, W, Math.max(H, WATER_FRAMES.clearBody.h), 0, c);
    // (a little of the gray in it the deeper it is, and solid all the same)
    const dim = g.createLinearGradient(0, 0, 0, H);
    dim.addColorStop(0, 'rgba(96, 108, 111, 0)'); dim.addColorStop(1, 'rgba(96, 108, 111, 0.17)');
    g.fillStyle = dim;
    g.fillRect(0, 0, W, H);
    keep((x, y) => {
      const u = y / H, d = Math.abs(x / W - 0.5) * 2 / coneAt(u);
      return (1 - ease((d - CONE.solid) / (1 - CONE.solid))) * (1 - ease((u - CONE.melt) / (1 - CONE.melt)));
    });
  }
  deepPics.set(key, c);
  return c;
}
/** bake what a lit gray of this depth is drawn with, as the stage starts */
export function warmDeep(depth: number): void { for (const k of Object.keys(DEEP_W) as DeepPic[]) if (k !== 'bodyIn') deepPic(k, depth); }
/** where the gray's own picture stands at a, for the one that comes in out of nothing there (drawDeep) */
const bodyFrom = (a: number) => ((a % DEEP_W.body) + DEEP_W.body) % DEEP_W.body;
/** a lit gray's pictures of this row, all of them, the ones where clear water meets it too (`soil`: drawDeep's) */
export function warmRow(r: OpenWaterRow, soil: { l: boolean; r: boolean }): void {
  const depth = r.bed - r.y;
  warmDeep(depth);
  if (!soil.l) deepPic('bodyIn', depth, bodyFrom(r.x0), 1);
  if (!soil.r) deepPic('bodyIn', depth, bodyFrom(r.x1 - DEEP_W.bodyIn), -1);
}
/** every picture is baked, the gray's with its trees in: the strip they came from goes (11 MB unpacked). A gray baked after this asks for it again */
export function letMirrorGo(): void {
  const small = baked.get('grayBody0');
  if (!mirrorOk || !mirrorImg || !small) return;
  keepSmall(MIRROR.url, mirrorImg, small);
  mirrorImg = null;
  mirrorOk = false;
}
/** the murk in under one bank, whole to its painted face: it thinned out over the roots there, as the sand did. The picture's inner side is the water's own end */
function murkEnd(depth: number, dir: 1 | -1, face: Face): HTMLCanvasElement | null {
  const key = `facemurk${depth}|${dir}|${face.from}`, had = baked.get(key), W = DEEP_W.end, H = MURK.up + MURK.down;
  if (had) return had;
  const from = deepPic(face.most < W ? 'murk' : 'end', depth);
  if (typeof document === 'undefined' || !from) return null;
  const c = document.createElement('canvas'), g = ((c.width = W * DENSITY), (c.height = from.height), c.getContext('2d'));
  if (!g) return null;
  if (face.most < W) g.drawImage(from, DENSITY * 4, 0, DENSITY * 8, from.height, 0, 0, c.width, c.height);
  // (`end` comes in from its left, thin there: turned, it thins out the way in under a bank at the right)
  else { if (dir === 1) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(from, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); }
  g.scale(DENSITY, DENSITY);
  // (under the bed it lies on the floor's earth and the bank's, which are one there: it goes out over them, or it ended on an upright line)
  if (face.most < W) {
    const near = dir === 1 ? 0 : W, s = g.createLinearGradient(near, 0, near + dir * Math.max(12, face.least), 0);
    s.addColorStop(0, 'rgba(0, 0, 0, 0)'); s.addColorStop(1, 'rgba(0, 0, 0, 1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = s;
    for (let y = 0; y < 16; y += 2) { g.globalAlpha = y / 24; g.fillRect(0, MURK.up + 26 + y, W, 2); }
    g.globalAlpha = 1;
    g.fillRect(0, MURK.up + 42, W, H);
    // (and at its top it comes in soft, as `end` does: over the gray that is behind the ground there, or a square corner of it stood on the rock)
    const t = g.createLinearGradient(0, MURK.up - 40, 0, MURK.up - 26);
    t.addColorStop(0, 'rgba(0, 0, 0, 1)'); t.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = t;
    g.fillRect(0, 0, W, MURK.up - 26);
  }
  cutAtRock(g, W, H, dir, 0, face, false);
  baked.set(key, c);
  return c;
}
/** the painted faces at a lit gray's two ends, from the murk's top down (pieces/openWaterPiece.ts) */
export interface MurkFaces { l?: Face; r?: Face }
export const murkTop = (r: Pick<OpenWaterRow, 'bed'>): number => r.bed - MURK.up, MURK_ROWS = Math.ceil((MURK.up + MURK.down) / FACE_STEP) + 1;
export function warmMurkEnds(r: OpenWaterRow, faces: MurkFaces): void { if (faces.l) murkEnd(r.bed - r.y, -1, faces.l); if (faces.r) murkEnd(r.bed - r.y, 1, faces.r); }
/** a light on the water now, for the drawing: its middle, and half its lit width at the top */
export interface LampOn { x: number; r: number }
/** behind the ground, along a lit gray's bed: its last colour, from just over the bed to where the ground's own soil is whole */
export function drawUnderDeep(ctx: CanvasRenderingContext2D, r: OpenWaterRow, v: WaterView, a: number, b: number) {
  const x0 = Math.max(v.x0, a), x1 = Math.min(v.x1, b), y0 = Math.max(v.y0, r.bed - 6), y1 = Math.min(v.y1, r.bed + UNDER_BED + 2);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = `rgb(${grayFoot().join(', ')})`;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/** how much of the murk over the bed is left at x, 0..1: none in the middle of a light, all of it past its sides (the `gap`'s own fall-off, at the bed) */
export function murkLeft(lamps: readonly LampOn[], x: number): number {
  let left = 1;
  for (const l of lamps) if (l.r > 0) left = Math.min(left, ease((Math.abs(x - l.x) / l.r - CONE.foot * 0.5) / (CONE.foot * 0.5)));
  return left;
}
/** the murk under a bank a light reaches, in so many columns: 6 px each, a step no eye finds */
const END_COLUMNS = 14;
/** behind the ground: the lit water's bright top on in under a bank its light reaches, to where the light ends (`dir`: 1 a bank at the right). Over him it stops at the water's own
 *  end, and a bank's face leans back from there: the scallops stopped dead in the air, and a flat line went on to the rock (the lead, 6-9) */
export function drawPatchEnds(ctx: CanvasRenderingContext2D, r: OpenWaterRow, lamps: readonly LampOn[], x: number, dir: 1 | -1, soft: number, time: number, v: WaterView) {
  let far = 0;
  for (const l of lamps) if (Math.abs(l.x - x) < l.r) far = Math.max(far, dir * (l.x - x) + l.r);
  const past = Math.min(far, underBank());
  if (past < 2) return;
  const w = far > underBank() + soft ? 0 : Math.min(soft, past);
  if (dir > 0) drawPatchTop(ctx, r, x, x + past - w, false, w > 0, w, time, v);
  else drawPatchTop(ctx, r, x - past + w, x, w > 0, false, w, time, v);
}
/** behind the ground, over the gray there and under the light's water (drawCones): the clear water over the bed on in under a bank, as much of it as the murk is parted there. The
 *  light's own thins out over the bed, and the plain gray stood under it as a dark wedge */
export function drawBedEnds(ctx: CanvasRenderingContext2D, r: OpenWaterRow, lamps: readonly LampOn[], x: number, dir: 1 | -1, v: WaterView) {
  if (!lamps.some((l) => Math.abs(l.x - x) < l.r)) return;
  const depth = r.bed - r.y, one = DEEP_W.end / END_COLUMNS, g = ctx.globalAlpha;
  for (let k = 0; k < END_COLUMNS; k++) {
    const a = dir > 0 ? x + k * one : x - (k + 1) * one, u = 1 - murkLeft(lamps, a + one / 2);
    if (u <= 0.004) continue;
    ctx.globalAlpha = g * u;
    tile(ctx, 'clearBody', snap(Math.max(v.x0, a)), snap(Math.min(v.x1, a + one)), r.y, depth, 0, depth - MURK.up);
  }
  ctx.globalAlpha = g;
}
/** under and round the lights (`soil`: which ends lie at a bank; at the others clear water meets it and the gray comes in softly): the bed's own water, weed and sand lying still, the murk over them parted under each light, the gray over all of it */
export function drawDeep(ctx: CanvasRenderingContext2D, r: OpenWaterRow, beds: readonly Bed[], lamps: readonly LampOn[], time: number, v: WaterView, soil: { l: boolean; r: boolean }, faces: MurkFaces = {}) {
  const depth = r.bed - r.y, x0 = snap(Math.max(v.x0, r.x0)), x1 = snap(Math.min(v.x1, r.x1)), top = r.bed - MURK.up, high = MURK.up + MURK.down;
  if (x1 <= x0) return;
  const inL = soil.l ? r.x0 : r.x0 + DEEP_W.bodyIn, inR = soil.r ? r.x1 : r.x1 - DEEP_W.bodyIn;
  // the bed's water, as deep as the murk's strip starts, all of it where clear water comes in; the weed; the sand
  tile(ctx, 'clearBody', x0, x1, r.y, depth, 0, depth - MURK.up);
  if (!soil.l) tile(ctx, 'clearBody', x0, Math.min(x1, inL), r.y, depth - MURK.up);
  if (!soil.r) tile(ctx, 'clearBody', Math.max(x0, inR), x1, r.y, depth - MURK.up);
  drawClearBed(ctx, r, beds, time, v);
  drawSand(ctx, r, beds, time, v, lamps);
  // the murk: whole between the lights, a soft gap under each
  const murk = deepPic('murk', depth), gap = deepPic('gap', depth), end = deepPic('end', depth), body = deepPic('body', depth);
  const plain = (a: number, b: number) => { const p = snap(Math.max(x0, a)), q = snap(Math.min(x1, b)); if (murk && q > p) ctx.drawImage(murk, DENSITY * 4, 0, DENSITY * 8, murk.height, p, top, q - p, high); };
  let at = inL;
  lamps.forEach((l, k) => {
    // (two so near that their gaps meet share the line half way between)
    const a = Math.max(inL, l.x - l.r, k > 0 ? (lamps[k - 1].x + l.x) / 2 : -Infinity), b = Math.min(inR, l.x + l.r, k < lamps.length - 1 ? (l.x + lamps[k + 1].x) / 2 : Infinity);
    plain(at, a);
    const p = snap(Math.max(x0, a)), q = snap(Math.min(x1, b)), s = gap ? gap.width / (2 * l.r) : 0;
    if (gap && q > p) ctx.drawImage(gap, (p - l.x + l.r) * s, 0, (q - p) * s, gap.height, p, top, q - p, high);
    at = Math.max(at, b);
  });
  plain(at, inR);
  // (in under a bank that leans back over it, thinning out as the sand does)
  if (end) for (const [on, x, dir, face] of [[soil.l, r.x0, 1, faces.l], [soil.r, r.x1, -1, faces.r]] as const) {
    if (!on || x < v.x0 - DEEP_W.end || x > v.x1 + DEEP_W.end) continue;
    const own = face && murkEnd(depth, dir === 1 ? -1 : 1, face), W = DEEP_W.end;
    // (a light that reaches in under the bank parts it there too, column by column, as the gap does over the water: it stood by the lit sand as a dark box with a ruled side; the lead)
    if (lamps.some((l) => dir === 1 ? l.x - l.r < x : l.x + l.r > x)) {
      const g = ctx.globalAlpha, pic = own ?? end, one = W / END_COLUMNS;
      for (let k = 0; k < END_COLUMNS; k++) {
        const a = dir === 1 ? x - (k + 1) * one : x + k * one, p = snap(a), q = snap(a + one), u = murkLeft(lamps, a + one / 2), from = dir === 1 ? W - (k + 1) * one : own ? k * one : W - (k + 1) * one;
        if (u <= 0.004 || q <= p) continue;
        ctx.globalAlpha = g * u;
        if (own || dir === 1) { ctx.drawImage(pic, from * DENSITY, 0, one * DENSITY, pic.height, p, top, q - p, high); continue; }
        ctx.save(); ctx.translate(q, top); ctx.scale(-1, 1); ctx.drawImage(pic, from * DENSITY, 0, one * DENSITY, pic.height, 0, 0, q - p, high); ctx.restore();
      }
      ctx.globalAlpha = g;
      continue;
    }
    if (own) { ctx.drawImage(own, dir === 1 ? snap(x) - W : snap(x), top, W, high); continue; }
    ctx.save();
    ctx.translate(snap(x), top);
    ctx.scale(dir, 1);
    ctx.drawImage(end, -DEEP_W.end, 0, DEEP_W.end, high);
    ctx.restore();
  }
  // (and where clear water meets it: murk and gray both coming in out of nothing)
  const w = DEEP_W.bodyIn;
  for (const [on, x, dir] of [[!soil.l, r.x0, 1], [!soil.r, r.x1, -1]] as const) {
    if (!on || x < v.x0 - w || x > v.x1 + w) continue;
    const a = dir > 0 ? x : x - w, murkIn = deepPic('murkIn', depth), bodyIn = deepPic('bodyIn', depth, bodyFrom(a), dir), p = snap(a), wide = snap(a + w) - p;
    if (murkIn) { ctx.save(); ctx.translate(dir > 0 ? p : p + wide, top); ctx.scale(dir, 1); ctx.drawImage(murkIn, 0, 0, wide, high); ctx.restore(); }
    if (bodyIn) ctx.drawImage(bodyIn, p, r.y, wide, bodyIn.height / DENSITY);
  }
  // the gray itself
  const b0 = snap(Math.max(x0, inL)), b1 = snap(Math.min(x1, inR));
  const gray = (a: number, b: number) => {
    if (body) for (let x = Math.floor(a / DEEP_W.body) * DEEP_W.body; x < b; x += DEEP_W.body) {
      const l = Math.max(a, x), q = Math.min(b, x + DEEP_W.body);
      if (q > l) ctx.drawImage(body, (l - x) * DENSITY, 0, (q - l) * DENSITY, body.height, l, r.y, q - l, body.height / DENSITY);
    }
  };
  // (not where a light's water lies solid over it all the way down it)
  const solid = CONE.solid * coneAt((body?.height ?? 0) / DENSITY / depth);
  let from = b0;
  for (const l of lamps) {
    const h = l.r * solid - 3, a = snap(l.x - h), b = snap(l.x + h);
    if (h < 12 || b <= from || a >= b1) continue;
    if (a > from) gray(from, a);
    from = b;
  }
  gray(from, b1);
}
/** the lights' water, each in the light's own shape, from a to b */
export function drawCones(ctx: CanvasRenderingContext2D, r: OpenWaterRow, lamps: readonly LampOn[], v: WaterView, a: number, b: number) {
  const c = deepPic('cone', r.bed - r.y);
  if (!c) return;
  for (const l of lamps) if (Math.min(v.x1, b, l.x + l.r) > Math.max(v.x0, a, l.x - l.r)) drawBands(ctx, c, l.x, l.r, r.y, r.bed - r.y, coneAt, Math.max(v.x0, a), Math.min(v.x1, b));
}
/** how many slices a lit patch's scalloped top thins out in */
const EDGE_SLICES = 13;
/** a lit patch's top from a to b, thinning out over `w` px at each end that is soft */
export function drawPatchTop(ctx: CanvasRenderingContext2D, r: OpenWaterRow, a: number, b: number, softL: boolean, softR: boolean, w: number, time: number, v: WaterView) {
  const y = r.y - 9 + Math.sin(time * 1.1) * 1.4, shift = Math.sin(time * 0.45) * 22 + time * 6, h = WATER_FRAMES.clearTop.h, g = ctx.globalAlpha, one = w / EDGE_SLICES;
  tile(ctx, 'clearTop', snap(Math.max(v.x0, a)), snap(Math.min(v.x1, b)), y, h, shift);
  for (const [on, x, dir] of [[softL, a, -1], [softR, b, 1]] as const) {
    if (!on || x + w < v.x0 || x - w > v.x1) continue;
    for (let k = 0; k < EDGE_SLICES; k++) {
      const u = 1 - (k + 0.5) / EDGE_SLICES, p = x + dir * one * k, q = p + dir * one;
      ctx.globalAlpha = g * u;
      tile(ctx, 'clearTop', snap(Math.min(p, q)), snap(Math.max(p, q)), y, h, shift);
    }
  }
  ctx.globalAlpha = g;
}
/** how far under the bed the coming gray goes: over the sand, shells and all (its picture's foot) */
const MUD_FOOT = WATER_FRAMES.sand.h - SAND_UP;
/** the drowned trees in it, a..b, `h` its height: coming in from its front back, a little at a time (at the front itself they would stop in a straight line) */
const TREES = { a: 0.3, steps: 9, step: 40 } as const;
function mudTrees(ctx: CanvasRenderingContext2D, front: number, dir: 1 | -1, a: number, b: number, top: number, y0: number, y1: number) {
  const c = pic('mudTrees'), W = WATER_FRAMES.mudTrees.w * 2, k = DENSITY / 2, g = ctx.globalAlpha, H = Math.min(y1, top + WATER_FRAMES.mudTrees.h * 2) - y0;
  if (!c || H <= 0) return;
  for (let n = 1; n <= TREES.steps; n++) {
    const p = front - dir * TREES.step * n, q = n === TREES.steps ? -dir * Infinity : p - dir * TREES.step, lo = Math.max(a, Math.min(p, q)), hi = Math.min(b, Math.max(p, q));
    ctx.globalAlpha = (g * TREES.a * n) / TREES.steps;
    for (let x = Math.floor(lo / W) * W; x < hi; x += W) {
      const l = Math.max(lo, x), z = Math.min(hi, x + W);
      if (z - l > 0.01) ctx.drawImage(c, (l - x) * k, (y0 - top) * k, (z - l) * k, H * k, l, y0, z - l, H);
    }
  }
  ctx.globalAlpha = g;
}
/** a stretch of a water, for the coming gray: from a to b, y0 down to y1 */
interface MudBox { a: number; b: number; y0: number; y1: number; /** thinning out from y1 on, over MUD_SOFT px */ soft?: true }
/** the gray thins out over a floor's earth, just under its sand: it ended there on a ruled line, right across the hill */
const MUD_SOFT = 30, MUD_THICK = MUD_FOOT - 16, SOFT = [[0, 1], [0.25, 0.88], [0.5, 0.5], [0.75, 0.13], [1, 0]] as const, /** and ahead of its front, step by step out */ SOFT_AHEAD = 7;
/** where a floor in the sea ends at a higher one: its x, which side the higher one is, and the low floor's height. The low one's own top shows on there, under the higher one's face */
interface MudNook { x: number; dir: 1 | -1; y: number }
/** how far in the gray goes there, thinning out in this many steps; from this far over the floor */
const NOOK = { w: 48, steps: 8, over: 10 } as const;
const mudBoxed = new WeakMap<readonly Bed[], { key: string; seen: MudBox[]; behind: MudBox[]; nooks: MudNook[] }>();
/**
 * WHERE THE COMING GRAY LIES. `seen`: over him, in the open water alone: over each floor, from the top (or from the foot of what hangs over it) to that floor's sand. What stands
 * out of the water at its end is land (`shore`): the gray goes behind it.
 * It went from the waves to the sea's deepest bed everywhere before, a flat pane over the earth of every hill in it (6-4's door, READ-1).
 * `behind`: all the rest of the water's box and in under its two banks, drawn before the ground: the banks' faces lean back from their lips, and it shows there
 */
export function mudBoxes(r: OpenWaterRow, beds: readonly Bed[], stands: readonly Stand[] = NONE): { seen: readonly MudBox[]; behind: readonly MudBox[]; nooks: readonly MudNook[] } {
  const top = r.y + 3, end = r.bed + MUD_FOOT, past = bodyPast(r), key = `${r.y}|${r.bed}|${r.x0}|${r.x1}|${past}|${beds.length}`, had = mudBoxed.get(beds);
  // (a tide's list of floors is the same list all along, and changes as it comes)
  if (had && had.key === key) return had;
  const seen: MudBox[] = [], behind: MudBox[] = [], out = shore(r.y, stands);
  for (const b of beds) {
    const y1 = Math.min(end, b.y + (b.wood ? 0 : MUD_THICK)), add = (a: number, q: number, y0: number) => { if (q - a > 0.5 && b.y - y0 > 12) seen.push({ a, b: q, y0, y1, soft: true }); };
    let x = b.w0;
    const from = Math.max(top, b.top ?? top);
    for (const k of out.filter((k) => k.x1 > b.w0 && k.x0 < b.w1).sort((p, q) => p.x0 - q.x0)) { add(x, k.x0, from); add(Math.max(x, k.x0), Math.min(b.w1, k.x1), Math.max(from, k.foot)); x = Math.max(x, Math.min(b.w1, k.x1)); }
    add(x, b.w1, from);
  }
  const cuts = [...new Set([r.x0, r.x1, ...seen.flatMap((q) => [q.a, q.b])])].filter((x) => x >= r.x0 && x <= r.x1).sort((p, q) => p - q);
  behind.push({ a: r.x0 - past, b: r.x0, y0: top, y1: end }, { a: r.x1, b: r.x1 + past, y0: top, y1: end });
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i], b = cuts[i + 1], in1 = seen.filter((q) => q.a < b && q.b > a).sort((p, q) => p.y0 - q.y0);
    let y = top;
    for (const q of [...in1, { y0: end, y1: end }]) {
      // (one box with its neighbour where they are of a height)
      const was = behind.find((k) => k.b === a && k.y0 === y && k.y1 === q.y0);
      if (q.y0 - y > 1) { if (was && a > r.x0) was.b = b; else behind.push({ a, b, y0: y, y1: q.y0 }); }
      y = Math.max(y, q.y1);
    }
  }
  const nooks: MudNook[] = [], floor = beds.filter((b) => b.top === undefined && !b.wood).sort((p, q) => p.w0 - q.w0);
  for (let i = 0; i + 1 < floor.length; i++) {
    const p = floor[i], q = floor[i + 1];
    if (Math.abs(p.w1 - q.w0) > 1 || Math.abs(p.y - q.y) < 40) continue;
    const low = p.y > q.y ? p : q;
    if (low.y - top > 40) nooks.push({ x: p.w1, dir: low === p ? 1 : -1, y: low.y });
  }
  const now = { key, seen, behind, nooks };
  mudBoxed.set(beds, now);
  return now;
}
/** behind the ground: the coming gray where a bank's face leans back over it, and at the water's two ends, its rolling edge with it (it ended in a straight line, with clean
 *  water beside it) */
export function drawMudBehind(ctx: CanvasRenderingContext2D, r: OpenWaterRow, front: number, dir: 1 | -1, time: number, v: WaterView, beds: readonly Bed[], stands: readonly Stand[] = NONE) {
  mudIn(ctx, r, front, dir, time, v, mudBoxes(r, beds, stands).behind);
}
/** the mud's lap: how far it lies over a bank's foot (px), from this far over the bed, and over how much it comes in there */
const LAP_FOOT = MUD_THICK + MUD_SOFT, LAP_MUD = { w: 104, over: 40, top: 30 } as const;
/** (`foot`: how far down the gray its own floor's sand ends, of `h` in all) */
function mudLap(h: number, foot: number, end: number, dir: 1 | -1): HTMLCanvasElement | null {
  sameHour();
  const key = `mudLap${Math.round(h)}|${Math.round(foot)}|${end}|${dir}`, had = baked.get(key), body = pic('mudBody'), sand = pic('sand'), W = WATER_FRAMES.sand.w;
  if (had || !body || !sand || typeof document === 'undefined') return had ?? null;
  const c = document.createElement('canvas'), tall = LAP_MUD.over + LAP_FOOT, g = ((c.width = LAP_MUD.w * DENSITY), (c.height = tall * DENSITY), c.getContext('2d'));
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  // (the sand seen through its foot, as beside it, from the same place; its body over it, the same rows)
  const at = ((dir === 1 ? end : end - LAP_MUD.w) % W + W) % W;
  if (dir === -1) { g.translate(LAP_MUD.w, 0); g.scale(-1, 1); }
  for (const o of [0, W]) g.drawImage(sand, 0, 0, sand.width, sand.height, o - at, LAP_MUD.over - SAND_UP, W, WATER_FRAMES.sand.h);
  if (dir === -1) { g.translate(LAP_MUD.w, 0); g.scale(-1, 1); }
  g.drawImage(body, body.width / 2, (body.height * Math.min(h - tall, foot - MUD_FOOT - LAP_MUD.over)) / h, 8, (body.height * tall) / h, 0, 0, LAP_MUD.w, tall);
  g.globalCompositeOperation = 'destination-in';
  const x = g.createLinearGradient(0, 0, LAP_MUD.w, 0), y = g.createLinearGradient(0, 0, 0, LAP_MUD.top);
  for (const [u, k] of [[0, 1], [0.25, 0.92], [0.5, 0.6], [0.75, 0.2], [1, 0]] as const) x.addColorStop(u, `rgba(0, 0, 0, ${k})`);
  y.addColorStop(0, 'rgba(0, 0, 0, 0)'); y.addColorStop(1, 'rgba(0, 0, 0, 1)');
  g.fillStyle = x; g.fillRect(0, 0, LAP_MUD.w, tall);
  g.fillStyle = y; g.fillRect(0, 0, LAP_MUD.w, tall);
  const z = g.createLinearGradient(0, tall - MUD_SOFT, 0, tall);
  for (const [u, k] of SOFT) z.addColorStop(u, `rgba(0, 0, 0, ${k})`);
  g.fillStyle = z; g.fillRect(0, 0, LAP_MUD.w, tall);
  baked.set(key, c);
  return c;
}
/** bake it with the rest, never in play */
export function warmMudLap(r: OpenWaterRow, beds: readonly Bed[] = []): void { for (const [x, d] of [[r.x0, -1], [r.x1, 1]] as const) mudLap(r.bed + MUD_FOOT - r.y - 3, lapBed(r, beds, d) + MUD_FOOT - r.y - 3, x, d); }
/** the floor under a water's end: the lap lies on that one's sand, not on the water's deepest */
const lapBed = (r: OpenWaterRow, beds: readonly Bed[], dir: 1 | -1): number => (dir < 0 ? beds.find((b) => b.w0 <= r.x0 + 1) : beds.findLast((b) => b.w1 >= r.x1 - 1 && b.top === undefined))?.y ?? r.bed;
/** over the ground, at each end the mud has come to: it lies on over the foot of the bank and thins out. The bed's own earth goes in under the bank's face there, and
 *  it was cut on the mud's upright side (6-1, x 21,424) */
export function drawMudLaps(ctx: CanvasRenderingContext2D, r: OpenWaterRow, past: SandPast, v: WaterView, beds: readonly Bed[] = []) {
  const g = ctx.globalAlpha;
  for (const [x, dir, k] of [[r.x0, -1, 1 - past.l], [r.x1, 1, 1 - past.r]] as const) {
    const bed = lapBed(r, beds, dir), y = bed - LAP_MUD.over;
    if (k <= 0 || x + LAP_MUD.w < v.x0 || x - LAP_MUD.w > v.x1 || y > v.y1 || bed + MUD_FOOT < v.y0 || bed - r.y < LAP_MUD.over * 2) continue;
    const c = mudLap(r.bed + MUD_FOOT - r.y - 3, bed + MUD_FOOT - r.y - 3, x, dir);
    if (!c) continue;
    ctx.save();
    ctx.globalAlpha = g * k;
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.drawImage(c, 0, 0, LAP_MUD.w, LAP_MUD.over + LAP_FOOT);
    ctx.restore();
  }
}
/** the coming gray over what is in it: its body up to `front`; its edge in thin level slices, each breathing out and in a little after the one under it, so a slow roll goes up it,
 *  for the price of the one picture; and billows rolling up off the sand along it; under the waves, over the sand */
export function drawMud(ctx: CanvasRenderingContext2D, r: OpenWaterRow, front: number, dir: 1 | -1, time: number, v: WaterView, beds: readonly Bed[] = NO_BEDS, stands: readonly Stand[] = NONE) {
  const top = r.y + 3, h = r.bed + MUD_FOOT - top, boxes = beds.length ? mudBoxes(r, beds, stands).seen : [{ a: r.x0, b: r.x1, y0: top, y1: top + h }];
  const W = mudIn(ctx, r, front, dir, time, v, boxes);
  if (beds.length) mudNooks(ctx, front, dir, v, mudBoxes(r, beds, stands).nooks, top, h);
  if (!W) return;
  const g = ctx.globalAlpha;
  for (let k = 0; k < BILLOWS; k++) {
    // each rolls up off the sand and forward, swells and thins, then starts again further along
    const z = time * 0.2 + (k * 0.618) % 1, u = z % 1, n = Math.floor(z), q = ((k * 53 + n * 37) % 100) / 100;
    const s = 0.55 + 0.7 * u, x = front + dir * (W * (0.02 + 0.36 * q) + 30 * u), y = r.bed - 24 - h * (0.12 + 0.8 * (1 - q)) * (0.55 * ((k * 29) % 10) / 10 + 0.5 * u);
    if (x < r.x0 + 60 || x > r.x1 - 60 || x < v.x0 - 120 || x > v.x1 + 120 || y < v.y0 - 90 || y > v.y1 + 90) continue;
    ctx.globalAlpha = g * Math.sin(Math.PI * u) * 0.7;
    // (in the open water over its own floor, never on a hill's earth)
    if (!boxes.some((q) => x > q.a && x < q.b && y > q.y0 && y < q.y1 - 40 * s)) continue;
    stamp(ctx, 'mudPuff', k % 3, x, Math.max(top + 46 * s, y), s, dir);
  }
  ctx.globalAlpha = g;
}
const NO_BEDS: readonly Bed[] = [];
/** over a low floor's top where it runs on in under a higher one's face: the gray goes in there with it and thins out (it stopped on the lip's upright line) */
function mudNooks(ctx: CanvasRenderingContext2D, front: number, dir: 1 | -1, v: WaterView, nooks: readonly MudNook[], top: number, h: number): void {
  const b = pic('mudBody'), g = ctx.globalAlpha, one = NOOK.w / NOOK.steps;
  if (!b) return;
  for (const q of nooks) {
    const y0 = q.y - NOOK.over, y1 = q.y + MUD_THICK, come = Math.min(1, ((q.x - front) * -dir) / 60);
    if (come <= 0 || q.x + NOOK.w < v.x0 || q.x - NOOK.w > v.x1 || y0 > v.y1 || y1 + MUD_SOFT < v.y0) continue;
    const f = mudFoot(h, y1 - top);
    for (let n = 0; n < NOOK.steps; n++) {
      const x = q.dir > 0 ? q.x + n * one : q.x - (n + 1) * one;
      ctx.globalAlpha = g * come * (1 - (n + 0.5) / NOOK.steps);
      ctx.drawImage(b, 8, ((y0 - top) / h) * b.height, b.width - 16, ((y1 - y0) / h) * b.height, x, y0, one, y1 - y0);
      if (f) ctx.drawImage(f, 1, 0, f.width - 2, f.height, x, y1, one, MUD_SOFT);
    }
  }
  ctx.globalAlpha = g;
}
/** the gray's own colour from `at` px down it (of `h`), thinning out to nothing over MUD_SOFT px */
function mudFoot(h: number, at: number): HTMLCanvasElement | null {
  sameHour();
  const key = `mudFoot${Math.round(h)}|${Math.round(at)}`, had = baked.get(key), body = pic('mudBody');
  if (had || !body || typeof document === 'undefined') return had ?? null;
  const c = document.createElement('canvas'), g = ((c.width = 8), (c.height = MUD_SOFT * DENSITY), c.getContext('2d'));
  if (!g) return null;
  g.drawImage(body, body.width / 2, (body.height * Math.min(at, h - MUD_SOFT)) / h, 8, (body.height * MUD_SOFT) / h, 0, 0, 8, c.height);
  g.globalCompositeOperation = 'destination-in';
  const y = g.createLinearGradient(0, 0, 0, c.height);
  for (const [u, k] of SOFT) y.addColorStop(u, `rgba(0, 0, 0, ${k})`);
  g.fillStyle = y; g.fillRect(0, 0, 8, c.height);
  baked.set(key, c);
  return c;
}
/** the gray's body, its drowned trees and its rolling edge, in these boxes alone; gives how far its edge reaches ahead, 0 where none of it is in the picture */
function mudIn(ctx: CanvasRenderingContext2D, r: OpenWaterRow, front: number, dir: 1 | -1, time: number, v: WaterView, boxes: readonly MudBox[]): number {
  const top = r.y + 3, h = r.bed + MUD_FOOT - top, b = pic('mudBody'), c = pic('mudEdge');
  // (it starts MUD.edge px outside the water, so none of it is in there then: its tongues grow out as it comes on)
  const W = WATER_FRAMES.mudEdge.w * (0.54 + 0.46 * Math.min(1, Math.abs(front - mudStart(r)) / 420)), e0 = dir > 0 ? front : front - W, e1 = dir > 0 ? front + W : front;
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null, kx = m?.a || 1, ex = m?.e ?? 0, ky = m?.d || 1, ey = m?.f ?? 0;
  // (each box, and each slice, on whole px of the screen: two that lapped by a hair would show as a line)
  const px = (x: number) => (Math.round(x * kx + ex) - ex) / kx, py = (y: number) => (Math.round(y * ky + ey) - ey) / ky;
  let edge = false;
  for (const q of boxes) {
    const a = Math.max(v.x0, px(q.a)), z = Math.min(v.x1, px(q.b)), y0 = Math.max(v.y0, py(q.y0)), y1 = Math.min(v.y1, py(q.y1));
    if (z <= a || y1 <= y0) continue;
    const b0 = dir > 0 ? a : Math.max(a, front), b1 = dir > 0 ? Math.min(z, front) : z;
    if (b1 > b0) {
      if (b) ctx.drawImage(b, 8, ((y0 - top) / h) * b.height, b.width - 16, ((y1 - y0) / h) * b.height, b0, y0, b1 - b0, y1 - y0);
      mudTrees(ctx, front, dir, b0, b1, top, y0, y1);
    }
    const x0 = Math.max(a, e0), x1 = Math.min(z, e1), f = q.soft && q.y1 < v.y1 ? mudFoot(h, q.y1 - top) : null;
    if (f) {
      const g = ctx.globalAlpha, foot = py(q.y1), lay = (l: number, e: number, k: number) => { if (e - l < 0.01) return; ctx.globalAlpha = g * k; ctx.drawImage(f, 1, 0, f.width - 2, f.height, l, foot, e - l, MUD_SOFT); };
      lay(b0, b1, 1);
      // (as far as its lowest tongue there, thinner step by step)
      const u = Math.min(0.999, (q.y1 - top) / h), i = Math.floor(u * ROLL.slices), step = (W * edgeFar(i / ROLL.slices, (i + 1) / ROLL.slices, WATER_FRAMES.mudEdge.w) * 0.85) / SOFT_AHEAD;
      if (x1 > x0) for (let n = 0; n < SOFT_AHEAD; n++) { const p = px(front + dir * step * n), w = px(front + dir * step * (n + 1)); lay(Math.max(a, Math.min(p, w)), Math.min(z, Math.max(p, w)), 1 - (n + 0.7) / SOFT_AHEAD); }
      ctx.globalAlpha = g;
    }
    if (x1 <= x0 || !c) continue;
    edge = true;
    ctx.save();
    ctx.translate(front, 0);
    if (dir < 0) ctx.scale(-1, 1);
    for (let i = 0; i < ROLL.slices; i++) {
      const s0 = py(top + (h * i) / ROLL.slices), s1 = py(top + (h * (i + 1)) / ROLL.slices), l0 = Math.max(s0, y0), l1 = Math.min(s1, y1), u = (i + 0.5) / ROLL.slices;
      if (l1 <= l0) continue;
      const wide = W * (1 + (0.4 + 0.6 * u) * (ROLL.deep * Math.sin(time * ROLL.pace + u * 9) + 0.4 * ROLL.deep * Math.sin(time * ROLL.pace * 1.7 + u * 17)) - ROLL.deep);
      // (cut at the box's two sides)
      const n = Math.max(0, dir > 0 ? a - front : front - z), f = Math.min(wide * edgeFar(i / ROLL.slices, (i + 1) / ROLL.slices, WATER_FRAMES.mudEdge.w), dir > 0 ? z - front : front - a), s = c.width / wide, t = c.height / ROLL.slices;
      if (f > n) ctx.drawImage(c, n * s, t * (i + (l0 - s0) / (s1 - s0)), (f - n) * s, (t * (l1 - l0)) / (s1 - s0), n, l0, f - n, l1 - l0);
    }
    ctx.restore();
  }
  return edge ? W : 0;
}
/** the edge's slow roll: how many level slices, how much of its width each breathes, and how fast (radians a second) */
const ROLL = { slices: 20, deep: 0.075, pace: 0.8 } as const;
/** how many billows roll along the mud's edge */
const BILLOWS = 6;
