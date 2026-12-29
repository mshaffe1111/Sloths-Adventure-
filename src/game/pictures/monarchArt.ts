/**
 * monarchArt — THE NIGHT-WING MONARCH, HER WOOD AND HER PAGES, IN PAINT (8-10; monarch.webp, how it is made and whose paint it is: tools/art/w8/monarch.py; the wood is 8-2's: dreamArt.ts). pieces/monarchPiece.ts
 * asks for its things by name, in the world's px. It knows no rule. Till the pictures are in, the gray look is drawn.
 */
import { drawEyelids } from '../eyelids.ts';
import AT from '../../assets/w8/monarch.json' with { type: 'json' };
import { CarvedSheet } from '../carvedSheet.ts';
import * as wood from './dreamArt.ts';

type G = CanvasRenderingContext2D;
type Part = keyof typeof AT;
interface View { x: number; y: number; w: number; h: number }
interface Row { x0: number; x1: number; floor: number; boughs: ReadonlyArray<{ x0: number; x1: number; y: number; thick: number; row: number }>; perches: ReadonlyArray<{ x: number; y: number }> }
export const MONARCH_SHEET = new CarvedSheet<Part>(new URL('../../assets/w8/monarch.webp', import.meta.url).href, AT as unknown as Record<Part, readonly number[]>, 1);
const S = MONARCH_SHEET, D = wood.DREAM_SHEET;
/** is it all in? */
export const painted = (): boolean => { const a = S.load(), b = wood.painted(true); return a && b; };

type Col = readonly [number, number, number, number];
/** HER HALL, awake: the night wood of 8-2, great trunks behind, her boughs before them, the forest's floor under it */
export function hall(c: G, v: View, t: number, R: Row, /** his lids come down in this very picture (0 to 1): the wood is painted only where his eye is open yet, and a dark hem at the glass's sides, where a hair of them stays free (ENG-LIGHT) */ shut = 0) {
  if (shut > 0 && S.part('lidfur') && S.part('lashes')) {
    const o = eyeOpen(v.h, shut) + 10; c.fillStyle = '#1a1230'; c.fillRect(v.x - 40, v.y - 40, 43, v.h + 80); c.fillRect(v.x + v.w - 3, v.y - 40, 43, v.h + 80);
    c.save(); c.beginPath(); c.rect(v.x - 40, v.y + v.h / 2 - o, v.w + 80, 2 * o); c.clip(); hall(c, v, t, R); c.restore(); return;
  }
  wood.sky(c, v, t, 'awake', R.floor, 0, 9, true);
  const { trees, posts } = grove(R);
  for (const q of trees) wood.tree(c, v, q, 'awake');
  // (nothing hangs in the air: every step stands on an old stump of its own)
  for (const [x, y, w, h] of posts) if (x < v.x + v.w + 40 && x + w > v.x - 40) { const p = D.part('stumpA'); if (p) { const n = p.c.width / p.w; c.drawImage(p.c, 0, 0, p.c.width, Math.min(p.c.height, (h * p.w * n) / w), x, y, w, h); } }
  const solid = [[R.x0 - 700, R.floor - 1500, 700, 2600], [R.x1, R.floor - 1500, 700, 2600], [R.x0 - 40, R.floor, R.x1 - R.x0 + 80, 700]] as const;
  for (const q of solid) wood.thick(c, v, q, solid, 'awake');
  for (const b of R.boughs) if (b.x1 > v.x - 40 && b.x0 < v.x + v.w + 40) { shade(c, b, [...trees, ...posts]); limb(c, v, b.x0, b.y, b.x1 - b.x0); }
}
const groves = new WeakMap<Row, { trees: readonly Col[]; posts: readonly Col[] }>();
/** the old trees her boughs grow from: one behind every long bough; and the stumps under her steps */
function grove(R: Row) {
  let q = groves.get(R);
  if (!q) {
    const at: number[] = []; for (const b of R.boughs) if (b.row !== 2 && b.x1 - b.x0 > 300) for (let x = b.x0 + 210; x < b.x1 - 90; x += 560) if (at.every((o) => Math.abs(o - x) > 330)) at.push(x);
    q = { trees: at.map((x) => [x - 105, R.floor - 1500, 210, 1500] as const), posts: R.boughs.filter((b) => b.row === 2).map((b) => { const w = Math.min(104, (b.x1 - b.x0) * 0.5); return [(b.x0 + b.x1 - w) / 2, b.y + 14, w, R.floor - b.y - 8] as const; }) }; groves.set(R, q);
  }
  return q;
}
function shade(c: G, b: { x0: number; x1: number; y: number }, on: readonly Col[]) {
  const s = D.part('shadeA'), w = b.x1 - b.x0, k = s ? s.c.width / (w + 60) : 1;
  if (s) for (const o of on) { const x = Math.max(b.x0 - 30, o[0]), z = Math.min(b.x1 + 30, o[0] + o[2]), low = Math.min(84, o[1] + o[3] - b.y - 10); if (z > x && b.y + 20 > o[1] && low > 4) c.drawImage(s.c, (x - b.x0 + 30) * k, 0, (z - x) * k, (s.c.height * low) / 84, x, b.y + 10, z - x, low); }
}
/** a bough as long as it is: its middle goes on by its own mirror image, so that where one bit ends the next begins */
export function limb(c: G, v: View, x: number, y: number, w: number) {
  const p = D.part('boughA'); if (!p) return;
  const E = 0.24, W = w + 18, X = x - 9, e = Math.min(p.w * E, W * 0.46), sw = p.c.width, sh = p.c.height, mid = W - 2 * e, n = Math.max(1, Math.round(mid / (p.w * (1 - 2 * E)))), step = mid / n;
  c.drawImage(p.c, 0, 0, sw * E, sh, X, y + p.y, e, p.h);
  for (let k = 0; k < n; k++) { const a = X + e + k * step; if (a > v.x + v.w + 40 || a + step < v.x - 40) continue; if (k % 2) { c.save(); c.translate(2 * a + step, 0); c.scale(-1, 1); } c.drawImage(p.c, sw * E, 0, sw * (1 - 2 * E), sh, a - 0.3, y + p.y, step + 0.6, p.h); if (k % 2) c.restore(); }
  // (its end is the end the last bit runs into)
  if (n % 2) c.drawImage(p.c, sw * (1 - E), 0, sw * E, sh, X + W - e, y + p.y, e, p.h); else { c.save(); c.translate(2 * (X + W) - e, 0); c.scale(-1, 1); c.drawImage(p.c, 0, 0, sw * E, sh, X + W - e, y + p.y, e, p.h); c.restore(); }
}
/** HER BED: moss and small flowers on the bough she sleeps by */
export const bed = (c: G, x: number, y: number) => S.put(c, 'bed', x, y - 13, false, 0.6);
/** where she can hang: a tuft of the bough's own leaves hangs down there */
export function perch(c: G, x: number, y: number) { const p = D.part('boughA'); if (p) c.drawImage(p.c, 34, 91, 54, 33, x - 19, y - 3, 38, 23); }

/** how she is: monarchPiece.ts Look */
export interface Her { open: number; flap: number; shut?: boolean; yawn?: number; reads?: number; turns?: number; ears?: number; tight?: number; looks?: number; wrapped?: boolean; f: number }
/** one of her own px, in the world's */
const K = 134 / 360;
const EYES = [[-26, 283], [27, 283]] as const, EAR = [-38.5, 310] as const;
/** her feet hold on at (x, y): head down (`hangs`), or on the wing, her feet under her; `t`: she blinks, and an ear twitches */
export function her(c: G, x: number, y: number, o: Her, hangs: boolean, t: number) {
  const u = hangs ? 1 : -1, n = hangs ? 'h' : 'u', open = Math.max(0, Math.min(1, o.open)), beat = Math.sin(o.flap), breath = 1 + 0.008 * Math.sin(t * 1.7);
  c.save(); c.translate(x, y); c.scale(K, K * breath);
  const ears = () => { for (const s of [1, -1] as const) { c.save(); c.translate(EAR[0] * s * u, EAR[1] * u); c.scale(s, 1); const twitch = (t + (s > 0 ? 0 : 2.3)) % 5.1; c.rotate((o.ears ?? 0) * -0.4 * s * u + (twitch < 0.24 ? 0.12 * Math.sin((twitch / 0.24) * Math.PI) * u : 0)); S.put(c, `ear-${n}` as Part, 0, 0); c.restore(); } };
  if (o.wrapped && hangs) { ears(); S.put(c, 'wrap', 0, 0); c.restore(); return; }
  // her wings, behind her
  const spread = open > 0.12, tight = o.tight ?? 0;
  for (const s of [1, -1] as const) {
    c.save(); c.scale(s, 1);
    if (spread) { c.translate(-46, 226 * u); c.rotate(u * (0.12 + 0.34 * beat * open - 0.55 * (1 - open))); c.scale(0.45 + 0.55 * open, 1 - 0.18 * Math.max(0, beat)); S.put(c, `spread-${n}` as Part, 0, 0); }
    else S.put(c, hangs ? 'fold-h' : 'fold-u', 9 * tight, 0);
    c.restore();
  }
  S.put(c, `body-${n}` as Part, 0, 0); ears();
  // (over her page her lids are half down; now and then she blinks)
  if (!o.shut && t % 4.3 > 0.13) { const dx = o.looks ? o.looks * 4 : o.f * 1.5; for (const [ex, ey] of EYES) S.put(c, hangs && o.reads && !tight && !o.looks ? 'half' : 'eye', ex + dx, ey * u, false, 0.52); }
  if (o.yawn) { c.save(); c.translate(0, 241 * u); c.scale(0.55 + 0.45 * o.yawn, 0.12 + 0.88 * o.yawn); S.put(c, `yawn-${n}` as Part, 0, 0); c.restore(); }
  const many = o.reads ?? 0;
  for (let i = many - 1; i >= 0; i--) { c.save(); c.translate(i * 22 - (many > 1 ? 9 : 0), (190 - i * 18) * u); c.rotate(i * 0.16); if (!i && o.turns) c.scale(Math.max(0.08, Math.abs(Math.cos(Math.PI * o.turns))), 1); S.put(c, 'page', 0, 0, false, 0.8); c.restore(); }
  // (the thumb of each wing holds it at its edge; tight, both go over it)
  if (many && !spread) for (const s of [1, -1] as const) { c.save(); c.scale(s, u); c.translate(-47 + 16 * tight, 206); c.rotate(-0.5 - 0.5 * tight); c.scale(1.05 + 0.35 * tight, 1.05 + 0.35 * tight); S.put(c, 'claw', 6, 0); c.restore(); }
  c.restore();
}
/** her page alone, its middle at (0, 0) of where the canvas stands: as wide as the gray one */
export const sheet = (c: G, x: number, y: number, a: number) => { c.save(); c.translate(x, y); c.rotate(a); S.put(c, 'page', 0, 0, false, 0.3); c.restore(); };
/** SMALL LIGHTS, each made once at the size it is seen (two px to one): a big glow shrunk to a dot a hundred times a frame is what a phone pays for (drawcheck: shrunkOver2_5x) */
const minis = new Map<string, HTMLCanvasElement>();
function mini(c: G, key: string, size: number, paint: (g: G, m: number) => void, x: number, y: number, s: number, a: number, /** px of it to one of the world */ dense = 2) {
  if (a <= 0.01) return; let q = minis.get(key);
  if (!q) { if (!D.part('warm')) return; q = document.createElement('canvas'); q.width = q.height = Math.round(size * dense); const g = q.getContext('2d'); if (g) { g.scale(dense, dense); g.imageSmoothingQuality = 'high'; paint(g, size / 2); } minis.set(key, q); }
  const was = c.globalAlpha, w = size * s; c.globalAlpha = was * Math.min(1, a); c.drawImage(q, x - w / 2, y - w / 2, w, w); c.globalAlpha = was;
}
const spark = (g: G, m: number) => { D.put(g, 'warm', m, m, false, 0.07); D.put(g, 'star', m, m, false, 0.13); };
/** Dot on his head; `f`: she looks the other way. `up`: her three feathers, 0 to 1; `white`: so near that she looks no more */
export function dot(c: G, x: number, y: number, f: 1 | -1, up: readonly number[], big: number, white: boolean, t: number, /** he hangs, and she is under him: her fan goes out to the side, never over him */ under = false) {
  for (let i = 0; i < 3; i++) {
    const u = up[i]; if (u < 0.03) continue; const shake = white ? Math.sin(t * 55 + i * 2) * 0.07 : 0; c.save(); c.translate(x - f * (3 - i * 5) * (under ? 0.4 : 1) * big + (under ? f * 9 : 0), y + (under ? 0 : -11)); c.rotate(f * ((i - 1) * (under ? 0.4 : 0.26) + (under ? 1.75 : 0)) + shake); const s = ((0.14 + 0.86 * u) * (under ? 36 : 42) * big) / 170; S.put(c, white ? 'plumeWhite' : 'plumeGold', 0, 0, false, s); c.restore();
  }
  c.save(); c.translate(x, y + 11); c.scale(f * 0.6, 0.6); if (white) S.put(c, 'dotHid', 0, 0, false, 84 / 264); else wood.dot(c, 0, 0, false); c.restore();
}
/** a firefly: a soft light, and no hard dot */
export const fly = (c: G, x: number, y: number, a: number, /** it sits on her: only a spark, or a hundred lights burn her face out */ sits = 0) => { mini(c, 'fly', 48, (g, m) => { D.put(g, 'warm', m, m, false, 0.24, 0.75); spark(g, m); }, x, y, 1, a * (1 - sits)); if (sits > 0) mini(c, 'spark', 16, spark, x, y, 1, a * sits); };
/** a light that stands for something: where to go, where she comes; `r`: how big */
export const lamp = (c: G, x: number, y: number, r: number, a: number) => { if (r > 12) { D.put(c, 'warm', x, y, false, r * 0.036, a * 0.8); D.put(c, 'star', x, y, false, r * 0.04, a); } else mini(c, r > 5 ? 'lampB' : 'lampA', r > 5 ? 64 : 32, (g, m) => { const q = r > 5 ? 9 : 4.5; D.put(g, 'warm', m, m, false, q * 0.036, 0.8); D.put(g, 'star', m, m, false, q * 0.04); }, x, y, r / (r > 5 ? 9 : 4.5), a); };
/** HOW LONG YET, round a place: a ring of small lights that go out one after another, from the top round */
export function ring(c: G, x: number, y: number, rx: number, ry: number, left: number, t: number, a = 1) {
  const n = Math.max(14, Math.round((rx + ry) / 5)); for (let i = 0; i < n; i++) { const u = Math.max(0, Math.min(1, left * n - i)), w = -Math.PI / 2 + (Math.PI * 2 * i) / n; if (u <= 0) continue; const px = x + Math.cos(w) * rx, py = y + Math.sin(w) * ry; mini(c, 'bead', 26, (g, m) => { D.put(g, 'warm', m, m, false, 0.13); D.put(g, 'warm', m, m, false, 0.055); D.put(g, 'warm', m, m, false, 0.04); }, px, py, 1 + 0.09 * Math.sin(t * 5 + i), a * u); }
}
/** his own eye, open or shut, as large as it takes to see which (he hangs, so it stands on its head as he does) */
export function hisEye(c: G, x: number, y: number, w: number, shut: boolean) { const p = wood.MOUNTAIN.part(shut ? 'lid' : 'eye'); if (!p) return; const h = (p.c.height * w) / p.c.width; c.save(); c.translate(x, y); c.rotate(Math.PI); c.drawImage(p.c, -w / 2, -h / 2, w, h); c.restore(); }
/** a point of light in his sleep, `r` px; `cold`: a place she could hang */
export const point = (c: G, x: number, y: number, r: number, a: number, cold: boolean) => mini(c, cold ? 'cold' : 'dot', 14, (g, m) => D.put(g, cold ? 'halo' : 'warm', m, m, false, 0.073), x, y, (r * 6.53) / 14, a * 1.35, 1.4);
/** A BOUGH IN HIS SLEEP, `n` points of light from x on, `step` px apart: eight at a time, every other one, so that neighbours still glow by turns. One by one it was 250 draws a frame, and with the wood behind his
 *  half open lids 480 (drawcheck, 12-26) */
const STRIP = 8, PX = 1.4;
export function points(c: G, x: number, y: number, n: number, step: number, r: number, t: number, a: number, w: number) {
  const S = Math.max(2, Math.round(step)), big = r * 6.53, key = `points ${S} ${r}`; let q = minis.get(key);
  if (!q) { if (!D.part('warm')) return; q = document.createElement('canvas'); q.width = Math.ceil(2 * STRIP * S * PX); q.height = Math.ceil(big * PX); const g = q.getContext('2d'); if (g) { g.scale(PX, PX); g.imageSmoothingQuality = 'high'; for (let j = 0; j < STRIP; j++) D.put(g, 'warm', (2 * j + 1) * S, big / 2, false, (0.073 * big) / 14); } minis.set(key, q); }
  const was = c.globalAlpha;
  for (let odd = 0; odd < 2; odd++) for (let i = odd; i < n; i += 2 * STRIP) {
    const many = Math.min(STRIP, Math.ceil((n - i) / 2)), left = x + (i - 1) * step, wide = 2 * many * step; if (left > w || left + wide < 0) continue;
    c.globalAlpha = was * Math.min(1, a * 1.35 * (0.55 + 0.25 * Math.sin(t * 1.5 + i * 1.7 + y))); c.drawImage(q, 0, 0, 2 * many * S * PX, q.height, left, y - big / 2, wide, big);
  }
  c.globalAlpha = was;
}
/** he himself in his sleep: a soft light that comes and goes with his breath; no ring */
export const asleepHere = (c: G, x: number, y: number, big: number, t: number, a: number) => { D.put(c, 'halo', x, y, false, big * (1.25 + 0.14 * Math.sin(t * 1.9)), a * 0.75); };
/** where she comes next: her outline, faint, and it stays till she is there */
export const ghost = (c: G, x: number, y: number, a: number) => S.put(c, 'ghost', x, y, false, K, a);
/** light that goes out towards the trunk she hangs by (made once each; `side`: which way from her it shines) */
const fades = new Map<string, CanvasGradient>();
function faded(c: G, rgb: string, a: number, side: number) {
  const key = `${rgb}|${a}|${side}`; let q = fades.get(key);
  if (!q) { q = c.createLinearGradient(0, 0, side * 130, 0); q.addColorStop(0, `rgba(${rgb}, 0)`); q.addColorStop(0.25, `rgba(${rgb}, ${a * 0.12})`); q.addColorStop(1, `rgba(${rgb}, ${a})`); fades.set(key, q); }
  return q;
}
/** how far she hears, on the side of her ear: a half round of light, `r` px, out from (x, y); no edge down its middle */
export function hears(c: G, x: number, y: number, r: number, side: 1 | -1, a: number, gold: boolean, /** only its rim, so wide; 0: all of it, filled */ wide: number) {
  const rgb = gold ? '255, 224, 150' : '245, 242, 255', from = side > 0 ? -Math.PI / 2 : Math.PI / 2, was = c.globalAlpha; c.save(); c.translate(x, y); c.globalAlpha = was * a; c.beginPath(); c.arc(0, 0, r, from, from + Math.PI);
  if (!wide) { c.closePath(); c.fillStyle = faded(c, rgb, 1, side); c.fill(); } else for (let k = 5; k >= 0; k--) { c.lineWidth = wide * (0.5 + 0.22 * k * k); c.strokeStyle = faded(c, rgb, k ? 0.09 : 0.75, side); c.stroke(); }
  c.restore();
}
/** a breath of light on its way out from somebody: no line drawn with a compass */
export function breath(c: G, x: number, y: number, r: number, from: number, to: number, wide: number, a: number, gold = false) {
  c.save(); c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, from, to); const was = c.globalAlpha; c.globalAlpha = was * a; for (let k = 5; k >= 0; k--) { c.lineWidth = wide * (0.5 + 0.22 * k * k); c.strokeStyle = gold ? `rgba(255, 224, 150, ${k ? 0.09 : 0.7})` : `rgba(240, 236, 255, ${k ? 0.08 : 0.6})`; c.stroke(); } c.restore();
}
/** the dark she is shown in where she is out of the picture: his sleep's own violet, soft at its edge */
export function spot(c: G, x: number, y: number, r: number) { c.save(); for (const [k, a] of [[1.16, 0.25], [1.08, 0.4], [1, 0.9]] as const) { c.fillStyle = `rgba(26, 18, 58, ${a})`; c.beginPath(); c.arc(x, y, r * k, 0, Math.PI * 2); c.fill(); } c.restore(); }
/** the flower she shows him opens */
export const shown = (c: G, x: number, y: number, open: boolean, a: number, t: number) => { c.save(); c.globalAlpha *= a; D.put(c, 'warm', x, y, false, open ? 1.25 : 0.7, 1); if (open) wood.flower(c, x, y, 1, true, 1, t); c.restore(); };
/** HIS SLEEP: under his lids it is a deep violet, and her boughs are there as light (screen px; `at` puts a place of the world into it, `k`: how large) */
/** ONE LID, made once for each shape of the glass (how wide, how tall it stands when shut, in the world's px): his fur, plum for the night, deeper towards the middle of it; along its straight edge the last light of
 *  the evening shines through, warm; its lashes hang below. Drawn along the edge's curve in `eyelids` */
interface Lid { cv: HTMLCanvasElement; /** px of it to one of the world */ d: number; /** from its top to its edge, and how far the lashes hang below that (the world's px) */ tall: number; hang: number; w: number }
const lidsMade = new Map<string, Lid>();
function lid(w: number, tall: number, upper: boolean): Lid | null {
  /* (the view comes nearer and goes further off all the while: one picture for each shape, a little larger or smaller) */ const key = `${Math.round((w / tall) * 4)} ${upper}`; let q = lidsMade.get(key); if (q) return q;
  const fur = S.part('lidfur'), lash = S.part('lashes'); if (!fur || !lash) return null;
  const hang = upper ? 62 : 34, d = Math.min(1.5, 1000 / w), cv = document.createElement('canvas'); cv.width = Math.ceil(w * d); cv.height = Math.ceil((tall + hang) * d); const g = cv.getContext('2d'); if (!g) return null;
  g.scale(d, d); g.imageSmoothingQuality = 'high';
  const tile = g.createPattern(fur.c, 'repeat'); g.save(); g.scale(0.8, 0.8); g.fillStyle = tile ?? '#3e2a42'; g.fillRect(0, 0, w / 0.8, tall / 0.8); g.restore();
  const down = g.createLinearGradient(0, 0, 0, tall); for (const [u, c] of [[0, 'rgba(13, 9, 32, 0.94)'], [0.45, 'rgba(18, 12, 38, 0.72)'], [0.8, 'rgba(30, 17, 42, 0.3)'], [1, 'rgba(40, 22, 40, 0)']] as const) down.addColorStop(u, c); g.fillStyle = down; g.fillRect(0, 0, w, tall);
  // (the dark a little deeper in the middle)
  g.save(); g.translate(w / 2, tall * 0.5); g.scale(w * 0.55, tall * 0.62); const mid = g.createRadialGradient(0, 0, 0, 0, 0, 1); mid.addColorStop(0, 'rgba(9, 6, 26, 0.6)'); mid.addColorStop(1, 'rgba(9, 6, 26, 0)'); g.fillStyle = mid; g.fillRect(-1.2, -1.2, 2.4, 2.4); g.restore();
  // (the last light, through the edge)
  const warm = g.createLinearGradient(0, tall - 105, 0, tall); for (const [u, c] of [[0, 'rgba(232, 132, 92, 0)'], [0.55, 'rgba(232, 132, 92, 0.11)'], [0.86, 'rgba(244, 160, 104, 0.3)'], [1, 'rgba(255, 200, 142, 0.62)']] as const) warm.addColorStop(u, c); g.fillStyle = warm; g.fillRect(0, tall - 105, w, 105);
  // (its own soft shadow on what is still seen)
  const soft = g.createLinearGradient(0, tall, 0, tall + 20); soft.addColorStop(0, 'rgba(24, 12, 30, 0.5)'); soft.addColorStop(1, 'rgba(24, 12, 30, 0)'); g.fillStyle = soft; g.fillRect(0, tall, w, 20);
  const n = Math.round(w / (upper ? 21 : 34)), one = 28, k = lash.c.width / lash.w;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * w + 7 * Math.sin(i * 12.9), out = (x - w / 2) / (w / 2), v = (i * 7 + (i >> 2)) % 5, s = upper ? 0.82 + 0.2 * Math.abs(Math.sin(i * 3.7)) : 0.5 + 0.12 * Math.abs(Math.sin(i * 5.1));
    // (they fan out to both sides, as lashes do)
    g.save(); g.translate(x, tall - 2.5); g.rotate(-out * 0.42 + 0.05 * Math.sin(i * 8.3)); g.scale(out < 0 ? -s : s, s); g.drawImage(lash.c, Math.max(0, one * v - 9) * k, 0, (v ? one : one - 9) * k, lash.c.height, v ? -14 : -5, 0, v ? one : one - 9, lash.h); g.restore();
  }
  q = { cv, d, tall, hang, w }; lidsMade.set(key, q); return q;
}
/** (both are made as the level opens, under its title: never in the blink itself) */
export const warmLids = (w: number, h: number): boolean => !!lid(w, h * 0.62, true) && !!lid(w, h * 0.62, false);
/** half of what is open yet, in the middle of it (px of the world) */
const eyeOpen = (h: number, shut: number): number => (h / 2) * (1 - Math.min(1, shut));
/** HIS LIDS, from inside, `shut` 0 to 1: they come together as an eye does, at its corners first, and the last of the night he sees is in the middle, where he stands (the lead, 12-26: before it was brown and flat) */
export function eyelids(c: G, w: number, h: number, shut: number) {
  if (shut <= 0) return; const s = Math.min(1, shut), up = lid(w, h * 0.62, true), low = lid(w, h * 0.62, false);
  if (!up || !low) { drawEyelids(c, w, h, shut); return; }
  // (half of what is open yet, in the middle; and how much less of it there is out at the corners)
  const open = eyeOpen(h, s), k = Math.min(1, s / 0.45), round = 0.74 * k * k * (3 - 2 * k), edge = (u: number) => h / 2 - open * (1 - round * (2 * u - 1) ** 2) + 5 * s, N = 14, was = c.globalAlpha;
  for (const q of [low, up]) {
    c.save(); if (q === low) { c.translate(w, h); c.rotate(Math.PI); }
    for (let i = 0; i < N; i++) {
      // (each slice slants with the edge, so the edge has no steps)
      const u0 = i / N, u1 = (i + 1) / N, x0 = u0 * w, wide = w / N, y0 = edge(u0), y1 = edge(u1), over = Math.min(wide + 0.8, w - x0), px = q.cv.width / w, z = w / q.w;
      c.save(); c.transform(1, (y1 - y0) / wide, 0, 1, 0, y0 - (x0 * (y1 - y0)) / wide); c.drawImage(q.cv, x0 * px, 0, over * px, q.cv.height, x0, -q.tall * z, over, (q.tall + q.hang) * z); c.restore();
    }
    c.restore();
  }
  // (and shut, the light goes out along the line where they meet)
  const gone = Math.max(0, (s - 0.86) / 0.14); if (gone > 0) { c.globalAlpha = was * gone; const g = c.createLinearGradient(0, h / 2 - 130, 0, h / 2 + 130); g.addColorStop(0, 'rgba(13, 9, 32, 0)'); g.addColorStop(0.5, 'rgba(13, 9, 32, 0.8)'); g.addColorStop(1, 'rgba(13, 9, 32, 0)'); c.fillStyle = g; c.fillRect(0, h / 2 - 130, w, 260); c.globalAlpha = was; }
}
let night: HTMLCanvasElement | null = null;
export function lids(c: G, w: number, h: number, t: number) {
  if (!night) { night = document.createElement('canvas'); night.width = 2; night.height = 256; const g = night.getContext('2d'); if (g) { const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, '#0d0a26'); f.addColorStop(0.6, '#241a4e'); f.addColorStop(1, '#35286a'); g.fillStyle = f; g.fillRect(0, 0, 2, 256); } }
  c.drawImage(night, 0, 0, w, h); for (let k = 0; k < 9; k++) mini(c, 'star', 32, (g, m) => D.put(g, 'star', m, m, false, 0.4), ((k * 0.37 + 0.11) % 1) * w, ((k * 0.23 + 0.05) % 0.62) * h, 0.5 + 0.22 * (k % 3), 0.35 + 0.25 * Math.sin(t * 0.8 + k * 2.1));
}

/** a few words in lines no wider than `most`: where they fall into two sentences and each has room, one under the other, so that no word stands alone */
export function lines(c: G, text: string, most: number): string[] {
  const fill = (t: string, by: RegExp) => t.split(by).reduce<string[]>((q, b) => { const l = `${q.at(-1) ?? ''} ${b}`.trim(); if (q.length && c.measureText(l).width <= most) q[q.length - 1] = l; else q.push(b); return q; }, []);
  const all = fill(text, / /); if (all.length !== 2) return all;
  const cuts = [...text.matchAll(/[.!?,] /g)].map((m) => [text.slice(0, m.index + 1), text.slice(m.index + 2)]).filter((q) => q.every((l) => c.measureText(l).width <= most)), long = (q: readonly string[]) => Math.max(...q.map((l) => c.measureText(l).width));
  const at = cuts.length ? cuts : text.split(' ').map((_, i, w) => [w.slice(0, i).join(' '), w.slice(i).join(' ')]).filter((q) => q[0] && q.every((l) => c.measureText(l).width <= most)); return at.length ? at.reduce((a, b) => (long(b) < long(a) ? b : a)) : all;
}
/** HER BOOK (the last picture): `n` leaves on two rings of vine, `at` how many are turned (1.5: the second is half over), each with its lines on it, set in `font`. (x, y) is the middle of its top edge, `w` its width */
export function book(c: G, x: number, y: number, w: number, leaves: readonly (readonly string[])[], at: number, a: number, font: (px: number) => string) {
  const p = S.part('leaf'); if (!p || a <= 0.01) return; const k = w / 519, h = 372 * k, n = leaves.length, i = Math.min(n - 1, Math.floor(at)), u = i === n - 1 ? 0 : at - i;
  c.save(); c.translate(x, y); c.globalAlpha *= a;
  // (moonlight on the night behind it, and what still lies under the leaf he sees)
  D.put(c, 'warm', 0, h * 0.5, false, k * 3.4, a * 0.5);
  const lay = (j: number, words: boolean, sy: number, dim: number) => {
    c.save(); c.scale(1, sy); c.drawImage(p.c, -w / 2, 0, w, h); if (dim > 0) { c.globalAlpha *= dim; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#2a1c3c'; c.fillRect(-w * 0.485, h * 0.03, w * 0.97, h * 0.94); c.globalAlpha = a; }
    if (words) {
      c.fillStyle = '#4b2c25'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const L = leaves[j], px = w * 0.0545, most = w * 0.8; c.font = font(px);
      const set = L.map((t) => lines(c, t, most)), all = set.reduce((q, l) => q + l.length, 0), gap = Math.min(px * 1.3, (h * 0.84 - all * px * 1.28) / Math.max(1, L.length)); let at0 = h * 0.52 - (all * px * 1.28 + gap * (L.length - 1)) / 2 + px;
      set.forEach((l) => { l.forEach((t) => { c.fillText(t, -most / 2, at0); at0 += px * 1.28; }); at0 += gap; });
    }
    c.restore();
  };
  for (let j = Math.min(n - 1 - i, 2); j > 0; j--) { c.save(); c.translate(j * 3.2 * k * 1.6, j * 4 * k * 1.6); c.rotate(j * 0.008); if (j === 1 && u > 0) lay(i + 1, true, 1, 0); else lay(i, false, 1, 0.12 * j); c.restore(); }
  // (the leaf turns up over the rings: its face, foreshortened; then its back, and that goes out as it lies down behind)
  if (u < 0.5) lay(i, true, Math.cos(Math.PI * u), 0.3 * u); else { c.save(); c.globalAlpha *= Math.max(0, 1 - (u - 0.5) * 2.2); lay(i, false, Math.cos(Math.PI * u) * 0.8, 0.22); c.restore(); }
  for (const s of [-1, 1]) for (const [col, wd] of [['#2c2136', 7], ['#6f8a4f', 4.2], ['#a9c07a', 1.4]] as const) { c.strokeStyle = col; c.lineWidth = wd * k * 1.6; c.beginPath(); c.ellipse(s * w * 0.24, 2 * k, 6 * k * 1.6, 13 * k * 1.6, 0.12 * s, 0, 7); c.stroke(); }
  c.restore();
}
