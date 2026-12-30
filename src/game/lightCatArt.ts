/**
 * lightCat's picture (ENG-W6HERD): he is carved from the Shadow Prowler's own frames (reference/art/w3-cat/pack.py: bodies without head and tail, one face, his collar, his ears, a paw), and put together here every
 * frame, so that one head looks, listens and nods on every body. HIS EYES ARE PAINTED HERE, for they live: they hang on the light. The tail is a stroke with a will of its own. Every layer in the world's px.
 */
import { trackAtlas } from './atlasLoader.ts';
import { CAT, type CatHall } from './lightCat.ts';
import { CAT_EYES, CAT_HALL_URL, CAT_PARTS, LIGHT_CAT_URL, type CatPart } from './lightCatData.ts';

type C = CanvasRenderingContext2D;
type Part = keyof typeof CAT_PARTS;
const K = { ink: '#0d0e1b', fur: '#454d72', furLow: '#353b59', mark: '#2c3150', cold: '#9ec8ee', back: '#141830', heart: '#fffde2', warm: '#ffce5c' };
const PIC: Record<'cat' | 'hall', { im: HTMLImageElement | null; ready: boolean }> = { cat: { im: null, ready: false }, hall: { im: null, ready: false } };
/** asked for, and there: both pictures */
export function loadCatArt(): boolean {
  for (const k of ['cat', 'hall'] as const) { const p = PIC[k]; if (p.im || typeof Image === 'undefined') continue; const im = (p.im = new Image()); trackAtlas(im, k === 'cat' ? LIGHT_CAT_URL : CAT_HALL_URL, () => { p.ready = true; }, () => { p.im = null; }, () => { p.im = null; p.ready = false; }); }
  return PIC.cat.ready && PIC.hall.ready;
}
/** a part with its own point at the origin, `s` times as big */
function part(c: C, n: Part, sx = 1, sy = sx) { const im = PIC.cat.im, P: CatPart = CAT_PARTS[n]; if (im && PIC.cat.ready) c.drawImage(im, P.x, P.y, P.w, P.h, -P.ox * sx, -P.oy * sy, (P.w / 2) * sx, (P.h / 2) * sy); }
/** soft lights, painted once and then only laid down (PERFORMANCE-RULES §8) */
const GLOW: Record<string, HTMLCanvasElement> = {};
function glow(c: C, x: number, y: number, r: number, a: number, rgb: string) {
  if (typeof document === 'undefined' || a <= 0.01) return; let g = GLOW[rgb];
  if (!g) { g = GLOW[rgb] = document.createElement('canvas'); g.width = g.height = 128; const q = g.getContext('2d'); if (!q) return; const f = q.createRadialGradient(64, 64, 1, 64, 64, 64); f.addColorStop(0, `rgba(${rgb},1)`); f.addColorStop(0.3, `rgba(${rgb},.52)`); f.addColorStop(0.65, `rgba(${rgb},.14)`); f.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = f; q.fillRect(0, 0, 128, 128); }
  c.globalAlpha = Math.min(1, a); c.drawImage(g, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
}
const TEAL = '96,232,220', GOLD = '255,206,104', LEAF = '170,222,96', RED = '255,84,70';
/** how bright the stone on his collar is, 0 to 1: in the fight it burns; he pats the last of the light, and it goes out; asleep, it is there again, faintly */
export const collarLight = (H: Pick<CatHall, 'mode' | 't'>): number => { if (H.mode !== 'flat') return 1; const out = Math.max(0, 1 - Math.max(0, H.t - CAT.pat - 0.5) / 0.8), back = Math.max(0, Math.min(1, (H.t - CAT.collar.back) / 1.6)); return Math.max(out, back * CAT.collar.faint); };
/** how his back half goes, -1 to 1: slow, then faster, and still for a blink before he leaps */
export const wiggleOf = (t: number, secs: number): number => { const u = t / secs; if (u < 0.12 || u > 0.93) return 0; const w = (u - 0.12) / 0.81; return Math.sin(t * (13 + 13 * w)) * (0.45 + 0.55 * w); };

/** the hall: 1800 px wide, its floor 830 under its top; the light in it grows with every mushroom that wakes */
const HALL = { w: 1800, h: 1180, floor: 830 };
export function drawHall(c: C, H: CatHall, v: { x: number; y: number; w: number; h: number }, t: number) {
  loadCatArt(); const F = H.R.floor, lit = H.lit.filter(Boolean).length - (H.done ? 1 : 0) + H.spots, dark = Math.max(0, 0.42 - 0.06 * lit), x0 = v.x - 60, y0 = v.y - 60, w = v.w + 120, h = v.h + 120, top = F - HALL.floor;
  c.fillStyle = K.back; c.fillRect(x0, y0, w, h); const im = PIC.hall.im;
  if (im && PIC.hall.ready) { const k = im.width / HALL.w, a = Math.max(0, x0), b = Math.min(HALL.w, x0 + w), p = Math.max(top, y0), q = Math.min(top + HALL.h, y0 + h); if (b > a && q > p) c.drawImage(im, a * k, (p - top) * k, (b - a) * k, (q - p) * k, a, p, b - a, q - p); }
  if (dark > 0) { c.fillStyle = `rgba(12,14,34,${dark.toFixed(2)})`; c.fillRect(x0, y0, w, h); }
  H.R.caps.forEach((q, i) => { if (q.x > x0 - 320 && q.x < x0 + w + 320) cap(c, q.x, F, i === H.last ? H.grown : H.up, H.lit[i], H.onto === i && H.h > 0 && H.mode === 'puzzled' ? Math.max(0, 1 - H.t * 2.5) : 0, t, q.high, q.spots ? H.spots : undefined); });
  const L: CatPart = CAT_PARTS.lip, wide = L.w / 2; for (let x = Math.floor(x0 / wide) * wide; x < x0 + w; x += wide) { c.save(); c.translate(x, F); part(c, 'lip'); c.restore(); }
}
/** a mushroom: asleep in round one, a bud; then up; and lit. `press`: he has just come down on it. So far under its top its stalk begins (px, for a cap 156 wide) */
const NECK = 44, SPOTS = [[-0.5, 17, 9], [0.04, 11, 10], [0.52, 16, 9]] as const;
function cap(c: C, x: number, F: number, up: number, lit: boolean, press: number, t: number, high: number, spots?: number) {
  const e = up * up * (3 - 2 * up), bud = 34 / high, h = high * (bud + (1 - bud) * e) * (1 - 0.16 * press), s = ((CAT.cap.half * (spots === undefined ? 1 : 1.28)) / 100) * (0.27 + 0.73 * e) * (1 + 0.1 * press), sy = s * (1.5 - 0.5 * e) * (1 - 0.12 * press), tall = high > 140, H0 = tall ? 190 : 92, breath = 1 + 0.03 * Math.sin(t * 2 + x);
  if (lit) { glow(c, x, F - h + 14, 235 * breath, 0.42, TEAL); glow(c, x, F - h + 10, 120 * breath, 0.5, TEAL); }
  c.save(); c.translate(x, F + 3); part(c, tall ? (lit ? 'stalkTallLit' : 'stalkTallDark') : lit ? 'stalkLowLit' : 'stalkLowDark', s / 0.78, Math.max(0.12, (h - NECK * (sy / 0.78)) / (H0 - NECK))); c.restore();
  c.save(); c.translate(x, F - h); part(c, lit ? 'capLit' : 'capDark', s, sy); c.restore();
  if (spots !== undefined && e > 0.5) SPOTS.forEach(([a, b, r], i) => { const awake = lit || spots > i, X = x + a * 100 * s, Y = F - h + b; if (awake) glow(c, X, Y, 95 * breath, 0.75, GOLD); c.fillStyle = awake ? '#fff3c4' : '#7a83ab'; c.beginPath(); c.ellipse(X, Y, r * e, r * 0.62 * e, 0, 0, 7); c.fill(); });
}
/** `part`: its shine lies behind Pokey, and it itself before him */
export function drawBead(c: C, H: CatHall, t: number, which: 'both' | 'shine' | 'bead' = 'both') {
  const b = H.bead, bites = b.mode === 'mouth' ? EASED.get(H)?.mouth : undefined; if (b.mode === 'under' || b.h < 0) return; const bx = bites?.x ?? b.x, y = bites?.y ?? H.R.floor - b.h, out = H.mode === 'flat' ? Math.max(0, 1 - Math.max(0, H.t - CAT.pat) * 5) : 1, last = b.mode === 'last'; if (out <= 0) return;
  if (which !== 'bead') { const beat = 1 + 0.05 * Math.sin(t * 6); glow(c, bx, y, (last ? 62 : 165) * beat, 0.6 * out, LEAF); glow(c, bx, y, (last ? 34 : 74) * beat, 0.95 * out, GOLD); } if (which === 'shine') return;
  const r = (last ? 5.5 : 10.5) * (0.6 + 0.4 * out);
  // (sparks that come after it, and a small cross of light)
  c.fillStyle = '#ffeca0'; for (let k = 0; k < 4; k++) { const a = t * (1.3 + 0.2 * k) + k * 1.7, f = b.mode === 'flies' ? 1 : 0, X = bx - (f * b.vx * (0.035 + 0.035 * k)) + Math.cos(a) * r * 2.2, Y = y + f * b.vy * 0.02 * k + Math.sin(a * 1.3) * r * 1.9; c.beginPath(); c.arc(X, Y, 1.4 + 0.8 * Math.abs(Math.sin(a * 2)), 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,240,178,.5)'; const q = r * (1.9 + 0.2 * Math.sin(t * 7)); c.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, R = k % 2 ? r * 0.95 : q; c.lineTo(bx + Math.cos(a) * R, y + Math.sin(a) * R); } c.closePath(); c.fill();
  c.fillStyle = K.warm; c.strokeStyle = '#d99a33'; c.lineWidth = 1.8; c.beginPath(); c.arc(bx, y, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = K.heart; c.beginPath(); c.arc(bx, y, r * 0.66, 0, 7); c.fill();
}
export interface Pose { /** the light of his collar, where it is not his rule's to say */ pact?: number; /** his shoulders and his hips over the floor (px) */ front: number; back: number; /** how long he is */ long: number; /** his hips to the side: the wiggle */ sway: number; head: number; /** his pupils, 0 slits to 1 all black */ wide: number; shut?: number; ears: number; tail: number; paw: number; lick?: number; at?: number; ask?: boolean; walk?: number; you?: boolean; /** one eye open: he is only washing, you see */ peeks?: boolean; /** he looks the other way */ aloof?: boolean }
/** what he is doing now, as a pose */
export function poseOf(H: CatHall, t: number): Pose {
  const p: Pose = { front: 58, back: 60, long: 128, sway: 0, head: 0, wide: 0.35, ears: 0, tail: 0.25 * Math.sin(t * 1.6), paw: 0 }, T = H.t;
  if (H.mode === 'watches') return { ...p, ...(H.bead.mode === 'rests' && Math.abs(H.bead.x - H.x) > CAT.keeps.sees ? { walk: T * 17, long: 146 } : {}), front: 50, wide: 0.7, ears: 1, tail: 0.5 * Math.sin(t * 9) };
  if (H.mode === 'wiggles') { const w = wiggleOf(T, H.secs), k = Math.min(1, T * 6); return { ...p, front: 58 - 32 * k, back: 60 + 12 * k, sway: w, head: 10 * k, wide: 0.7 + 0.3 * k, ears: 1, tail: 1.1 * Math.sin(T * 17), long: 128 - 10 * k }; }
  if (H.mode === 'leaps') { const u = T / H.long; return { ...p, front: 60, back: 52, long: 168, head: -6, wide: 1, ears: -0.6, tail: 0.1, paw: 1, at: u }; }
  if (H.mode === 'puzzled' && H.smug) return { ...p, front: 60, back: 44, long: 106, wide: 0.25, tail: 0.5 * Math.sin(T * 6) };
  if (H.mode === 'puzzled') { const k = Math.min(1, T * 5), look = T > 0.5; return { ...p, front: 46, back: 52 + 12 * Math.sin(Math.min(1, T * 4) * Math.PI), head: look ? 16 : 4, wide: look ? 0.25 : 1, ears: look ? -0.3 : 1, paw: look ? 0.45 + 0.2 * Math.sin(T * 7) : 0, tail: 0.6 * k * Math.sin(T * 5), ask: T > 0.75 }; }
  if (H.mode === 'runs') return { ...p, front: 56 + 8 * Math.sin(T * 16), back: 56 - 8 * Math.sin(T * 16), long: 146, walk: T * 17, head: -8, wide: 0.6, ears: 0.4, tail: 0.7 };
  if (H.mode === 'dares') return { ...p, front: 30, back: 70, long: 120, sway: 0.7 * Math.sin(T * 9), head: 4, wide: 0.9, ears: 1, tail: 1.1 * Math.sin(T * 9) };
  if (H.mode === 'walks') return { ...p, front: 52, back: 52, walk: t * 7, wide: 0.5 };
  if (H.mode === 'aloof') return { ...p, front: 74, back: 44, long: 100, head: -10, shut: T > 0.9 ? 0.45 : 1, wide: 0.2, ears: T > 0.9 ? -0.7 : 0.2, tail: 1.2 * Math.sin(T * (7 + 7 * T)), aloof: true };
  // (spot by spot: he washes; he washes, and looks; he nods)
  if (H.mode === 'washes' && H.spots === 2) return { ...p, front: 56, back: 38, long: 106, shut: H.sees ? 0.35 : 1, head: H.sees ? 0 : 18 + 2 * Math.sin(T * 2), ears: H.sees ? 1 : -0.4, wide: 0.3, tail: 0.1 * Math.sin(t) };
  if (H.mode === 'washes') return { ...p, front: 62, back: 40, long: 104, shut: 1, peeks: H.sees && H.spots > 0, paw: 0.9, lick: Math.sin(T * 9), head: 6, wide: 0.8 };
  if (H.mode === 'bats') return { ...p, front: 78, back: 48, paw: 1.5, wide: 1, ears: 1 };
  if (H.mode === 'down') return { ...p, long: 150, wide: 0.6 };
  if (H.mode === 'flat') { const pat = T > CAT.pat - 0.25 && T < CAT.pat + 1.6; return { ...p, front: 20, back: 24, long: 158, head: 14, ears: -0.5, shut: T < 0.9 || T > 7 ? 1 : T < CAT.pat ? 0.45 : 0, wide: T > CAT.pat ? 0.9 : 0.5, tail: 0.15 * Math.sin(t), paw: pat ? (T < CAT.pat ? 0.9 : 0.12) : 0, you: T > CAT.pat + 0.6 }; }
  return { ...p, front: 62, back: H.round === 2 ? 36 : 44, long: 108 };
}
const WALKS: readonly Part[] = ['walk0', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5'], RUNS: readonly Part[] = ['run0', 'run1', 'run2', 'run3', 'run4', 'run5', 'run6'];
/** which of his bodies, and how his head sits on it: down (px), and turned (radians) */
function bodyOf(H: CatHall, P: Pose): { b: Part; dy: number; turn: number } {
  const far = H.x * H.d, turnOf = (n: number, step: number) => ((Math.floor(far / step) % n) + n) % n, m = H.mode;
  if (m === 'leaps' || m === 'down') return { b: 'leap', dy: 0, turn: -0.06 };
  if (m === 'wiggles' || (m === 'dares' && H.h <= 0)) return { b: 'bow', dy: -14, turn: 0 };
  if (m === 'flat') return { b: 'flat', dy: -16, turn: 0.1 };
  if (m === 'runs' || m === 'dares') return { b: RUNS[turnOf(7, 46)], dy: 2, turn: -0.05 };
  if (P.walk) return { b: WALKS[turnOf(6, 25)], dy: 0, turn: 0 };
  if (m === 'washes' || m === 'sits' || m === 'aloof' || (m === 'puzzled' && H.smug)) return { b: 'sit', dy: -16, turn: m === 'aloof' ? -0.26 : -0.1 };
  return { b: 'crouch', dy: 0, turn: 0 };
}
/** how his ears stand: near and far, each turned (degrees), so tall, and from behind */
type Ears = { n: number; nt: number; f: number; ft: number; back: number };
const EARS: Record<'up' | 'keen' | 'flat' | 'one' | 'soft', Ears> = { up: { n: -16, nt: 1, f: 16, ft: 1, back: 0 }, keen: { n: -5, nt: 1.08, f: 22, ft: 1.08, back: 0 }, flat: { n: -70, nt: 0.66, f: 58, ft: 0.64, back: 1 }, one: { n: -50, nt: 0.92, f: 16, ft: 1, back: 1 }, soft: { n: -34, nt: 0.88, f: 32, ft: 0.88, back: 0 } };
const earsOf = (H: CatHall, P: Pose): Ears => { const m = H.mode; if (m === 'aloof') return EARS.one; if (m === 'washes') return P.peeks || H.sees ? EARS.one : EARS.soft; if (m === 'puzzled') return H.smug ? EARS.soft : P.ears < 0 ? EARS.one : EARS.keen; if (m === 'flat') return H.t > CAT.pat + 0.6 ? EARS.keen : EARS.soft; if (m === 'leaps' || m === 'down') return EARS.up; return P.ears > 0.3 ? EARS.keen : EARS.up; };
/** one eye, its middle at the origin. look: where to, -1 to 1 each way; open: 1 wide, 0 shut */
function eye(c: C, near: boolean, rx: number, ry: number, lx: number, ly: number, open: number, wide: number) {
  const out = near ? -1 : 1;
  if (open < 0.12) {
    // (shut: his own fur over it, and one dark line that says so, with its lashes: to be read on a phone)
    c.fillStyle = 'rgba(66,75,112,.42)'; for (const k of [1.62, 1.42, 1.2]) { c.beginPath(); c.ellipse(near ? 0 : -1, 0, rx * k * (near ? 1 : 0.94), ry * k, 0, 0, 7); c.fill(); }
    c.strokeStyle = '#090a15'; c.lineWidth = 3.8; c.beginPath(); c.moveTo(-rx * 0.92, 0); c.quadraticCurveTo(0, ry * 1.25, rx * 0.92, 0); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(out * rx * 0.9, 0); c.lineTo(out * (rx * 0.9 + 5.5), -ry * 0.12); c.moveTo(out * rx * 0.66, ry * 0.4); c.lineTo(out * (rx * 0.66 + 5), ry * 0.66); c.stroke(); return;
  }
  c.fillStyle = K.ink; c.beginPath(); c.ellipse(0, 0, rx + 1.9, ry + 1.9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(out * rx * 0.8, -ry * 0.75); c.lineTo(out * (rx + 7), -ry * 0.62); c.lineTo(out * (rx + 1), -ry * 0.05); c.closePath(); c.fill();
  c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.clip(); c.fillStyle = '#9fdf72'; c.fillRect(-rx, -ry, rx * 2, ry * 2); c.fillStyle = '#c4f691'; c.beginPath(); c.ellipse(0, ry * 0.75, rx * 1.1, ry * 1.05, 0, 0, 7); c.fill();
  const X = lx * rx * 0.36, Y = ly * ry * 0.32, r = rx * (0.18 + 0.52 * wide); c.fillStyle = '#0b0d18'; c.beginPath(); c.ellipse(X, Y, r, ry * (0.72 + 0.05 * wide), 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(X - r * 0.4, Y - ry * 0.34, ry * 0.24, 0, 7); c.fill(); c.beginPath(); c.arc(X + r * 0.4, Y + ry * 0.3, ry * 0.1, 0, 7); c.fill();
  if (open < 0.95) { const y = ry * (1 - 2 * open), y2 = y + ry * 0.36; c.fillStyle = '#56608c'; c.strokeStyle = K.ink; c.lineWidth = 2.8; c.beginPath(); c.moveTo(-rx * 1.2, y + (near ? -1 : 1) * ry * 0.12); c.quadraticCurveTo(0, y2, rx * 1.2, y + (near ? 1 : -1) * ry * 0.12); c.lineTo(rx * 1.3, -ry * 1.5); c.lineTo(-rx * 1.3, -ry * 1.5); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
/** what has to go over softly from one pose to the next: his head and his ears */
interface Eased { /** where the light is when he has it (px in the world) */ mouth: { x: number; y: number }; t: number; y: number; x: number; turn: number; e: Ears; body: Part; since: number; mode: string }
const EASED = new WeakMap<CatHall, Eased>();
/** his collar on his neck, from the middle of the back of his head: where, how turned, how wide his neck is there, how far it goes back and forward, where the stone sits, where the fur over it begins */
const WORN = { sit: { x: 2, y: 38, a: -1.18, wide: 50, from: 7, to: 24, bow: 16, fur: 3 }, goes: { x: -8, y: 10, a: -0.3, wide: 58, from: 5, to: 24, bow: 16, fur: 2 }, flat: { x: -6, y: 8, a: -0.2, wide: 52, from: 5, to: 24, bow: 16, fur: 2 }, air: { x: -8, y: 6, a: -0.2, wide: 56, from: 5, to: 24, bow: 16, fur: 2 } } as const;
/** his neck is so far before his middle, on every body: his face stays where it was */
const AT = 17;
/** `P`: another pose than the one his rule asks for, and `ears`: how he holds them (his story pictures, reference/art/w3-cat/small.html) */
export function drawCat(c: C, H: CatHall, t: number, P: Pose = poseOf(H, t), ears0?: keyof typeof EARS) {
  if (!loadCatArt()) return; const F = H.R.floor, B = bodyOf(H, P), b: CatPart = CAT_PARTS[B.b], T = H.t, air = H.mode === 'leaps' || H.mode === 'down', flat = H.mode === 'flat';
  // his shadow, on what is under him
  c.fillStyle = 'rgba(6,8,20,.42)'; c.beginPath(); c.ellipse(H.x - H.d * 14, F - (H.onto !== null && !air ? H.h : 0) - 1, flat ? 120 : 84, 8, 0, 0, 7); c.fill();
  c.save(); c.translate(H.x, F - H.h); c.scale(H.d, 1); c.lineJoin = c.lineCap = 'round'; if (H.mode === 'leaps') { c.translate(0, -50); c.rotate((P.at! - 0.45) * 0.9); c.translate(0, 50); }
  const want = ears0 ? EARS[ears0] : earsOf(H, P); let E = EASED.get(H); const n = b.neck!, by = n[1] + B.dy + (P.lick ? 2 * P.lick : 0) + (H.mode === 'washes' && H.spots === 2 && !H.sees ? 14 + 3 * Math.sin(T * 2) : 0), dt = E ? t - E.t : 9;
  // (his chin never in the floor)
  const y1 = air ? by : Math.min(by, -66), eyesAt = { x: H.x + H.d * (AT + 62), y: F - H.h + y1 + 22 }, dx = (H.eyes.x - eyesAt.x) * H.d, dy = F - H.eyes.h - eyesAt.y, off = Math.hypot(dx, dy) || 1, calm = P.you || P.aloof || (P.shut ?? 0) > 0.6, turn1 = B.turn + (calm ? 0 : Math.max(-0.2, Math.min(0.2, Math.atan2(dy, Math.max(40, dx)) * 0.28))) + (P.ask ? 0.2 * Math.sin(T * 3) : 0);
  if (!E || dt > 0.4 || dt < 0) { E = { mouth: { x: 0, y: 0 }, t, x: 0, y: y1, turn: turn1, e: { ...want }, body: B.b, since: t, mode: H.mode }; EASED.set(H, E); } else { const k = Math.min(1, dt * 16), g = Math.min(1, dt * 12); E.t = t; E.y += (y1 - E.y) * k; E.turn += (turn1 - E.turn) * k; for (const q of ['n', 'nt', 'f', 'ft'] as const) E.e[q] += (want[q] - E.e[q]) * g; E.e.back = want.back; if (H.mode !== E.mode) { E.mode = H.mode; E.since = t; } }
  // (he gives a little as he goes over into another pose, and he breathes)
  const s = air ? 1 : 1 - 0.05 * Math.max(0, 1 - (t - E.since) / 0.14) + (P.walk || H.mode === 'runs' ? 0 : 0.008 * Math.sin(t * 2.2)), sway = P.sway * 0.16;
  { const cs = Math.cos(E.turn), sn = Math.sin(E.turn); E.mouth = { x: H.x + H.d * (AT + 76 * cs - 54 * sn), y: F - H.h + E.y + 76 * sn + 54 * cs }; }
  // his tail, and its tip has a mind of its own
  const tx = AT + b.tail![0], ty = b.tail![1] * s, w = P.tail; c.beginPath(); c.moveTo(tx + 5, ty); if (flat) c.bezierCurveTo(tx - 34, ty + 14, tx - 62, Math.min(-7, ty + 40), tx - 88, Math.min(-8, ty + 34) - 24 * Math.max(0, w)); else if (B.b === 'sit') c.bezierCurveTo(tx - 26, -5, tx - 54, -7, tx - 74 + 7 * w, -18 - 14 * w); else if (air) c.bezierCurveTo(tx - 50, ty - 4, tx - 86, ty + 18, tx - 118, ty + 60 + 20 * w); else c.bezierCurveTo(tx - 52, ty + 14, tx - 62 + 10 * w, ty - 42, tx - 44 + 30 * w, ty - 70 - 6 * w);
  c.save(); c.translate(0, -2.1); c.strokeStyle = K.cold; c.lineWidth = 16; c.stroke(); c.restore(); c.strokeStyle = K.ink; c.lineWidth = 16; c.stroke(); c.strokeStyle = K.furLow; c.lineWidth = 12.4; c.stroke(); c.save(); c.translate(-0.8, -1.4); c.strokeStyle = K.fur; c.lineWidth = 7; c.stroke(); c.restore(); /* (his rings, down to the tip) */ c.lineCap = 'butt'; c.strokeStyle = K.mark; c.lineWidth = 11.6; c.setLineDash([4.5, 11]); c.lineDashOffset = -9; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = 'round';
  // (as he wiggles his feet stay, and his behind goes)
  c.save(); c.transform(1, 0, -sway, 1, 0, 0); c.scale(1, s); c.translate(AT, 0); part(c, B.b); c.restore();
  // the paw he has up: over what is under it, or after the light, behind his face; at his mouth, before it
  const arm = () => {
    const wash = P.lick !== undefined, bats = H.mode === 'bats', mx = 72, my = 62, cs = Math.cos(E.turn), sn = Math.sin(E.turn), X = wash ? AT + mx * cs - my * sn : flat ? 132 : bats ? AT + 116 : AT + 106, Y = wash ? E.y + mx * sn + my * cs + 7 + 4 * P.lick! : flat ? -9 - 46 * P.paw : bats ? -104 : -10 - 40 * P.paw, sx = AT + (wash ? 2 : flat ? 30 : 6), sy = wash ? -60 : flat ? -24 : -46, ex = AT + (wash ? 34 : flat ? 62 : bats ? 72 : 52), ey = wash ? -22 : flat ? -14 : bats ? -66 : -26;
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2 - 4, (sy + ey) / 2 + 9, ex, ey); c.strokeStyle = K.ink; c.lineWidth = 22; c.stroke(); c.strokeStyle = K.furLow; c.lineWidth = 18.6; c.stroke(); c.save(); c.translate(-1, -2); c.strokeStyle = K.fur; c.lineWidth = 12; c.stroke(); c.restore();
    c.fillStyle = K.mark; for (const [u, o] of [[0.25, -3], [0.55, 4], [0.8, -3]] as const) { c.beginPath(); c.ellipse(sx + (ex - sx) * u + o, sy + (ey - sy) * u + 6 * u * (1 - u) * 4 * 0.4, 3.4, 2.5, 0.6, 0, 7); c.fill(); }
    c.save(); c.translate(ex, ey); c.rotate(Math.atan2(Y - ey, X - ex)); c.translate(-6, 0); part(c, 'paw', Math.max(0.75, Math.min(1.12, (Math.hypot(X - ex, Y - ey) + 6) / 50)), 0.82); c.restore();
  }, up = !air && (P.paw >= 0.3 || (flat && P.paw >= 0.1)); if (up && P.lick === undefined) arm();
  // HIS HEAD: the ears, the face, the eyes, the collar
  const ears = E.e, ear = (x: number, y: number, a: number, tall: number, wide: number, back: boolean) => { c.save(); c.translate(x, y); c.rotate((a * Math.PI) / 180); part(c, back ? 'earBack' : 'ear', wide, tall); c.restore(); }, flick = H.mode === 'sits' && t % 3.4 < 0.16 ? 14 * Math.sin(((t % 3.4) / 0.16) * Math.PI) : 0;
  // HIS COLLAR: it goes round his neck, not round his head: small, under his jaw and his nape, and his head lies over it (the lead, 12-30). How it lies goes with how his neck stands: up as he sits, forward as he walks
  // (it stays on him: only its light goes out as he is himself again, and in the last picture it is back, faintly. The lead, 12-30: how the collars fall is World 10's to show)
  { const W = WORN[B.b === 'sit' ? 'sit' : flat ? 'flat' : air ? 'air' : 'goes'], nx = AT + W.x, ny = E.y + W.y; c.save(); c.translate(nx, ny); c.rotate(W.a + E.turn * 0.5);
    // (the neck in it: his fur, from the shoulders up to under his head)
    /* (narrower behind the collar and under his head: its corners stood out from both, 12-30) */ const h = W.wide / 2, neck = (k: number) => { c.beginPath(); c.moveTo(-W.from, -(h - 13) * k); c.quadraticCurveTo(0, -h * k, 7, -h * k); c.lineTo(W.to, -(h - 9) * k); c.lineTo(W.to, (h - 9) * k); c.lineTo(7, h * k); c.quadraticCurveTo(0, h * k, -W.from, (h - 13) * k); c.closePath(); c.fill(); }; c.fillStyle = K.ink; neck(1); c.fillStyle = K.furLow; neck(0.93); c.save(); c.translate(0, -W.wide * 0.16); c.fillStyle = K.fur; neck(0.6); c.restore();
    part(c, 'collar', 0.8, (W.wide + 9) / 118); const pact = P.pact ?? collarLight(H); c.translate(-W.bow, 0); glow(c, 0, 0, 22, 0.75 * pact, RED); c.fillStyle = `rgb(${Math.round(70 + 185 * pact)},${Math.round(62 + 42 * pact)},${Math.round(78 + 4 * pact)})`; c.strokeStyle = K.ink; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -6.5); c.lineTo(4.6, 0); c.lineTo(0, 6.5); c.lineTo(-4.6, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.save(); c.translate(AT, E.y); c.rotate(E.turn);
  ear(76, -4, ears.f, ears.ft, 0.82, ears.back > 0 && ears.f > 40); part(c, 'face');
  // (the fur under his jaw and his nape lies over the collar's edge: there only)
  { const W = WORN[B.b === 'sit' ? 'sit' : flat ? 'flat' : air ? 'air' : 'goes']; c.save(); c.rotate(-E.turn); c.translate(W.x, W.y); c.rotate(W.a + E.turn * 0.5); c.translate(W.fur, 0); /* (two rows, the under one the other way up and longer: locks, no even teeth) */ c.save(); c.translate(1.5, 1); part(c, 'ruff', 0.74, -(W.wide - 18) / 83); c.restore(); part(c, 'ruff', 0.52, (W.wide - 9) / 83); c.restore(); }
  const lx = calm ? 0 : dx / off, ly = calm ? 0 : dy / off, open = 1 - (P.shut ?? 0);
  for (const near of [false, true]) { const [x, y, rx, ry] = CAT_EYES[near ? 'near' : 'far']; c.save(); c.translate(x, y); eye(c, near, rx, ry, lx, ly, P.peeks && near ? 0.9 : H.smug ? 0.45 : open, P.wide); c.restore(); }
  ear(41, -12, ears.n - flick, ears.nt, 1, ears.back > 0 && ears.n < -30);
  if (P.lick !== undefined) { c.fillStyle = '#d98f97'; c.strokeStyle = K.ink; c.lineWidth = 1.6; c.beginPath(); c.ellipse(74, 60 + 2 * P.lick, 4.6, 5.5 + 2.5 * P.lick, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore();
  if (up && P.lick !== undefined) arm();
  c.restore();
}
/** what stands over his head for a moment: nothing under his paw */
export function drawMarks(c: C, H: CatHall) { const m = H.mode === 'puzzled' && H.t > 0.75 && H.t < 2.2 ? '?' : null; if (!m) return; c.save(); c.font = "800 46px 'Outfit', sans-serif"; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = K.ink; c.fillStyle = '#fffbe8'; const x = H.x + H.d * 95, y = H.R.floor - H.h - 108; c.strokeText(m, x, y); c.fillText(m, x, y); c.restore(); }
