/**
 * dreamArt — TWO WORLDS ON ONE TREE, IN PAINT (8-2; blooms.webp, how it is made and whose paint it is: reference/art/w8-blooms/): dreamPiece.ts asks for its things by name, in the world's own px. Awake: one
 * dark old tree in the night wood, pale boughs before it. Asleep: the same tree in lilac, clouds under it, slow stars. It knows no rule and no stage. False while the picture is not in: then the gray look is drawn.
 */
import AT from '../../assets/w8/blooms.json' with { type: 'json' };
import HIM_AT from '../../assets/w8/giant.json' with { type: 'json' };
import MT_AT from '../../assets/w8/mountain.json' with { type: 'json' };
import { trackAtlas } from '../atlasLoader.ts';
import { CarvedSheet } from '../carvedSheet.ts';
import { TAPIR, type Bough } from '../dream.ts';

type G = CanvasRenderingContext2D;
type Part = keyof typeof AT;
type Side = 'awake' | 'dream';
interface View { x: number; y: number; w: number; h: number }
export const DREAM_SHEET = new CarvedSheet<Part>(new URL('../../assets/w8/blooms.webp', import.meta.url).href, AT as unknown as Record<Part, readonly number[]>, 1);
/** the last dream: himself, as big as a hill, and the clouds he lies in (reference/art/w8-blooms/giant.py) */
export const HIM_SHEET = new CarvedSheet<keyof typeof HIM_AT>(new URL('../../assets/w8/giant.webp', import.meta.url).href, HIM_AT as unknown as Record<keyof typeof HIM_AT, readonly number[]>, 1);
/** HE HIMSELF, ASLEEP, AS BIG AS A HILL, painted strand by strand at his full size, the places to stand folds of his own fur (ART-W6: reference/art/w8-mountain/mountain.py); the px in it are from his top left */
export const MOUNTAIN = new CarvedSheet<keyof typeof MT_AT>(new URL('../../assets/w8/mountain.webp', import.meta.url).href, MT_AT as unknown as Record<keyof typeof MT_AT, readonly number[]>, 1);
/** THE MOON COMES UP over the old jungle (reference/art/w8-blooms/moonrise.py): the night is this level's own. `MOON`: how far across the picture it stands */
const MOON = 0.336;
/** THE STARS THAT ARE OUT, by where they stand in that picture (px; moonrise.py measured the open sky). The first is the one 8-1 ends with: it stands alone by the moon as he comes, and `MORE` come out each time he wakes */
const STARS: ReadonlyArray<readonly [number, number]> = [[880, 178], [1040, 47], [313, 120], [518, 59], [1932, 12], [695, 70], [479, 277], [129, 266], [110, 13], [621, 131], [279, 335], [2058, 113], [2024, 305], [974, 126], [18, 290], [209, 57], [544, 190], [797, 107], [20, 53], [338, 11], [411, 121], [879, 92], [343, 213], [1161, 21], [111, 110], [836, 13], [393, 323], [434, 9], [87, 197], [941, 19], [493, 133], [437, 201], [2019, 36], [610, 25], [2126, 220], [187, 323], [2100, 316], [755, 8], [1258, 7]], MORE = 4;
const FAR = new URL('../../assets/backdrops/w8rise-far.webp', import.meta.url).href, MID = new URL('../../assets/backdrops/w8rise-mid.webp', import.meta.url).href;
/** 8-10's sky: the night of World 8 itself, long after that moonrise (`bare`, dream.ts) */
const NIGHT_FAR = new URL('../../assets/backdrops/w8night-far.webp', import.meta.url).href, NIGHT_MID = new URL('../../assets/backdrops/w8night-mid.webp', import.meta.url).href;
const pics = new Map<string, { im: HTMLImageElement; ok: boolean }>();
const pic = (url: string): HTMLImageElement | null => {
  if (typeof Image === 'undefined') return null;
  let p = pics.get(url);
  if (!p) { const n = { im: new Image(), ok: false }; pics.set(url, (p = n)); trackAtlas(n.im, url, () => { n.ok = true; }, () => { pics.delete(url); }, () => { pics.delete(url); }); }
  return p.ok ? p.im : null;
};
const S = DREAM_SHEET, mod = (a: number, b: number) => ((a % b) + b) % b;
/** is it all in? */
/** (all of them for 8-10 too: Dot and his eye are drawn from his two sheets) */
export const painted = (bare = false): boolean => { const a = S.load(), b = pic(bare ? NIGHT_FAR : FAR), c = pic(bare ? NIGHT_MID : MID), d = HIM_SHEET.load(), e = MOUNTAIN.load(); return a && d && e && !!b && !!c; };

/** FROM ONE COLOUR DOWN INTO ANOTHER, made once and stretched: no gradient is made in a frame (tools/perf/limits.json: two at the most) */
const ramps = new Map<string, HTMLCanvasElement>();
function ramp(c: G, from: string, to: string, x: number, y: number, w: number, h: number, /** only from here to here of it (0 to 1) */ a = 0, b = 1) {
  const key = `${from}|${to}`; let q = ramps.get(key);
  if (!q) { q = document.createElement('canvas'); q.width = 2; q.height = 256; const g = q.getContext('2d'); if (g) { const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, from); f.addColorStop(1, to); g.fillStyle = f; g.fillRect(0, 0, 2, 256); } ramps.set(key, q); }
  if (w > 0 && h > 0) c.drawImage(q, 0, a * 256, 2, Math.max(0.5, (b - a) * 256), x, y, w, h);
}
/** a column that meets itself, from `top` on, `w` wide: only what is seen of it */
/** a repeated picture without its outermost rows: they are half see-through, and showed as a gray line across the bark wherever it begins again (dots) */
const RIM = 3;
function run(c: G, n: Part, v: View, x: number, w: number, top: number, low: number, /** see-through: its pieces meet on whole px of the glass, and none lies over the next, or their seam is a line */ thin = false) {
  const p = S.part(n); if (!p) return;
  const h = (p.h * w) / p.w, y0 = Math.max(top, v.y - 50), y1 = Math.min(low, v.y + v.h + 50);
  if (y1 <= y0) return;
  const m = thin && c.getTransform ? c.getTransform() : null, whole = (q: number) => (m && m.d ? (Math.round(q * m.d + m.f) - m.f) / m.d : q);
  for (let y = top + Math.floor((y0 - top) / h) * h; y < y1; y += h) {
    const a = Math.max(y, top), b = Math.min(y + h, low), k = (p.c.height - 2 * RIM) / h;
    if (thin) { const A = whole(a), B = whole(b); c.drawImage(p.c, 0, RIM + (a - y) * k, p.c.width, (b - a) * k, x, A, w, B - A); continue; }
    c.drawImage(p.c, 0, RIM + (a - y) * k, p.c.width, (b - a) * k, x, a, w, b - a + 0.6);
  }
}
/** a strip that goes on along the ground */
function strip(c: G, n: Part, v: View, x: number, w: number, y: number, flip = false) {
  const p = S.part(n); if (!p) return;
  for (let a = x; a < x + w; a += p.w) {
    const b = Math.min(p.w, x + w - a); if (a + b < v.x - 50 || a > v.x + v.w + 50) continue;
    const s = (b / p.w) * p.c.width;
    if (flip) { c.save(); c.translate(0, y); c.scale(1, -1); c.drawImage(p.c, 0, 0, s, p.c.height, a, p.y, b + 0.5, p.h); c.restore(); } else c.drawImage(p.c, 0, 0, s, p.c.height, a, y + p.y, b + 0.5, p.h);
  }
}
/** a bank of cloud across the whole picture, its foot run out into `near` */
function bank(c: G, v: View, n: Part, x0: number, y: number, near: string) {
  const p = S.part(n); if (!p) return;
  const at = y + p.h * 0.72;
  for (let x = v.x - 40 - mod(v.x - 40 - x0, p.w); x < v.x + v.w + 40; x += p.w) c.drawImage(p.c, x, y, p.w + 1, p.h);
  if (at > v.y + v.h + 40) return;
  ramp(c, `rgba(${near}, 0)`, `rgb(${near})`, v.x - 40, at, v.w + 80, p.h * 0.28); const foot = v.y + v.h + 40 - y - p.h; if (foot > 0) { c.fillStyle = `rgb(${near})`; c.fillRect(v.x - 40, y + p.h - 0.5, v.w + 80, foot + 0.5); }
}
/** behind everything. `ground`: where the forest's floor is, so that the wood sinks away as he climbs */
export function sky(c: G, v: View, t: number, side: Side, ground: number, /** how often he has woken, and how long ago the last time (s) */ woken = 0, since = 9, bare = false) {
  if (side === 'dream') {
    ramp(c, '#5c4aa0', '#b08ed6', v.x - 40, v.y - 40, v.w + 80, v.h + 80);
    for (let k = 0; k < 8; k++) S.put(c, 'star', v.x + mod(k * 0.37 * v.w + 90 - v.x * 0.1 + t * 3, v.w + 120) - 60, v.y + mod(50 + k * 137 + k * k * 29 - v.y * 0.08, v.h * 0.62), false, 0.42 + 0.2 * (k % 3) + 0.05 * Math.sin(t * 0.9 + k * 1.7), 0.66 + 0.24 * Math.sin(t * 0.7 + k * 2.1));
    bank(c, v, 'cloud0', v.x * 0.84 + 300 - t * 4, v.y + v.h * 0.55, '176, 152, 226');
    bank(c, v, 'cloud1', v.x * 0.72 - 900 + t * 5, v.y + v.h * 0.68, '208, 190, 244');
    return;
  }
  const f = pic(bare ? NIGHT_FAR : FAR), m = pic(bare ? NIGHT_MID : MID); if (!f || !m) return;
  if (bare) { const k = Math.max((v.h * 1.06) / f.height, 0.55), w = f.width * k; for (let x = v.x - 40 - mod(v.x * 0.08 + w * 0.2, w); x < v.x + v.w + 40; x += w) c.drawImage(f, x, v.y - 20, w + 1, f.height * k); } else {
  // (so wide that there is never a second moon in the picture; and as the level begins the one there is stands before him, both ways up: ART-W6)
  const k = Math.max((v.h * 1.06) / f.height, v.w / 0.84 / f.width), w = f.width * k; for (let x = v.x - 40 - mod(v.x * 0.06 + w * MOON - v.w * 0.6 - 40, w); x < v.x + v.w + 40; x += w) {
    c.drawImage(f, x, v.y - 20, w + 1, f.height * k);
    for (let i = Math.min(STARS.length, 1 + woken * MORE) - 1; i >= 0; i--) {
      const X = x + STARS[i][0] * k; if (X < v.x - 40 || X > v.x + v.w + 40) continue;
      // (one after the other, as he looks up; each comes a little too big)
      const own = i > (woken - 1) * MORE && i > 0 ? Math.max(0, Math.min(1, (since - 0.5 - ((i - 1) % MORE) * 0.35) / 0.5)) : 1; if (own <= 0) continue;
      const big = i ? 0.3 + 0.13 * ((i * 7) % 3) : 0.8; S.put(c, 'star', X, v.y - 20 + STARS[i][1] * k, false, big * (own + 0.5 * Math.sin(own * Math.PI)) * (1 + 0.07 * Math.sin(t * 1.3 + i * 2.1)), (i ? 0.72 + 0.2 * Math.sin(t * 0.8 + i * 1.9) : 1) * own);
    }
  } }
  // (the wood in between sinks away as he climbs)
  const j = Math.min(0.62, (v.h * 0.85) / m.height), mw = m.width * j, mh = m.height * j, y = v.y + v.h - mh + 30 + Math.max(0, ground - v.y - v.h) * 0.16;
  if (y < v.y + v.h) for (let x = v.x - 40 - mod(v.x * 0.2, mw); x < v.x + v.w + 40; x += mw) c.drawImage(m, 0, 4, m.width, m.height - 4, x, y, mw + 1, mh);
}
/** the tree, behind; asleep it goes down into a cloud */
export function tree(c: G, v: View, q: readonly [number, number, number, number], side: Side, /** far behind, so that what he stands on stands out before it */ far = false) {
  if (far && side === 'dream') { const was = c.globalAlpha; c.globalAlpha = was * 0.42; if (q[0] < v.x + v.w + 40 && q[0] + q[2] > v.x - 40) run(c, 'treeD', v, q[0], q[2], q[1], q[1] + q[3], true); c.globalAlpha = was; return; }
  if (q[0] < v.x + v.w + 40 && q[0] + q[2] > v.x - 40) run(c, side === 'dream' ? 'treeD' : 'treeA', v, q[0], q[2], q[1], q[1] + q[3]);
}
export const cloudBefore = (c: G, v: View, t: number) => bank(c, v, 'cloud2', v.x * 0.5 + 500 - t * 7, v.y + v.h * 0.79, '250, 236, 255');

/** how far down each thick piece's sides are seen: a neighbour as high as it, or higher, hides one */
const sides = new WeakMap<Bough, readonly [number, number]>();
function seenSides(q: Bough, all: readonly Bough[]): readonly [number, number] {
  let s = sides.get(q); if (s) return s;
  const low = q[1] + q[3]!, by = (x: number, right: boolean) => { let y = low; for (const o of all) if (o !== q && o[3] !== undefined && Math.abs((right ? o[0] : o[0] + o[2]) - x) < 4 && o[1] < y && o[1] + o[3] > q[1] + 40) y = Math.max(q[1], o[1]); return y; };
  sides.set(q, (s = [by(q[0], false), by(q[0] + q[2], true)])); return s;
}
const deepWood: { c: HTMLCanvasElement | null; of: HTMLCanvasElement | null } = { c: null, of: null }, DEEP = 420, NIGHT = 'rgba(5, 9, 26, 0.84)';
function tiles(c: G, pic: HTMLCanvasElement, pw: number, ph: number, x0: number, x1: number, y0: number, y1: number) {
  const k = pic.width / pw;
  for (let ty = Math.floor(y0 / ph) * ph; ty < y1; ty += ph) for (let tx = Math.floor(x0 / pw) * pw; tx < x1; tx += pw) {
    const u0 = Math.max(tx, x0), u1 = Math.min(tx + pw, x1), w0 = Math.max(ty, y0), w1 = Math.min(ty + ph, y1);
    c.drawImage(pic, (u0 - tx) * k, (w0 - ty) * k, (u1 - u0) * k, (w1 - w0) * k, u0, w0, u1 - u0 + 0.5, w1 - w0 + 0.5);
  }
}
/** the old giants' wood: deeper down it is darker, till it is all night (that wood is made once, and laid as it is) */
function wood(c: G, v: View, xa: number, xb: number, ya: number, yb: number, top: number) {
  const p = S.part('wall'), x0 = Math.max(xa, v.x - 40), x1 = Math.min(xb, v.x + v.w + 40), y0 = Math.max(ya, v.y - 40), y1 = Math.min(yb, v.y + v.h + 40); if (!p || x1 <= x0 || y1 <= y0) return;
  if (deepWood.of !== p.c) { const q = document.createElement('canvas'); q.width = p.c.width; q.height = p.c.height; const g = q.getContext('2d'); if (g) { g.drawImage(p.c, 0, 0); g.fillStyle = NIGHT; g.fillRect(0, 0, q.width, q.height); } deepWood.c = q; deepWood.of = p.c; }
  const m = Math.min(y1, Math.max(y0, top + DEEP));
  if (deepWood.c && y1 > m) tiles(c, deepWood.c, p.w, p.h, x0, x1, m, y1);
  if (m > y0) { tiles(c, p.c, p.w, p.h, x0, x1, y0, m); ramp(c, 'rgba(5, 9, 26, 0.12)', NIGHT, x0, y0, x1 - x0, m - y0 + 0.5, (y0 - top) / DEEP, (m - top) / DEEP); }
}
/** the edge of the other world as it grows: light, and no line drawn with a compass */
export function rim(c: G, x: number, y: number, r: number) {
  // (many thin breaths of light, one over the other)
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); for (let k = 9; k >= 0; k--) { c.lineWidth = 3 + 0.55 * k * k; c.strokeStyle = `rgba(255, 240, 206, ${k ? 0.05 + 0.006 * (9 - k) : 0.75})`; c.stroke(); }
}
/** a painted side, down to where a neighbour begins to hide it: there it goes out, and is not cut off (its last bit is laid once, with its fade, and kept) */
const EDGE = 15;
const ends = new WeakMap<Bough, Partial<Record<'left' | 'right', HTMLCanvasElement>>>();
function flank(c: G, n: 'left' | 'right', v: View, q: Bough, x: number, top: number, low: number, out: boolean) {
  if (!out) { run(c, n, v, x, 158, top, low); return; }
  const h = Math.min(170, low - top), at = low - h; run(c, n, v, x, 158, top, at);
  if (at > v.y + v.h + 40 || low < v.y - 40) return;
  let e = ends.get(q); if (!e) ends.set(q, (e = {}));
  let k = e[n];
  if (!k) {
    k = document.createElement('canvas'); k.width = 190; k.height = Math.ceil(h * 1.2); const g = k.getContext('2d'); if (!g) return;
    g.scale(1.2, 1.2); g.translate(0, -at); run(g, n, { x: 0, y: at, w: 158, h }, 0, 158, top, low); g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, at, 0, low); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0, 0, 0, 0)'); g.fillStyle = f; g.fillRect(0, at, 160, h + 2);
    // (its outermost bit stands over the sky, with no wood behind it: that goes down to the end)
    g.globalCompositeOperation = 'source-over'; g.beginPath(); g.rect(n === 'left' ? 0 : 158 - EDGE, at, EDGE, h); g.clip(); run(g, n, { x: 0, y: at, w: 158, h }, 0, 158, top, low); e[n] = k;
  }
  c.drawImage(k, x, at, 158, h);
}
/** whatever is thick: a stump, a trunk, or an old giant, its moon side lit and the rest gone into the dark */
export function thick(c: G, v: View, q: Bough, all: readonly Bough[], side: Side, clear = false) {
  const [x, y, w] = q, h = q[3]!, low = y + h, D = side === 'dream';
  if (h < 40) { slices(c, D ? 'boughD' : 'boughA', x, y, w, D && clear); return; } // (a bough one cannot hop up through is a bough: 8-10's second round)
  if (w <= 330) run(c, D ? 'stumpD' : 'stumpA', v, x - 4, w + 8, y, low);
  else {
    const [l, r] = seenSides(q, all);
    // (where a side is seen its painted edge stands out a little past the wood; below that the wood goes to the end)
    wood(c, v, x + (l > y ? 10 : 0), x + w - (r > y ? 10 : 0), y, low, y); if (l > y && l < low) wood(c, v, x, x + 10, l, low, y); if (r > y && r < low) wood(c, v, x + w - 10, x + w, r, low, y);
    if (l > y) flank(c, 'left', v, q, x - 4, y, l, l < low); if (r > y) flank(c, 'right', v, q, x + w - 154, y, r, r < low);
  }
  strip(c, D ? 'mossD' : 'mossA', v, x - 4, w + 8, y);
  if (low < v.y + v.h + 40) { const n = D ? '60, 44, 120' : '4, 7, 22'; ramp(c, `rgba(${n}, 0)`, `rgba(${n}, ${D ? 0.5 : 0.75})`, x + 1, low - 130, w - 2, 130); strip(c, D ? 'mossD' : 'mossA', v, x - 4, w + 8, low - 12, true); }
}
let clearBough: { of: HTMLCanvasElement; c: HTMLCanvasElement } | null = null;
/** the dream's bough, its top as bright as snow in the moon and its foot in shade (made once): over a pale tree the edge he stands on is the first thing seen (the lead, 12-25) */
function lit(p: { c: HTMLCanvasElement }): HTMLCanvasElement {
  if (clearBough?.of === p.c) return clearBough.c;
  const q = document.createElement('canvas'); q.width = p.c.width; q.height = p.c.height; const g = q.getContext('2d'); if (!g) return p.c;
  g.drawImage(p.c, 0, 0); g.globalCompositeOperation = 'source-atop'; const f = g.createLinearGradient(0, 0, 0, q.height);
  for (const [at, rgba] of [[0, 'rgba(255,250,255,0.35)'], [0.3, 'rgba(255,252,255,0.8)'], [0.41, 'rgba(255,250,255,0.55)'], [0.44, 'rgba(52,34,110,0.42)'], [0.72, 'rgba(44,26,98,0.7)'], [1, 'rgba(44,26,98,0.55)']] as const) f.addColorStop(at, rgba);
  g.fillStyle = f; g.fillRect(0, 0, q.width, q.height); clearBough = { of: p.c, c: q }; return q;
}
function slices(c: G, n: Part, x: number, y: number, w: number, clear = false) {
  const p0 = S.part(n); if (!p0) return; const p = clear ? { ...p0, c: lit(p0) } : p0;
  const E = 0.24, W = w + 18, X = x - 9, e = Math.min(p.w * E, W * 0.46), sw = p.c.width, sh = p.c.height;
  c.drawImage(p.c, 0, 0, sw * E, sh, X, y + p.y, e, p.h); 
  // (its middle as often as it takes: a long bough is a longer bough, and not one pulled long. Every other one is turned about, so its ends meet: a straight cut showed at each join, READ-2, 12-26)
  const mid = W - 2 * e, n0 = Math.max(1, Math.round(mid / (p.w * (1 - 2 * E)))), n1 = n0 % 2 ? n0 : mid / (p.w * (1 - 2 * E)) > n0 ? n0 + 1 : n0 - 1, step = mid / n1;
  for (let k = 0; k < n1; k++) { const x0 = X + e + k * step; if (k % 2 === 0) { c.drawImage(p.c, sw * E, 0, sw * (1 - 2 * E), sh, x0 - 0.3, y + p.y, step + 0.6, p.h); continue; } c.save(); c.translate(x0 + step, 0); c.scale(-1, 1); c.drawImage(p.c, sw * E, 0, sw * (1 - 2 * E), sh, -0.3, y + p.y, step + 0.6, p.h); c.restore(); }
  c.drawImage(p.c, sw * (1 - E), 0, sw * E, sh, X + W - e, y + p.y, e, p.h);
}
/** a bough, and its shade on the tree behind it */
export function bough(c: G, q: Bough, trees: ReadonlyArray<readonly [number, number, number, number]>, side: Side, clear = false) {
  const D = side === 'dream', s = S.part(D ? 'shadeD' : 'shadeA');
  if (s) for (const o of trees) { const a = Math.max(q[0] - 30, o[0]), b = Math.min(q[0] + q[2] + 30, o[0] + o[2]); if (b > a && q[1] > o[1] && q[1] < o[1] + o[3]) { const k = s.c.width / (q[2] + 60); c.drawImage(s.c, (a - q[0] + 30) * k, 0, (b - a) * k, s.c.height, a, q[1] + 10, b - a, 84); } }
  slices(c, D ? 'boughD' : 'boughA', q[0], q[1], q[2], D && clear);
}
/** NOT YET: the next one of the other side that he can reach, a breath of it, its own painted outline */
export function faint(c: G, q: Bough, seenFrom: Side, a: number) {
  const n = seenFrom === 'awake' ? 'faintA' : 'faintD', p = S.part(n), was = c.globalAlpha; if (!p) return;
  // (put together once, whole, and then drawn at once: thin paint over thin paint showed as a line at every join. The last few are kept)
  const id = `${n}${q[2]}`, k = p.c.width / p.w, w = Math.ceil((q[2] + 18) * k); let o = LONG.get(id);
  if (!o) { o = document.createElement('canvas'); o.width = w; o.height = p.c.height; const g = o.getContext('2d')!, e = Math.min(Math.round(p.c.width * 0.24), w >> 1), m = p.c.width - 2 * e, mid = w - 2 * e, n0 = Math.max(1, Math.round(mid / m)), n1 = n0 % 2 ? n0 : n0 + 1;
    g.drawImage(p.c, 0, 0, e, o.height, 0, 0, e, o.height); g.drawImage(p.c, p.c.width - e, 0, e, o.height, w - e, 0, e, o.height);
    for (let t = 0; t < n1; t++) { const x0 = e + Math.round((t * mid) / n1), x1 = e + Math.round(((t + 1) * mid) / n1); g.save(); if (t % 2) { g.translate(x0 + x1, 0); g.scale(-1, 1); } g.drawImage(p.c, e, 0, m, o.height, x0, 0, x1 - x0, o.height); g.restore(); }
    if (LONG.size >= 6) LONG.delete(LONG.keys().next().value!); LONG.set(id, o); }
  c.globalAlpha = was * a; c.drawImage(o, q[0] - 9, q[1] + p.y, w / k, p.h); c.globalAlpha = was;
}
const LONG = new Map<string, HTMLCanvasElement>();

/** its stem: dusky violet, or pale lilac: not green, or somebody climbs it. It hangs from high up, so it goes out over the top of the picture (`top`), or up into the rock over it. Its bends stand still in the world: the picture
 *  climbs with him, and it does not swim. `bx`: where his thumb leans it to; `a`: how much of it is seen; `tx`: where it comes from, if another flower hangs on it higher up: one stem, and not two side by side */
export function stem(c: G, x: number, y: number, bx: number, side: Side, top: number, a: number, tx = x) {
  const D = side === 'dream', h = y - 16 - top, at = (u: number) => x + (tx - x) * (u / h) + 6 * Math.sin(u / 62) * Math.min(1, u / 120, tx === x ? 1 : (h - u) / 60) + (bx - x) * Math.max(0, 1 - u / 284) ** 2; if (h <= 0 || a <= 0.01) return;
  const was = c.globalAlpha; c.globalAlpha = was * a; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, rgb] of [[9, D ? '120, 100, 176' : '34, 26, 62'], [4.5, D ? '214, 200, 246' : '116, 92, 156']] as const) { c.strokeStyle = `rgb(${rgb})`; c.lineWidth = w; c.beginPath(); c.moveTo(at(0), y - 16); for (let u = 22; u < h; u += 22) c.lineTo(at(u), y - 16 - u); c.lineTo(at(h), top); c.stroke(); }
  c.globalAlpha = was;
}
/** `o`: how wide it stands, 0 a bud; `big`: he hangs in it */
let paleBud: { of: HTMLCanvasElement; c: HTMLCanvasElement } | null = null;
/** a bud in the moon: a shade lighter than the trees behind it (made once) */
function budInMoon(c: G, x: number, y: number) {
  const p = S.part('bud'); if (!p) return;
  if (paleBud?.of !== p.c) { const q = document.createElement('canvas'); q.width = p.c.width; q.height = p.c.height; const g = q.getContext('2d'); if (!g) return; g.drawImage(p.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255, 226, 244, 0.5)'; g.fillRect(0, 0, q.width, q.height); paleBud = { of: p.c, c: q }; }
  c.drawImage(paleBud.c, x + p.x, y + p.y, p.w, p.h);
}
export function flower(c: G, x: number, y: number, o: number, big: boolean, warm: number, t: number, moon = false) {
  S.put(c, warm > 0 ? 'warm' : 'halo', x, y + (big ? 60 : 14), false, big ? 1.5 + 0.5 * warm : 0.62 + 0.05 * Math.sin(t * 1.7), big ? 1 : 0.75);
  if (o <= 0.02) { if (moon) { S.put(c, 'halo', x, y + 14, false, 0.5, 0.6); budInMoon(c, x, y); } else S.put(c, 'bud', x, y, false, 1); return; }
  c.save(); c.imageSmoothingQuality = 'high'; /* (its fine outline, small: a lean level draws the big soft things with less) */ c.translate(x, y - 40); c.scale(0.36 + 0.64 * o, 0.7 + 0.3 * o); S.put(c, 'open', 0, 40, false, 1); c.restore();
}
export const mango = (c: G, x: number, y: number, side: Side, n: number, t: number, top: number) => {
  c.lineWidth = 4.5; c.lineCap = 'round'; c.strokeStyle = side === 'dream' ? 'rgba(214, 200, 246, 0.9)' : 'rgba(150, 126, 176, 0.4)'; c.beginPath(); c.moveTo(x + 2, y - 30); for (let u = 22; u < y - 30 - top; u += 22) c.lineTo(x + 2 + 7 * Math.sin(u / 62), y - 30 - u); c.lineTo(x + 2 + 7 * Math.sin((y - 30 - top) / 62), top); c.stroke();
  S.put(c, side === 'dream' ? 'mango' : 'mangoA', x + n * 3, y + (side === 'dream' ? 2 * Math.sin(t * 1.4) : 0), false, 0.9);
};
export const gate = (c: G, x: number, y: number, a: number) => S.put(c, 'gate', x, y, false, 1, a);
/** who lives on the old giant beside the tree: somebody asleep in a knothole, and a line of small pale flowers. Never in the way */
export function nook(c: G, x: number, y: number, t: number) {
  S.put(c, 'knot', x, y);
  c.lineCap = 'round'; c.strokeStyle = 'rgba(178, 196, 236, 0.8)'; c.lineWidth = 3; const b = 1.5 * Math.sin(t * 0.8); c.beginPath(); c.arc(x + 1, y - 9 + b, 11, 0.25, Math.PI - 0.25); c.stroke();
  c.lineWidth = 2; for (const d of [-0.55, 0, 0.55]) { const a = Math.PI / 2 + d; c.beginPath(); c.moveTo(x + 1 + Math.cos(a) * 12, y - 9 + b + Math.sin(a) * 12); c.lineTo(x + 1 + Math.cos(a) * 16, y - 9 + b + Math.sin(a) * 16); c.stroke(); }
  for (const [k, [dx, dy]] of ([[-46, 92], [-20, 104], [8, 98], [34, 110], [62, 104], [84, 116]] as const).entries()) S.put(c, 'pale', x + dx, y + dy, k % 2 === 1, 0.8 + 0.12 * (k % 3));
}

export interface TapirLook { x: number; y: number; face: 1 | -1; /** in which world */ side: Side; t: number; /** curled up so far; and rolled so far (0 to 1); which way it lies after */ curl: number; roll: number; next: 1 | -1; poked: number; warn: number; peeps: boolean; does: 'swims' | 'nose-up' | 'eats' | 'licks' }
export function tapir(c: G, q: TapirLook) {
  c.save(); c.imageSmoothingQuality = 'high'; c.translate(q.x, q.y);
  const L = q.face < 0;
  if (q.side === 'dream') { c.translate(0, 7 * Math.sin(q.t * 3)); S.put(c, q.does === 'swims' ? (`swims-${1 + (Math.floor(q.t * 5) % 4)}` as Part) : q.does, 0, 0, L); c.restore(); return; }
  if (q.curl > 0.7 || q.roll > 0) {
    // (the ball turns, and its light stays where the moon is. Half way its face is under it: there it is turned round, if it is to lie the other way)
    const same = q.next === q.face, u = q.roll, late = !same && u > 0.5, a = (same ? u * 360 : late ? -132 * (1 - u) : 132 * u) * (Math.PI / 180) * q.face, k = 1 - 0.05 * Math.max(0, 1 - Math.min(u, 1 - u) * 8);
    c.translate(0, -TAPIR.ball * k); c.scale(1 / k, k); c.save(); c.rotate(a); S.put(c, 'ball', 0, 0, late ? !L : L); c.restore(); S.put(c, 'ball-light', 0, 0); c.restore(); return;
  }
  if (q.curl > 0.3) { S.put(c, 'curling', 0, 0, L); c.restore(); return; }
  const s = q.poked < 0.5 ? 1 - 0.06 * Math.sin(q.poked * 25) : 1 + 0.012 * Math.sin(q.t * 1.6);
  if (q.warn) c.rotate(0.03 * q.warn * Math.sin(q.t * 38)); c.scale(1, s); S.put(c, q.peeps ? 'one-eye' : 'asleep', L ? 8 : -8, 0, L); /* (8 px to his tail: who stands at that end of his back stands on it, and not over its slope) */ c.restore();
}

/** HIMSELF, ASLEEP, AS BIG AS A HILL, in the clouds. `rise`: how far the place at y (his drawing's own px) has gone up with his breath */
export function himself(c: G, v: View, t: number, H: { x: number; y: number; k: number }, floor: number, tall: number, rise: (y: number) => number): boolean {
  if (!HIM_SHEET.load() || !MOUNTAIN.load()) return false;
  const b = HIM_SHEET.part('bankB'), h = MOUNTAIN.part('him'), m = HIM_SHEET.part('moss'); if (!b || !h || !m) return false;
  ramp(c, '#4d9187', '#cde4b2', v.x - 40, v.y - 40, v.w + 80, v.h + 80);
  if (S.load()) for (let k = 0; k < 6; k++) S.put(c, 'star', v.x + mod(k * 0.39 * v.w + 120 - v.x * 0.06 + t * 3, v.w + 120) - 60, v.y + mod(40 + k * 97 - v.y * 0.05, v.h * 0.5), false, 0.4 + 0.16 * (k % 3), 0.4 + 0.2 * Math.sin(t * 0.8 + k * 2.1));
  for (let x = v.x - 40 - mod(v.x * 0.6 - 200 + t * 4, b.w), y = floor - 250; x < v.x + v.w + 40; x += b.w) c.drawImage(b.c, x, y, b.w + 1, b.h);
  c.fillStyle = 'rgb(206, 232, 196)'; c.fillRect(v.x - 40, floor + 60, v.w + 80, Math.max(0, v.y + v.h - floor));
  // (in bands, each as high as his breath has it there, and his side a little wider with it)
  const T = 6; for (let y = 0; y < tall; y += T) {
    const n = Math.min(T, tall - y), a = H.y + y * H.k - rise(y), z = H.y + (y + n) * H.k - rise(y + n), w = 1 + rise(y) * 0.0012; if (z < v.y - 40 || a > v.y + v.h + 40) continue;
    c.drawImage(h.c, 0, (y / tall) * h.c.height, h.c.width, (n / tall) * h.c.height, H.x - (h.w * (w - 1)) / 2, a, h.w * w, z - a + 1);
  }
  // the ground, and the cloud before him: where the page he came from ended, his foot and his belly go down into it
  ramp(c, '#7fb08c', '#4f8876', v.x - 40, floor, v.w + 80, 700); for (let x = Math.floor((v.x - 40) / m.w) * m.w; x < v.x + v.w + 40; x += m.w) c.drawImage(m.c, x, floor + m.y, m.w + 0.6, m.h);
  // (and under the ground the clouds again: upright there was nothing but flat green down there, READ-2, 12-26)
  const q = v.y + v.h > floor + 60 ? MOUNTAIN.part('cloud') : undefined;
  if (q) { for (let k = 0; k < 4; k++) { const y = floor + 34 + 120 * k, step = q.w * 0.8; if (y > v.y + v.h) break; for (let x = v.x - 40 - mod(v.x - k * 0.47 * q.w, step) - step; x < v.x + v.w + 40; x += step) c.drawImage(q.c, x, y, q.w, q.h); } ramp(c, 'rgba(79, 136, 118, 0)', 'rgba(79, 136, 118, 0.75)', v.x - 40, floor + 90, v.w + 80, 460); }
  MOUNTAIN.put(c, 'cloud', H.x, H.y);
  return true;
}
/** a place on him where a foot holds: a soft roll of his own fur, light on top; or of the cloud. Never a row of points: those are thorns */
export function roll(c: G, x: number, y: number, w: number, of: 'fur' | 'cloud') {
  const n = Math.max(3, Math.round(w / 52)), u = w / n, d = of === 'fur' ? 24 : 30;
  c.beginPath(); c.moveTo(x, y + 9); c.quadraticCurveTo(x + 2, y, x + 14, y); c.lineTo(x + w - 14, y); c.quadraticCurveTo(x + w - 2, y, x + w, y + 9);
  for (let k = 0; k < n; k++) { const a = x + w - k * u; c.quadraticCurveTo(a + 1, y + d + 4 * ((k * 7) % 3), a - u / 2, y + d - 2 + 4 * ((k * 5) % 3)); c.quadraticCurveTo(a - u - 1, y + d + 3, a - u, y + 9); }
  c.closePath(); c.fillStyle = of === 'fur' ? '#c98d54' : '#f7faea'; c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = of === 'fur' ? '#5c341e' : 'rgba(96, 142, 120, 0.75)'; c.stroke();
  c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = of === 'fur' ? '#f3cf9c' : '#ffffff'; c.beginPath(); c.moveTo(x + 14, y + 5); c.lineTo(x + w - 14, y + 5); c.stroke();
}

/** the last sleeper on his stem (ART-W6): the bubble at his nose grows and shrinks; or he is awake, and glad */
/** the tuft by his eye, that twitches; `turn`: how far (radians), about its middle */
export function tuft(c: G, H: { x: number; y: number }, up: number, turn: number) { const p = MOUNTAIN.part('tuft'); if (!p) return; const mx = H.x + p.x + p.w / 2, my = H.y + p.y + 20 - up; c.save(); c.translate(mx, my); c.rotate(turn); c.drawImage(p.c, -p.w / 2, -20, p.w, p.h); c.restore(); }
/** his eye, `o` of the way open (0 to 1), under his lid, `up` px higher than it lies; `black`: how far the black in it has grown (px) */
export function eyeOfHim(c: G, H: { x: number; y: number }, breath: number, o: number, up: number, shake: number, black: number, ex: number, ey: number) {
  if (o > 0) { const was = c.globalAlpha; MOUNTAIN.put(c, 'eyeHalf', H.x, H.y - breath); c.globalAlpha = was * Math.max(0, Math.min(1, (o - 0.45) / 0.35)); MOUNTAIN.put(c, 'eye', H.x, H.y - breath); c.globalAlpha = was; }
  if (black > 0) { c.fillStyle = '#17120f'; c.beginPath(); c.arc(ex, ey, 30 + black, 0, Math.PI * 2); c.fill(); }
  MOUNTAIN.put(c, o > 0.6 ? 'lidUp' : 'lid', H.x + shake, H.y - up); // (open, its lashes stand up and its foot is bowed: the look is warm)
}
export const beetle = (c: G, x: number, y: number, t: number, up: boolean) => HIM_SHEET.put(c, up ? 'beetleUp' : t % 2 < 1 ? 'beetle1' : 'beetle2', x, y);
/** THE OLD TREE BEHIND THE DOOR, and in its fork somebody big and soft (ART-W6; 8-3 is about him). He is there from the start, asleep: one more crown. `s`: how long ago he heard somebody (s), `long`: he looks so long in all */
export function who(c: G, x: number, ground: number, s: number, long: number) {
  const u = Math.min(s, long - s), k = u <= 0 ? 0 : u < 0.2 ? 1 : u < 0.42 ? 2 : 3;
  HIM_SHEET.put(c, 'who', x, ground); HIM_SHEET.put(c, (['eyes0', 'eyes1', 'eyes2', 'eyes3'] as const)[k], x, ground);
}
/** DOT on her bough, a feather of her tail gone: wings folded, or her beak wide open */
export const dot = (c: G, x: number, y: number, yawns: boolean) => HIM_SHEET.put(c, yawns ? 'dot_yawn' : 'dot_shut', x, y);
/** the firefly there is to find; found, it flies along by him, smaller */
export function firefly(c: G, x: number, y: number, t: number, small: boolean) {
  S.put(c, 'warm', x, y, false, (small ? 0.42 : 0.72) + 0.06 * Math.sin(t * 3.1), 0.8 + 0.2 * Math.sin(t * 2.3));
  c.save(); c.translate(x, y); c.rotate(0.18 * Math.sin(t * 2.1)); c.scale((small ? 0.62 : 1) * (0.8 + 0.2 * Math.abs(Math.sin(t * 16))), small ? 0.62 : 1); HIM_SHEET.put(c, 'firefly', 0, 0); c.restore();
}
