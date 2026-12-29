/**
 * thornbarkArt — S-1 IN PAINT (thornbarkRoom.ts; W8-PITCH-2): Thornbark himself, his far arm, his open paw, the hedge of thorns, the old roots, the heap of what was bitten; one sheet, all carved from our own paintings
 * (tools/art/thornbark/sheet.py). By code: his eye, that looks at Pokey, the red in it, the thorns that come for Pokey, the shadows. It reads the room and changes nothing. No drawn guides (Matt, 10-26): what
 * will be struck is told by the shadow of the arm running out along the floor, by the dust before it, by his eye and by the thorns that stand up.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawHeroSprite } from './heroSprite.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { HEDGE, type Arm } from './thornHedge.ts';
import { LASH } from './thornLash.ts';
import { ROOM, type ThornbarkRoom } from './thornbarkRoom.ts';
import { HEDGE_FRAMES as FR } from './thornhedgeFrames.ts';

type Ctx = CanvasRenderingContext2D;
const C = { leaf: '#5b6c40', dark: '#38482f', rim: '#0f120f', thorn: '#c9c48f', tip: '#f6eecb', wound: '#cfd3a0', bark: '#8a5a38', bark2: '#2a1a12', ring: '#c08a58', ink: '#120f11', fur: '#6a5b50', red: '#ff4a32', claw: '#dcc8a2', warm: '255, 206, 120' };
/** the sheet, world px for each of its own, and where his far shoulder is, from the middle of his seat on the ground */
const SHEET = new URL('../assets/bosses/thornhedge.webp', import.meta.url).href, K = 1 / 1.75, SHOULDER = { x: -56, y: -142 };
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
/** how wide awake he is, himself: he looks at Pokey as he comes through, all of round three, and at the end */
export function awakeOf(H: ThornbarkRoom): number { if (H.end >= 0) return 1; if (H.came >= 0) return Math.min(1, H.came / 0.35); return H.round === 2 || H.fallen > 0 ? 1 : 0; }

export function drawBack(c: Ctx, H: ThornbarkRoom, host: PieceHost) {
  if (!thornbarkReady()) return; const red = redOf(H), it = H.it, a = H.came >= 0 ? null : H.round === 0 ? it.arm() : H.round === 1 ? H.way.arm() : null;
  // (his arm is behind the hedge and behind him, and behind Pokey: it is seen in the hole, and where it comes out)
  roots(c, H, host.t); heap(c, H, host.t); if (a) arm(c, H, a); if (H.round === 2 && H.end < 0 && H.lash.arm > 0) shield(c, H, H.lash.arm, H.lash.at); if (H.lash.mood === 'paw' || H.end >= 0) paw(c, H, host.t); him(c, H, red, host); if (H.round === 2 && H.end < 0 && H.lash.arm > 0) shield(c, H, H.lash.arm, H.lash.at, true); if (H.lash.mood === 'paw' || H.end >= 0) paw(c, H, host.t, true); hedge(c, H, host.t, red);
  if (H.round === 0 && H.came < 0 && (it.mood === 'red' || it.mood === 'out')) tells(c, it.sweep(), H.row.hedge.x, H.row.hedge.floor, it.mood === 'red' ? it.t : 9, it.redFor, host.t);
  if (H.round === 1 && H.came < 0) { const w = H.way; root(c, H, host.t); if (w.mood === 'red' || w.mood === 'out') tells(c, w.sweep(), H.row.hedge.x, H.row.hedge.floor, w.mood === 'red' ? w.t : 9, w.redFor, host.t); }
  if (H.round === 2 && H.end < 0) lashTells(c, H, host.t);
}
export function drawFront(c: Ctx, H: ThornbarkRoom, host: PieceHost) {
  if (!pic) return; const F = H.row.hedge.floor;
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
  if (call) { const k = call * (0.8 + 0.2 * Math.sin(t * 9)); glow(c, x0 + w * 0.5, y - 50, 150, C.warm, 0.85 * k, y); }
}
/** a soft round light; nothing of it under `floor` */
function glow(c: Ctx, x: number, y: number, r: number, rgb: string, k: number, floor = Infinity) { if (k <= 0.01) return; const g = c.createRadialGradient(x, y, r * 0.05, x, y, r); g.addColorStop(0, `rgba(${rgb}, ${k.toFixed(3)})`); g.addColorStop(0.55, `rgba(${rgb}, ${(k * 0.45).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb}, 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, Math.min(r * 2, floor - y + r)); }
/** Thornbark: a great old sloth who sits, thorns round him till they let go of him. Asleep while they have him; awake he looks at Pokey */
function him(c: Ctx, H: ThornbarkRoom, red: number, host: PieceHost) {
  const y = H.row.hedge.floor, x = H.row.sits, t = host.t, awake = awakeOf(H), p = host.player, out = (H.came < 0 && H.round < 2 && !!(H.round === 0 ? H.it.arm() : H.way.arm())) || (H.round === 2 && H.lash.arm > 0) || H.lash.mood === 'paw' || H.end >= 0;
  // (one who stands by the roots and does not know: one eye opens, and looks from him to the hedge)
  const peeks = H.stands > ROOM.eye && red === 0, open = awake > 0.4 || peeks, happy = H.end > ROOM.end.closes;
  c.save(); if (H.round < 2 && !H.fallen) { const e = H.row.hedge.x + H.row.hedge.deep * H.row.hedge.bite[0]; c.beginPath(); c.rect(e - 200, y - 500, 900, 404); c.rect(e, y - 97, 700, 110); c.clip(); } c.translate(x, y + 2); c.rotate(H.end >= 0 ? -0.03 - 0.03 * H.hand.shut : 0); c.scale(1, 1 + 0.007 * Math.sin(t * 1.3)); put(c, happy ? 'gladArm' : open ? (out ? 'wakesArm' : 'wakes') : out ? 'sleepsArm' : 'sleeps');
  if (open && !happy) {
    const ex = -92.9, ey = -229.1, T = H.hand, R = H.row.hedge, to = H.looksAtThorn ? { x: T.x, y: T.y } : peeks && t % 2.6 > 1.1 ? { x: R.x + 10, y: y - 60 } : { x: p.x, y: p.y - 44 }, w = Math.atan2(to.y - y - ey, to.x - x - ex), blink = t % 3.7 < 0.12, ix = ex + Math.cos(w) * 2.4 - 0.6, iy = ey + Math.sin(w) * 1.7 + 0.6;
    if (blink) { c.fillStyle = '#4a3335'; oval(c, ex, ey, 7.4, 6, 0.4); c.fill(); }
    else { c.fillStyle = '#34281a'; oval(c, ix, iy, 5.2, 5.1); c.fill(); c.fillStyle = '#8a7440'; oval(c, ix, iy + 0.4, 4.3, 4.2); c.fill(); c.fillStyle = C.ink; oval(c, ix, iy + 0.2, 2.7, 2.9); c.fill(); c.fillStyle = '#fffdf4'; oval(c, ix - 1.3, iy - 1.3, 1.3, 1.2); c.fill(); }
  }
  if (red > 0) { const ex = -88, ey = -242.6; glow(c, ex, ey, 30, '255, 70, 44', 0.75 * red); c.globalAlpha = red; c.fillStyle = C.red; oval(c, ex, ey, 6.4, 4.4, 0.35); c.fill(); c.fillStyle = '#ffe0b0'; oval(c, ex - 1, ey, 2.4, 1.9, 0.35); c.fill(); }
  c.restore();
  const free = H.fallen; if (free < 1) { c.save(); c.globalAlpha = 1 - free; c.translate(-60 * free, 30 * free); vine(c, bent([x - 74, y - 6], [x + 6, y - 178], [x + 118, y - 60], 16), 14); vine(c, bent([x - 66, y - 128], [x + 26, y - 74], [x + 96, y - 176], 16), 13); c.restore(); }
  if (red > 0.4 && (H.round === 0 ? H.it : H.way).mood === 'red') says(c, 'Run.', x - 30, y - 322, 30);
}
/** a line of points bent from a to c past b */
const bent = (a: readonly [number, number], b: readonly [number, number], e: readonly [number, number], n = 12) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * e[0], v * v * a[1] + 2 * u * v * b[1] + u * u * e[1]] as [number, number]; });
export function says(c: Ctx, line: string, x: number, y: number, size: number) { c.fillStyle = '#fffbe8'; c.font = `800 ${size}px 'Outfit', sans-serif`; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = C.ink; c.strokeText(line, x, y); c.fillText(line, x, y); c.textAlign = 'start'; }

/** one thorn, dark at its foot and pale at its tip */
function spike(c: Ctx, x: number, y: number, turn: number, long: number, wide = 5.5) {
  c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); c.moveTo(-1, -wide); c.quadraticCurveTo(long * 0.4, -wide * 0.35, long, long * 0.08); c.quadraticCurveTo(long * 0.4, wide * 0.5, -1, wide); c.closePath(); c.fillStyle = C.thorn; c.strokeStyle = C.rim; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.fill();
  c.beginPath(); c.moveTo(-1, -wide); c.lineTo(long * 0.36, -wide * 0.42); c.lineTo(long * 0.36, wide * 0.46); c.lineTo(-1, wide); c.fillStyle = 'rgba(70, 84, 52, 0.75)'; c.fill(); c.restore();
}
/** THE HEDGE, row by row: whole, with its thorns standing out; or bitten so far in, and the marks of his teeth */
function hedge(c: Ctx, H: ThornbarkRoom, t: number, red: number) {
  const it = H.it, R = H.row.hedge, [w, h] = R.bite, gone = H.fallen; if (gone >= 1) { straw(c, H); return; }
  const pale = Math.max(H.round === 1 ? 0.3 * H.way.done : 0, gone > 0 ? 0.95 : 0), sink = 1 - gone * gone, G = FR.hedge, D = FR.dead, end = R.x + R.deep * w;
  const sway = (y: number) => Math.sin(t * 1.7 + y * 0.03) * 1.5 + (H.shook > 0 ? Math.sin(t * 70) * 5 * H.shook * Math.max(0, 1 - Math.abs(y - H.at.y) / 110) : 0) + (red ? Math.sin(t * 46 + y) * 1.6 * red : 0);
  c.save(); if (gone) { c.translate(0, R.floor); c.scale(1, sink); c.translate(0, -R.floor); straw(c, H, gone); }
  const depth = (r: number) => (H.round === 1 ? H.way.depth(r) : it.depth[r]);
  for (let r = R.high - 1; r >= 0; r--) {
    const open = H.shown[r] > 0.06, x0 = open ? R.x + H.shown[r] * w : R.x - G.ax * K, x1 = R.x + (G.w - G.ax) * K; if (open && R.x + H.shown[r] * w >= end - 1) continue;
    const y0 = r === R.high - 1 ? R.floor - G.ay * K : R.floor - (r + 1) * h, y1 = r === 0 ? R.floor + (G.h - G.ay) * K : R.floor - r * h, s = sway(y0);
    const strip = (q: { x: number; y: number; w: number; h: number; ax: number; ay: number }, k: number) => c.drawImage(pic!, q.x + (x0 - R.x) / k + q.ax, q.y + q.ay + (y0 - R.floor) / k, (x1 - x0) / k, (y1 - y0) / k, x0 + s, y0, x1 - x0, y1 - y0 + 0.6);
    strip(G, K); if (pale > 0) { const was = c.globalAlpha; c.globalAlpha = was * pale; strip(D, K * 2); c.globalAlpha = was; }
  }
  // (over it all, or the next row's strip lies on them: his teeth's marks; the red thorns that stand up where he has bitten. One corner has been nibbled before him: so one sees that it can be)
  for (let r = 0; r < R.high; r++) {
    const y = R.floor - (r + 1) * h, s = sway(y), deep = depth(r), taste = r === 1 && deep === 0 && H.round === 0, x0 = R.x + H.shown[r] * w + s; if (!(deep > 0 || taste) || x0 >= end - 4) continue;
    if (H.shown[r + 1] !== undefined && H.shown[r] - H.shown[r + 1] > 0.4) { c.strokeStyle = C.rim; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); const xa = R.x + H.shown[r + 1] * w + s; c.moveTo(xa, y); for (let x = xa + 9; x < x0; x += 9) c.lineTo(x, y + (Math.round((x - xa) / 9) % 2 ? 5 : 0)); c.stroke(); }
    { const n = taste ? 1 : 2; for (let i = 0; i < n; i++) { const q = r * 5 + i, d = 13 + 4 * some(q + 60), yy = y + (taste ? 27 : 12 + i * 21), cx = x0 - d * 0.55; c.fillStyle = '#10150f'; c.beginPath(); c.arc(cx, yy, d + 2.5, -1.25, 1.25); c.quadraticCurveTo(cx + d * 0.55, yy, cx + Math.cos(1.25) * (d + 2.5), yy - Math.sin(1.25) * (d + 2.5)); c.fill(); c.strokeStyle = '#98a468'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(cx, yy, d - 1.5, -0.95, 0.95); c.stroke(); } }
    const up = H.round === 0 && it.barred(r) && !taste ? Math.min(1, red * 1.6) : 0; if (up > 0.05) for (let i = 0; i < 3; i++) spike(c, x0 + 6, y + 8 + i * 14, Math.PI + (i - 1) * 0.22 + Math.sin(t * 40 + i) * 0.04, 34 * up);
  }
  // (and those round the hole bristle, on the side he stands)
  if (red > 0 && H.round < 2) for (let i = 0; i < 9; i++) { const y = R.floor - 14 - i * 26, r = Math.floor((R.floor - y) / h); if (depth(r) > 0) continue; spike(c, R.x + 3 + sway(y), y, Math.PI + (some(i + 7) - 0.5) * 0.9 + Math.sin(t * 34 + i) * 0.05, (22 + 26 * some(i)) * red, 5); }
  c.restore();
}
/** what is left of the hedge: straw on the floor */
function straw(c: Ctx, H: ThornbarkRoom, k = 1) { const R = H.row.hedge; c.save(); c.globalAlpha = k; c.strokeStyle = '#b3aa78'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = R.x - 10 + some(i + 900) * (R.deep * R.bite[0] + 20), d = (some(i + 930) - 0.5) * 1.6; c.beginPath(); c.moveTo(x, R.floor - 2); c.lineTo(x + Math.sin(d) * 20, R.floor - 3 - Math.cos(d) * 9 * some(i + 960)); c.stroke(); } c.restore(); }
/** WHAT HE WILL STRIKE, told by the thing itself: the shadow of his arm runs out along the floor, as far as the arm will come, and lies there, shaking the more the nearer it is; the dust runs before it; and his red eye shines through the hole */
function tells(c: Ctx, s: Arm, x: number, floor: number, t: number, lasts: number, clock: number) {
  const k = Math.min(1, t / SHADOW_RUNS), e = 1 - (1 - k) ** 2, near = Math.min(1, t / lasts), yy = (s.y0 + s.y1) / 2, r = Math.min(84, (s.y1 - s.y0) * 0.62 + 22);
  c.save(); c.translate(s.x1 - 10, yy); c.scale(1.25, 1); glow(c, 0, 0, r, '255, 74, 50', 0.8 * k * (0.75 + 0.25 * Math.sin(near * near * 44)), floor - yy); c.restore();
  shadow(c, s.x0, s.x1, floor, e, near, clock, -1);
}
/** the shadow of a hand and an arm on the floor, its tip at `tip`; `dir` -1: it comes from the right */
function shadow(c: Ctx, tip: number, from: number, floor: number, e: number, near: number, clock: number, dir: 1 | -1, claws = true) {
  const to = from + (tip - from) * e, q = Math.sin(clock * 46) * 1.6 * near, y = floor + 7, b = -dir * 26; if (Math.abs(to - from) < 30) return;
  const g = c.createLinearGradient(to, 0, from, 0), a = 0.55 + 0.2 * near; g.addColorStop(0, `rgba(12, 6, 16, ${a.toFixed(3)})`); g.addColorStop(0.6, `rgba(12, 6, 16, ${(a * 0.7).toFixed(3)})`); g.addColorStop(1, 'rgba(12, 6, 16, 0.1)'); c.save(); c.fillStyle = c.strokeStyle = g;
  if (claws) {
    c.beginPath(); c.moveTo(from, y - 4); c.bezierCurveTo(to + b * 3.4, y - 7, to + b * 2.6, y - 9, to + b * 1.5 + q, y - 8); c.quadraticCurveTo(to + b * 0.95 + q, y - 7, to + b * 0.95 + q, y); c.quadraticCurveTo(to + b * 0.95 + q, y + 7, to + b * 1.5 + q, y + 8); c.bezierCurveTo(to + b * 2.6, y + 9, to + b * 3.4, y + 5, from, y + 6); c.closePath(); c.fill();
    for (const d of [-5.5, 0, 5.5]) { c.beginPath(); c.moveTo(to + b * 1.1 + q, y + d - 2.8); c.quadraticCurveTo(to + b * 0.4 + q, y + d - 2.4, to + q, y + d * 1.35 + 1.5); c.quadraticCurveTo(to + b * 0.4 + q, y + d + 2.4, to + b * 1.1 + q, y + d + 2.8); c.fill(); }
  } else { const n = Math.max(3, Math.round(Math.abs(to - from) / 14)); c.lineCap = 'round'; for (const [w, o] of [[9, 0], [5, 2.4]] as const) { c.lineWidth = w; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, px = from + (to - from) * u, py = y + Math.sin(u * 11 + o + clock * 6) * 4; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); } }
  // (dust, together along the floor to where it will come from)
  for (let i = 0; i < 9; i++) { const u = (clock * 1.5 + i / 9 + some(i) * 0.1) % 1, x = tip + (from - tip) * u, r = 3 + 4 * some(i + 3) * (1 - u * 0.4); c.globalAlpha = e * 0.55 * Math.sin(u * Math.PI); c.fillStyle = '#d9c39a'; oval(c, x, floor - 3 - 9 * some(i + 20) * Math.sin(u * Math.PI), r * 1.5, r); c.fill(); }
  c.restore();
}
/** his far arm, through the hole: as thick as the hole is, and thorns wound round it: it is they that throw it */
function arm(c: Ctx, H: ThornbarkRoom, a: Arm) {
  const y = (a.y0 + a.y1) / 2, h = a.y1 - a.y0, G = FR.arm, far = H.row.sits - 44, reach = (H.round === 0 ? H.it.sweep() : H.way.sweep()).x0, kx = (far - reach) / G.ax, ky = Math.min(K * 1.05, (h * 1.25) / G.h); if (a.x1 - a.x0 < 4) return;
  const x = a.x0 + G.ax * kx; c.save(); c.translate(x, y); put(c, 'arm', kx, ky); c.restore(); const half = G.h * ky * 0.36;
  for (let i = 0; i < 4; i++) { const u = a.x0 + 104 * kx / K * 0.6 + i * 44; if (u > x - 20) break; vine(c, bent([u, y - half], [u + 20, y - 2], [u + 12, y + half], 4), 5); }
}
// ROUND THREE
/** a thick thorn from here to there, with its spikes */
function vine(c: Ctx, pts: ReadonlyArray<readonly [number, number]>, w: number, col: string = C.dark) {
  // (a thick one is three thin ones wound round each other)
  if (w > 11) { const n = pts.length - 1; for (const [o, k, q] of [[0, 0.42, '#2b3825'], [2.1, 0.46, col], [4.2, 0.4, '#4a5a38']] as const) vine(c, pts.map(([x, y], i) => { const [u, v] = pts[Math.max(0, i - 1)], [a, b] = pts[Math.min(n, i + 1)], d = Math.hypot(a - u, b - v) || 1, s = Math.sin(i * 1.05 + o) * w * 0.34 * (i === n ? 0.4 : 1); return [x - ((b - v) / d) * s, y + ((a - u) / d) * s] as const; }), Math.min(10, w * k), q); return; }
  for (let i = 1; i < pts.length; i += 2) { const [x, y] = pts[i], [u, v] = pts[i - 1], a = Math.atan2(y - v, x - u), s = Math.floor(i / 2) % 2 ? 1 : -1; spike(c, x - Math.sin(a) * s * w * 0.35, y + Math.cos(a) * s * w * 0.35, a + s * (1.35 + 0.3 * some(i)), w * 0.55 + 9 + 7 * some(i + 5), Math.min(6, 2 + w * 0.2)); }
  c.lineCap = 'round'; c.lineJoin = 'round'; for (const [q, d, o] of [[C.rim, w + 5, 0], [col, w, 0], ['rgba(140, 152, 98, 0.5)', w * 0.22, -w * 0.22]] as const) { c.strokeStyle = q; c.lineWidth = d; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y + o) : c.moveTo(x, y + o))); c.stroke(); }
}
/** what he has bitten off lies by the old roots, more with each bite; and in round three that same heap stands up against him */
function heap(c: Ctx, H: ThornbarkRoom, t: number) {
  const [x0] = H.row.hedge.roots, y = H.row.hedge.floor, end = H.end >= 0 ? Math.min(1, H.end / 1.4) : 0, up = H.risen * (1 - 0.8 * end), L = H.lash, angry = L.mood === 'red' ? 1 : 0, eaten = H.round === 0 ? Math.min(1, H.it.bites / 14) : 1; if (eaten <= 0 && up <= 0) return;
  // (first the long ones, behind the heap)
  if (up > 0.02) for (let i = 0; i < 6; i++) { const h = (90 + 150 * some(i + 50)) * up * (1 - 0.08 * Math.min(6, L.n)) * (L.mood === 'last' ? 0.62 - 0.14 * L.bites : L.mood === 'paw' || L.mood === 'done' ? 0.25 : 1), b = x0 - 20 + i * 22, pts: Array<[number, number]> = []; for (let j = 0; j <= 9; j++) { const u = j / 9; pts.push([b + Math.sin(u * 3 + i) * 16 + Math.sin(t * (angry ? 9 : 1.6) + i + u * 3) * (angry ? 7 : 4) * u + u * u * (L.mood === 'last' ? -30 - 18 * L.bites : 26), y - h * Math.sin(u * 2.2)]); } vine(c, pts, 13, i % 2 ? C.dark : '#465838'); }
  const k = K * (0.24 + 0.2 * eaten + 0.32 * up) * (up > 0 ? 1 - 0.05 * Math.min(7, L.n) : 1); c.save(); c.translate(x0 + 34 + 8 * up + (angry ? Math.sin(t * 40) * 1.5 : 0), y + 5); put(c, 'heap', k, k * (0.8 + 0.2 * eaten)); c.restore();
}
/** the thorns will come: their shadow, over the floor as far as they reach; when his arm stands in it, only so far, and behind it it is warm */
function lashTells(c: Ctx, H: ThornbarkRoom, t: number) {
  const L = H.lash, second = L.two === 'light', F = L.row.floor; if (L.mood !== 'red' && L.mood !== 'out' && !second) return; const time = second ? L.t2 : L.mood === 'out' ? 9 : L.t, k = Math.min(1, time / SHADOW_RUNS);
  shadow(c, L.mood === 'red' ? L.tip : L.at, L.row.from - 10, F, 1 - (1 - k) ** 2, Math.min(1, time / (second ? L.secondFor : L.redFor)), t, 1, false); glow(c, L.row.from - 30, F - 70, 90, '255, 74, 50', 0.5 * k * (0.75 + 0.25 * Math.sin(t * 13)), F);
  if (L.arm > 0.9) glow(c, L.at + 62, F - 54, 96, C.warm, 0.8, F);
}
function lash(c: Ctx, H: ThornbarkRoom, t: number) {
  const L = H.lash, from = L.row.from - 24, y = L.row.floor - LASH.high, tip = L.tip; if (L.mood === 'calm' || L.mood === 'red' || L.mood === 'done' || tip < from + 12) return;
  const pull = L.mood === 'stuck', n = Math.max(3, Math.round((tip - from) / 16)), pts: Array<[number, number]> = [], bitten = L.mood === 'stuck' ? Math.min(2, L.bites) : 0, k2 = L.two === 'there' ? 1 : L.two === 'light' ? Math.max(0, Math.min(1, (L.t2 - L.secondFor) / LASH.out)) : 0;
  // (the second of a pair, over the first)
  if (k2 > 0) { const q: Array<[number, number]> = [], m = Math.max(2, Math.round(((tip - from) * k2) / 16)), b = Math.max(0, L.bites - 2); for (let i = 0; i <= m; i++) { const u = i / m; q.push([from + (tip - from) * k2 * u, y - 30 + Math.sin(u * 6 + 2 + t * 24) * 6 * Math.sin(u * Math.PI)]); } vine(c, q, 28 * (1 - 0.22 * b), '#465838'); }
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([from + (tip - from) * u, y + Math.sin(u * 7 + t * (pull ? 26 : 8)) * (pull ? 7 : 4) * Math.sin(u * Math.PI)]); } vine(c, pts, LASH.thick * (1 - 0.22 * bitten), pull ? '#4c6040' : C.dark);
  if (pull) { c.fillStyle = C.wound; for (let i = 0; i < bitten; i++) { oval(c, H.at.x + i * 18, y - 10, 11, 9); c.fill(); } }
}
/** his arm comes down between them: from his shoulder to his hand on the floor. No thorns on it now */
function shield(c: Ctx, H: ThornbarkRoom, k: number, at: number, hand = false) {
  const F = H.row.hedge.floor, sx = H.row.sits + SHOULDER.x, sy = F + SHOULDER.y, dx = at - 22 - sx, dy = F - 8 - sy, G = FR.arm, down = Math.atan2(-dy, -dx), turn = down + 1.15 * (1 - k); c.save(); c.translate(sx, sy); c.rotate(turn); put(c, 'arm', Math.hypot(dx, dy) / G.ax, K, hand ? 0.42 : 1); c.restore();
}
/** ROUND TWO: the root at the end of the way: thick, old, pale where he has bitten it, and it glows while the way is open */
function root(c: Ctx, H: ThornbarkRoom, t: number) {
  const w = H.way, F = H.row.hedge.floor, x = w.rootX; if (!w.way && w.mood !== 'out') return; const k = w.way ? 0.75 + 0.25 * Math.sin(t * 8) : 0.4;
  c.save(); const g = c.createRadialGradient(x, F - 44, 6, x, F - 44, 74); g.addColorStop(0, `rgba(${C.warm}, ${(0.95 * k).toFixed(3)})`); g.addColorStop(1, `rgba(${C.warm}, 0)`); c.fillStyle = g; c.fillRect(x - 80, F - 88, 110, 88);
  c.lineCap = 'round'; for (let i = 2 - w.done; i >= 0; i--) { const q = FR.roots, kx = [0.4, 0.34, 0.36][i], ky = [0.52, 0.55, 0.5][i]; c.save(); c.translate(x - 4 + i * 9 + (H.shook > 0 && !i ? Math.sin(t * 70) * 2 * H.shook : 0), F + 4); if (i % 2) { c.translate(q.w * 0.3, 0); c.scale(-1, 1); } c.drawImage(pic!, q.x, q.y, q.w, q.h, -q.w * kx * 0.42, -q.ay * ky, q.w * kx, q.h * ky); c.restore(); }
  if (w.bitten) { c.fillStyle = C.wound; for (let i = 0; i < w.bitten; i++) { oval(c, x - 2, F - 38 - i * 14, 9, 8); c.fill(); } }
  c.restore();
}
/** the end: his paw, open, and the last thorn in it; and then Pokey */
function paw(c: Ctx, H: ThornbarkRoom, t: number, hand = false) {
  const F = H.row.hedge.floor, h = H.hand, k = h.down, sx = H.row.sits + SHOULDER.x, sy = F + SHOULDER.y, hx = sx + (h.x - sx) * k, hy = sy + (h.y - sy) * k, pulls = H.pull >= 0 && H.end < 0, shake = pulls ? Math.sin(t * 40) * 2 : 0; c.lineCap = 'round';
  // (his forearm lies along the floor, palm up, and goes up as it is: its other end is behind him. The palm of the picture lies 282 px before its shoulder and 16 over it)
  { const up = (F - 26 - h.y) / 74; c.save(); if (hand) { /* (before the bone, up to his near arm) */ c.beginPath(); c.rect(hx - 200, F - 260, H.row.sits - 89 - hx + 200, 300); c.clip(); } c.translate(hx, hy - 3); c.rotate(0.55 * (1 - k) - 0.1 * up); c.translate(282 * K, 16 * K); put(c, 'paw'); c.restore(); } if (!hand) return;
  if (k < 1) return; const out = H.end; if (out < 0 && H.lash.mood === 'paw' && !pulls) { const g = c.createRadialGradient(hx - 6, hy - 26, 4, hx - 6, hy - 26, 60), q = 0.6 + 0.3 * Math.sin(t * 4); g.addColorStop(0, `rgba(${C.warm}, ${q.toFixed(3)})`); g.addColorStop(1, `rgba(${C.warm}, 0)`); c.fillStyle = g; c.fillRect(hx - 70, hy - 90, 130, 90); }
  const x0 = H.paw + 28, y0 = F - 36, tx = out < 0 ? x0 + shake - (pulls ? 5 : 0) : x0 - 120 * out, ty = out < 0 ? y0 : y0 - 330 * out + 520 * out * out; if (out > 1.2 && ty > F) return;
  c.save(); c.translate(tx, Math.min(ty, F - 4)); c.rotate(-0.55 - (pulls ? 0.12 : 0) - Math.max(0, out) * 9); spike(c, 0, 6, -Math.PI / 2, 54, 9); c.restore();
}
/** his fingers, before Pokey: open, and then they close round him, carefully */
function fingers(c: Ctx, H: ThornbarkRoom, t: number) {
  const h = H.hand; if (h.down < 1) return; const q = h.shut * h.shut * (3 - 2 * h.shut), breath = q * Math.sin(t * 1.6) * 1.2; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 2; i >= 0; i--) {
    // (a claw is long, thick at its foot and bent; shut it stands up before him, and its tip leans over him)
    const x = h.x - 30 + i * 13 * (0.55 + 0.45 * q), y = h.y - 3 + i * 3.4, turn = Math.PI + 0.1 - i * 0.1 + q * (1.32 + i * 0.1) + breath * 0.02, l = 36 - i * 2; c.save(); c.translate(x, y); c.rotate(turn);
    const g = c.createLinearGradient(0, -5, 0, 6); g.addColorStop(0, '#a98f69'); g.addColorStop(0.45, C.claw); g.addColorStop(1, '#f3e6c6'); c.beginPath(); c.moveTo(-3, -5.5); c.bezierCurveTo(l * 0.4, -9, l * 0.8, -4, l, 6); c.bezierCurveTo(l * 0.7, 2.5, l * 0.35, 1.5, -3, 5); c.closePath(); c.fillStyle = g; c.strokeStyle = C.ink; c.lineWidth = 3; c.stroke(); c.fill(); c.restore();
  }
}

/** Pokey, where he is not as ever: carried off, at a bite, thorns in his nose, at the last thorn. False: as ever */
export function drawPokey(c: Ctx, H: ThornbarkRoom, host: PieceHost): boolean {
  const p = host.player, f = p.facing, still = { ...p, vx: 0, vy: 0, grounded: H.pull >= 0 && H.end < 0 }, turned = (a: number, dx = 0, dy = 0, q: typeof p = still as typeof p) => { c.save(); c.translate(p.x + dx, p.y - 34 + dy); c.rotate(a); c.translate(-p.x, -p.y + 34); const did = drawHeroSprite(c, q, host.t); c.restore(); return did; };
  if (H.carry) return turned((H.carry.to < H.carry.x ? -1 : 1) * Math.min(1, H.carry.t / ROOM.carries) * Math.PI * 2);
  if (H.pull >= 0 && H.end < 0) return turned(-0.34 + Math.sin(host.t * 40) * 0.03, -6, 2);
  if (H.end >= 0) { const k = H.end / ROOM.end.tumbles; return k < 1 ? turned(-Math.PI * 2 * k) : false; }
  if (H.no < 0.22 && p.grounded) { const k = Math.sin((H.no / 0.22) * Math.PI); c.save(); c.translate(p.x - f * 8 * k, p.y); c.rotate(-f * 0.16 * k); c.translate(-p.x, -p.y); const did = drawHeroSprite(c, p, host.t); c.restore(); return did; }
  if (H.bit > 0.62 || !p.grounded) return false;
  const k = H.bit < 0.05 ? H.bit / 0.05 : Math.max(0, 1 - (H.bit - 0.05) / 0.16);
  c.save(); c.translate(p.x + f * H.lunge * k, p.y); c.rotate(f * 0.2 * k); c.scale(1 + 0.05 * k, 1 - 0.05 * k); c.translate(-p.x, -p.y); const drew = drawHeroSprite(c, p, host.t);
  if (drew) {
    // (a leaf still sticks out of his mouth, and his cheek works)
    const q = Math.sin(H.bit * 34), x = p.x + f * 17, y = p.y - 62, l = 15 * (1 - H.bit / 0.62);
    c.fillStyle = '#b98050'; oval(c, x - f * 7, y + 2, 7 + 1.6 * q, 6 - 1.2 * q); c.fill(); c.fillStyle = C.leaf; c.strokeStyle = C.rim; c.lineWidth = 1.5; oval(c, x + f * (3 + l / 2), y + 3 + q, l / 2 + 1, 4, f * 0.35); c.fill(); c.stroke();
  }
  c.restore(); return drew;
}
