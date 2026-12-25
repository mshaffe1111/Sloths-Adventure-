/**
 * treeFolk — WHO WILL NOT GO TO BED, IN PAINT (8-8; ENG-W6LIGHTS): the night monkey of 8-3, the spotted cat, the owl. A body and a head apart (assets/w8/tree-folk.webp, made from pictures we own:
 * reference/art/w8-tree/folk), the eyes drawn here: she squints, looks down, looks after the nest, pretends. nightTree.ts has who they are and what they do: this only shows it.
 */
import { trackAtlas } from './atlasLoader.ts';
import { TREE, type Beast, type BeastKind } from './nightTree.ts';
import { NEST } from './cradle.ts';
import type { Pretender } from './pretender.ts';
import { cap, line, oval, star, zed, type C } from './nightTreeArt.ts';
import DATA from '../assets/w8/tree-folk.json';

type P2 = readonly [number, number];
interface Part { r: readonly number[]; a: readonly number[]; neck?: readonly number[]; eyes?: ReadonlyArray<readonly number[]>; mouth?: readonly number[]; tail?: readonly number[] }
const PARTS = DATA.p as unknown as Readonly<Record<string, Part>>, K = DATA.k, URL_ = new URL('../assets/w8/tree-folk.webp', import.meta.url).href, INK = '#1a1520', TAU = Math.PI * 2;
let sheet: HTMLImageElement | null = null, ready = false;
export function warmTreeFolk(): boolean { if (!sheet && typeof Image !== 'undefined') { const img = new Image(); sheet = img; trackAtlas(img, URL_, () => { ready = true; }, () => { sheet = null; }); } return ready; }
/** a part, its own point at (0, 0) */
export function put(c: C, n: string, k = 1): void { const p = PARTS[n]; c.drawImage(sheet!, p.r[0], p.r[1], p.r[2], p.r[3], -p.a[0] / K * k, -p.a[1] / K * k, p.r[2] / K * k, p.r[3] / K * k); }
export const WHO: Readonly<Record<BeastKind, 'm' | 'c' | 'o'>> = { tayra: 'm', ocelot: 'c', harpy: 'o' };
type Who = 'm' | 'c' | 'o';
/** their eyes: the ball, the ring of colour, how much of the ball that is, and the pupil; the lid's colour and its edge toward the brow */
const EYES: Readonly<Record<Who, { ball: string; ring: string; deep: string; iris: number; pupil: number; lid: string; brow: string }>> = {
  m: { ball: '#f4a63e', ring: '#f9bb58', deep: '#b3500f', iris: 1, pupil: 0.52, lid: '#d9bcb0', brow: '#8d7c92' },
  c: { ball: '#fff8ea', ring: '#a9712f', deep: '#5d3512', iris: 0.78, pupil: 0.5, lid: '#c9ae88', brow: '#8f7450' },
  o: { ball: '#f2c04c', ring: '#f7d273', deep: '#a8660f', iris: 1, pupil: 0.5, lid: '#8d8280', brow: '#5f5658' },
};
export interface Look { /** each eye: 1 open, 0 shut */ open?: number; /** only the near one is open: its share; `huge`: so much bigger than it is */ one?: number; huge?: number; /** where they look: -1 to 1 (across, the way she faces is 1), down 1 */ x?: number; y?: number; /** brows down */ cross?: boolean; /** 0 to 1 */ yawn?: number; /** the cat's near ear hangs */ hang?: boolean; hat?: readonly [string, string]; time: number; /** her eyes go round */ dizzy?: boolean }
function eye(c: C, who: Who, x: number, y: number, rx: number, ry: number, open: number, lx: number, ly: number) {
  const E = EYES[who];
  if (open <= 0.06) { oval(c, x, y, rx, ry, E.lid); c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip(); c.globalAlpha = 0.5; oval(c, x, y - ry * 0.9, rx * 1.2, ry * 0.75, E.brow); c.restore(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = Math.max(1.6, rx * 0.26); c.beginPath(); c.ellipse(x, y - ry * 0.15, rx * 0.86, ry * 0.62, 0, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke(); c.lineWidth *= 0.7; c.beginPath(); for (const a of [0.22, 0.5, 0.78]) { const q = a * Math.PI; c.moveTo(x + Math.cos(q) * rx * 0.86, y - ry * 0.15 + Math.sin(q) * ry * 0.62); c.lineTo(x + Math.cos(q) * rx * 1.12, y - ry * 0.05 + Math.sin(q) * ry * 0.92); } c.stroke(); return; }
  oval(c, x, y, rx + 1.1, ry + 1.1, INK); c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip(); c.fillStyle = E.ball; c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  const r = Math.min(rx * 1.25, ry) * E.iris, ix = x + lx * (rx - r * 0.62) * 0.9, iy = y + ly * (ry - r * 0.62) * 0.9; oval(c, ix, iy, r, r, E.deep); oval(c, ix, iy + r * 0.12, r * 0.86, r * 0.84, E.ring);
  const p = r * E.pupil, px = E.iris >= 1 ? x + lx * (rx - p) * 0.72 : ix, py = E.iris >= 1 ? y + ly * (ry - p) * 0.72 : iy; oval(c, px, py, p, p * 1.08, '#150d18'); oval(c, px - p * 0.36, py - p * 0.42, p * 0.34, p * 0.34, '#fffaf0'); oval(c, px + p * 0.4, py + p * 0.42, p * 0.15, p * 0.15, 'rgba(255,250,240,.75)');
  if (open < 0.98) { const h = ry * 2 * (1 - open), b = ry * 0.34; c.fillStyle = E.lid; c.beginPath(); c.moveTo(x - rx - 1, y - ry - 1); c.lineTo(x + rx + 1, y - ry - 1); c.lineTo(x + rx + 1, y - ry + h - b); c.quadraticCurveTo(x, y - ry + h + b, x - rx - 1, y - ry + h - b); c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1.3, rx * 0.2); c.beginPath(); c.moveTo(x + rx + 1, y - ry + h - b); c.quadraticCurveTo(x, y - ry + h + b, x - rx - 1, y - ry + h - b); c.stroke(); }
  c.restore();
}
/** her head, its neck at (0, 0), looking right */
export function head(c: C, who: Who, L: Look) {
  const yawn = L.yawn ?? 0, wide = who === 'm' && yawn > 0.3, n = who === 'm' ? (wide ? 'm-yawn' : 'm-head') : who === 'c' ? (L.hang ? 'c-hang' : 'c-head') : 'o-head', p = PARTS[n], open = (L.open ?? 1) * (1 - Math.min(1, yawn * 1.25)), es = p.eyes!;
  const eyes = () => es.forEach((e, i) => { const near = who === 'm' ? i === 0 : i === 0, o = L.one !== undefined ? (near ? L.one : 0) : open, t = L.time * 9 + i, q = near && L.huge ? L.huge : 1; eye(c, who, e[0], e[1], e[2] * q, e[3] * q, o, L.dizzy ? Math.cos(t) * 0.9 : (L.x ?? 0.55), L.dizzy ? Math.sin(t) * 0.9 : (L.y ?? 0.1)); });
  // (the monkey's lie behind her face)
  if (who === 'm') { for (const e of es) oval(c, e[0], e[1], e[2] + 0.6, e[3] + 0.6, INK); eyes(); put(c, n); } else { put(c, n); eyes(); }
  if (yawn > 0.12 && !wide) { const [x, y] = p.mouth as P2, w = who === 'o' ? 4.4 : 6, h = (who === 'o' ? 6 : 8) * yawn; if (who === 'o') { oval(c, x, y + 1 + h * 0.5, w * 0.7 + 1, h * 0.7 + 1.2, INK); oval(c, x, y + 1.6 + h * 0.5, w * 0.6, h * 0.6, '#c96a62'); } else { oval(c, x, y + 2, w * yawn + 1.4, h + 1.2, INK); oval(c, x, y + 3 + h * 0.35, w * yawn * 0.72, h * 0.5, '#d9767a'); } }
  if (L.cross && open > 0.1) for (const [i, e] of es.entries()) { const s = who === 'c' ? (i ? -1 : 1) : e[0] < (es[0][0] + es[1][0]) / 2 ? 1 : -1; line(c, [[e[0] - e[2] - 1, e[1] - e[3] * (0.95 + 0.35 * s)], [e[0] + e[2] + 1, e[1] - e[3] * (0.95 - 0.35 * s)]], 3.4, INK); }
  if (L.hat) { const top = HAT[who]; c.save(); c.translate(top[0], top[1]); cap(c, 0, 0, top[2], L.hat, L.time, top[3]); c.restore(); }
}
/** where a nightcap sits on each: from the neck, how wide, how tilted */
const HAT: Readonly<Record<Who, readonly [number, number, number, number]>> = { m: [-2, -25, 11, -0.1], c: [2, -30, 11, 0], o: [0, -26, 13, 0] };
/** one laid along a line: her tail, root first */
export function strip(c: C, n: string, at: (u: number) => P2, wide = 1, more = 0): void {
  const p = PARTS[n], N = 22; let [x0, y0] = at(0);
  for (let i = 0; i < N; i++) { const [x1, y1] = at((i + 1) / N), l = Math.hypot(x1 - x0, y1 - y0), sy = p.r[3] / N; c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); const w = p.r[2] / K * wide * (1 + more); c.drawImage(sheet!, p.r[0], p.r[1] + sy * i, p.r[2], sy, -w / 2, -0.4, w, l + 0.9); c.restore(); x0 = x1; y0 = y1; }
}
const swish = (root: P2, d: number, t: number, high: number): ((u: number) => P2) => (u) => [root[0] - d * (42 * Math.sin(u * 1.75)), root[1] - high * u * u * 34 + 9 * Math.sin(u * 3.1) + Math.sin(t * 2.6 + u * 3) * 3.5 * u];
/** SHE IS UP AND ABOUT, or over, her feet at (b.x, b.y). `faces`: the way she is drawn, whichever way she goes */
export function folk(c: C, b: Beast, t: number, set: 'normal' | 'easy', hat?: readonly [string, string], sly?: Pretender | null, faces: -1 | 1 = b.d): void {
  const who = WHO[b.kind], d = faces; c.save(); c.translate(b.x, b.y);
  if (b.mode === 'over') { over(c, who, b, t, hat); c.restore(); return; }
  const down = b.up >= 0 && b.hop < 0, cross = b.hits > 0 || b.times > 0 || b.start >= 0, reel = b.reels > 0 && b.up >= 0 ? Math.min(1, b.reels * 1.6) : 0, calls = b.becks > 0.8 ? Math.sin(Math.PI * Math.min(1, (b.becks - 0.8) / 0.9)) : 0;
  const yawn = calls || (sly && sly.yawn >= 0 ? Math.sin(Math.PI * Math.min(1, sly.yawn)) : 0) || (b.yawn >= 0 ? Math.sin(Math.PI * Math.min(1, b.yawn / 0.8)) : 0);
  const glare = down && b.look <= 0 && b.glare > 0.04 ? b.glare : 0, peer = b.peer > 0 && down ? Math.min(1, (TREE.peers - b.peer) * 9 + 0.1, b.peer * 8) : glare * 0.85, seen = b.look > 0 && !peer ? Math.min(1, b.look / (b.wings ? NEST.hers : NEST.lulls)[set]) : 0, gaze = seen ? b.gaze * d : 0, blink = glare > 0.3 && b.peer <= 0 ? (t % 0.95 < 0.16 || (t % 3.8 > 3.3 && t % 3.8 < 3.48) ? 0 : 0.42) : (t + b.x * 0.001) % 3.4 < 0.12 ? 0 : 1;
  const becks = b.becks > 0 ? Math.min(1, b.becks * 5, (TREE.becks - b.becks) * 5) : 0, peek = b.peek > 0 ? Math.min(1, (TREE.peeks - b.peek) * 6) : becks, tip = sly?.phase === 'out', froze = !!tip && sly!.seen, gives = sly?.phase === 'goes' && sly.yawn < 0;
  if (b.climb) { const e = -b.d; c.translate(e * 14, 0); c.scale(e, 1); c.rotate(-Math.PI / 2); c.translate(34, 0); } else { c.scale(d, 1); if (b.again >= 0) c.translate(Math.sin(b.again * 60) * 3, 0); }
  if (b.hits > 0 && b.reels > 0) c.rotate(b.up < 0 ? -0.34 : Math.sin(t * 13) * 0.26 * reel);
  const wind = b.stamp >= 0 && b.stamp < TREE.stamp.wind ? Math.sin(Math.min(1, b.stamp / 0.16) * Math.PI / 2) : 0, slam = b.stamp >= TREE.stamp.wind ? Math.max(0, 1 - (b.stamp - TREE.stamp.wind) / 0.3) : 0; if (slam) c.scale(1 + 0.12 * slam, 1 - 0.18 * slam);
  if (b.nods && b.up >= 0) { c.save(); c.scale(d, 1); for (const k of [0, 0.5]) zed(c, 18 * d, -88, 11, (t * 0.6 + k) % 1); c.restore(); }
  if (b.sits > 0 && b.up >= 0) c.scale(1 + Math.sin(t * 11) * 0.02, 0.9 + Math.sin(t * 11) * 0.04);
  // (which foot: by how far she has gone; on tiptoe by the steps she takes)
  const back = sly && sly.back >= 0 ? Math.sin(Math.PI * Math.min(1, sly.back / 0.7)) : 0, stride = sly ? (froze ? 1 : Math.floor(sly.feet) & 1) : b.climb ? Math.floor(t * 11) & 1 : Math.floor(b.x / 17) & 1, bob = sly ? (froze ? 0 : Math.abs(Math.sin(sly.feet * Math.PI)) * 5 + 2) : b.climb ? 0 : Math.abs(Math.sin(b.x / 17 * Math.PI)) * 1.6;
  if (tip) c.rotate(froze ? Math.sin(t * 2.4) * 0.035 - back * 0.1 : 0.03); c.translate(0, -bob - back * 9);
  const open = yawn ? 1 : froze || gives ? 0 : tip ? 1 : (b.nods ? 0.3 : b.drowsy ? 0.5 : 1) * blink * (seen ? 1 - 0.95 * seen * seen : 1), L: Look = { open, x: tip ? Math.sin(t * 5) : seen ? gaze : peek ? 0.7 : peer ? 0.75 : 0.6, y: peek ? 0.9 : peer ? -0.75 : 0.05, cross: cross && !tip && !peer && !seen, yawn, hang: who === 'c' && (b.hits > 0 || b.drowsy), hat, time: t };
  if (tip && sly!.round) { leafed(c, sly!, t, froze, step(sly!)); c.restore(); return; }
  if (who === 'o') {
    if ((b.up < 0 && !seen) || b.fly) { c.save(); c.translate(0, 4); c.rotate(-0.12 + Math.sin(t * 24) * 0.1); c.scale(1, 1 + Math.sin(t * 24) * 0.12); put(c, 'o-fly'); c.restore(); if (hat) cap(c, 18, -60, 12, hat, t, 0.35); c.restore(); return; }
    const hop = b.hop >= 0 ? Math.sin(Math.PI * Math.min(1, b.hop / 0.6)) : 0; c.rotate(hop * 0.1 * (b.d === d ? 1 : -1)); put(c, 'o-body'); const [nx, ny] = PARTS['o-body'].neck as P2; if (hop) { c.save(); c.translate(-22, -47); c.rotate(-0.9 * hop + Math.sin(t * 30) * 0.12); put(c, 'o-wing', 1.05); c.restore(); }
    c.save(); c.translate(nx + (seen ? gaze * 5 : 0), ny - (seen ? 2 * Math.abs(gaze) : 0) + peek * 12); c.rotate(-(peer ? 0.34 * peer : 0) - (seen ? (0.2 - 0.26 * gaze) * Math.min(1, seen * 8) : 0) + peek * 0.5 - yawn * 0.14); head(c, 'o', L); c.restore();
  } else {
    const body = wind > 0.3 ? `${who}-up` : `${who}-${stride ? 'b' : 'a'}`, p = PARTS[body], [nx, ny] = p.neck as P2; if (wind > 0.3) c.translate(0, -5 * wind);
    if (p.tail) strip(c, 'm-tail', swish(p.tail as P2, 1, t, b.climb ? 0.2 : 1), 1);
    put(c, body); c.save(); c.translate(nx + peek * 5 + (seen ? gaze * 5 : 0) + (froze ? -1 : 0), ny + peek * 17 + (froze ? 5 + Math.sin(t * 2.4) * 1.5 : 0) + slam * 5); c.rotate(peek * 0.42 + (froze ? 0.2 : 0) - yawn * 0.2 - peer * 0.3 + (b.climb ? 0.7 : 0) + (seen ? 0.1 * gaze : 0) + Math.sin(b.x / 17 * Math.PI) * 0.02 * (down && !sly ? 1 : 0)); head(c, who, L); c.restore();
    if (froze) { c.save(); c.scale(d, 1); for (const k of [0, 0.5]) zed(c, 26 * d, -84, 10, (t * 0.5 + k) % 1); c.restore(); }
  }
  // (the first of two knocks is in her head: stars go round it)
  if (b.hits) for (const k of [0, 1, 2]) { const a = t * 5 + k * TAU / 3; star(c, 24 + Math.cos(a) * 27, -78 + Math.sin(a) * 7, 8.5 + Math.sin(a) * 1.5, t * 2 + k); }
  c.restore();
}
const step = (s: Pretender) => Math.abs(Math.sin(s.feet * Math.PI)) * 5;
/** a leaf to hide under, from its stalk at the left to its tip; `h` high */
function canopy(c: C, h: number, lip: number) {
  const shape = (o: number) => { c.beginPath(); c.moveTo(-43 - o, -4 + o * 0.5); c.quadraticCurveTo(-37 - o, -h - o, 4, -h - 2 - o); c.quadraticCurveTo(39 + o, -h + 3 - o, 50 + o * 1.3, -7 - lip + o * 0.6); c.quadraticCurveTo(10, -14 - lip * 0.8 + o, -43 - o, -4 + o * 0.5); c.closePath(); };
  c.fillStyle = INK; shape(2.6); c.fill(); const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#8fc07a'); g.addColorStop(0.45, '#4f8a55'); g.addColorStop(1, '#2c5a45'); c.fillStyle = g; shape(0); c.fill();
  line(c, [[-39, -7], [-4, -h * 0.62], [46, -9 - lip * 0.94]], 2.4, '#bfe0a0'); for (const [a, e, q] of [[-18, 0.86, 5], [-2, 0.95, 7], [14, 0.93, 8], [28, 0.8, 8]] as const) line(c, [[a, -h * 0.56], [a + q, -h * e]], 1.7, '#a9d090');
}
/** the second time: he looks, and it is a leaf, and it snores; her ears and her tail stick out */
function leafed(c: C, s: Pretender, t: number, froze: boolean, q: number) {
  const low = froze ? Math.min(1, s.still * 8) : 0, H = 66 - 27 * low + (froze ? Math.sin(t * 2.4) * 1.6 : 0);
  strip(c, 'c-tail', (u) => [-26 - 34 * u, -13 - 12 * u * u + Math.sin(t * (froze ? 1.5 : 6) + u * 2) * 4 * u], 0.9);
  c.save(); c.scale(1, 1 - 0.42 * low); put(c, Math.floor(s.feet) & 1 ? 'c-b' : 'c-a'); c.restore();
  if (!froze) { const [nx, ny] = PARTS['c-a'].neck as P2; c.save(); c.translate(nx, ny + 8); head(c, 'c', { open: 1, x: Math.sin(t * 5), y: 0.2, time: t }); c.restore(); c.save(); c.translate(-2, -14 - q * 0.4); canopy(c, H - 10, 26); c.restore(); }
  else { c.save(); c.translate(2, 0); for (const e of [-1, 1]) { c.save(); c.translate(15 + e * 12, -H + 7); c.rotate(e * 0.16); for (const [q, f] of [[0, INK], [2, '#d8c096'], [5, '#7d5658']] as const) { c.fillStyle = f; c.beginPath(); c.moveTo(-10 + q, 0); c.quadraticCurveTo(-9 + q, -20, e * 2, -32 + q * 1.7); c.quadraticCurveTo(9 - q, -20, 10 - q, 0); c.fill(); } c.restore(); } canopy(c, H, 2); c.restore(); for (const k of [0, 0.5]) zed(c, 30, -H - 24, 10, (t * 0.5 + k) % 1); }
}
/** on her back, belly up, her head up; or a ball, as he rolls her */
function over(c: C, who: Who, b: Beast, t: number, hat?: readonly [string, string]) {
  const late = b.t < TREE.kick, dozes = b.dozes && !late;
  if (Math.abs(b.vx) > 30) { c.translate(0, -22); c.rotate(b.x / 22); put(c, `${who}-ball`); if (hat) { c.rotate(0.4); cap(c, 4, -21, 10, hat, t, 0.3); } return; }
  c.scale(b.d, 1); const kick = late ? Math.sin(t * 26) * 0.09 : Math.sin(t * 3) * 0.03; c.save(); c.translate(0, -8); c.rotate(kick); c.translate(0, 8 + 2);
  if (who === 'm') strip(c, 'm-tail', (u) => [-30 - 34 * u, -8 + Math.sin(u * 3 + t * 2) * 5 * u], 1);
  put(c, `${who}-back`); const [nx, ny] = PARTS[`${who}-back`].neck as P2; c.translate(nx, ny); c.rotate(who === 'm' ? -0.18 : 0.16);
  head(c, who, { open: dozes ? 0 : 1, dizzy: !dozes, yawn: 0, hat, time: t }); c.restore();
  if (dozes) { c.save(); c.scale(b.d, 1); for (const k of [0, 0.5]) zed(c, (nx + 14) * b.d, -46, 7, (t * 0.4 + k) % 1); c.restore(); }
}
/** HER BLANKET, a leaf from side to side of her door, `w` half its width, `h` high */
export function blanket(c: C, w: number, h: number) {
  const f = (o: number) => { c.beginPath(); c.moveTo(-w - o, 2); c.quadraticCurveTo(-w * 0.96 - o, -h - o, 0, -h - o); c.quadraticCurveTo(w * 0.96 + o, -h - o, w + o, 2); c.closePath(); }; c.fillStyle = INK; f(1.8); c.fill(); const g = c.createLinearGradient(0, -h, 0, 2); g.addColorStop(0, '#7fb06d'); g.addColorStop(1, '#2f5f46'); c.fillStyle = g; f(0); c.fill();
  line(c, [[0, -h + 1], [0, 1]], 2, '#b4d99a'); line(c, [[-w + 5, -3], [0, -h * 0.72], [w - 5, -3]], 1.7, '#8fc07f');
}
/** in her bed, its floor at (0, 0), its open side to `d`: her head on the moss, the leaf over her. `ears`: she has heard him; `one`: one eye open; `deaf`: the leaf over her ears too; `behind`: her friend, in the same bed */
export function inBed(c: C, kind: BeastKind, d: -1 | 1, o: { time: number; seed: number; hat?: readonly [string, string]; ears?: boolean; one?: number; big?: number; look?: number; deaf?: boolean; behind?: { kind: BeastKind; hat?: readonly [string, string] } }) {
  const br = Math.sin(o.time * 1.9 + o.seed), who = WHO[kind], put1 = (w: Who, k: number, x: number, y: number, L: Look) => { c.save(); c.translate(x * d, y); c.scale(d * k, k); head(c, w, L); c.restore(); };
  if (o.behind) put1(WHO[o.behind.kind], 0.72, -11, -43 - br * 0.6, { open: 0, hat: o.behind.hat, time: o.time * 0.3 });
  const shake = o.ears ? Math.sin(o.time * 34) * 0.8 : 0; put1(who, o.big ? 0.95 : o.behind ? 0.76 : 0.84, (o.behind ? 7 : who === 'o' ? 0 : -1) + shake, (o.big ? -28 : who === 'o' ? -17 : -15) - br * 0.7 - (o.ears ? 5 : 0), { open: 0, one: o.one, huge: o.big ? 1.75 : 1, x: o.look ?? 0.8, y: 0.2, hat: o.deaf ? undefined : o.hat, time: o.time * 0.3 });
  if (o.deaf) { c.save(); c.translate(o.behind ? 6 * d : 0, -37 - br); blanket(c, 21, 17); c.restore(); }
  blanket(c, 27, 17 + br);
}
