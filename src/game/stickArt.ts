/**
 * stickArt — the stick, him on it, soft earth and the tree it becomes, in plain gray (stick.ts, pieces/stickPiece.ts; ENG-W6LEAF). Everything is baked once and stamped: no path, no
 * gradient while he plays. A look of paint takes this file's place and nothing else's.
 */
import { FULL } from './stick.ts';
import { heroStill } from './heroSprite.ts';
import type { PlayerState } from './types.ts';
import { drawEarthW9, drawJaguarBack, drawShadeW9, inW9, stampW9, drawJaguarEye } from './w9Paint.ts'; // (in paint: ART-W6's pictures, by the same names and in the same places)

const K = 2;
export const LOOK = { /** a whole stick, and the last stump (px) */ long: 150, short: 62, /** it is drawn this much longer than its picture is */ tall: 1.3, /** its peg over its foot, whole and short: his toes stand on it */ peg: 46, pegShort: 5 /* (what burns is under his toes: whole he rides high over the ground, at the last he hops on a stump) */ } as const;
const pics = new Map<string, HTMLCanvasElement>();
function pic(name: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  let cv = pics.get(name);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = Math.ceil(w * K); cv.height = Math.ceil(h * K);
  const c = cv.getContext('2d')!;
  c.scale(K, K); c.lineCap = c.lineJoin = 'round';
  draw(c);
  pics.set(name, cv);
  return cv;
}
const INK = '#2f2f35';
/** foot at the bottom, two buds at the top */
const stick = () => pic('stick', 30, 128, (c) => {
  c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.moveTo(15, 119); c.quadraticCurveTo(12, 60, 15, 14); c.stroke();
  c.strokeStyle = '#a5a5ae'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(15, 119); c.quadraticCurveTo(12, 60, 15, 14); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 2; for (const y of [32, 54, 78]) { c.beginPath(); c.moveTo(11, y); c.lineTo(17, y - 2); c.stroke(); }
  c.fillStyle = '#e9e9ee'; c.lineWidth = 2;
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(15 + s * 6, 8, 7, 4, s * -0.6, 0, 7); c.fill(); c.stroke(); }
});
const burnt = () => pic('burnt', 30, 16, (c) => { c.strokeStyle = '#17171a'; c.lineWidth = 11; c.beginPath(); c.moveTo(15, 9); c.lineTo(15, 8); c.stroke(); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(13, 11, 1.8, 0, 7); c.arc(18, 9, 1.4, 0, 7); c.fill(); });
const pegPic = () => pic('peg', 30, 12, (c) => { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(6, 6); c.lineTo(24, 6); c.stroke(); c.strokeStyle = '#a5a5ae'; c.lineWidth = 5; c.beginPath(); c.moveTo(6, 6); c.lineTo(24, 6); c.stroke(); });
const puff = () => pic('puff', 34, 34, (c) => { c.fillStyle = '#f4f4f6'; c.strokeStyle = '#8e8e97'; c.lineWidth = 2; c.beginPath(); c.arc(17, 17, 13, 0, 7); c.fill(); c.stroke(); });
/** (in paint: soft, no line round them) */
const cloud = (name: string, rgb: string, k: number) => pic(name, 34, 34, (c) => { for (const [x, y, r] of [[13, 19, 10], [21, 18, 10], [17, 12, 9]]) { const g = c.createRadialGradient(x, y, 1, x, y, r + 2); g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(0.62, `rgba(${rgb},${k * 0.8})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 34, 34); } });
const steam = () => cloud('steam', '255,247,238', 0.9), soot = () => cloud('soot', '74,56,56', 0.8);
const smoke = () => pic('smoke', 34, 34, (c) => { c.fillStyle = '#4b4b52'; c.beginPath(); c.arc(17, 17, 13, 0, 7); c.fill(); });
/** soft dark earth, 120 px of it: crumbs over a rounded bed, so it says itself without its colour */
const EARTH = 120;
const earth = () => pic('earth', EARTH, 40, (c) => {
  c.fillStyle = '#5a5a63'; c.fillRect(0, 10, EARTH, 30);
  c.beginPath(); for (let x = 0; x <= EARTH; x += 20) c.arc(x, 11, 11, 0, 7); c.fill();
  c.fillStyle = '#2f2f35'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i * 47) % EARTH, 9 + ((i * 29) % 26), 2.4, 0, 7); c.fill(); }
});
const trunk = () => pic('trunk', 40, 120, (c) => { c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(20, 118); c.lineTo(20, 50); c.lineTo(6, 12); c.moveTo(20, 50); c.lineTo(34, 12); c.stroke(); c.strokeStyle = '#a5a5ae'; c.lineWidth = 8; c.stroke(); });
const crown = () => pic('crown', 240, 90, (c) => {
  const lobes: Array<[number, number, number]> = [[40, 54, 34], [84, 36, 34], [130, 32, 32], [172, 42, 34], [204, 58, 30], [120, 60, 34], [76, 62, 26], [164, 64, 24]];
  c.fillStyle = INK; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.fill(); }
  c.fillStyle = '#eceef0'; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r - 4, 0, 7); c.fill(); }
});

export const stickLen = (share: number): number => LOOK.short + (LOOK.long - LOOK.short) * share;
export const pegUp = (share: number): number => LOOK.pegShort + (LOOK.peg - LOOK.pegShort) * share;
/** the stick itself, its foot at 0,0, standing straight up; what is burnt is gone from its foot */
function stampStick(ctx: CanvasRenderingContext2D, share: number, peg: boolean, /** one landing left in it: its foot is coal, and the fire in that comes and goes */ last = false) {
  if (inW9('pepper')) {
    const h = stickLen(share) + 8, coal = last && inW9('sleeper'), w = h - (coal ? 12 : 0); stampW9(ctx, 'stick', -15, -h + 4, 30, w, 0, 30, w / LOOK.tall);
    if (peg) stampW9(ctx, 'peg', -15, -pegUp(share) - 4); // (the coal before it: it hid the fire)
    if (coal) { const t = performance.now() / 1000, a = ctx.globalAlpha; stampW9(ctx, 'coal', -20, -33); ctx.globalAlpha = a * (0.68 + 0.22 * Math.sin(t * 7.3) + 0.1 * Math.sin(t * 17.9)); stampW9(ctx, 'coal-hot', -20, -33); ctx.globalAlpha = a; } else if (share < 0.999) stampW9(ctx, 'burnt', -15, -9); return; }
  const cv = stick(), h = stickLen(share) + 8;
  ctx.drawImage(cv, 0, 0, cv.width, (h / LOOK.tall) * K, -15, -h + 4, 30, h);
  if (share < 0.999) ctx.drawImage(burnt(), -15, -9, 30, 16);
  if (peg) ctx.drawImage(pegPic(), -15, -pegUp(share) - 4, 30, 12);
}
const leaf = () => pic('leaf', 52, 36, (c) => { c.fillStyle = '#f6f7f8'; c.strokeStyle = INK; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(26, 34); c.quadraticCurveTo(26 + s * 26, 30, 26 + s * 22, 4); c.quadraticCurveTo(26 + s * 2, 8, 26, 34); c.fill(); c.stroke(); } });
/** a big one flat on his back: legs and head flop, the belly is what there is of him */
const flop = () => pic('flop', 220, 40, (c) => { c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.moveTo(70, 26); c.quadraticCurveTo(44, 8, 34, 30); c.moveTo(150, 26); c.quadraticCurveTo(170, 6, 182, 28); c.stroke(); c.strokeStyle = '#8e8e97'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#8e8e97'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(198, 24, 14, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(192, 36, 4, 0, 7); c.arc(207, 35, 4, 0, 7); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(193, 22); c.lineTo(199, 26); c.moveTo(199, 22); c.lineTo(193, 26); c.stroke(); });
const belly = () => pic('belly', 130, 66, (c) => { c.fillStyle = '#8e8e97'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(65, 60, 62, 56, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#eceef0'; c.beginPath(); c.ellipse(65, 58, 44, 44, 0, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(65, 24, 3, 0, 7); c.fill(); });
export function drawBelly(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, hit: number, f: 1 | -1 = 1, size = 1, snug = false, air?: number, rolls = 0) {
  if (size !== 1) { ctx.save(); ctx.translate(x, y); ctx.scale(size, size); drawBelly(ctx, 0, 0, t, hit, f, 1, snug, air, rolls); ctx.restore(); return; }
  const a = t - hit, k = a < 0.5 ? 1 - 0.5 * Math.cos(a * 22) * Math.exp(-a * 7) : air !== undefined ? FULL.low + (FULL.high - FULL.low) * air : snug ? 1.03 + 0.07 * Math.sin(t * 1.25) : 1 + 0.05 * Math.sin(t * 2.2 + x);
  if (inW9('pepper')) { const hit_ = a < 0.6 ? Math.cos(a * 20) * Math.exp(-a * 6.5) : 0; drawJaguarBack(ctx, x, y, f, a < 0.6 ? 1 - 0.10 * hit_ : air !== undefined ? FULL.low + (FULL.high - FULL.low) * air : snug ? 1.03 + 0.055 * Math.sin(t * 1.25) : 1 + 0.03 * Math.sin(t * 2.2 + x), Math.max(0, 24 * hit_), a < 0.6 && air !== undefined ? Math.max(air, 0.25) : air, snug, rolls, a >= 0 && a < LAUGHS); return; }
  ctx.save(); ctx.translate(x, y - 36); ctx.scale(f, 1); ctx.drawImage(flop(), -110, 0, 220, 40); ctx.restore();
  const h = 54 * k, w = 124 * (2 - k); ctx.drawImage(belly(), x - w / 2, y - h, w, h + 2);
}
const ember = () => pic('ember', 26, 26, (c) => { for (const [r, a] of [[12, 0.22], [9, 0.35], [6, 0.7], [3.4, 1]] as const) { c.globalAlpha = a; c.fillStyle = r > 5 ? '#ff9a3c' : '#fff0b8'; c.beginPath(); c.arc(13, 13, r, 0, 7); c.fill(); } });
/** one eye open: who goes there */
const eye = () => pic('eye', 14, 12, (c) => { c.fillStyle = '#ffe9a0'; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.ellipse(7, 6, 5, 4, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(7, 6, 1.9, 0, 7); c.fill(); });
export function drawEye(ctx: CanvasRenderingContext2D, x: number, y: number, f: 1 | -1, size: number) { if (inW9('pepper') && drawJaguarEye(ctx, x, y, f, size)) return; const paint = inW9('pepper'), dx = (paint ? 100 : 88) * size * f, dy = (paint ? 51 : 14) * size; ctx.drawImage(eye(), x + dx - 10, y - dy - 8.5, 20, 17); }
/** a first leaf or two out of soft earth: this is ground that grows things */
export function drawSprout(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) { const w = k ? 26 : 20, h = w * 0.7; if (inW9('pepper')) stampW9(ctx, 'leaf', x - w / 2, y - h - 2, w, h); else ctx.drawImage(leaf(), x - w / 2, y - h - 2, w, h); }
const CHIPS = ['chip-a', 'chip-b', 'chip-c'] as const;
/** a burnt bit of the stick, turning over as it flies; `n`: which of the three */
export function stampChip(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, n = 0) {
  if (inW9('sleeper')) { ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a * 2.6)); ctx.translate(x, y); ctx.rotate((1 - a) * (n % 2 ? -8 : 7) + n * 1.3); stampW9(ctx, CHIPS[n % 3], -12, -7); ctx.restore(); return; }
  ctx.globalAlpha = Math.max(0, a); ctx.drawImage(burnt(), x - 13, y - 7, 26, 14); ctx.globalAlpha = 1; }
/** ... as he rolls: turned about the middle of him */
/** so long (s) a sleeper laughs, the eye pressed shut, when somebody lands on her; then she opens it and looks */
const LAUGHS = 0.45;
export function drawBellyTurned(ctx: CanvasRenderingContext2D, x: number, y: number, turn: number, t: number, f: 1 | -1, hit = -9, size = 1, snug = false, air?: number, /** he has an eye open: it turns with him */ eye = false) {
  if (!turn) { drawBelly(ctx, x, y, t, hit, f, size, snug, air); if (eye && t - hit >= LAUGHS) drawEye(ctx, x, y, f, size); return; }
  ctx.save(); ctx.translate(x, y - (38 + 88 * Math.abs(Math.sin(turn)) + 36 * Math.max(0, -Math.cos(turn))) * size); /* (he is longer than he is high, and his legs are longer than his back is thick: no head and no paw in the rock) */ ctx.rotate(turn); drawBelly(ctx, 0, 38 * size, t, -9, f, size, snug, air, Math.max(0.05, Math.min(1, 2.5 * Math.abs(Math.sin(turn))))); if (eye) drawEye(ctx, 0, 38 * size, f, size); ctx.restore(); /* (a cub is a cub in the air, too) */
}
const bowl = () => pic('bowl', 220, 60, (c) => { c.fillStyle = '#c9d6db'; c.fillRect(20, 6, 180, 44); c.fillStyle = '#5d5d66'; c.strokeStyle = INK; c.lineWidth = 3; for (const x of [2, 194]) { c.beginPath(); c.rect(x, 0, 24, 56); c.fill(); c.stroke(); } });
const pot = () => pic('pot', 50, 46, (c) => { c.fillStyle = '#a5a5ae'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 14); c.quadraticCurveTo(0, 44, 25, 44); c.quadraticCurveTo(50, 44, 42, 14); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(4, 13); c.lineTo(46, 13); c.stroke(); });
/** the basin he jumps into with both feet; its pot stands on its rim till he is in */
export function drawBasin(ctx: CanvasRenderingContext2D, x: number, y: number, waits: boolean) { if (inW9('pepper') && inW9('pool')) { stampW9(ctx, 'pool', x - 215, y - 34); if (waits) stampW9(ctx, 'pot', x + 134, y - 52); else { /* (his leap has washed it in: it swims there, and nods) */ const t = performance.now() / 1000; ctx.save(); ctx.translate(x + 112 + 2 * Math.sin(t * 0.9), y - 13 + 1.6 * Math.sin(t * 2.1)); ctx.rotate(0.2 + 0.09 * Math.sin(t * 1.7)); stampW9(ctx, 'pot', -25, -30); ctx.restore(); } return; } ctx.drawImage(bowl(), x - 178, y - 8, 356, 60); if (waits) ctx.drawImage(pot(), x + 134, y - 52, 50, 46); }
/** the water over his feet, before him, while he stands in it; and the great hiss as he goes in: `u` 0..1 */
export function drawBasinFront(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, u2 = 1, /** who is in it: the middle of each, and how wide it is where the water meets it */ who: ReadonlyArray<readonly [number, number]> = []) {
  if (inW9('pepper') && inW9('pool')) {
    // (the water before them, their light rings on its line, then the stones of its edge; and a little steam goes up from it, always)
    const t = performance.now() / 1000, was = ctx.globalAlpha; stampW9(ctx, 'pool-veil', x - 215 + 1.5 * Math.sin(t * 1.3), y - 34 + 0.7 * Math.sin(t * 2.1));
    for (const [at, wide] of who) { const w = wide * (1 + 0.04 * Math.sin(t * 2.6 + at)); stampW9(ctx, 'pool-ring', at - w / 2, y - 21, w, 16); }
    stampW9(ctx, 'pool-rim', x - 215, y - 34);
    for (let i = 0; i < 4; i++) { const k = (t * 0.16 + i * 0.27) % 1; ctx.globalAlpha = was * 0.55 * Math.sin(k * Math.PI); stampW9(ctx, 'pool-steam', x - 118 + ((i * 89) % 240) + 5 * Math.sin(t + i), y - 58 - 62 * k, 30 + 12 * k, 54 + 14 * k); }
    ctx.globalAlpha = was;
  } else { ctx.fillStyle = '#c9d6db'; ctx.fillRect(x - 148, y - 13, 296, 14); ctx.fillStyle = '#eef4f6'; ctx.fillRect(x - 148, y - 14, 296, 3); }
  for (const [w, at] of [[u, x], [u2, x - 60]] as const) if (w < 1) for (let i = 0; i < 13; i++) { const k = (i * 0.618) % 1, up = (Math.sin(i * 12.9898) * 43758.5453) % 1, v = Math.min(1, w * 1.25 - k * 0.2); if (v > 0) stampPuff(ctx, at + (k - 0.5) * 190 * (0.5 + v * 0.7), y - 20 - 230 * v * (0.45 + 0.55 * Math.abs(up)), 16 + 34 * v, 1 - v, false); }
}
/** him on the stick: hugging it, his toes on the peg. `down` 0..1: how deep it is pressed now; `lean`: the tilt (radians) */
export function drawOnStick(ctx: CanvasRenderingContext2D, p: PlayerState, share: number, down: number, lean: number, /** how far he has gathered himself for a push (0, 1; a little over it as he drops into it) */ pulled: number, bud = 0, last = false, /** so small he makes himself under a low rock (0, 1) */ small = 0): boolean {
  const f = p.facing;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(lean);
  ctx.save(); ctx.translate(f * 17, 0); ctx.rotate(f * 0.05); ctx.scale(1, 1 - down * 0.14); /* (one landing left in it: it trembles, and its foot glows) */ if (last) ctx.translate(1.3 * Math.sin(p.y * 1.7 + p.x), 0); stampStick(ctx, share, true, last); if (last && !inW9('sleeper')) ctx.drawImage(ember(), -13, -17, 26, 26); if (bud > 0) { const u = Math.min(1, bud * 4); if (inW9('pepper')) stampW9(ctx, 'leaf', -26 * u, -stickLen(share) - 30 * u, 52 * u, 36 * u); else ctx.drawImage(leaf(), -26 * u, -stickLen(share) - 30 * u, 52 * u, 36 * u); } ctx.restore();
  ctx.translate(-f * 3, -pegUp(share) * (1 - down * 0.5) + 9 * pulled + 17 * small);
  // (pulled in: he hangs his weight on it)
  ctx.scale(f * (1 + down * 0.16) * (1 + 0.1 * pulled), (1 - down * 0.24) * (1 - 0.17 * pulled) * (1 - 0.13 * small));
  const ok = heroStill(ctx, pulled || down > 0 ? 'climb_2' : p.vy < 0 ? 'climb_0' : 'climb_1', false);
  ctx.restore();
  return ok;
}
/** carried across his back */
export function drawCarried(ctx: CanvasRenderingContext2D, p: PlayerState, share: number) {
  ctx.save(); ctx.translate(p.x + p.facing * -16, p.y - 12); ctx.rotate(p.facing * 0.5); stampStick(ctx, share, false); ctx.restore();
}
/** a stick standing by itself in the ground */
export function drawStanding(ctx: CanvasRenderingContext2D, x: number, y: number, share: number, lean = 0) { ctx.save(); ctx.translate(x, y + 8); ctx.rotate(lean); stampStick(ctx, share, false); ctx.restore(); }
export function drawEarth(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number) {
  if (inW9('ground')) { drawEarthW9(ctx, x0, x1, y); return; }
  const cv = earth();
  for (let x = x0; x < x1; x += EARTH) { const w = Math.min(EARTH, x1 - x); ctx.drawImage(cv, 0, 0, w * K, cv.height, x, y - 5, w, 40); }
}
/** the tree a stick became: `h` to the crown's top, `w` across, `u` 0..1 how far it has grown */
export function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, w: number, u: number) {
  // (one whole tree, painted 236 wide and 174 high to the top of its crown: every size of it has that shape)
  if (inW9('pepper')) { const kx = (w * Math.max(0.12, u)) / 236, ky = (h * (0.35 + 0.65 * u)) / 174; const v = Math.abs(Math.round(x / 37)) % 4; /* (two crowns, each this way and that: no two beside each other alike) */ ctx.save(); ctx.translate(x, y - 186 * ky + 1); ctx.scale(v & 2 ? -1 : 1, 1); stampW9(ctx, v & 1 ? 'tree-b' : 'tree', -128 * kx, 0, 256 * kx, 196 * ky); ctx.restore(); return; }
  const up = h * (0.35 + 0.65 * u), wide = w * Math.max(0.12, u), ch = Math.min(90, w * 0.42) * Math.max(0.2, u);
  ctx.drawImage(trunk(), x - 20, y - up + ch * 0.45, 40, up - ch * 0.45 + 4);
  ctx.drawImage(crown(), x - wide / 2, y - up - 6, wide, ch);
}
/** THE COOL UNDER A LOW ROCK (StickRow.roofs low; ART-W6, 12-28): a blue shade on the ground from edge to edge of it, darkest in its middle, and a cool dimness in the air under the stone: "low" and "cool" before one
 *  reads anything, and what she sleeps in. Two pictures made once and stretched. `y`: the rock's underside, `deep`: so far under it the ground lies */
const lowPool = () => pic('low-pool', 256, 48, (c) => { for (let k = 0; k < 256; k++) for (let j = 0; j < 48; j += 2) { const u = Math.abs(k - 127.5) / 128, v = (j - 14) / (j < 14 ? 14 : 34), a = Math.min(1, (1 - u) * 7) * (0.36 + 0.34 * (1 - u * u)) * Math.max(0, 1 - v * v); if (a > 0.005) { c.fillStyle = `rgba(17,24,48,${a.toFixed(3)})`; c.fillRect(k, j, 1, 2); } } });
const lowAir = () => pic('low-air', 128, 112, (c) => { // (its first 16 rows lie over the stone's broken foot: they come in softly and near black; its sides go out wide, and wider the lower: shade, no beam)
  for (let k = 0; k < 128; k++) for (let j = 0; j < 112; j++) { const v = Math.max(0, (j - 16) / 95), u = Math.min(1, Math.min(k, 127 - k) / (26 + 38 * v)), a = u * u * (3 - 2 * u) * (0.37 - 0.29 * v) * Math.min(1, j / 16); if (a > 0.005) { const b = Math.min(1, j / 24); c.fillStyle = `rgba(${Math.round(16 + 32 * b)},${Math.round(18 + 22 * b)},${Math.round(26 + 44 * b)},${a.toFixed(3)})`; c.fillRect(k, j, 1, 1); } }
});
export function drawLowShade(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, /** where the ground there is cool: only there it lies in blue shade. Hot stone keeps its own color, blue says that it does not burn */ cool: ReadonlyArray<readonly [number, number]> = [[x0, x1]], deep = 240): void {
  ctx.drawImage(lowAir(), x0 + 2, y - 40, x1 - x0 - 4, deep + 40); for (const [a, b] of cool) ctx.drawImage(lowPool(), a - 8, y + deep - 12, b - a + 16, 40);
}
/** a crown's shade on the ground: dark, with the crown's own lobes at its edge (never blue: that was water; the lead, 12-25) */
const shade = () => pic('shade', 240, 32, (c) => { c.fillStyle = '#1f2127'; c.fillRect(0, 0, 240, 20); c.beginPath(); for (const [x, r] of [[20, 9], [48, 13], [84, 14], [122, 13], [158, 14], [194, 13], [222, 9]]) { c.moveTo(x + r, 17); c.arc(x, 17, r, 0, 7); } c.fill(); });
export function drawShade(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number) { if (x1 > x0 && inW9('ground')) { drawShadeW9(ctx, (x0 + x1) / 2, y, x1 - x0); return; } const cv = shade(); if (x1 > x0) ctx.drawImage(cv, x0, y - 5, x1 - x0, 32); }
export function stampPuff(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, dark: boolean) { const wet = inW9('pepper'); ctx.globalAlpha = a; ctx.drawImage(dark ? (wet ? soot() : smoke()) : wet ? steam() : puff(), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
/** under the title card: nothing is baked while he plays */
export function warmStick() { stick(); burnt(); pegPic(); puff(); smoke(); earth(); trunk(); crown(); leaf(); flop(); belly(); bowl(); pot(); shade(); eye(); ember(); steam(); soot(); lowPool(); lowAir(); }
