/**
 * stickArt — the stick, him on it, soft earth and the tree it becomes, in plain gray (stick.ts, pieces/stickPiece.ts; ENG-W6LEAF). Everything is baked once and stamped: no path, no
 * gradient while he plays. A look of paint takes this file's place and nothing else's.
 */
import { heroStill } from './heroSprite.ts';
import type { PlayerState } from './types.ts';

const K = 2;
export const LOOK = { /** a whole stick, and the last stump (px) */ long: 116, short: 40, /** its peg over its foot, whole and short: his toes stand on it */ peg: 24, pegShort: 7 } as const;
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
const smoke = () => pic('smoke', 34, 34, (c) => { c.fillStyle = '#4b4b52'; c.beginPath(); c.arc(17, 17, 13, 0, 7); c.fill(); });
/** soft dark earth, 120 px of it: crumbs over a rounded bed, so it says itself without its colour */
const EARTH = 120;
const earth = () => pic('earth', EARTH, 40, (c) => {
  c.fillStyle = '#3a3a40'; c.fillRect(0, 10, EARTH, 30);
  c.beginPath(); for (let x = 0; x <= EARTH; x += 20) c.arc(x, 11, 11, 0, 7); c.fill();
  c.fillStyle = '#5d5d66'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i * 47) % EARTH, 9 + ((i * 29) % 26), 2.4, 0, 7); c.fill(); }
});
const trunk = () => pic('trunk', 40, 120, (c) => { c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(20, 118); c.lineTo(20, 50); c.lineTo(6, 12); c.moveTo(20, 50); c.lineTo(34, 12); c.stroke(); c.strokeStyle = '#a5a5ae'; c.lineWidth = 8; c.stroke(); });
const crown = () => pic('crown', 240, 90, (c) => {
  const lobes: Array<[number, number, number]> = [[40, 54, 34], [84, 36, 34], [130, 32, 32], [172, 42, 34], [204, 58, 30], [120, 60, 34], [76, 62, 26], [164, 64, 24]];
  c.fillStyle = INK; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.fill(); }
  c.fillStyle = '#eceef0'; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r - 4, 0, 7); c.fill(); }
});

export const stickLen = (share: number): number => LOOK.short + (LOOK.long - LOOK.short) * share;
const pegUp = (share: number): number => LOOK.pegShort + (LOOK.peg - LOOK.pegShort) * share;
/** the stick itself, its foot at 0,0, standing straight up; what is burnt is gone from its foot */
function stampStick(ctx: CanvasRenderingContext2D, share: number, peg: boolean) {
  const cv = stick(), h = stickLen(share) + 8;
  ctx.drawImage(cv, 0, 0, cv.width, h * K, -15, -h + 4, 30, h);
  if (share < 0.999) ctx.drawImage(burnt(), -15, -9, 30, 16);
  if (peg) ctx.drawImage(pegPic(), -15, -pegUp(share) - 4, 30, 12);
}
const leaf = () => pic('leaf', 52, 36, (c) => { c.fillStyle = '#f6f7f8'; c.strokeStyle = INK; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(26, 34); c.quadraticCurveTo(26 + s * 26, 30, 26 + s * 22, 4); c.quadraticCurveTo(26 + s * 2, 8, 26, 34); c.fill(); c.stroke(); } });
/** hot ground: its cracks stand open and light in it, and thin waves rise from it */
const HOT = 120;
const cracks = () => pic('cracks', HOT, 30, (c) => { c.fillStyle = '#9b9ba4'; c.fillRect(0, 0, HOT, 30); c.strokeStyle = '#fffbe8'; c.lineWidth = 3; c.beginPath(); for (const [x, d] of [[14, 9], [42, -8], [74, 10], [104, -6]]) { c.moveTo(x, 0); c.lineTo(x + d, 12); c.lineTo(x + d * 0.3, 30); } c.moveTo(0, 14); c.lineTo(22, 12); c.moveTo(46, 13); c.lineTo(80, 12); c.moveTo(100, 14); c.lineTo(HOT, 14); c.stroke(); });
const wave = () => pic('wave', 16, 60, (c) => { c.strokeStyle = '#f6f6f8'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 58); c.bezierCurveTo(-4, 40, 20, 22, 8, 2); c.stroke(); });
export function drawHeat(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, t: number, cool: (x: number) => boolean) {
  const cv = cracks();
  for (let k = Math.floor(x0 / HOT) * HOT; k < x1; k += HOT) { const a = Math.max(x0, k), w = Math.min(x1, k + HOT) - a; if (w > 0) ctx.drawImage(cv, (a - k) * K, 0, w * K, cv.height, a, y, w, 30); }
  for (let k = Math.ceil(x0 / 90) * 90; k < x1; k += 90) { if (cool(k)) continue; const u = (t * 0.55 + k * 0.137) % 1; ctx.globalAlpha = 0.75 * Math.sin(u * Math.PI); ctx.drawImage(wave(), k - 8, y - 34 - 44 * u, 16, 40); }
  ctx.globalAlpha = 1;
}
/** a big one flat on his back: legs and head flop, the belly is what there is of him */
const flop = () => pic('flop', 220, 40, (c) => { c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.moveTo(70, 26); c.quadraticCurveTo(44, 8, 34, 30); c.moveTo(150, 26); c.quadraticCurveTo(170, 6, 182, 28); c.stroke(); c.strokeStyle = '#8e8e97'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#8e8e97'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(198, 24, 14, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(192, 36, 4, 0, 7); c.arc(207, 35, 4, 0, 7); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(193, 22); c.lineTo(199, 26); c.moveTo(199, 22); c.lineTo(193, 26); c.stroke(); });
const belly = () => pic('belly', 130, 66, (c) => { c.fillStyle = '#8e8e97'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(65, 60, 62, 56, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#eceef0'; c.beginPath(); c.ellipse(65, 58, 44, 44, 0, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(65, 24, 3, 0, 7); c.fill(); });
export function drawBelly(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, hit: number) {
  const a = t - hit, k = a < 0.5 ? 1 - 0.5 * Math.cos(a * 22) * Math.exp(-a * 7) : 1 + 0.05 * Math.sin(t * 2.2 + x);
  ctx.drawImage(flop(), x - 110, y - 36, 220, 40);
  const h = 54 * k, w = 124 * (2 - k); ctx.drawImage(belly(), x - w / 2, y - h, w, h + 2);
}
const bowl = () => pic('bowl', 220, 60, (c) => { c.fillStyle = '#c9d6db'; c.fillRect(20, 6, 180, 44); c.fillStyle = '#5d5d66'; c.strokeStyle = INK; c.lineWidth = 3; for (const x of [2, 194]) { c.beginPath(); c.rect(x, 0, 24, 56); c.fill(); c.stroke(); } });
const pot = () => pic('pot', 50, 46, (c) => { c.fillStyle = '#a5a5ae'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 14); c.quadraticCurveTo(0, 44, 25, 44); c.quadraticCurveTo(50, 44, 42, 14); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(4, 13); c.lineTo(46, 13); c.stroke(); });
/** the basin he jumps into with both feet; its pot stands on its rim till he is in */
export function drawBasin(ctx: CanvasRenderingContext2D, x: number, y: number, waits: boolean) { ctx.drawImage(bowl(), x - 130, y - 8, 260, 60); if (waits) ctx.drawImage(pot(), x + 92, y - 52, 50, 46); }
/** the water over his feet, before him, while he stands in it; and the great hiss as he goes in: `u` 0..1 */
export function drawBasinFront(ctx: CanvasRenderingContext2D, x: number, y: number, u: number) {
  ctx.fillStyle = '#c9d6db'; ctx.fillRect(x - 108, y - 13, 216, 14); ctx.fillStyle = '#eef4f6'; ctx.fillRect(x - 108, y - 14, 216, 3);
  if (u < 1) for (let i = 0; i < 13; i++) { const k = (i * 0.618) % 1, v = Math.min(1, u * 1.25 - k * 0.2); if (v > 0) stampPuff(ctx, x + (k - 0.5) * 190 * (0.5 + v * 0.7), y - 20 - 230 * v * (0.45 + 0.55 * ((i * 0.37) % 1)), 16 + 34 * v, 1 - v, false); }
}
/** him on the stick: hugging it, his toes on the peg. `down` 0..1: how deep it is pressed now; `lean`: the tilt (radians) */
export function drawOnStick(ctx: CanvasRenderingContext2D, p: PlayerState, share: number, down: number, lean: number, pulled: boolean, bud = 0): boolean {
  const f = p.facing;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(lean);
  ctx.save(); ctx.translate(f * 17, 0); ctx.rotate(f * 0.05); ctx.scale(1, 1 - down * 0.14); stampStick(ctx, share, true); if (bud > 0) { const u = Math.min(1, bud * 4), cv = leaf(); ctx.drawImage(cv, -26 * u, -stickLen(share) - 30 * u, 52 * u, 36 * u); } ctx.restore();
  ctx.translate(-f * 3, -pegUp(share) * (1 - down * 0.5));
  // (pulled in: he hangs his weight on it)
  ctx.scale(f * (1 + down * 0.16), (1 - down * 0.24) * (pulled ? 0.93 : 1));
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
  const cv = earth();
  for (let x = x0; x < x1; x += EARTH) { const w = Math.min(EARTH, x1 - x); ctx.drawImage(cv, 0, 0, w * K, cv.height, x, y - 5, w, 40); }
}
/** the tree a stick became: `h` to the crown's top, `w` across, `u` 0..1 how far it has grown */
export function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, w: number, u: number) {
  const up = h * (0.35 + 0.65 * u), wide = w * Math.max(0.12, u), ch = Math.min(90, w * 0.42) * Math.max(0.2, u);
  ctx.drawImage(trunk(), x - 20, y - up + ch * 0.45, 40, up - ch * 0.45 + 4);
  ctx.drawImage(crown(), x - wide / 2, y - up - 6, wide, ch);
}
/** its shade on the ground: long marks, so it says itself without its colour */
export function drawShade(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  // (smooth and whole, no crack in it, a little blue; dashes lie in it)
  ctx.fillStyle = '#56687a'; ctx.fillRect(x - w / 2, y - 5, w, 35);
  ctx.fillStyle = '#9fb3c4'; ctx.fillRect(x - w / 2, y - 5, w, 4); for (let q = x - w / 2 + 10; q < x + w / 2 - 20; q += 30) { ctx.fillRect(q, y + 8, 15, 3); ctx.fillRect(q + 13, y + 19, 12, 3); }
}
export function stampPuff(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, dark: boolean) { ctx.globalAlpha = a; ctx.drawImage(dark ? smoke() : puff(), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }
/** under the title card: nothing is baked while he plays */
export function warmStick() { stick(); burnt(); pegPic(); puff(); smoke(); earth(); trunk(); crown(); leaf(); cracks(); wave(); flop(); belly(); bowl(); pot(); }
