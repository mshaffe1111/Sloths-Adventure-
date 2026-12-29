/**
 * nightTreePaint — THE TREE THAT WON'T GO TO BED, IN PAINT (8-8; ENG-W6LIGHTS): the trunk cut open, its shelves, its knotholes, the wood at night, the great roots; made from pictures we own
 * (assets/w8/tree-rooms.webp: reference/art/w8-tree/rooms; who lives in it: treeFolk.ts). nightTree.ts and tiptoe.ts have the rules, nightTreeArt.ts and tiptoeArt.ts the gray look till the pictures are here.
 */
import { trackAtlas } from './atlasLoader.ts';
import { boughY, HIS, TREE, topOf, type NightTree } from './nightTree.ts';
import { TIP, tipDir, tipX, tipY, type Sleeper, type Tiptoe } from './tiptoe.ts';
import { boughLift, cap, capOf, drawTreeCrumbs, feather, GREEN as CAP, leaf, stirs, wayUp, zed, type C } from './nightTreeArt.ts';
import { drawSleepingPokey } from './sleepingPokey.ts';
import { blanket, folk, head, inBed, put, strip, warmTreeFolk, WHO, type Look } from './treeFolk.ts';
import AT from '../assets/w8/tree-rooms.json';

type N = keyof typeof AT;
export interface View { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly zoom: number }
const URLS = [new URL('../assets/w8/tree-rooms.webp', import.meta.url).href, new URL('../assets/backdrops/w8night-far.webp', import.meta.url).href], pics: Array<HTMLImageElement | null> = [null, null], here = [false, false];
/** are they here? (and if not, they are on their way) */
export function warmTreePaint(): boolean { let all = warmTreeFolk(); URLS.forEach((u, i) => { if (!pics[i] && typeof Image !== 'undefined') { const im = new Image(); pics[i] = im; trackAtlas(im, u, () => { here[i] = true; }, () => { pics[i] = null; }); } all = all && here[i]; }); return all; }
/** a piece of the sheet (or the part x, y, w, h of it), laid at X, Y, W wide and H high */
const lay = (c: C, n: N, X: number, Y: number, W: number, H: number, x = 0, y = 0, w?: number, h?: number) => { const a = AT[n]; c.drawImage(pics[0]!, a[0] + x, a[1] + y, w ?? a[2], h ?? a[3], X, Y, W, H); };
const canvas = (w: number, h: number): [HTMLCanvasElement, C] => { const q = document.createElement('canvas'); q.width = Math.max(1, Math.ceil(w)); q.height = Math.max(1, Math.ceil(h)); return [q, q.getContext('2d')!]; };
const made = new Map<string, HTMLCanvasElement>(), once = (key: string, f: () => HTMLCanvasElement) => { let q = made.get(key); if (!q) made.set(key, q = f()); return q; }, rnd = (n: number) => { let a = (n | 0) * 2654435761 >>> 0; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); };
// ---- the shelves: World 8's bough, longer or shorter without a seam, purple leaves under it
const LEAVES = [[54, 143, 92, 55], [403, 141, 62, 47]] as const, TOP = 53, THICK = 95, FROM = 90, TO = 488;
const bough = (L0: number, seed: number) => once(`b${Math.round(L0)}/${seed}`, () => {
  const L = Math.round(L0), R = rnd(seed), [q, c] = canvas(L, 198), [e, d] = canvas(200, 198), blend = Math.min(110, L / 3), end = Math.min(90, L / 3); if (R() < 0.5) { c.translate(L, 0); c.scale(-1, 1); }
  let x = Math.min(TO, L); lay(c, 'bough', 0, TOP, x, THICK, 0, TOP, x, THICK); for (let back = true; x < L; back = !back) { const w = Math.min(TO - FROM, L - x); c.save(); if (back) { c.translate(x, 0); c.scale(-1, 1); lay(c, 'bough', -w, TOP, w + 0.5, THICK, TO - w, TOP, w, THICK); } else lay(c, 'bough', x - 0.5, TOP, w + 0.5, THICK, FROM, TOP, w, THICK); c.restore(); x += w; }
  const W = blend + end; lay(d, 'bough', 0, TOP, W, THICK, 578 - W, TOP, W, THICK); d.globalCompositeOperation = 'destination-out'; const g = d.createLinearGradient(0, 0, blend, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); d.fillStyle = g; d.fillRect(0, 0, blend, 198); c.clearRect(L - end * 0.5, 0, end, 198); c.drawImage(e, L - W, 0);
  const n = Math.max(1, Math.round(L / 420)); for (let k = 0; k < n * 2; k++) { const l = LEAVES[Math.floor(R() * 2)], at = 24 + (k + 0.15 + R() * 0.7) / (n * 2) * (L - 48); c.save(); c.translate(at, 0); if (R() < 0.5) c.scale(-1, 1); lay(c, 'bough', -l[2] / 2, l[1] - 2, l[2], l[3], l[0], l[1], l[2], l[3]); c.restore(); } return q; });
/** one from a to z, its top at y; `up(x)`: how far it is thrown up there now */
function shelf(c: C, a: number, z: number, y: number, seed: number, up: ((x: number) => number) | null, K = 0.32) {
  const im = bough((z - a) / K, seed), wide = im.width / (z - a); if (!up) { c.drawImage(im, a, y - 56 * K, z - a, 198 * K); return; }
  // (slanted pieces, each joined to the next; where nothing moves, one)
  for (let X = a; X < z;) { const u = Math.min(8, z - X), y0 = up(X), y1 = up(X + u); let e = X + u; if (Math.abs(y0) + Math.abs(y1) < 0.05) { while (e < z && Math.abs(up(Math.min(z, e + 8))) < 0.05) e += 8; e = Math.min(e, z); c.drawImage(im, (X - a) * wide, 0, (e - X) * wide, 198, X, y - 56 * K, e - X + 0.4, 198 * K); } else { c.save(); c.transform(1, -(y1 - y0) / u, 0, 1, X, y - y0); c.drawImage(im, (X - a) * wide, 0, u * wide, 198, 0, -56 * K, u + 0.4, 198 * K); c.restore(); } X = e; }
}
// ---- the trunk's two sides, shaded toward the inside; its feet
const rim = (left: boolean, h: number, wide: number) => once(`r${left}${Math.round(h)}`, () => { const Q = 2, H = 318, [q, c] = canvas(wide * Q, h * Q), stepH = H * wide * Q / 134; for (let y = 0, k = 0; y < h * Q; y += stepH, k++) { c.save(); c.translate(0, k % 2 ? y + stepH : y); c.scale(1, k % 2 ? -1 : 1); lay(c, 'side', 0, 0, wide * Q, stepH + 1, left ? 0 : 134, 0, 134, H); c.restore(); }
  c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(left ? 0 : wide * Q, 0, left ? wide * Q : 0, 0); g.addColorStop(0, 'rgba(10,16,48,0)'); g.addColorStop(0.7, 'rgba(10,16,48,.12)'); g.addColorStop(1, 'rgba(10,16,48,.72)'); c.fillStyle = g; c.fillRect(0, 0, q.width, q.height); return q; });
const foot = (left: boolean) => once(`f${left}`, () => { const [q, c] = canvas(160, 305); lay(c, 'foot', 0, 0, 160, 305, left ? 0 : 216, 0, 160, 305); c.globalCompositeOperation = 'source-atop'; const s = c.createLinearGradient(left ? 60 : 100, 0, left ? 160 : 0, 0); s.addColorStop(0, 'rgba(10,16,48,0)'); s.addColorStop(1, 'rgba(10,16,48,.6)'); c.fillStyle = s; c.fillRect(0, 0, 160, 305); c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, 160, 130); return q; });
const hole = () => once('hole', () => { const [q, c] = canvas(210, 290); lay(c, 'hollow', 0, 0, 210, 290); c.globalCompositeOperation = 'destination-in'; c.translate(105, 145); c.scale(1, 1.38); const g = c.createRadialGradient(0, 0, 72, 0, 0, 104); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(-105, -145, 210, 290); return q; });
const warm = () => once('warm', () => { const [q, c] = canvas(190, 84); lay(c, 'moss', 0, 0, 190, 84); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, 84); g.addColorStop(0, 'rgba(255,222,140,.62)'); g.addColorStop(1, 'rgba(214,120,40,.3)'); c.fillStyle = g; c.fillRect(0, 0, 190, 84); return q; });
// ---- what every room has: the night, the trunk cut open, its sides, its feet, the crown of leaves, the earth with the great roots
/**
 * The still part of a room, drawn once into a picture of its own at the screen's own size (every frame anew it cost more than all of 4-3), with 40 px to spare on each side for a shake, and `over` px more at
 * the top, where the picture goes up with him
 */
let baked: { key: string; q: HTMLCanvasElement; x: number; y: number; w: number; h: number } | null = null;
/** the view has left the picture there is of it: drawn under the card before the camera stood where it stands in play, the tree lay in a black frame for the whole level (8-8, 12-25) */
export const outOfRoom = (b: { x: number; y: number; w: number; h: number }, v: View): boolean => v.x < b.x || v.y < b.y || v.x + v.w > b.x + b.w || v.y + v.h > b.y + b.h;
function room(c: C, v: View, l: number, wide: number, F: number, top: number, leaves: number, rest: number, over: number, more: (c: C) => void) {
  // (where the picture is hardly wider than the tree, upright, the tree is as wide as the picture: a bright blue strip of sky down each side was a gap, not a sky. DIRECT-57, 12-25)
  const slim = (gap: number) => (gap > 0 && gap < 48 ? gap + 44 : 0), more1 = slim(l - SIDE - v.x), more2 = slim(v.x + v.w - l - wide - SIDE);
  const m = c.getTransform(), key = [l, F, v.w, v.h, m.a, c.canvas.width].map((q) => Math.round(q * 100)).join();
  if (baked?.key !== key || outOfRoom(baked, v)) { const x = v.x - 40, y = rest - 40 - over, w = v.w + 80, h = v.h + 80 + over, [q, d] = canvas(w * m.a, h * m.d); d.imageSmoothingQuality = 'high'; d.setTransform(m.a, 0, 0, m.d, -x * m.a, -y * m.d); still(d, x, y, w, h, l, wide, F, top, leaves, more1, more2); more(d); baked = { key, q, x, y, w, h }; }
  c.save(); c.setTransform(1, 0, 0, 1, Math.round(baked.x * m.a + m.e), Math.round(baked.y * m.d + m.f)); c.drawImage(baked.q, 0, 0); c.restore();
}
/** (another tree: that picture is done with) */
export function dropTreeRoom(): void { baked = null; }
const SIDE = TREE.side;
function still(c: C, x0: number, y0: number, w: number, h: number, l: number, wide: number, F: number, top: number, leaves: number, more1: number, more2: number) {
  const far = pics[1]!, R = l + wide, k = Math.max(w * 1.2 / far.naturalWidth, h / far.naturalHeight), W = far.naturalWidth * k, lo = Math.min(y0, top - 420);
  c.drawImage(far, x0 - Math.max(0, Math.min(W - w, W * 0.71 - w * 0.88)), y0, W, far.naturalHeight * k);
  const w0 = (wide + 8) / 3, h0 = w0 * 292 / 218; for (let q = 0; q < 3; q++) for (let n = Math.floor(lo / h0); n * h0 < F; n++) { c.save(); c.translate(l - 4 + (q & 1 ? (q + 1) * w0 : q * w0), (n & 1 ? n + 1 : n) * h0); c.scale(q & 1 ? -1 : 1, n & 1 ? -1 : 1); lay(c, 'trunk', -0.3, -0.4, w0 + 0.6, h0 + 0.8); c.restore(); } c.fillStyle = 'rgba(6,10,33,.86)'; c.fillRect(l - 6, lo, wide + 12, F - lo);
  // (the earth: dark, darker further down; the tree's great roots in it, a second row of them behind)
  const E = Math.max(0, y0 + h - F), T = 512; c.save(); c.beginPath(); c.rect(x0, F + 14, w, E); c.clip(); for (let X = Math.floor(x0 / T) * T; X < x0 + w; X += T) for (let Y = Math.floor((F + 14) / T) * T; Y < F + 14 + E; Y += T) { const fx = Math.round(X / T) & 1, fy = Math.round(Y / T) & 1; c.save(); c.translate(X + (fx ? T : 0), Y + (fy ? T : 0)); c.scale(fx ? -1 : 1, fy ? -1 : 1); lay(c, 'fill', -0.3, -0.3, T + 0.6, T + 0.6); c.restore(); }
  const g = c.createLinearGradient(0, F, 0, F + 420); g.addColorStop(0, 'rgba(7,11,32,.62)'); g.addColorStop(0.35, 'rgba(5,8,26,.86)'); g.addColorStop(1, 'rgba(3,5,17,.96)'); c.fillStyle = g; c.fillRect(x0, F + 14, w, E);
  if (E > 90) { const m = l + wide / 2, rw = wide + 2 * SIDE + 150, rh = rw * 269 / 600; c.globalAlpha = 0.4; for (const e of [-1, 1]) { c.save(); c.translate(m + e * wide * 0.36, F + 24); c.scale(e * 0.62, 0.78); lay(c, 'roots', -rw / 2, 0, rw, rh); c.restore(); } c.globalAlpha = 1; lay(c, 'roots', m - rw / 2, F - 6, rw, rh * 1.12); } c.restore();
  for (const left of [true, false]) { const fh = 116 * 1.55; const e = left ? more1 : more2; c.drawImage(rim(left, F - lo, SIDE), left ? l - SIDE - e : R, lo, SIDE + e, F - lo); c.drawImage(foot(left), left ? l - SIDE - 34 : R + SIDE + 34 - 96, F - fh + 4, 96, fh); }
  const nw = wide + 420, nh = nw * 606 / 1700, part = 1640 / 2460; for (let n = 0; leaves - n * nh * 0.3 > lo; n++) { c.save(); c.translate(0, leaves - n * nh * 0.3); c.scale(n & 1 ? -1 : 1, -1); lay(c, 'near', n & 1 ? -(l - 210) - nw : l - 210, 0, nw, nh, (n % 3) * 380 * part, 0, 1700 * part, 404); c.restore(); }
  for (let X = Math.floor(x0 / 370) * 370; X < x0 + w; X += 370) lay(c, 'lip', X, F - 49 * 0.37, 371, 160 * 0.37);
}
/** a knothole: its dark `a` wide and `b` high, its foot at y; part of the still picture. Nothing of it is drawn outside `clip`, nor further than `under` below its foot */
function knot(c: C, m: number, y: number, a: number, b: number, clip: readonly [number, number], under = 4) {
  const kx = a / 97, ky = b / 150, Y = y - 6 - 219 * ky; c.save(); c.beginPath(); c.rect(clip[0], y - 400, clip[1] - clip[0], 400 + under); c.clip(); c.drawImage(hole(), m - 105 * kx, Y, 210 * kx, 290 * ky); c.restore();
}
/**
 * THE LIGHT IN IT, 0 to 1, warm on its moss and on the bark round it. On the bark it falls off softly, and is gone before the trunk ends (`left`, `right`: so far off its sides are): it was cut off there
 * in a straight line (the lead, 12-25)
 */
function light(c: C, m: number, y: number, a: number, b: number, lit: number, clip: readonly [number, number]) {
  if (lit <= 0) return; const Q = 2, left = Math.round(m - clip[0]), right = Math.round(clip[1] - m), w = Math.round(b * 1.3), up = Math.round(b * 2), h = up + 10, mid = up - (6 + 76 * b / 150), far = b * 1.08;
  const start = (): [HTMLCanvasElement, C] => { const [q, d] = canvas(w * 2 * Q, h * Q); d.scale(Q, Q); d.translate(w, 0); return [q, d]; };
  const glow = once(`g${a}/${b}/${Math.min(left, w)}/${Math.min(right, w)}`, () => {
    const [q, d] = start(); d.save(); d.translate(0, mid); d.scale(a / b * 1.05, 1); const g = d.createRadialGradient(0, 0, b * 0.42, 0, 0, far); for (const [k, f] of [[0, 'rgba(255,170,70,0)'], [0.1, 'rgba(255,172,74,.6)'], [0.3, 'rgba(255,152,60,.3)'], [0.6, 'rgba(255,146,54,.1)'], [1, 'rgba(255,140,40,0)']] as const) g.addColorStop(k, f); d.fillStyle = g; d.fillRect(-w * 2, -mid, w * 4, h); d.restore();
    // (soft to every side that ends: the trunk's, and the floor)
    d.globalCompositeOperation = 'destination-in'; const soft = (x0: number, y0: number, x1: number, y1: number) => { const e = d.createLinearGradient(x0, y0, x1, y1); for (let k = 0; k <= 6; k++) { const u = k / 6; e.addColorStop(u, `rgba(0,0,0,${1 - u * u * (3 - 2 * u)})`); } d.fillStyle = e; d.fillRect(-w, 0, w * 2, h); };
    if (left < w) soft(-a * 0.3, 0, -left + 2, 0); if (right < w) soft(a * 0.3, 0, right - 2, 0); soft(0, up - 16, 0, up + 7); return q; });
  const inn = once(`i${a}/${b}`, () => { const [q, d] = start(); d.beginPath(); d.moveTo(0, mid - b * 0.54); d.bezierCurveTo(a * 0.62, mid - b * 0.3, a * 0.56, mid + b * 0.34, 0, mid + b * 0.53); d.bezierCurveTo(-a * 0.56, mid + b * 0.34, -a * 0.62, mid - b * 0.3, 0, mid - b * 0.54); d.clip(); const g = d.createRadialGradient(0, up - 4, 2, 0, up - 12, b * 1.02); for (const [k, f] of [[0, '#ffe2a0'], [0.22, '#f7b45a'], [0.48, '#b1632b'], [0.78, '#4c2519'], [1, '#1d1118']] as const) g.addColorStop(k, f); d.fillStyle = g; d.fillRect(-a, 0, a * 2, h); return q; });
  c.save(); c.globalAlpha = lit; c.drawImage(inn, m - w, y - up, w * 2, h); c.globalCompositeOperation = 'lighter'; c.drawImage(glow, m - w, y - up, w * 2, h); c.restore();
}
const moss = (c: C, m: number, y: number, wide: number, lit: boolean) => { const h = wide * 84 / 190; if (lit) c.drawImage(warm(), m - wide / 2, y - h * 0.62, wide, h); else lay(c, 'moss', m - wide / 2, y - h * 0.62, wide, h); };
function twine(c: C, x: number, y0: number, y1: number, w = 12) { const seg = 250 * w / 71; for (let y = y0, n = 0; y < y1; y += seg, n++) { const u = Math.min(1, (y1 - y) / seg); c.save(); c.translate(0, n & 1 ? y + seg * u : y); c.scale(1, n & 1 ? -1 : 1); lay(c, 'liana', x - w / 2, 0, w, seg * u + 0.4, 0, n & 1 ? 250 * (1 - u) : 0, 71, 250 * u); c.restore(); } }
// ---- the seven of 8-7 in their nest, the middle of its rim at (0, 0)
const NEST7: ReadonlyArray<readonly [N, number, number, number, number, boolean]> = [['capy1', -38, -3, 36, 0.1, false], ['duck1', 0, -9, 34, 0, false], ['capy2', 38, -3, 35, -0.1, true], ['otter1', -22, 4, 33, 0.06, false], ['otter2', 25, 4, 32, -0.06, true], ['duck2', 46, 7, 25, -0.1, true]], NK = 0.345;
/** the smallest, `L` long, its feet at (x, y), looking to `f` */
export function paintPup(c: C, x: number, y: number, L: number, f: number, turn = 0) { const [, , w, h] = AT.pup, k = L / w; c.save(); c.translate(x, y); c.scale(f, 1); c.rotate(turn); lay(c, 'pup', -L / 2, -h * k, L, h * k); c.restore(); }
const small = (c: C, x: number, y: number, t: number) => { c.save(); c.translate(x, y); c.scale(0.55, 0.55); cap(c, 0, 0, 11, CAP, t * 0.3, 0.35); c.restore(); };
function nest(c: C, t: number, roll: (k: number) => number, pup: { q: number; d: number } | null, worn: { leaf?: boolean; cap?: boolean; feather?: boolean } | null) {
  lay(c, 'nest', -156 * NK, -30, 312 * NK, 187 * NK); NEST7.forEach(([n, x, y, h, a, f], i) => { const [, , w0, h0] = AT[n], q = roll(i), w = w0 * h / h0; c.save(); c.translate(x * 0.8 + q * 7, y + Math.sin(t * 1.7 + i) * 0.7); c.rotate(a + q * 0.12); c.scale(f ? -1 : 1, 1); lay(c, n, -w / 2, -h, w, h); c.restore(); });
  if (pup) { if (worn?.feather) feather(c, 9 + pup.q, -4 + pup.d, 0.35); paintPup(c, pup.q, 13 + pup.d, 50, 1); if (worn?.cap) small(c, 13 + pup.q, -9 + pup.d, t); } lay(c, 'nestF', -156 * NK, -30, 312 * NK, 187 * NK); if (pup && worn?.leaf) bigLeaf(c, pup.q * 0.6, 3 + pup.d * 0.5, 0.06, 1.05);
}
/** A LEAF AS LARGE AS SHE IS, of the same green as every blanket in the tree: with the little one it had been taken for a green patch of her back (DIRECT-57, 12-25). Its middle at (x, y), its stalk to the left */
export function bigLeaf(c: C, x: number, y: number, turn: number, k = 1, f = 1): void {
  const shape = (o: number) => { c.beginPath(); c.moveTo(-22 - o, 1); c.quadraticCurveTo(-17 - o * 0.6, -15 - o, 2, -14 - o); c.quadraticCurveTo(17, -12 - o, 27 + o * 1.6, 3); c.quadraticCurveTo(13, 14 + o, -3, 13 + o); c.quadraticCurveTo(-17 - o * 0.6, 12 + o, -22 - o, 1); c.closePath(); };
  c.save(); c.translate(x, y); c.scale(f * k, k); c.rotate(turn); c.lineCap = 'round'; c.strokeStyle = '#1a1520'; c.lineWidth = 5.4; c.beginPath(); c.moveTo(-20, 1); c.quadraticCurveTo(-27, -1, -31, -7); c.stroke(); c.fillStyle = '#1a1520'; shape(1.8); c.fill(); c.strokeStyle = '#a9cf8c'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(-20, 1); c.quadraticCurveTo(-27, -1, -31, -7); c.stroke(); const g = c.createLinearGradient(0, -14, 0, 13); g.addColorStop(0, '#97c981'); g.addColorStop(0.5, '#6fa862'); g.addColorStop(1, '#3a704e'); c.fillStyle = g; shape(0); c.fill();
  c.strokeStyle = '#d3efb4'; c.lineWidth = 2; c.beginPath(); c.moveTo(-21, 1); c.quadraticCurveTo(2, -3, 25, 3); c.stroke(); c.strokeStyle = '#a9d592'; c.lineWidth = 1.5; c.beginPath(); for (const [a, b] of [[-10, 1], [1, 4], [12, 5]] as const) { c.moveTo(a, -0.6); c.lineTo(a + b, -9.6 + Math.abs(a) * 0.12); c.moveTo(a, 0); c.lineTo(a + b, 9 - Math.abs(a) * 0.1); } c.stroke(); c.restore();
}
const hang = (c: C, high: number) => { twine(c, 0, -high, -48, 11); for (const s of [-1, 1]) { c.save(); c.translate(0, -50); c.rotate(-s * 0.78); twine(c, 0, 0, 62, 8); c.restore(); } };
/** her tail along under the shelf, as far as a knock is heard there; bristling, when it is */
function tail(c: C, t: NightTree, i: number, time: number, up: boolean) {
  const h = t.hollows[i], me = t.beasts[h.full!], pal = t.beasts[me.twin], two = pal?.mode === 'bed' && t.hollows[pal.hollow] === h, awake = up || h.eye > 0, R = t.reach(h);
  for (const [k, b] of (two ? [pal, me] : [me]).entries()) { const far = two && !k ? R * 0.62 : R, own = i * 1.7 + k * 2, sway = Math.sin(time * 1.6 + own) * 4; strip(c, `${WHO[b.kind]}-tail`, (u) => { const q = Math.min(1, u / 0.86), v = Math.min(1, q / 0.42), x = h.x + h.end * 20 - h.end * (far + 14) * q, y = q < 0.42 ? h.y - 12 + (TREE.thick + 20) * v * v * (3 - 2 * v) : h.y + TREE.thick + 8 + Math.sin(q * 9 + time * 1.4 + own) * 1.6 + (k ? 0 : two ? 5 : 0), e = Math.max(0, (u - 0.86) / 0.14); return [x - h.end * e * (awake ? 14 : 3 + sway * 0.4), y - boughLift(t, h.up, x) + e * (awake ? 2 : 17)]; }, b.kind === 'tayra' ? 1.1 : 1, awake ? 0.35 + Math.sin(time * 34) * 0.05 : 0); }
}
/** a tree with all that is in it. `rest`: where the picture's top is when he stands; `over`: so far it may go up with him */
export function paintNightTree(c: C, t: NightTree, v: View, time: number, him: { x: number; y: number }, rest: number, over: number) {
  const r = t.r, l = r.x, R = l + r.w, F = r.floor, top = boughY(r, topOf(r)), clip = [l - SIDE + 3, R + SIDE - 3] as const;
  room(c, v, l, r.w, F, top, top - (r.nest ? 128 : 104), rest, over, (q) => { for (const h of t.hollows) knot(q, h.x + h.end * 27, h.y, 55, 80, clip, h.up ? 34 : 4); });
  t.hollows.forEach((h, i) => {
    const m = h.x + h.end * 27, his = t.calm >= 0 && h.full === null, told = Math.min(1, h.glow * 3), room1 = t.breathes(h, him), lit = his ? 1 : told || (room1 ? 0.32 + 0.22 * Math.sin(time * 2.6) : 0), shake = h.knock >= 0 ? Math.sin(h.knock * 60) * 4 * (1 - h.knock / 0.6) : 0, d = -h.end as -1 | 1; light(c, m, h.y, 55, 80, lit, clip);
    const on = !!r.next && t.calm >= 0 && (h.full === null || h.full === HIS), who = h.full !== null && h.full >= 0 ? t.beasts[h.full] : null, comes = t.beasts.find((b) => b.mode === 'home' && b.t < TREE.eyes && t.hollows[b.hollow] === h);
    c.save(); c.beginPath(); c.rect(clip[0] - 14, h.y - 130, clip[1] - clip[0] + 28, 137); c.clip(); // (a nightcap's bobble may lie over the bark's edge: it was cut off there)
    if (on) { c.save(); c.translate(m, h.y); c.scale(0.8, 0.82); c.translate(-m, -h.y); wayUp(c, h); c.restore(); }
    else if (comes && h.full === null) { const u = Math.min(1, (TREE.eyes - comes.t) * 6), blink = comes.stays ? Math.max(0, Math.min(1, (comes.t - 0.15) / 0.7)) : comes.t > 0.35 && comes.t < 0.45 ? 0 : 1; if (u > 0.2) { c.save(); c.beginPath(); c.ellipse(m, h.y - 38, 27, 38, 0, 0, Math.PI * 2); c.clip(); c.translate(m, h.y + 34 - 34 * u); c.scale(d * 0.86, 0.86); head(c, WHO[comes.kind], { open: blink, x: 0.7, hat: capOf(t, t.beasts.indexOf(comes)), time }); c.restore(); } }
    else if (who) { const pal = t.beasts[who.twin], two = pal?.mode === 'bed' && t.hollows[pal.hollow] === h, sly = r.sly === h.full && t.sly?.phase === 'eye' ? t.sly : null; c.translate(m + shake, h.y + 3); inBed(c, who.kind, d, { time, seed: i * 1.7, hat: capOf(t, h.full!), ears: stirs(t, h, him) || !!sly, one: sly ? Math.min(1, sly.t * 7) : h.eye > 0 ? 0.8 : undefined, big: sly ? 1 : 0, look: sly ? (sly.t < 1.1 ? Math.sin(sly.t * 7.5) : Math.sign(him.x - m) * d) : 0.8, deaf: t.deaf(h) || h.leaf > 0, behind: two ? { kind: pal!.kind, hat: capOf(t, h.full!) } : undefined }); }
    else if (h.full === HIS) { c.save(); c.translate(m, h.y); drawSleepingPokey(c, 0, -3, 60, d, Math.sin(time * 1.9)); c.scale(1, 0.62); blanket(c, 27, 22); c.restore(); }
    c.restore(); moss(c, m, h.y + (h.full === null ? 0 : 5), 58, lit > 0.5);
  });
  if (r.log) logAt(c, t, l + r.log.x, r.log.w, F, F - r.log.over + 5, time);
  for (const b of r.boughs) shelf(c, l + b.x0 - (b.x0 <= 0.5 ? 9 : 0), l + b.x1 + (b.x1 >= r.w - 0.5 ? 9 : 0), boughY(r, b.up), Math.round(b.x0 * 3 + b.up * 71), t.waves.some((q) => q.up === b.up) ? (x) => boughLift(t, b.up, x) : null);
  if (r.light) t.hollows.forEach((h, i) => { if (h.full !== null && h.up > 0 && t.hears(h.up, h.x).includes(h)) tail(c, t, i, time, stirs(t, h, him)); });
  drawTreeCrumbs(c, t);
  for (const [i, b] of t.beasts.entries()) if (b.mode === 'stroll' || b.mode === 'over') { const y = b.y; if (b.up > 0) b.y = y - boughLift(t, b.up, b.x); folk(c, b, time, t.set, capOf(t, i), null, t.nest && b.wings && b.mode === 'stroll' && b.up > 0 && !b.climb && !b.nods && t.nest.shines ? (t.nest.x < b.x ? -1 : 1) : b.d); b.y = y; }
  if (t.nest) { const n = t.nest, at = n.at; if (n.shines && t.beasts.some((b) => b.wings && b.mode === 'stroll')) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = n.lit * (0.9 + 0.1 * Math.sin(time * 4)); const g = c.createRadialGradient(at.x, at.y, 10, at.x, at.y, 124); g.addColorStop(0, 'rgba(255,196,104,.62)'); g.addColorStop(0.45, 'rgba(255,180,84,.26)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(at.x - 126, at.y - 126, 252, 252); c.restore(); }
    c.save(); c.translate(at.x, at.y); c.rotate(-n.th); hang(c, 230); const roll = (k: number) => Math.max(-1, Math.min(1, n.th * 3.4 - n.om * 0.09 * (1 + k * 0.25) + n.leans * 1.15)); nest(c, time, roll, { q: roll(5) * 8, d: 0 }, t.worn); c.restore(); }
  for (const [i, h] of t.hollows.entries()) if (h.full !== null && !(h.full === HIS && r.next) && !(t.sly?.phase === 'eye' && h.full === r.sly)) for (const k of [0, 0.5]) zed(c, h.x + h.end * 18 - h.end * 10, h.y - 66, 6, (time * 0.36 + i * 0.37 + k) % 1);
}
/** the one who only pretends, before him: her face is what he plays with */
export function paintSly(c: C, t: NightTree, time: number) { for (const b of t.beasts) if (b.mode === 'sly') { const y = b.y; if (b.up > 0) b.y = y - boughLift(t, b.up, b.x); folk(c, b, time, t.set, undefined, t.sly); b.y = y; } }
/** the log hangs a hand lower than its shelf, both ends to be seen; split, its halves swing on their lianas */
function logAt(c: C, t: NightTree, x: number, w: number, F: number, y: number, time: number) {
  const u = F - TREE.storey + 14, H = 31, W = w + 4; if (t.log.left > 0) { const j = t.log.t >= 0 && t.log.t < 0.5 ? Math.sin(t.log.t * 40) * 5 * (1 - t.log.t * 2) : 0; for (const q of [-23, 24]) twine(c, x + q, u, y - H - j + 6, 10); lay(c, 'log', x - W / 2, y - H - j, W, H); for (const q of [-23, 24]) twine(c, x + q, y - H - j - 3, y - j + 2, 10); return; }
  for (const s of [-1, 1]) { const a = -s * (0.92 + 0.1 * Math.sin(time * 2 + s)) * Math.min(1, t.log.t * 4), px = x + s * 23; twine(c, px, u, F - TREE.storey + 34, 10); c.save(); c.translate(px, F - TREE.storey + 32); c.rotate(-a); lay(c, s < 0 ? 'logL' : 'logR', s < 0 ? -35 : -10, 0, 45, 31); c.restore(); twine(c, px, F - TREE.storey + 30, F - TREE.storey + 40, 10); }
}
// ---------------------------------------------------------------- the three doors
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), upOf = (s: Sleeper, wait = 0) => (s.up >= 0 ? clamp((s.up - wait) / 0.16) : s.lies >= 0 ? 1 - clamp((s.lies - 0.35) / 0.3) : 0), yawnOf = (s: Sleeper) => (s.lies >= 0 ? Math.sin(Math.PI * clamp(s.lies / 0.55)) : 0);
/** one who sleeps on the floor of its door, `x` from the door's middle: an ear (her head comes up a little), an eye, and up she sits */
function behind(c: C, s: Sleeper, x: number, time: number, look: number, wait: number, hat: boolean, high: number, two = false) {
  const who = WHO[s.kind], up = upOf(s, wait), yawn = yawnOf(s), d = look < 0 ? -1 : 1, br = Math.sin(time * 1.9 + x) * (s.ear > 0.5 || up ? 0.2 : 1), joke = s.up >= 0 && !hat ? Math.min(2, s.times - 1) : -1, k = two ? (hat ? 0.86 : 0.9) : 1.06, y = -25 - high - br - up * (who === 'm' ? 13 : 20) - s.ear * 6 * (1 - up), sits = up > 0.5 && s.up >= 0;
  if (up > 0.05) { c.save();
    // (two of them: what of them is behind the bark goes along the edge of the hole, not down a straight line)
    if (two) { c.beginPath(); c.moveTo(-34, 6); c.lineTo(-37, -26); c.quadraticCurveTo(-43, -72, 0, -140); c.quadraticCurveTo(43, -72, 37, -26); c.lineTo(34, 6); c.closePath(); c.clip(); }
    c.translate(two ? x - d * k * 5 : x, 6 - high * 0.8 + (1 - up) * 34); c.scale(d * (two ? 0.88 : 1), two ? 0.94 : 1); if (who === 'm') put(c, 'm-torso', 1.12); else { c.translate(-9, 0); put(c, 'c-sit', 1); } c.restore(); }
  const L: Look = { open: sits ? (joke === 1 ? Math.max(0.05, 1 - Math.max(0, s.up - 0.5) / 1.2) : 1) : 0, one: !sits && s.eye >= 0 ? 0.8 : undefined, x: Math.abs(look) * 0.9, y: sits ? 0.35 : 0.5, yawn, cross: sits && joke === 0, hat: hat ? CAP : undefined, time: time * (s.ear > 0.5 ? 2 : 0.4) };
  // (two in one bed: `x` is the middle of her HEAD, whichever way she looks. From her neck it reaches twice as far before her as behind, and the edge of the door had cut a face in two: DIRECT-57, 12-25)
  c.save(); c.translate(two ? x - d * k * 9 : x, y); c.scale(d * k, k); c.rotate(sits ? 0 : 0.1 + Math.sin(time * 30) * 0.03 * (s.ear > 0.5 ? 1 : 0)); head(c, who, L); c.restore();
}
/** her neck, from her feet */
const OWL = [-0.9, -51.5] as const;
/** she sleeps half out of her door, over the rim, her wings hanging down over the way; caught, her head swings down and looks at him the wrong way up */
function bird(c: C, s: Sleeper, time: number, look: number) {
  const up = upOf(s), br = Math.sin(time * 1.9) * (s.ear > 0.5 || up ? 0.2 : 1.4), wing = Math.sin(time * 1.3) * 0.08 + (s.ear > 0.3 ? Math.sin(time * 30) * 0.05 * s.ear : 0), hx = look * 7 * up, hy = -84 - br * 0.6 + up * 26 + (up > 0.9 && s.up >= 0 ? Math.sin(s.up * 9) * 5 * Math.exp(-s.up * 2.2) : 0);
  // (awake she hangs out of it by her feet: her body comes after her head. Her wings had hung there by themselves: DIRECT-57, 12-25)
  if (up > 0.02) { const [nx, ny] = OWL; c.save(); c.beginPath(); c.rect(-70, -156, 140, 160); c.clip(); c.translate(hx * 0.7, hy - 8 - 34 * (1 - up)); c.rotate(Math.PI); c.scale(1.12, 0.95 + 0.05 * up); c.translate(-nx, -ny); put(c, 'o-body'); c.restore(); }
  for (const q of [-1, 1]) { c.save(); c.translate(q * 24 + hx * 0.5, -118 + 22 * up); c.scale(q, 1); c.rotate(0.14 - 0.5 * up + wing); put(c, 'o-wing', 1.25); c.restore(); }
  c.save(); c.translate(hx, hy - 14 - 6 * s.ear * (1 - up)); c.rotate(up * Math.PI); c.translate(0, 14); c.scale(1.06, 1.06); head(c, 'o', { open: up > 0.5 && s.up >= 0 ? 1 : 0, one: up <= 0.5 && s.eye >= 0 ? 0.8 : undefined, x: up > 0.5 ? -look * 0.8 : look, y: up > 0.5 ? -0.3 : 0.6, yawn: yawnOf(s), time }); c.restore();
}
export function paintTiptoeRoom(c: C, t: Tiptoe, v: View, time: number, him: { x: number; y: number }) {
  const r = t.row, a = r.x0, b = r.x1, n = r.doors.length, clip = [a - SIDE + 3, b + SIDE - 3] as const; room(c, v, a, b - a, r.y, tipY(r, n), tipY(r, n) + 2, v.y, 0, (q) => {
    for (let k = 0; k < n; k++) { const y = tipY(r, k); if (k < n - 1 || t.on) knot(q, tipX(r, k, b - a - 34), y, 58, 92, clip); if (k) knot(q, tipX(r, k, 34), y, 58, 92, clip); }
    r.doors.forEach((d, k) => { if (d.over) knot(q, t.doorX(k), tipY(r, k) - 84, 84, 74, clip, 60); else knot(q, t.doorX(k), tipY(r, k), 88, 124, clip); }); for (let k = 1; k <= n; k++) shelf(q, a - 9, b + 9, tipY(r, k), 40 + k * 13, null);
  });
  for (let k = 0; k < n; k++) if ((k < n - 1 || t.on) && t.open(k) && t.at <= k) light(c, tipX(r, k, b - a - 34), tipY(r, k), 58, 92, 1, clip);
  r.doors.forEach((d, k) => {
    const x = t.doorX(k), y = tipY(r, k), who = t.sleepers.filter((s) => s.door === k), D = tipDir(k), look = t.at === k ? clamp((him.x - x) / 55, -1, 1) : D * -0.6; c.save(); c.translate(x, y);
    if (d.over) bird(c, who[0], time, look);
    else { const two = who.length > 1; c.save(); c.beginPath(); c.rect(two ? -60 : -46, -140, two ? 120 : 92, 146); c.clip(); if (two) { const s = who[1], turn = s.up >= 0 ? clamp((s.up - 1.5) / 0.35) * 2 - 1 : 1; behind(c, s, D * 18, time, look * turn, 0.3, t.gifts[k] < 0, 14, true); } behind(c, who[0], two ? -D * 18 : 0, time, look, 0, false, 0, two); blanket(c, 42, 25 + Math.sin(time * 1.9)); c.restore(); moss(c, 0, 6, 92, false); }
    c.restore();
  });
}
/** the night monkey's tail, out from under her blanket at the door (x, y) along `at`, root first: her own fur, thin at its root and a brush at its end */
export function paintTail(c: C, at: (u: number) => readonly [number, number], x: number, y: number, time: number): void { strip(c, 'm-tail', at, 1.3, 0, 44); c.save(); c.translate(x, y); blanket(c, 42, 25 + Math.sin(time * 1.9)); moss(c, 0, 6, 92, false); c.restore(); }
/** her nest at the top, before him; `sway` */
export function paintTiptoeNest(c: C, t: Tiptoe, time: number) {
  const r = t.row, n = r.doors.length, y = tipY(r, n - 1) - 40, inn = t.babe === 'nest'; c.save(); c.translate(t.nestX, y); c.rotate(inn ? -Math.sin(t.since * 3.3) * 0.12 * Math.exp(-t.since / 2.2) : 0); hang(c, y - tipY(r, n) - TIP.thick + 6); nest(c, time, () => 0, inn ? { q: 0, d: -20 * Math.max(0, 1 - t.since * 3) } : null, t.worn); c.restore();
}
