/**
 * thornbarkArt — S-1 IN PAINT (thornbarkRoom.ts; W8-PITCH-2): Thornbark himself, his far arm, his open paw, the hedge of thorns, the old roots, the heap of what was bitten; one sheet, all carved from our own paintings
 * (tools/art/thornbark/sheet.py). By code: his eye, that looks at Pokey, the red in it, the thorns that come for Pokey, the shadows. It reads the room and changes nothing. No drawn guides (Matt, 10-26): what
 * will be struck is told by the shadow of the arm running out along the floor, by the dust before it, by his eye, by the claws that come through the thorns, and by the thorns that stand up. Nothing glows red but his eye (the lead, 12-29).
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawHeroSprite } from './heroSprite.ts';
import { stdStill } from './heroStandard.ts';
import { POKEY_K } from './heroStory.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { HEDGE, type Arm } from './thornHedge.ts';
import { LASH } from './thornLash.ts';
import { ROOM, type ThornbarkRoom } from './thornbarkRoom.ts';
import { REACH, HEDGE_FRAMES as FR } from './thornhedgeFrames.ts';

type Ctx = CanvasRenderingContext2D;
const C = { leaf: '#5b6c40', dark: '#38482f', rim: '#0f120f', tip: '#f6eecb', bark: '#8a5a38', bark2: '#2a1a12', ring: '#c08a58', ink: '#120f11', fur: '#6a5b50', red: '#ff4a32', claw: '#dcc8a2', warm: '255, 206, 120' };
/** the sheet, world px for each of its own, and where his far shoulder is, from the middle of his seat on the ground */
const SHEET = new URL('../assets/bosses/thornhedge.webp', import.meta.url).href, K = 1 / 1.75, SHOULDER = { x: -56, y: -142 }, /** the picture of `REACH` with his hand on the floor */ DOWN = 5, /** so much of the arm's picture is claws (its px) */ OFF = 88;
let pic: HTMLImageElement | null = null, asked = false;
export function thornbarkReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, SHEET, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** the shadow of what comes runs out so long (s); from then on it lies there its full length */
export const SHADOW_RUNS = 0.28;
type Frame = keyof typeof FR;
/** one of its pictures, its own point (on the ground, or the shoulder) at 0, 0 */
const put = (c: Ctx, n: Frame, kx = K, ky = K, /** only so much of it, from its left (0..1): a hand */ part = 1) => { const q = FR[n]; if (part < 1) { c.drawImage(pic!, q.x, q.y, q.w * part, q.h, -q.ax * kx, -q.ay * ky, q.w * kx * part, q.h * ky); return; } c.drawImage(pic!, q.x, q.y, q.w, q.h, -q.ax * kx, -q.ay * ky, q.w * kx, q.h * ky); };
const some = (n: number) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };
const oval = (c: Ctx, x: number, y: number, a: number, b: number, turn = 0) => { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); };

/** how red his eyes are, 0 to 1 */
export function redOf(H: ThornbarkRoom): number { const it = H.it; if (H.round === 2 || H.came >= 0) return 0; if (H.round === 1) { const w = H.way; return w.mood === 'red' ? Math.min(1, w.t / 0.25) : w.mood === 'out' ? 1 : w.mood === 'back' ? 1 - Math.min(1, w.t / 0.45) : 0; } return it.mood === 'red' ? Math.min(1, it.t / 0.25) : it.mood === 'out' ? 1 : it.mood === 'back' ? 1 - Math.min(1, it.t / HEDGE.back) : 0; }
/** "Run." stands over him: his eyes are red, and he is not still saying something else */
export const saysRun = (H: ThornbarkRoom): boolean => !H.speaks && redOf(H) > 0.4 && (H.round === 0 ? H.it : H.way).mood === 'red';
/** how wide awake he is, himself: he looks at Pokey as he comes through, all of round three, and at the end */
export function awakeOf(H: ThornbarkRoom): number { if (H.end >= 0) return 1; if (H.came >= 0) return Math.min(1, H.came / 0.35); return H.round === 2 || H.fallen > 0 ? 1 : 0; }

export function drawBack(c: Ctx, H: ThornbarkRoom, host: PieceHost) {
  if (!thornbarkReady()) return; const red = redOf(H), it = H.it, w = H.way, t = host.t, R = H.row.hedge, one = H.round === 0 && H.came < 0, two = H.round === 1 && H.came < 0, a = one ? it.arm() : two ? w.arm() : null, m = one ? it : two ? w : null;
  // (his arm is behind the hedge and behind him, and behind Pokey: it is seen in the hole, and where it comes out; and in the hole the back of the hedge still stands)
  roots(c, H, t); heap(c, H, t); hedge(c, H, t, red, true); if (two) root(c, H, t); if (a) arm(c, H, a);
  if (H.round === 2 && H.end < 0 && H.lash.arm > 0) shield(c, H, H.lash.arm, H.lash.at); if (H.lash.mood === 'paw' || H.end >= 0) paw(c, H);
  him(c, H, red, host); if (H.round === 2 && H.end < 0 && H.lash.arm > 0) shield(c, H, H.lash.arm, H.lash.at, true); if (H.lash.mood === 'paw' || H.end >= 0) lastThorn(c, H, t);
  hedge(c, H, t, red, false);
  if (m && (m.mood === 'red' || m.mood === 'out')) { const s = m.sweep(), k = m.mood === 'red' ? m.t : 9; if (m.mood === 'red') claws(c, H, s, one ? s.x1 : R.x, m.t / m.redFor, t); shadow(c, s.x0, s.x1, R.floor, 1 - (1 - Math.min(1, k / SHADOW_RUNS)) ** 2, Math.min(1, k / m.redFor), t, -1); }
  if (H.round === 2 && H.end < 0) lashTells(c, H, t);
}
export function drawFront(c: Ctx, H: ThornbarkRoom, host: PieceHost) {
  if (!pic) return; const F = H.row.hedge.floor; feet(c, H); if (H.round === 0 && !H.it.bites && H.came < 0) rustles(c, H, host.t);
  if (H.round === 2 && H.end < 0) lash(c, H, host.t);
  if (H.lash.mood === 'paw' || H.end >= 0) fingers(c, H, host.t);
  for (const b of H.bits) { c.save(); c.globalAlpha = Math.min(1, (0.8 - b.t) * 4); c.translate(b.x, Math.min(b.y, F - 3)); c.rotate(b.w); c.fillStyle = b.r > 7 ? C.leaf : C.dark; oval(c, 0, 0, b.r, b.r * 0.45); c.fill(); c.restore(); }
  // (struck: stars round his head till he is down)
  if (H.hurt < 0.8) { const p = host.player; for (let i = 0; i < 4; i++) { const w = H.hurt * 9 + i * 1.57; c.fillStyle = '#ffd35a'; star(c, p.x + Math.cos(w) * 26, p.y - 66 + Math.sin(w) * 9, 6 * Math.min(1, (0.8 - H.hurt) * 5)); } }
  for (const n of H.notes) if (n.t < 1.5) { c.save(); c.globalAlpha = Math.min(1, (1.5 - n.t) * 2, n.t * 8); c.fillStyle = C.ink; c.strokeStyle = '#fffbe8'; c.lineWidth = 5; c.lineJoin = 'round'; c.font = "800 34px 'Outfit', sans-serif"; const x = H.row.sits - 96 - n.t * 34 - n.i * 22, y = F - 262 - n.t * 36 - n.i * 12; c.strokeText('\u266A', x, y); c.fillText('\u266A', x, y); c.restore(); }
}
const star = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const w = i * 0.628 - 1.57, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.fill(); };

/** the old roots, over the wall and down to the floor, a little light on them; and when it is time to run, a warm glow: here */
function roots(c: Ctx, H: ThornbarkRoom, t: number) {
  const [x0, x1] = H.row.hedge.roots, y = H.row.hedge.floor, w = x1 - x0, it = H.it, m = H.round === 1 ? H.way : it, call = H.round < 2 && H.came < 0 && !H.fallen ? (m.mood === 'red' ? Math.min(1, m.t / 0.2) : m.mood === 'out' ? 1 : 0) : 0;
  c.save(); c.translate(x1 + 14 - FR.roots.w * 1.02, y + 4); put(c, 'roots', 1.02, 1.02); c.restore();
  if (call) { const k = call * (0.8 + 0.2 * Math.sin(t * 9)); const L = safeLight(H); c.save(); c.translate((L.x0 + L.x1) / 2, 0); c.scale((L.x1 - L.x0) / 2 / 150, 1); glow(c, 0, y - 50, 150, C.warm, 0.95 * k, y); c.restore(); }
}
/** WHERE THE LIGHT AT THE ROOTS LIES (px): it promises safety, so it ends where his claws do, and whoever stands in it whole is never struck (SCOUT-W7, the lead, 12-29) */
export const safeLight = (H: Pick<ThornbarkRoom, 'row'>): { x0: number; x1: number } => ({ x0: H.row.hedge.roots[0] - 8, x1: H.row.hedge.roots[1] });
/** a soft round light; nothing of it under `floor` */
/** (each color painted once, 128 px wide, and stamped: a gradient made anew is one too many a frame, PERFORMANCE-RULES §2.3; the draw check found four in round two, 12-30) */
const glows = new Map<string, HTMLCanvasElement>();
function glow(c: Ctx, x: number, y: number, r: number, rgb: string, k: number, floor = Infinity) {
  if (k <= 0.01) return; let cv = glows.get(rgb); if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 128; const q = cv.getContext('2d')!, g = q.createRadialGradient(64, 64, 3.2, 64, 64, 64); g.addColorStop(0, `rgba(${rgb}, 1)`); g.addColorStop(0.55, `rgba(${rgb}, 0.45)`); g.addColorStop(1, `rgba(${rgb}, 0)`); q.fillStyle = g; q.fillRect(0, 0, 128, 128); glows.set(rgb, cv); }
  const high = Math.min(r * 2, floor - y + r); if (high <= 0) return; const was = c.globalAlpha; c.globalAlpha = was * Math.min(1, k); c.drawImage(cv, 0, 0, 128, (high / (2 * r)) * 128, x - r, y - r, r * 2, high); c.globalAlpha = was;
}
/** Thornbark: a great old sloth who sits, thorns round him till they let go of him. Asleep while they have him; awake he looks at Pokey */
function him(c: Ctx, H: ThornbarkRoom, red: number, host: PieceHost) {
  const y = H.row.hedge.floor, x = H.row.sits, t = host.t, awake = awakeOf(H), p = host.player, out = (H.came < 0 && H.round < 2 && !!(H.round === 0 ? H.it.arm() : H.way.arm())) || (H.round === 2 && H.lash.arm > 0) || H.lash.mood === 'paw' || H.end >= 0;
  // (one who stands by the roots and does not know: one eye opens, and looks from him to the hedge)
  const peeks = H.stands > ROOM.eye && red === 0, open = awake > 0.4 || peeks, happy = H.end > ROOM.end.closes;
  // (while the hedge stands he sits a little back from it; and he who peeps leans out from behind it, a hand's breadth more)
  const lean = peeks ? Math.min(1, (H.stands - ROOM.eye) / 0.6) : 0, out0 = (H.round < 2 ? 12 * (1 - H.fallen) : 0) + 24 * lean * (2 - lean);
  c.save(); if (H.round < 2 && !H.fallen) { const e = H.row.hedge.x + H.row.hedge.deep * H.row.hedge.bite[0]; c.beginPath(); c.rect(e - 200, y - 500, 900, 404); c.rect(e, y - 97, 700, 110); c.clip(); } c.translate(x + out0, y + 2); c.rotate(H.end >= 0 ? -0.03 - 0.03 * H.hand.shut : 0); c.scale(1, 1 + 0.007 * Math.sin(t * 1.3)); put(c, happy ? 'gladArm' : open ? (out ? 'wakesArm' : 'wakes') : out ? 'sleepsArm' : 'sleeps');
  if (open && !happy) {
    const ex = -92.9, ey = -229.1, T = H.hand, R = H.row.hedge, to = H.looksAtThorn ? { x: T.x, y: T.y } : peeks && t % 2.6 > 1.1 ? { x: R.x + 10, y: y - 60 } : { x: p.x, y: p.y - 44 }, w = Math.atan2(to.y - y - ey, to.x - x - out0 - ex), blink = t % 3.7 < 0.12, ix = ex + Math.cos(w) * 2.4 - 0.6, iy = ey + Math.sin(w) * 1.7 + 0.6;
    if (blink) { c.fillStyle = '#4a3335'; oval(c, ex, ey, 7.4, 6, 0.4); c.fill(); } else iris(c, ix, iy);
  }
  if (red > 0) redEye(c, red);
  c.restore();
  const free = H.fallen; if (free < 1) { c.save(); c.globalAlpha = 1 - free; c.translate(x + out0 - 60 * free, y + 30 * free); bonds(c); c.restore(); }
  if (saysRun(H)) says(c, 'Run.', x - 30, y - 322, 30);
}
/** what holds him: two of the thorns, across him */
const bonds = (c: Ctx, off?: { im: HTMLImageElement; x: number; y: number }) => { vine(c, bent([-74, -6], [6, -178], [118, -60], 16), 14, true, true, off); vine(c, bent([-66, -128], [26, -74], [96, -176], 16), 13, true, true, off); };
const redEye = (c: Ctx, red: number) => { const ex = -88, ey = -242.6; glow(c, ex, ey, 17, '255, 70, 44', 0.7 * red); c.globalAlpha = red; c.fillStyle = C.red; oval(c, ex, ey, 6.4, 4.4, 0.35); c.fill(); c.fillStyle = '#ffe0b0'; oval(c, ex - 1, ey, 2.4, 1.9, 0.35); c.fill(); };
const iris = (c: Ctx, x: number, y: number) => { c.fillStyle = '#34281a'; oval(c, x, y, 5.2, 5.1); c.fill(); c.fillStyle = '#8a7440'; oval(c, x, y + 0.4, 4.3, 4.2); c.fill(); c.fillStyle = C.ink; oval(c, x, y + 0.2, 2.7, 2.9); c.fill(); c.fillStyle = '#fffdf4'; oval(c, x - 1.3, y - 1.3, 1.3, 1.2); c.fill(); };
/** his two sitting pictures and the vine round him alone, for the story (tools/art/thornbark/bound.py, cut from the sheet above): it does not wait for his whole level */
const BOUND = new URL('../assets/bosses/thornbark-bound.webp', import.meta.url).href; let bound: HTMLImageElement | null = null, boundAsked = false;
export function boundReady(): boolean {
  if (!boundAsked && typeof Image !== 'undefined') { boundAsked = true; const im = new Image(); trackAtlas(im, BOUND, () => { bound = im; }, () => { boundAsked = false; }, () => { bound = null; boundAsked = false; }); }
  return !!bound;
}
/** THE SCENE BEFORE HIS LEVEL (storyArt.ts): the same old sloth in the same thorns, sitting with his feet at 0, 0 and looking right; the thorns speak out of him (red), or he does. False: his picture is not in yet */
export function boundThornbark(c: Ctx, thorns: boolean): boolean {
  if (!boundReady()) return false; const k = 0.25 / K, F = FR.sleeps, sits = () => c.drawImage(bound!, thorns ? 0 : F.w + 2, 0, F.w, F.h, -F.ax * K, -F.ay * K, F.w * K, F.h * K); c.save(); c.scale(-k, k); c.translate(21, 0); sits(); if (!thorns) iris(c, -95.4, -228);
  // (the story's veil lies over him: a little lighter than he is painted, as he is when he is free)
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.4; sits(); c.restore(); if (!thorns) iris(c, -95.4, -228);
  c.save(); if (thorns) redEye(c, 1); c.restore(); bonds(c, { im: bound!, x: 0, y: F.h + 2 }); c.restore(); return true;
}
/** a line of points bent from a to c past b */
const bent = (a: readonly [number, number], b: readonly [number, number], e: readonly [number, number], n = 12) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * e[0], v * v * a[1] + 2 * u * v * b[1] + u * u * e[1]] as [number, number]; });
export function says(c: Ctx, line: string, x: number, y: number, size: number) { c.fillStyle = '#fffbe8'; c.font = `800 ${size}px 'Outfit', sans-serif`; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = C.ink; c.strokeText(line, x, y); c.fillText(line, x, y); c.textAlign = 'start'; }

/** dark at a thorn's foot, pale at its tip: one gradient for each length, made once */
const shades = new Map<number, CanvasGradient>();
function shade(c: Ctx, long: number): CanvasGradient { const k = Math.max(1, Math.round(long / 6)); let g = shades.get(k); if (!g) { g = c.createLinearGradient(0, 0, k * 6, 0); g.addColorStop(0, '#4d5c38'); g.addColorStop(0.45, '#98996a'); g.addColorStop(1, C.tip); shades.set(k, g); } return g; }
/** one thorn */
function spike(c: Ctx, x: number, y: number, turn: number, long: number, wide = 5.5) {
  c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); c.moveTo(-1, -wide); c.quadraticCurveTo(long * 0.4, -wide * 0.35, long, long * 0.08); c.quadraticCurveTo(long * 0.4, wide * 0.5, -1, wide); c.closePath(); c.fillStyle = shade(c, long); c.strokeStyle = C.rim; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore();
}
type Pt = [number, number];
/** WHAT IS BITTEN OUT OF IT: each hole's rim, from its upper lip at the near side round to the lower one, never a straight line: a low arch, that goes on into the hedge as deep as each row is bitten */
function holes(H: ThornbarkRoom): Pt[][] {
  const R = H.row.hedge, [w, h] = R.bite, end = R.x + R.deep * w, out: Pt[][] = [];
  for (let r = 0; r < R.high; r++) {
    if (H.shown[r] <= 0.06) continue; const a = r; while (r + 1 < R.high && H.shown[r + 1] > 0.06) r++; const y0 = R.floor - (r + 1) * h, y1 = R.floor - a * h, X = (k: number) => R.x + H.shown[k] * w, low = a === 0, top = X(r), thru = top >= end - 1, p: Pt[] = [[R.x - 110, y0 + 34], [R.x - 34, y0 + 25], [R.x - 4, y0 + 13]];
    if (thru) p.push([R.x + 30, y0 - 3], [R.x + 74, y0 - 11], [end - 46, y0 - 8], [end - 8, y0 + 5], [end + 24, y0 + 19], [end + 110, y0 + 30]);
    else { if (top - R.x > 50) p.push([R.x + (top - R.x) * 0.3, y0 - 2], [R.x + (top - R.x) * 0.66, y0 - 5]); p.push([top - 13, y0 + 3], [top - 1, y0 + 15]); for (let k = r; k >= a; k--) { const y = R.floor - (k + 1) * h; if (k < r) p.push([X(k) - 9 + 9 * some(k + 40), y + 8]); p.push([X(k) + 2 + 9 * some(k), y + h * 0.5]); } }
    if (low) p.push([thru ? end + 110 : X(a) - 2, R.floor + 14], [R.x - 110, R.floor + 14]); else p.push([X(a) - 10, y1 - 5], [R.x + (X(a) - R.x) * 0.45, y1 + 3], [R.x - 4, y1 - 4], [R.x - 34, y1 - 14], [R.x - 110, y1 - 22]);
    // (a hole that begins opens from its middle, and one that closes goes into it: the whole of it, 130 px high, was there from one picture to the next: the jump test, 12-31)
    const q = Math.max(...H.tall.slice(a, r + 1)), mid = low ? R.floor + 14 : (y0 + y1) / 2; if (q < 1) for (const o of p) o[1] = mid + (o[1] - mid) * q;
    out.push(p);
  }
  return out;
}
/** along these points, smooth; the last leg to a corner on the ground is straight */
function rim(c: Ctx, p: readonly Pt[]) { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const [x, y] = p[i], [u, v] = p[i + 1]; c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); } const e = p[p.length - 1]; c.lineTo(e[0], e[1]); }
/** THE HEDGE. `back`: only what is seen through its holes, its own far side, dark; so it stands on the ground wherever he bites */
function hedge(c: Ctx, H: ThornbarkRoom, t: number, red: number, back: boolean) {
  const it = H.it, R = H.row.hedge, [w, h] = R.bite, gone = H.fallen; if (gone >= 1) { if (!back) straw(c, H); return; }
  const O = holes(H); if (back && !O.length) return; const pale = H.dry, end = R.x + R.deep * w;
  const shake = H.shook > 0 ? Math.sin(t * 70) * 3.5 * H.shook : 0, sway = Math.sin(t * 1.3) * 0.006 + (red ? Math.sin(t * 46) * 0.0035 * red : 0);
  c.save(); if (gone) { c.translate(0, R.floor); c.scale(1, 1 - gone * gone); c.translate(0, -R.floor); if (!back) straw(c, H, gone); }
  c.save(); c.beginPath(); if (!back) c.rect(R.x - 300, R.floor - 700, 900, 760); for (const p of O) rim(c, p); c.clip('evenodd');
  c.translate(R.x + shake, R.floor); c.transform(1, 0, -sway, 1, 0, 0); if (back) put(c, 'shade', K * 2, K * 2); else { put(c, 'hedge'); if (pale > 0) { c.globalAlpha *= pale; put(c, 'dead', K * 2, K * 2); } } c.restore();
  if (!back) {
    // (the rim: dark, and fresh where his teeth have been; one corner has been nibbled before him: so one sees that it can be)
    c.lineCap = c.lineJoin = 'round'; c.save(); c.beginPath(); c.rect(R.x - 12, R.floor - 700, end - R.x + 20, 703); c.clip(); for (const p of O) { c.strokeStyle = C.rim; c.lineWidth = 5; c.beginPath(); rim(c, p); c.stroke(); } c.restore();
    for (let r = 0; r < R.high; r++) {
      const y = R.floor - (r + 1) * h, deep = H.round === 1 ? H.way.depth(r) : it.depth[r], taste = r === 1 && deep === 0 && H.round === 0, x0 = R.x + H.shown[r] * w + 2; if (!(deep > 0 || taste) || x0 >= end - 4) continue;
      for (let i = 0; i < (taste ? 1 : 2); i++) { const d = (11 + 4 * some(r * 5 + i + 60)) * (taste ? 1 : H.tall[r]), yy = y + (taste ? 27 : 13 + i * 20), cx = x0 - d * 0.6 + (i ? 1 : -1); c.fillStyle = C.rim; c.beginPath(); c.arc(cx, yy, d + 2, -1.2, 1.2); c.fill(); c.strokeStyle = '#98a468'; c.lineWidth = 2.6; c.beginPath(); c.arc(cx, yy, Math.max(0, d - 1), -0.9, 0.9); c.stroke(); }
      const up = H.round === 0 && it.barred(r) && !taste ? Math.min(1, red * 1.6) : 0; if (up > 0.05) for (let i = 0; i < 3; i++) { const q = r * 7 + i; spike(c, x0 + 1 + 9 * some(q + 80), y + 7 + i * 13 + 6 * some(q + 90), Math.PI + (some(q + 100) - 0.5) * 1.1 + Math.sin(t * 40 + i) * 0.04, (20 + 26 * some(q + 110)) * up, 4 + 2.5 * some(q + 120)); }
    }
    // (and those round the hole bristle, on the side he stands)
    if (red > 0 && H.round < 2) for (let i = 0; i < 9; i++) { const y = R.floor - 14 - i * 26, r = Math.floor((R.floor - y) / h); if (H.shown[r] > 0.06 || H.shown[r - 1] > 0.06 || (H.round === 1 && i < 4)) continue; spike(c, R.x + 3 + shake, y, Math.PI + (some(i + 7) - 0.5) * 0.9 + Math.sin(t * 34 + i) * 0.05, (22 + 26 * some(i)) * red, 5); }
  }
  c.restore();
}
/** NOTHING BITTEN YET: at the corner that somebody has nibbled before him the green trembles, and a leaf or two falls, again and again: here (DIRECT-65 stood 12 s) */
function rustles(c: Ctx, H: ThornbarkRoom, t: number) {
  const R = H.row.hedge, y = R.floor - 1.4 * R.bite[1], u = (t % 1.9) / 1.9, shakes = u < 0.3 ? Math.sin(t * 62) * 0.16 * (1 - u / 0.3) : 0; for (const [d, a, l] of [[-16, 3.5, 26], [0, 3.1, 32], [15, 2.75, 24]] as const) spike(c, R.x + 4, y + d, a + shakes, l, 6);
  for (let i = 0; i < 3; i++) { const k = u * 1.25 - 0.12 - i * 0.07; if (k <= 0 || k >= 1) continue; c.save(); c.globalAlpha = Math.min(1, (1 - k) * 4); c.translate(R.x - 14 - i * 9 - Math.sin(k * 9 + i) * 7, y + (R.floor - 4 - y) * k * k); c.rotate(k * 5 + i); c.fillStyle = i % 2 ? '#7d9450' : '#9aac62'; oval(c, 0, 0, 6.5, 3); c.fill(); c.restore(); }
}
/** before Pokey, at each foot of a hole on the ground, a few thorns he has left standing: he goes in between them */
function feet(c: Ctx, H: ThornbarkRoom) {
  const R = H.row.hedge; if (H.fallen > 0 || H.shown[0] <= 0.3) return; const end = R.x + R.deep * R.bite[0], F = R.floor + 7, at: Array<readonly [number, number, number]> = [[R.x - 6, 1, Math.min(1, (H.shown[0] - 0.3) / 0.7)]]; if (H.shown[0] > R.deep - 1) at.push([end + 14, -1, H.shown[0] - R.deep + 1]);
  for (const [x, d, k] of at) { /* (`k`: they come up, and go, with the hole) */ c.fillStyle = C.rim; oval(c, x, F, 21 * k, 8 * k); c.fill(); c.fillStyle = C.dark; oval(c, x, F, 18 * k, 6 * k); c.fill(); for (const [u, a, l] of [[-11, -2.5, 17], [-4, -1.95, 25], [4, -1.35, 20], [11, -0.8, 15]] as const) spike(c, x + u * d * k, F - 2, d > 0 ? a : -Math.PI - a, l * k, 4.5 * k); }
}
/** what is left of the hedge: dry stems lying on the floor, a few thorns still on them, and leaves */
function straw(c: Ctx, H: ThornbarkRoom, k = 1) {
  const R = H.row.hedge, wide = R.deep * R.bite[0]; c.save(); c.globalAlpha *= k; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const x = R.x - 6 + (i + 0.6 * some(i + 900)) * (wide / 8.6), l = 15 + 13 * some(i + 930), y = R.floor + 1 + 4 * some(i + 960), up = 3 + 5 * some(i + 990), d = some(i + 910) < 0.5 ? -1 : 1; for (const [col, w] of [[C.rim, 5], ['#857b49', 2.8]] as const) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x - l * 0.1 * d, y - up, x + l, y - 1); c.stroke(); } if (i % 2) spike(c, x - l * 0.2, y - up * 0.5, -Math.PI / 2 + d * 0.5, 9, 2.6); }
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#8f8852' : '#a59b62'; c.strokeStyle = C.rim; c.lineWidth = 1.4; oval(c, R.x + some(i + 700) * wide, R.floor + 3 + 3 * some(i + 720), 5.5, 2.2, (some(i + 740) - 0.5) * 0.9); c.fill(); c.stroke(); }
  c.restore();
}
/** BEFORE THE ARM COMES, something pushes from inside: three great thorns at the near side, where Pokey stands, bend outwards and tremble, more and more (the movement is the warning, not a colour; the lead, 12-29); then the claws come through between them, farther and farther; and then all of it */
function claws(c: Ctx, H: ThornbarkRoom, s: Arm, face: number, k: number, t: number) {
  // (a whole hedge bulges over its own foot: there they begin farther out)
  const G = FR.arm, R = H.row.hedge, whole = H.round === 1, y = (s.y0 + s.y1) / 2, ky = Math.min(K * 1.05, ((s.y1 - s.y0) * 1.25) / G.h), edge = face - (whole ? 8 : -2), part = 0.24, m = Math.max(0, (k - 0.3) / 0.7), out = 4 + 52 * m ** 1.2 + Math.sin(t * 50) * 1.8 * m;
  const e = Math.min(1, k / 0.3), bend = 1 - (1 - e) ** 2 + 0.22 * Math.sin(e * Math.PI), top = s.y0 - 7;
  // (each from where it grew: two over the hole, that hung down along it, and one under it, that lay on the ground)
  for (const [i, x, y0, lay, stand, long] of [[0, R.x + 6, top - 25, 1.75, 3.35, 60], [1, R.x + 9, top, 1.45, 2.95, 66], [2, R.x + 7, s.y1 - 9, -1.75, -2.8, 50]] as const) spike(c, x - 5 * bend, y0, lay + (stand - lay) * bend + Math.sin(t * (30 + i * 5) + i * 2) * (0.05 + 0.13 * k), long * (0.7 + 0.3 * bend), 9);
  if (m > 0) { c.save(); c.beginPath(); c.rect(edge - 90, y - 80, 92, 160); c.clip(); c.translate(edge - out, y); c.drawImage(pic!, G.x, G.y, G.w * part, G.h, 0, -G.ay * ky, G.w * part * K, G.h * ky); c.restore(); }
}
/** darkest at its tip: one gradient for each place it comes to (to 4 px), made once */
const darks = new Map<number, CanvasGradient>();
function dark(c: Ctx, to: number, from: number): CanvasGradient { const a = Math.round(to / 4), b = Math.round(from / 4), k = a * 4096 + b; let g = darks.get(k); if (!g) { if (darks.size > 200) darks.clear(); g = c.createLinearGradient(a * 4, 0, b * 4, 0); g.addColorStop(0, 'rgba(12, 6, 16, 1)'); g.addColorStop(0.5, 'rgba(12, 6, 16, 0.66)'); g.addColorStop(1, 'rgba(12, 6, 16, 0.125)'); darks.set(k, g); } return g; }
/** the shadow of a hand and an arm on the floor, its tip at `tip`; `dir` -1: it comes from the right */
function shadow(c: Ctx, tip: number, from: number, floor: number, e: number, near: number, clock: number, dir: 1 | -1, claws = true) {
  const to = from + (tip - from) * e, q = Math.sin(clock * 46) * 1.6 * near, y = floor + 7, b = -dir * 26; if (Math.abs(to - from) < 30) return;
  c.save(); c.globalAlpha *= 0.72 + 0.16 * near; c.fillStyle = c.strokeStyle = dark(c, to, from);
  if (claws) {
    c.beginPath(); c.moveTo(from, y - 4); c.bezierCurveTo(to + b * 3.4, y - 7, to + b * 2.6, y - 9, to + b * 1.5 + q, y - 8); c.quadraticCurveTo(to + b * 0.95 + q, y - 7, to + b * 0.95 + q, y); c.quadraticCurveTo(to + b * 0.95 + q, y + 7, to + b * 1.5 + q, y + 8); c.bezierCurveTo(to + b * 2.6, y + 9, to + b * 3.4, y + 5, from, y + 6); c.closePath();
    for (const d of [-5.5, 0, 5.5]) { c.moveTo(to + b * 1.1 + q, y + d - 2.8); c.quadraticCurveTo(to + b * 0.4 + q, y + d - 2.4, to + q, y + d * 1.35 + 1.5); c.quadraticCurveTo(to + b * 0.4 + q, y + d + 2.4, to + b * 1.1 + q, y + d + 2.8); c.closePath(); } c.fill();
  } else { const n = Math.max(3, Math.round(Math.abs(to - from) / 14)); c.lineCap = 'round'; for (const [w, o] of [[9, 0], [5, 2.4]] as const) { c.lineWidth = w; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, px = from + (to - from) * u, py = y + Math.sin(u * 11 + o + clock * 6) * 4; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); } }
  // (dust, together along the floor to where it will come from)
for (let i = 0; i < 10; i++) { const u = (clock * 1.5 + i / 10 + some(i) * 0.1) % 1, x = tip + (from - tip) * u, r = (2.2 + 2.6 * some(i + 3)) * (1 - u * 0.4), py = floor - 1 - 8 * some(i + 20) * Math.sin(u * Math.PI); c.globalAlpha = e * 0.42 * Math.sin(u * Math.PI); c.fillStyle = '#cbb48a'; c.beginPath(); for (const [ox, oy, q] of [[0, 0, 1], [-1.3, 0.5, 0.75], [1.2, 0.6, 0.65], [-2.6, 1, 0.4]] as const) { c.moveTo(x + ox * r + q * r, py + oy * r); c.arc(x + ox * r, py + oy * r, q * r, 0, 7); } c.fill(); }
  c.restore();
}
/** how far to the right his arm may be seen: behind his back it is behind him (drawn back it slid out there like a tail: DIRECT-65, 12-29) */
export const armEnds = (H: Pick<ThornbarkRoom, 'row'>): number => H.row.sits + 24;
/** his far arm, through the hole: as thick as the hole is, and thorns wound round it: it is they that throw it */
function arm(c: Ctx, H: ThornbarkRoom, a: Arm) {
  const y = (a.y0 + a.y1) / 2, h = a.y1 - a.y0, G = FR.arm, far = H.row.sits - 44, reach = (H.round === 0 ? H.it.sweep() : H.way.sweep()).x0, kx = (far - reach) / G.ax, ky = Math.min(K * 1.05, (h * 1.25) / G.h); if (a.x1 - a.x0 < 4) return;
  const x = a.x0 + G.ax * kx, ends = armEnds(H); if (a.x0 >= ends) return; c.save(); c.beginPath(); c.rect(a.x0 - 40, y - 200, ends - a.x0 + 40, 400); c.clip(); c.translate(x, y); put(c, 'arm', kx, ky); c.restore(); const half = G.h * ky * 0.36;
  for (let i = 0; i < 4; i++) { const u = a.x0 + 104 * kx / K * 0.6 + i * 44; if (u > Math.min(x - 20, ends - 60)) break; vine(c, bent([u, y - half], [u + 20, y - 2], [u + 12, y + half], 4), 5); }
}
// ROUND THREE
/** a thorn branch from here to there, painted (sheet.py `rope`, `strand`: slices of it laid along the line): `w` thick, thinner to its far end when that is `free` */
function vine(c: Ctx, pts: ReadonlyArray<readonly [number, number]>, w: number, free = false, both = false, /** off another picture that holds the rope, there (the story's) */ off?: { im: HTMLImageElement; x: number; y: number }) {
  const thick = w > 11, q = off ? { ...FR.rope, x: off.x, y: off.y } : thick ? FR.rope : FR.strand, k = thick ? w / 38 : w / 17, step = Math.max(6, w * 0.6), P: Pt[] = [], n = pts.length - 1; if (n < 1) return;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(n, i + 2)], m = Math.max(1, Math.round(Math.hypot(d[0] - b[0], d[1] - b[1]) / step)); for (let j = 0; j < m; j++) { const u = j / m, f = (z: 0 | 1) => 0.5 * (2 * b[z] + (d[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * d[z] - e[z]) * u * u + (3 * b[z] - a[z] - 3 * d[z] + e[z]) * u ** 3); P.push([f(0), f(1)]); } } P.push([pts[n][0], pts[n][1]]);
  // (a very thick one is three of them wound round each other, each as it is painted)
  if (w > 20) { const every = 7, L = P.filter((_, i) => i % every === 0 || i === P.length - 1); for (const o of [0, 2.1, 4.2]) vine(c, L.map(([x, y], i) => { const [a, b] = L[Math.max(0, i - 1)], [d, e] = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(d - a, e - b) || 1, q = Math.sin(i * 1.15 + o) * w * 0.3; return [x - ((e - b) / l) * q, y + ((d - a) / l) * q] as Pt; }), w * 0.52, free, both); return; }
  let run = 0; const N = P.length - 1, rest = P.map(() => 0); for (let i = N - 1; i >= 0; i--) rest[i] = rest[i + 1] + Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
  for (let i = 0; i < N; i++) {
    const [x, y] = P[i], [u, v] = P[i + 1], l = Math.hypot(u - x, v - y), thin = free ? Math.min(1, 0.3 + (both ? Math.min(rest[i], rest[0] - rest[i]) : rest[i]) / (w * 3.4)) : 1, sw = Math.min(q.w - 2, (l + 1.6) / k), sx = (run / k) % (q.w - sw); run += l;
    c.save(); c.translate(x, y); c.rotate(Math.atan2(v - y, u - x)); c.drawImage(off?.im ?? pic!, q.x + sx, q.y, sw, q.h, -0.8, -q.ay * k * thin, l + 1.6, q.h * k * thin); c.restore();
  }
  if (free) for (const [[x, y], [u, v]] of both ? [[P[N], P[N - 1]], [P[0], P[1]]] : [[P[N], P[N - 1]]]) spike(c, x, y, Math.atan2(y - v, x - u), 10 + w * 0.5, Math.max(2.4, w * 0.18));
}
/** what he has bitten off lies by the old roots, more with each bite; and in round three that same heap stands up against him */
function heap(c: Ctx, H: ThornbarkRoom, t: number) {
  const [x0] = H.row.hedge.roots, y = H.row.hedge.floor, end = H.end >= 0 ? Math.min(1, H.end / 1.4) : 0, up = H.risen * (1 - end), L = H.lash, angry = L.mood === 'red' ? 1 : 0, eaten = H.heaped; if (eaten <= 0 && up <= 0) return;
  // (first the long ones, behind the heap)
  if (up > 0.02) for (let i = 0; i < 6; i++) { /* (one after the other) */ const v = (up - 0.05 * i) / (1 - 0.05 * i); if (v < 0.02) continue; const h = [150, 236, 96, 188, 128, 74][i] * v * (1 - 0.08 * Math.min(6, L.n)) * (L.mood === 'last' ? 0.62 - 0.14 * L.bites : L.mood === 'paw' || L.mood === 'done' ? 0.25 : 1), b = x0 - 20 + i * 22, pts: Array<[number, number]> = []; for (let j = 0; j <= 9; j++) { const u = j / 9; pts.push([b + Math.min(1, v * 3) * (Math.sin(u * 3 + i) * 16 + Math.sin(t * (angry ? 9 : 1.6) + i + u * 3) * (angry ? 7 : 4) * u + u * u * (L.mood === 'last' ? -30 - 18 * L.bites : 26)), y - h * Math.sin(u * 2.2)]); } vine(c, pts, [13, 17, 9, 14, 12, 8][i] * Math.min(1, v * 5), true); }
  const k = K * Math.max(Math.min(1, eaten * 5), up) * (0.24 + 0.2 * eaten + 0.32 * up) * (up > 0 ? 1 - 0.05 * Math.min(7, L.n) : 1); c.save(); c.translate(x0 + 34 + 8 * up + (angry ? Math.sin(t * 40) * 1.5 : 0), y + 5); put(c, 'heap', k, k * (0.8 + 0.2 * eaten)); c.restore();
}
/** the thorns will come: their shadow, over the floor as far as they reach; when his arm stands in it, only so far, and behind it it is warm */
function lashTells(c: Ctx, H: ThornbarkRoom, t: number) {
  const L = H.lash, second = L.two === 'light', F = L.row.floor; if (L.mood !== 'red' && L.mood !== 'out' && !second) return; const time = second ? L.t2 : L.mood === 'out' ? 9 : L.t, k = Math.min(1, time / SHADOW_RUNS);
  shadow(c, L.mood === 'red' ? L.tip : L.at, L.row.from - 10, F, 1 - (1 - k) ** 2, Math.min(1, time / (second ? L.secondFor : L.redFor)), t, 1, false);
  // (and the thorn that will come has its head out of the heap already, drawn back, and trembles)
  if (L.mood === 'red' || second) { const near = Math.min(1, time / (second ? L.secondFor : L.redFor)), y = F - LASH.high - (second ? 30 : 0), x = L.row.from - 24, q = Math.sin(t * 44) * 2 * near, o = 34 + 24 * k - 14 * near; vine(c, bent([x - 20, F - 16], [x + o * 0.4, y - 26], [x + o, y + q], 8), 13); spike(c, x + o, y + q, 0.1, 24, 6); }
  if (L.arm > 0.9) glow(c, L.at + 62, F - 54, 96, C.warm, 0.8, F);
}
function lash(c: Ctx, H: ThornbarkRoom, t: number) {
  const L = H.lash, from = L.row.from - 24, y = L.row.floor - LASH.high, tears = L.tears, tip = L.tip - 22 * tears; if (L.mood === 'calm' || L.mood === 'red' || L.mood === 'done' || tip < from + 12) return;
  const pull = L.mood === 'stuck', n = Math.max(3, Math.round((tip - from) / 16)), pts: Array<[number, number]> = [], bitten = L.mood === 'stuck' ? Math.min(2, L.bites) : 0, k2 = L.two === 'there' ? 1 : L.two === 'light' ? Math.max(0, Math.min(1, (L.t2 - L.secondFor) / LASH.out)) : 0;
  // (it will tear loose: it strains back from his arm, its middle up, and jerks)
  const lean = (u: number) => tears * (-38 * Math.sin(u * Math.PI) + 3 * Math.sin(t * 60 + u * 9) * Math.sin(u * Math.PI));
  // (the second of a pair, over the first)
  if (k2 > 0) { const q: Array<[number, number]> = [], m = Math.max(2, Math.round(((tip - from) * k2) / 16)), b = Math.max(0, L.bites - 2); for (let i = 0; i <= m; i++) { const u = i / m; q.push([from + (tip - from) * k2 * u, y - 30 + Math.sin(u * 6 + 2 + t * 24) * 6 * Math.sin(u * Math.PI) + lean(u)]); } vine(c, q, 28 * (1 - 0.22 * b), true); }
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([from + (tip - from) * u, y + Math.sin(u * 7 + t * (pull ? 26 : 8)) * (pull ? 7 : 4) * Math.sin(u * Math.PI) + lean(u)]); } vine(c, pts, LASH.thick * (1 - 0.22 * bitten), true);
}
/** his arm comes down between them: from his shoulder to his hand on the floor. No thorns on it now */
function shield(c: Ctx, H: ThornbarkRoom, k: number, at: number, hand = false) {
  const F = H.row.hedge.floor, sx = H.row.sits + SHOULDER.x, sy = F + SHOULDER.y, dx = at - 22 - sx, dy = F - 8 - sy, G = FR.arm, down = Math.atan2(-dy, -dx), turn = down + 1.15 * (1 - k), kx = Math.hypot(dx, dy) / G.ax, part = hand ? G.w * 0.42 : G.w; c.save(); c.translate(sx, sy); c.rotate(turn);
  // (without the claws of that picture, which are for the hole in the hedge: here it has those of the hand that holds Pokey, bent to the floor)
  c.drawImage(pic!, G.x + OFF, G.y, part - OFF, G.h, (OFF - G.ax) * kx, -G.ay * K, (part - OFF) * kx, G.h * K); if (hand) { c.translate((OFF + 50 - G.ax) * kx, -3); c.scale(1, -1); put(c, 'claws0'); } c.restore();
}
/** ROUND TWO: the root at the end of the way: thick, old, pale where he has bitten it, and it glows while the way is open */
function root(c: Ctx, H: ThornbarkRoom, t: number) {
  const w = H.way, F = H.row.hedge.floor, x = w.rootX; if (!w.way && w.mood !== 'out') return; const k = w.way ? 0.75 + 0.25 * Math.sin(t * 8) : 0.4;
  c.save(); glow(c, x - 8, F - 42, 66, C.warm, 0.75 * k, F + 3);
  c.lineCap = 'round'; for (let i = 2 - w.done; i >= 0; i--) { const q = FR.roots, kx = [0.4, 0.34, 0.36][i], ky = [0.52, 0.55, 0.5][i]; c.save(); c.translate(x - 4 + i * 9 + (H.shook > 0 && !i ? Math.sin(t * 70) * 2 * H.shook : 0), F + 4); if (!i && w.bitten) { /* (bitten: it has given way, and leans) */ c.rotate(-0.13 * Math.min(1, w.rest / 0.12)); c.scale(0.86, 0.97); } if (i % 2) { c.translate(q.w * 0.3, 0); c.scale(-1, 1); } c.drawImage(pic!, q.x, q.y, q.w, q.h, -q.w * kx * 0.42, -q.ay * ky, q.w * kx, q.h * ky); c.restore(); }
  if (w.bitten) for (let i = 0; i < w.bitten; i++) { c.fillStyle = C.bark2; oval(c, x + 2 + i * 3, F - 42 - i * 17, 13, 11, 0.3); c.fill(); c.fillStyle = '#dba66c'; oval(c, x + i * 3, F - 42.5 - i * 17, 10, 7.8, 0.3); c.fill(); c.strokeStyle = '#8f5f35'; c.lineWidth = 1.6; for (const d of [-3, 0.5, 4]) { c.beginPath(); c.moveTo(x - 6 + i * 3, F - 43 - i * 17 + d); c.lineTo(x + 6 + i * 3, F - 41 - i * 17 + d); c.stroke(); } }
  c.restore();
}
/** WHERE HIS OPEN HAND IS (ART-W6's arm, sheet.py `reach`, `claws`): out from his chest and down to the floor, and up again with Pokey in it; `i` its picture, `x`, `y` the middle of his palm, `turn` how it is turned */
function palm(H: ThornbarkRoom) {
  const h = H.hand, F = H.row.hedge.floor, k = h.down * h.down * (3 - 2 * h.down), n = REACH.length - 1, at = k < 1 ? DOWN * k : DOWN + (n - DOWN) * Math.max(0, Math.min(1, (F - 26 - h.y) / 74)), a = REACH[Math.floor(at)], b = REACH[Math.ceil(at)], u = at % 1, m = (z: 0 | 1 | 2) => a[z] + (b[z] - a[z]) * u;
  return { i: Math.round(at), x: k < 1 ? H.row.sits + SHOULDER.x + m(0) : h.x, y: k < 1 ? F + SHOULDER.y + m(1) : h.y, turn: m(2) };
}
/** the end: his arm, behind him, his hand open. It bends before his chest, and is nowhere under the floor */
function paw(c: Ctx, H: ThornbarkRoom) { const q = palm(H), [dx, dy] = REACH[q.i]; c.save(); c.translate(q.x - dx, q.y - dy); put(c, `reach${q.i}` as Frame); c.restore(); }
/** and the last thorn in it */
function lastThorn(c: Ctx, H: ThornbarkRoom, t: number) {
  const q = palm(H), F = H.row.hedge.floor, out = H.end, pulls = H.pull >= 0 && out < 0; if (out < 0 && H.hand.down >= 1 && H.lash.mood === 'paw' && !pulls) glow(c, q.x, q.y - 14, 52, C.warm, 0.6 + 0.3 * Math.sin(t * 4), F);
  const x = out < 0 ? q.x + 2 + (pulls ? Math.sin(t * 40) * 2 - 5 : 0) : q.x - 120 * out, y = out < 0 ? q.y - 8 : F - 34 - 330 * out + 520 * out * out; if (out > 1.2 && y > F) return;
  c.save(); c.translate(x, Math.min(y, F - 4)); c.rotate((out < 0 ? 0.2 * q.turn : 0) - 0.4 - (pulls ? 0.2 : 0) - Math.max(0, out) * 9); spike(c, 0, 6, -Math.PI / 2, 54, 9); c.restore();
}
/** his claws, before Pokey: open, and then they close round him, carefully */
function fingers(c: Ctx, H: ThornbarkRoom, t: number) { const q = palm(H), e = H.hand.shut, k = e * e * (3 - 2 * e); c.save(); c.translate(q.x, q.y); c.rotate(q.turn + k * Math.sin(t * 1.6) * 0.012); put(c, `claws${Math.round(k * 4)}` as Frame); c.restore(); }

/** one of his own frames, his feet at x, y; `turn` over them, forward. False: his sheet is not in */
function pose(c: Ctx, name: string, x: number, y: number, facing: number, turn: number): boolean { const s = stdStill(name); if (!s) return false; const q = s.f; c.save(); c.translate(x, y); c.scale(facing, 1); c.rotate(turn); c.drawImage(s.img, q.x, q.y, q.w, q.h, -q.ax * POKEY_K, -q.ay * POKEY_K, q.w * POKEY_K, q.h * POKEY_K); c.restore(); return true; }
/** Pokey, where he is not as ever: carried off, at a bite, thorns in his nose, at the last thorn. False: as ever */
export function drawPokey(c: Ctx, H: ThornbarkRoom, host: PieceHost): boolean {
  const p = host.player, f = p.facing, still = { ...p, vx: 0, vy: 0, grounded: H.pull >= 0 && H.end < 0 }, turned = (a: number, dx = 0, dy = 0, q: typeof p = still as typeof p) => { c.save(); c.translate(p.x + dx, p.y - 34 + dy); c.rotate(a); c.translate(-p.x, -p.y + 34); const did = drawHeroSprite(c, q, host.t); c.restore(); return did; };
  if (H.carry) return turned((H.carry.to < H.carry.x ? -1 : 1) * Math.min(1, H.carry.t / ROOM.carries) * Math.PI * 2);
  if (H.pull >= 0 && H.end < 0 && pose(c, 'mega_1', p.x + Math.sin(host.t * 40) * 1.2 - 3, p.y, f, -0.16 + Math.sin(host.t * 40) * 0.03)) return true;
  if (H.pull >= 0 && H.end < 0) return turned(-0.34 + Math.sin(host.t * 40) * 0.03, -6, 2);
  if (H.end >= 0) { const k = H.end / ROOM.end.tumbles; return k < 1 ? turned(-Math.PI * 2 * k) : false; }
  if (H.no < 0.22 && p.grounded) { const k = Math.sin((H.no / 0.22) * Math.PI); c.save(); c.translate(p.x - f * 8 * k, p.y); c.rotate(-f * 0.16 * k); c.translate(-p.x, -p.y); const did = drawHeroSprite(c, p, host.t); c.restore(); return did; }
  if (H.bit > 0.62 || !p.grounded) return false;
  const k = H.bit < 0.05 ? H.bit / 0.05 : Math.max(0, 1 - (H.bit - 0.05) / 0.16);
  // (he throws himself into it, both hands and his whole head: a frame he has already)
  if (k > 0.45 && pose(c, 'mega_1', p.x + f * H.lunge * 0.55 * k, p.y, f, 0.2 * k)) return true;
  c.save(); c.translate(p.x + f * H.lunge * k, p.y); c.rotate(f * 0.2 * k); c.scale(1 + 0.05 * k, 1 - 0.05 * k); c.translate(-p.x, -p.y); const drew = drawHeroSprite(c, p, host.t);
  if (drew) {
    // (his cheek works, and a bit of green still sticks out of his mouth, under his nose)
    const q = Math.sin(H.bit * 34), x = p.x + f * 15, y = p.y - 52.5, l = 11 * (1 - H.bit / 0.62);
    c.fillStyle = '#b98050'; oval(c, x - f * 7, y - 1, 5 + 1.5 * q, 4.4 - 1.1 * q); c.fill(); if (l > 2) { c.fillStyle = '#86a04c'; c.strokeStyle = C.rim; c.lineWidth = 1.3; oval(c, x + f * (1 + l / 2), y + 1 + q * 0.7, l / 2 + 0.6, 2.5, f * 0.5); c.fill(); c.stroke(); }
  }
  c.restore(); return drew;
}
