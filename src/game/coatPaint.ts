/**
 * coatPaint: 9-6's CATS AND MUD IN PAINT (ART-W6, 12-29; reference/art/w9-coat: cats.py, things.py, pack.py). 9-2's ocelot and her family, too hot. coatArt.ts asks here first; in gray, and till the sheet is in,
 * it draws its own plain ones. A cat is a body, a face laid on it (so the same body can be sad or glad, and the face breathes by itself) and at times an arm.
 */
import { trackAtlas } from './atlasLoader.ts';
import { COAT_DOTS, COAT_PAINT } from './coatPaintData.ts';
import { COAT, HELP, HUNTER, bedOf, type HunterRow, type HunterRun } from './mudCoat.ts';
import { drawShadeW9, inW9 } from './w9Paint.ts';

type G = CanvasRenderingContext2D;
type Name = keyof typeof COAT_PAINT;
let im: HTMLImageElement | null = null, here = false;
function load(): boolean { if (!im && typeof Image !== 'undefined') { const i = (im = new Image()); trackAtlas(i, new URL('../assets/w9/w9-coat.webp', import.meta.url).href, () => { here = true; }, () => { im = null; }, () => { im = null; here = false; }); } return here; }
/** the stage is painted, and the sheet is in */
export const coatPainted = (): boolean => inW9('ground') && load();
/** a picture with its own 0, 0 at x, y; of it only `du` from `u` on (px of the world) */
function stamp(g: G, n: Name, x: number, y: number, u = 0, du?: number): void { const [sx, sy, sw, sh, ax, ay] = COAT_PAINT[n], w = du ?? sw / COAT_DOTS - u; g.drawImage(im!, sx + u * COAT_DOTS, sy, w * COAT_DOTS, sh, x - ax + u, y - ay, w, sh / COAT_DOTS); }
/** a big one, a small one, against 9-2's (a small one's head is a little large for him) */
const SIZE = { big: 1.1, small: 0.66 } as const, HEAD = { big: 1, small: 1.1 } as const;
type Who = keyof typeof SIZE;
interface Cat { body: Name; face?: Name; /** the middle of the face, from his feet */ at?: readonly [number, number]; turn?: number; sx?: number; sy?: number; /** laid over the face: a picture, where, turned */ over?: ReadonlyArray<readonly [Name, number, number, number, number?]>; under?: ReadonlyArray<readonly [Name, number, number, number, number?]> }
function cat(g: G, who: Who, x: number, y: number, d: number, c: Cat): void {
  const k = SIZE[who]; g.save(); g.translate(x, y); g.scale(d * k * (c.sx ?? 1), k * (c.sy ?? 1));
  const bits = (q: Cat['over']) => { for (const [n, bx, by, r, f = 1] of q ?? []) { g.save(); g.translate(bx, by); g.scale(f, 1); if (r) g.rotate(r); stamp(g, n, 0, 0); g.restore(); } };
  bits(c.under); stamp(g, c.body, 0, 0);
  if (c.face) { const [hx, hy] = c.at ?? [12, -80]; g.save(); g.translate(hx, hy); if (c.turn) g.rotate(c.turn); g.scale(HEAD[who], HEAD[who]); stamp(g, c.face, 0, 0); g.restore(); }
  bits(c.over); g.restore();
}
/** a lying strip along a curve (a, b, c: its two ends and what bends it), from `v0` px of the strip on; so many bits; `whole`: the strip is drawn out over the curve, else it repeats. Gives the way it went */
function along(g: G, n: Name, a: readonly [number, number], b: readonly [number, number], c: readonly [number, number], bits: number, wide: number, whole: boolean, v0 = 0): number {
  const [, , sw, , ax] = COAT_PAINT[n], long = sw / COAT_DOTS, p = (u: number): [number, number] => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]]; let v = v0;
  for (let i = 0; i < bits; i++) {
    const [x0, y0] = p(i / bits), [x1, y1] = p((i + 1) / bits), l = Math.hypot(x1 - x0, y1 - y0), u = whole ? (i / bits) * long : v % long, du = Math.min(whole ? long / bits : l, long - u);
    g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.scale(l / du, wide); stamp(g, n, ax - u, 0, u, Math.min(du * (1 + 1.4 / l), long - u)); g.restore(); v += l;
  }
  return v;
}
const step = (t: number, by = 10) => Math.floor(((t * by) % 6) + 6) % 6;
const nod = (t: number, x: number) => 1.4 * Math.sin(t * 2.1 + x);
/** he sits up on the ledge and lets one arm hang down over its edge; `has`: with the coat in it */
function reaches(g: G, x: number, y: number, l: { x: number }, t: number, down: number, has: boolean): void {
  const px = l.x + 4 + 3 * Math.sin(t * 1.7), py = y + down; along(g, 'hang', [x - 30, y - 60], [l.x, y - 62], [px, py], 16, 1.05, true); if (has) stampAt(g, 'mantle', px, py + 2, 0.95);
}
const stampAt = (g: G, n: Name, x: number, y: number, k: number, ky = k) => { g.save(); g.translate(x, y); g.scale(k, ky); stamp(g, n, 0, 0); g.restore(); };
export const paintMud = (g: G, x: number, y: number, w: number) => stampAt(g, 'mud', x, y, w / 152, 1);
export const paintCoat = (g: G, x: number, y: number, k: number, ky: number) => stampAt(g, 'mantle', x, y, k, ky);

export function paintHunter(g: G, row: HunterRow, h: HunterRun, t: number, wall: boolean, px: number, mud: { way: 1 | -1; below: boolean } | null): void {
  const who = row.who, z = SIZE[who], a = who === 'big' ? 1.5 : 1, y = row.y, far = Math.abs(h.x - row.x) > 1, up = h.phase === 'up' ? 1 - (1 - Math.min(1, h.t / 0.12)) ** 2 : h.phase === 'sinks' ? 1 - Math.min(1, h.t / 0.25) : 0;
  const hump = (sx = a, sy = a) => stampAt(g, 'ash', row.x, y, sx, sy), clip = () => { g.save(); g.beginPath(); g.rect(row.x - 160, y - 260, 320, 254); g.clip(); };
  if (h.phase === 'ash' || h.phase === 'shivers' || h.phase === 'sinks' || h.phase === 'up') {
    const s = h.phase === 'shivers' ? Math.sin(h.t * 62) * 3.2 : 0; clip();
    if (up > 0) { const w = 0.10 * Math.sin(t * 18); cat(g, who, row.x + h.way * 8 * up, y - 2 + (1 - up) * 100 * z, h.way, { body: 'bare', face: 'head-hot', at: [8, -82 + 1.5 * Math.sin(t * 18)], under: [['up', -34, -60, 0.42 + w, -1], ['up', 46, -58, 0.62 + w]] }); }
    else { const k = z * HEAD[who]; g.translate(row.x + s, y - 12 * a + 2 * Math.sin(t * 2 + row.x) - (h.phase === 'shivers' ? 5 : 0)); g.scale(k, k); stamp(g, 'head-sleep', 0, 0); }
    g.restore(); g.save(); g.translate(s * 0.5, 0); hump(); g.restore(); return;
  }
  if (h.phase === 'begs') {
    const u = 1 - (1 - Math.min(1, h.t / 0.25)) ** 2, d = h.way, lean = 5 * u + 2 * Math.sin(t * 2.2), low = (1 - u) * 96, w = 0.5 + 0.5 * Math.sin(t * 5);
    clip(); cat(g, who, row.x + d * lean, y + low, d, { body: 'bare', face: 'head-wants', at: [14, -80 + nod(t, row.x)], turn: 0.05 * Math.sin(t * 2.2) });
    if (h.first) { const x0 = row.x + d * (lean + 20), y0 = y - 38 + low, x1 = row.x + d * (34 + 44 * u + 8 * w), y1 = y - 50 + low - 3 * w; along(g, 'reach', [x0, y0], [(x0 + x1) / 2, y0 + 6], [x1, y1], 6, d * 0.72, true); }
    g.restore(); hump(); return;
  }
  if (!far) hump(a * 1.15, a * 0.5);
  if (h.phase === 'puts' && row.tail && h.t < 0.4) { const u = 1 - h.t / 0.4; cat(g, who, h.x, y, -1, { body: 'bare', face: 'head-smile' }); reaches(g, h.x, y, row.tail, t, 40 + 60 * u, true); return; }
  if (h.phase === 'puts' || h.phase === 'looks') { const u = h.phase === 'puts' ? Math.min(1, h.t / COAT.puts) : 0; cat(g, who, h.x, y, 1, { body: 'coat', face: 'head-hood', at: [10, -80], turn: 0.06 * Math.sin(u * Math.PI * 4), sx: 1 + 0.05 * Math.sin(u * Math.PI * 4), sy: u < 0.7 ? 1 : 1 - 0.35 * ((u - 0.7) / 0.3) }); return; }
  if (h.phase === 'follows') { const goes = Math.abs(px - h.x) > COAT.heels + 4; walk(g, who, h.x, y, px > h.x ? 1 : -1, goes ? step(t) : 0, false, 'head-wants', goes ? 0 : nod(t, row.x)); return; }
  if (h.phase === 'brings' || h.phase === 'comes') { walk(g, who, h.x, y, h.way, step(t, 8), h.phase === 'brings', 'head-smile', 0); return; }
  if (h.phase === 'trots') { walk(g, who, h.x, y, h.way, step(t, 14), true, 'head-hood', 0); return; }
  const smiles = (d: number) => cat(g, who, h.x, y, d, { body: 'heart', face: 'head-smile', at: [12, -80 + nod(t, 0)] }), cups = (sy = 1) => cat(g, who, h.x, y, 1, { body: 'cups', face: 'head-smile', at: [12, -80 + nod(t, 0)], sy });
  if (h.phase === 'offers') { if (h.glad >= 0 && h.glad < COAT.over) smiles(-1); else cups(); return; }
  if (h.phase === 'lifts') { const u = Math.max(0, Math.min(1, (h.t - HELP.on) / (HELP.up - HELP.on))), k = u * u * (3 - 2 * u); if (k < 0.12) cups(); else cat(g, who, h.x, y, 1, { body: 'lift', face: 'head-smile', at: [2, -114], over: [['liftarm', 0, 0, 0]], sx: 1.06 - 0.06 * k, sy: (0.62 + 0.38 * k) * 0.96 }); return; }
  if (h.phase === 'shy') {
    const side = px < h.x ? -1 : 1;
    if (h.glad >= 0) smiles((h.glad < COAT.over ? row.gives! : px) < h.x ? -1 : 1);
    else if (h.sad > COAT.points && mud) points(g, h.x, y, mud.way, mud.below || !!row.tail, !row.tail, h.sad - COAT.points, t);
    else if (h.sad > 0.25) cat(g, who, h.x, y, side, { body: 'sit', face: 'head-sad', at: [12, -74 + 4 * Math.max(0, 1 - (h.sad - 0.25) * 4) + 0.6 * nod(t, 0)] });
    // (he looks away from Pokey, and scratches)
    else { const s = Math.sin(t * 1.3 + row.x) > 0.2 ? 0.07 * Math.sin(t * 13) : 0; cat(g, who, h.x, y, -side, { body: 'one', face: 'head-aside', at: [10, -80 + nod(t, 0)], turn: s * 0.3, over: row.tail && !mud ? [] : [['neck', 0, 2 + s * 20, 0]] }); }
    if (row.tail && !mud && h.glad < 0) reaches(g, h.x, y, row.tail, t, h.sad > 0.25 ? 58 : 74 + 5 * Math.sin(t * 2.3), false);
    return;
  }
  if (row.tail) paintTail(g, row.tail, y, h.x, Math.min(1, h.t / HELP.tail));
  const bed = bedOf(row, h); paintSleeper(g, h.x, y - bed.lift, who, t, row.left, bed, !!row.tail, h.nosed);
}
/** on his feet; `k`: the step */
function walk(g: G, who: Who, x: number, y: number, d: number, k: number, coat: boolean, face: Name, bob: number): void { cat(g, who, x, y, d, { body: `${coat ? 'trot' : 'walk'}${k}` as Name, face: coat ? 'head-hood' : face, at: [52, -84 + bob + 1.6 * Math.cos((k / 6) * Math.PI * 4)] }); }
/** he has no mud: over there is some. An arm out that way, twice, and a rest; down if it lies below; `over`: Pokey stands beside him, so it goes over Pokey's head */
function points(g: G, x: number, y: number, d: number, below: boolean, over: boolean, s: number, t: number): void {
  const u = 1 - (1 - Math.min(1, s / 0.3)) ** 2, c = t % 1.6, jab = c < 1 ? Math.abs(Math.sin(c * Math.PI * 2)) : 0;
  // (it grows out of his far shoulder: behind his cheek and up, where Pokey stands over Pokey's head (it began at nothing beside his ear, DIRECT-65))
  const a = [x + d * 22, y - 58] as const, e = over ? ([x + d * (62 + (below ? 66 : 74) * u + 8 * jab), y - 66 - (below ? 34 : 56) * u + (below ? 6 * jab : 0)] as const) : ([x + d * (54 + 66 * u + 8 * jab), y - 58 + (below ? 46 : 4) * u] as const);
  along(g, 'point', a, over ? [x + d * 62, y - 58 - 84 * u] : [x + d * 72, y - 70], e, 14, d * 1.02, true);
  cat(g, 'big', x, y, d, { body: 'bare', face: 'head-wants', at: [14, -80 + nod(t, 0)], turn: below ? 0.10 : 0 });
}
/** who sleeps in a coat: the top of his back is where Pokey stands, so only his face and his sides breathe */
export function paintSleeper(g: G, x: number, y: number, who: Who, t: number, left = false, W: { w: number; h: number; lift?: number } = HUNTER[who], /** his tail hangs over the edge (paintTail): no second one */ alone = false, /** he smells mud: so long now (s; 0: not) */ nosed = 0): void {
  const d = left ? -1 : 1, ball = W.h > W.w * 0.7, br = 1 + 0.012 * Math.sin(t * 1.9), hk = who === 'big' ? 1.04 : 0.68;
  if (!W.lift) drawShadeW9(g, x, y, W.w * 1.22, 0);
  g.save(); g.translate(x, y); g.scale(d, 1); g.save(); g.scale((W.w / (ball ? 104 : 172)) * br, W.h / (ball ? 96 : 98)); stamp(g, ball ? 'ball' : alone ? 'alone' : 'asleep', 0, 0); g.restore();
  // (he smells mud: his head comes up, his nose goes twice, and one eye opens for a moment: the lead, 12-30)
  const c = nosed > 0 ? nosed % COAT.nose.every : 9, up = c < 1.7 ? Math.min(1, c / 0.25, (1.7 - c) / 0.25) : 0, eye = c > 0.35 && c < 1.5 ? Math.min(1, (c - 0.35) / 0.12, (1.5 - c) / 0.12) : 0;
  g.translate(W.w * (ball ? 0.2 : 0.325), -Math.max(W.h * 0.35, 33 * hk) + 0.8 * Math.sin(t * 1.9) - up * (7 + 2.5 * Math.sin(c * 22))); g.rotate((ball ? 0.12 : 0.04) - 0.07 * up); g.scale(hk, hk); stamp(g, 'head-hood', 0, 0);
  if (eye > 0) { g.beginPath(); g.ellipse(-9.6, -3.9, 11.3, 13 * eye, 0, 0, Math.PI * 2); g.clip(); stamp(g, 'head-wants', -0.7, 0.55); }
  g.restore();
}
/** her long ringed tail, over the edge and down before the wall: `u` of it is out */
function paintTail(g: G, l: { x: number; bottom: number }, y: number, from: number, u: number): void {
  const foot = l.bottom + 6, whole = foot - (y - 6), k = 1 - (1 - u) ** 2, tip = COAT_PAINT.tailtip[2] / COAT_DOTS;
  let v = along(g, 'tail', [from - 60, y - 26], [l.x, y - 46], [l.x, y - 5], 14, 1, false); g.save(); g.beginPath(); g.rect(l.x - 20, y - 6, 40, whole + 40); g.clip(); g.translate(l.x, y - 6 - (1 - k) * whole); g.rotate(Math.PI / 2);
  for (let q = 0; q < whole - tip; ) { const at = v % 60, du = Math.min(60 - at, whole - tip - q); stamp(g, 'tail', q - at, 0, at, du + 0.4); q += du; v += du; } stamp(g, 'tailtip', whole - tip, 0); g.restore();
}
export function paintTired(g: G, x: number, y: number, t: number): void { cat(g, 'small', x, y, 1, { body: 'tired', face: 'head-tired', at: [44, -34 + 1.4 * Math.sin(t * 5)], sy: 1 + 0.03 * Math.sin(t * 5) }); }
/** mud ON him, over the box his picture stands in (coatArt.ts drawCoated paints it into his own outline): thick on his body, thin on his face */
export function mudOver(g: G, head: number): void {
  const [sx, sy, sw, sh] = COAT_PAINT.tile, bit = (y0: number, y1: number, a: number) => { g.globalAlpha = a; const v = (q: number) => ((q + 160) / 176) * sh; g.drawImage(im!, sx, sy + v(y0), sw, v(y1) - v(y0), -100, y0, 200, y1 - y0); };
  for (let i = 0; i < 6; i++) bit(head + 8 + i * 3, head + 11 + i * 3, 0.2 + 0.12 * i); bit(-160, head + 8, 0.12); bit(head + 26, 16, 0.92);
  g.globalAlpha = 1;
}
export function paintShorts(g: G, flap: number): void { stamp(g, flap < 0.7 ? 'shorts0' : flap < 1.9 ? 'shorts1' : 'shorts2', 0, 3); }
export function paintPaw(g: G, x: number, tip: number, has: boolean): void { stampAt(g, 'paw', x - 6, tip, 1.05); if (has) stampAt(g, 'clump', x - 4, tip - 14, 1.1); }
/** the cloud that stands over him at the end (`y`: the ground under it): it hangs there, soft, and its cool lies under it */
let cool: HTMLCanvasElement | null = null;
export function paintCloud(g: G, x: number, y: number, w: number, t: number): void {
  if (!cool) { cool = document.createElement('canvas'); cool.width = cool.height = 64; const c = cool.getContext('2d')!; for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const u = Math.min(1, Math.min(i, 63 - i) / 14), a = u * u * (3 - 2 * u) * (0.05 + 0.25 * (j / 63) ** 1.6); c.fillStyle = `rgba(52,54,84,${a.toFixed(3)})`; c.fillRect(i, j, 1, 1); } }
  g.drawImage(cool, x - w * 0.62, y - 165, w * 1.24, 166); drawShadeW9(g, x, y, w * 1.3, 1); const k = (w / 160) * 1.05, wob = Math.sin(t * 2.3); g.save(); g.translate(x + 4 * Math.sin(t * 0.7), y - 182 + 3 * Math.sin(t * 1.1)); g.rotate(0.022 * Math.sin(t * 1.7)); stampAt(g, 'cloud', 0, 0, k * (1 + 0.022 * wob), k * (1 - 0.03 * wob)); g.restore(); /* (it wobbles: nobody has ever asked it for shade before) */
}
