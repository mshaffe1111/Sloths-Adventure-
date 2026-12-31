/**
 * drakePaint — THE MAGMA DRAKE, painted (9-10; ENG-W5F): head, jaw, neck and two bodies, carved from his own story pictures by tools/art/magmadrake/parts.py, hung on the poses the gray sketch has (drakeWallArt.ts). His eyes are drawn here,
 * for they look at somebody. The pictures look right, he looks left. False while the picture is not in: then the gray is drawn.
 */
import { fillAlong } from './artKit.ts';
import { cachedLinearGradient, cachedRadialGradient } from './gradCache.ts';
import { trackAtlas } from './atlasLoader.ts';
import { STORY_FRAMES } from './heroStoryData.ts';
import ROOM from '../assets/w6to10/bosses/drake-room.json' with { type: 'json' };
import AT from '../assets/w6to10/bosses/drake-parts.json' with { type: 'json' };

type C2 = CanvasRenderingContext2D; type Part = keyof typeof AT;
export const DRAKE_SHEET = new URL('../assets/w6to10/bosses/drake-parts.webp', import.meta.url).href;
const cuts = new Map<Part, HTMLCanvasElement>(); let im: HTMLImageElement | null = null, there = false;
/** his throat runs down to his chest in one line: the plate below it was cut off straight where his chin once lay, and stood out as a flap when he stretched. Once, as the picture is cut out */
function throat(k: HTMLCanvasElement) {
  const c = k.getContext('2d'); if (!c) return; const line = () => { c.moveTo(111, 108); c.bezierCurveTo(116, 136, 132, 166, 172, 196); }; c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); line(); c.lineTo(k.width, 196); c.lineTo(k.width, 60); c.lineTo(125, 100); c.closePath(); c.fill(); c.restore();
  // (what is left of the plate is his throat, and lies in the shade as his chest does: paler, it looked like a rest)
  c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(62, 62, 60, .62)'; c.beginPath(); c.moveTo(111, 106); c.quadraticCurveTo(120, 150, 116, 214); c.lineTo(k.width, 214); c.lineTo(k.width, 106); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = INK; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); line(); c.stroke();
  // (and his back: cut straight from its last scale to its foot, with no line on it, so his outline went out before the shoulder)
  c.beginPath(); c.moveTo(35, 140); c.bezierCurveTo(44, 154, 66, 184, 88, 211); c.stroke();
}
/** and the same where his body was cut from his neck: from his last spike over the shoulder, and down his chest to the leg */
function chest(k: HTMLCanvasElement) {
  const c = k.getContext('2d'); if (!c) return; c.strokeStyle = INK; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(561, 57); c.quadraticCurveTo(572, 76, 568, 96); c.moveTo(552, 148); c.bezierCurveTo(551, 168, 554, 190, 572, 204); c.stroke(); /* (and a scrap of line that hung on under it) */ c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(577, 202); c.lineTo(606, 216); c.lineTo(606, 232); c.lineTo(577, 213); c.closePath(); c.fill(); c.restore();
}
/** and where he sits up (`body`): the neck runs down into his shoulder and his chest in one line, and the first spike behind it, cut through at the top, is whole again */
function shoulder(k: HTMLCanvasElement) {
  const c = k.getContext('2d'); if (!c) return; c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(440, 0); c.lineTo(330, 0); c.lineTo(330, 38); c.lineTo(346, 48); c.lineTo(384, 37); c.lineTo(404, 33); c.lineTo(440, 30); c.closePath(); c.fill(); c.restore(); c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round';
  c.fillStyle = '#d5d0bd'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(386, 35); c.bezierCurveTo(372, 21, 348, 24, 328, 41); c.bezierCurveTo(339, 42, 345, 48, 345, 58); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4c594f'; c.lineWidth = 4; c.beginPath(); c.moveTo(421, 15); c.bezierCurveTo(414, 24, 401, 29, 382, 35); c.lineTo(400, 34); c.lineTo(440, 31); c.lineTo(440, 15); c.closePath(); c.fill(); c.beginPath(); c.moveTo(421, 15); c.bezierCurveTo(414, 24, 401, 29, 382, 35); c.lineTo(345, 57); c.stroke();
  // (and before: his throat into his chest)
  c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(486, 0); c.lineTo(486, 14); c.bezierCurveTo(490, 34, 528, 34, 536, 74); c.lineTo(570, 74); c.lineTo(570, 0); c.closePath(); c.fill(); c.restore(); c.beginPath(); c.moveTo(486, 14); c.bezierCurveTo(490, 34, 528, 34, 536, 74); c.stroke();
}
export function loadDrake(): boolean {
  if (im || typeof Image === 'undefined') return there; const img = (im = new Image());
  trackAtlas(img, DRAKE_SHEET, () => { if (img.naturalWidth < 100) return; for (const n of Object.keys(AT) as Part[]) { const p = AT[n], c = document.createElement('canvas'); c.width = p.w; c.height = p.h; c.getContext('2d')?.drawImage(img, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h); if (n === 'neck') throat(c); else if (n === 'low') chest(c); else if (n === 'body') shoulder(c); cuts.set(n, c); } there = true; }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** HIS ROOM (tools/art/magmadrake/room.py): what World 9 had painted already, Pokey's pot and the cup */
export type RoomPart = keyof typeof ROOM; export const ROOM_SHEET = new URL('../assets/w6to10/bosses/drake-room.webp', import.meta.url).href; const bits = new Map<RoomPart, HTMLCanvasElement>(); let im2: HTMLImageElement | null = null, there2 = false;
export function loadRoom(): boolean {
  if (im2 || typeof Image === 'undefined') return there2; const img = (im2 = new Image());
  trackAtlas(img, ROOM_SHEET, () => { if (img.naturalWidth < 100) return; for (const n of Object.keys(ROOM) as RoomPart[]) { const [x, y, w, h] = ROOM[n], c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')?.drawImage(img, x, y, w, h, 0, 0, w, h); bits.set(n, c); } there2 = true; }, () => { im2 = null; }, () => { im2 = null; there2 = false; bits.clear(); });
  return there2;
}
/** a piece of it, its middle at (x, y), so wide and high; false: not in yet */
export function room(c: C2, n: RoomPart, x: number, y: number, w: number, h = (w * ROOM[n][3]) / ROOM[n][2], a = 0): boolean { const q = loadRoom() ? bits.get(n) : undefined; if (!q) return false; if (!a) { c.drawImage(q, x - w / 2, y - h / 2, w, h); return true; } c.save(); c.translate(x, y); c.rotate(a); c.drawImage(q, -w / 2, -h / 2, w, h); c.restore(); return true; }
/** lava between x0 and x1, its top at y, so deep: it runs, slowly */
export function lava(c: C2, x0: number, x1: number, y: number, deep: number, t: number): boolean {
  const q = loadRoom() ? bits.get('lava') : undefined; if (!q) return false; const W = 240, off = (t * 14) % W, H = Math.max(150, deep); c.save(); c.beginPath(); c.rect(x0, y - 8, x1 - x0, deep + 8); c.clip(); for (let x = Math.floor((x0 - off) / W) * W + off; x < x1; x += W) c.drawImage(q, Math.floor(x), y - 5 + 1.6 * Math.sin(t * 1.7), W + 2, H); /* (dark in its depth: it ends nowhere) */ c.translate(0, y); c.fillStyle = cachedLinearGradient(c, 0, 90, 0, deep * 0.92, [[0, 'rgba(26, 10, 18, 0)'], [1, 'rgba(26, 10, 18, 1)']]); c.fillRect(x0, 90, x1 - x0, deep); c.restore(); return true;
}
/** the flame that streams away from a coal at (x, y) along `a`, so long */
export function fire(c: C2, x: number, y: number, a: number, long: number, wide: number, t: number): boolean { const q = loadRoom() ? bits.get(Math.floor(t * 9) % 2 ? 'fire1' : 'fire0') : undefined; if (!q) return false; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(q, -wide * 0.3, -wide / 2, long, wide); c.restore(); return true; }
const INK = '#141815', SKIN = '#6c7a6d', DARK = '#475348';
/** how big: his head, and the rest of him */ const K = 0.62, B = 0.52;
export interface DrakePose { x: number; y: number; floor: number; wall: number; tilt: number; gape: number; looks: number; /** eyes: 1 open, 0 shut; glad: shut the other way round */ open: number; glad: boolean; wide: number; duck: number; chest: number; air: number; tongue: number; /** his mouth goes up at the corner (0..1) */ smile: number; wet: number; lift: number; low: boolean; t: number }
const img = (c: C2, n: Part) => { const q = cuts.get(n); if (q) c.drawImage(q, 0, 0); };
/** where a point of the head is in the world */
const headAt = (p: DrakePose, u: number, v: number) => { const x = -(u - 66) * K, y = (v - 58) * K, k = Math.cos(p.tilt), s = Math.sin(p.tilt); return { x: p.x + x * k - y * s, y: p.y + x * s + y * k }; };
/** his body, behind the wall */
export function drakeBody(c: C2, p: DrakePose): boolean {
  if (!loadDrake()) return false; const n = p.low ? 'low' : 'body', q = AT[n], sq = 1 - 0.26 * Math.max(0, p.duck), br = 1 + 0.012 * Math.sin(p.t * 2.1) + 0.07 * p.chest, x0 = p.wall + (p.low ? 356 : 296), F = p.floor - p.lift;
  // (his neck, from the shoulders to under his cheek: as long as it has to be; his shoulders lie over its foot)
  const [nu, nv] = q.neck, foot = { x: x0 - nu * B, y: F + 6 - (q.h - nv) * B * sq * br }, top = headAt(p, AT.head.neck[0], AT.head.neck[1]), N = AT.neck, dx = foot.x - top.x, dy = foot.y - top.y, len = Math.hypot(dx, dy), long = N.foot[1] - N.head[1];
  c.save(); c.translate(top.x, top.y); c.rotate(Math.atan2(dy, dx) - Math.PI / 2); c.scale(-K * 0.98, Math.max(0.25, len / long)); c.translate(-N.head[0], -N.head[1]); img(c, 'neck'); c.restore(); c.save(); c.translate(x0, F + 6); c.scale(-B, B * sq * br); c.translate(0, -q.h); img(c, n); c.restore(); return true;
}
/** POKEY in the end, in the poses his own story has: arms up under the kettle, a hand out with the cup, eyes down and up again for the nod */
export const HERO_SHEET = new URL('../assets/hero/hero-story.webp', import.meta.url).href; let im5: HTMLImageElement | null = null, there5 = false; const HK = 0.437;
export function loadPokey(): boolean { if (!im5 && typeof Image !== 'undefined') { const g = (im5 = new Image()); trackAtlas(g, HERO_SHEET, () => { there5 = g.naturalWidth > 100; }, () => { im5 = null; }, () => { im5 = null; there5 = false; }); } return there5; }
export function pokey(c: C2, name: 'cheer_c' | 'look_a' | 'look_down' | 'talk_a', x: number, y: number): boolean { if (!loadPokey() || !im5) return false; const f = STORY_FRAMES[name]; c.drawImage(im5, f.x, f.y, f.w, f.h, x - f.ax * HK, y - f.ay * HK, f.w * HK, f.h * HK); return true; }
/** the ground of World 9 over a block of the toy's gray, and its edge */
export const GROUND_SHEET = new URL('../assets/ground/w9.webp', import.meta.url).href; let im3: HTMLImageElement | null = null, there3 = false;
/** World 9's edge of pale ash alone, along the top of what stands from x0 to x1 */
export function rim(c: C2, x0: number, x1: number, y: number): void { const q = loadRoom() ? bits.get('rim') : undefined; if (!q || x1 - x0 < 1) return; /* (each length cut out of its picture, no clip: five of them a frame, as his floor cracks, were over the draw check's limit) */ const k = q.width / 160.4; for (let x = Math.floor(x0 / 160) * 160; x < x1; x += 160) { const a = Math.max(x, x0), b = Math.min(x + 160.4, x1); if (b - a > 0.05) c.drawImage(q, (a - x) * k, 0, (b - a) * k, q.height, a, y - 1.5, b - a, 20); } }
export function rock(c: C2, x0: number, y0: number, x1: number, y1: number, edge: 'top' | null = 'top'): boolean {
  if (!im3 && typeof Image !== 'undefined') { const g = (im3 = new Image()); trackAtlas(g, GROUND_SHEET, () => { there3 = g.naturalWidth > 100; }, () => { im3 = null; }, () => { im3 = null; there3 = false; }); } if (!there3 || !im3) return false;
  const W = 683; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); for (let x = Math.floor(x0 / W) * W; x < x1; x += W) for (let y = y0; y < y1; y += W) /* (from the floor down: the sheet's own seam lies out of sight) */ c.drawImage(im3, 0, 0, 2048, 2048, x, y, W + 0.7, W + 0.7);
  // (dark in its depth, as the lava is; and World 9's edge of pale ash along the top)
  c.fillStyle = cachedLinearGradient(c, 0, y0 + 60, 0, y0 + 420, [[0, 'rgba(20, 16, 24, .25)'], [1, 'rgba(20, 16, 24, .92)']]); c.fillRect(x0, y0, x1 - x0, y1 - y0); const q = edge === 'top' && loadRoom() ? bits.get('rim') : undefined; if (q) for (let x = Math.floor(x0 / 160) * 160; x < x1; x += 160) c.drawImage(q, x, y0 - 1.5, 160.4, 20); c.restore(); return true;
}
export const LAIR_SHEET = new URL('../assets/w6to10/lairs/lair-drake-calm.webp', import.meta.url).href; let im4: HTMLImageElement | null = null, there4 = false;
/** his room behind all of it, far away and dim: nothing in it is as bright as his coal */
export function lair(c: C2, v: { x: number; y: number; w: number; h: number }, floor: number): boolean {
  if (!im4 && typeof Image !== 'undefined') { const g = (im4 = new Image()); trackAtlas(g, LAIR_SHEET, () => { there4 = g.naturalWidth > 100; }, () => { im4 = null; }, () => { im4 = null; there4 = false; }); } if (!there4 || !im4) return false;
  const top = v.y - 10, H = (floor + 40 - top) / 0.66, w = (H * 1664) / 928, x = v.x + v.w * 0.5 - w * (v.h > v.w ? 0.62 : 0.5), k = Math.max(1, (v.w + 20) / w); c.drawImage(im4, x - (w * (k - 1)) / 2, top - H * (k - 1) * 0.6, w * k, H * k); c.fillStyle = 'rgba(30, 24, 42, .66)'; c.fillRect(v.x - 20, v.y - 20, v.w + 40, v.h + 40); return true;
}
/** one of his eyes: it looks, stares, blinks, laughs. `looks`: -1 to Pokey (in the head's own px that is ahead) */
function eye(c: C2, ex: number, ey: number, R: number, p: { open: number; glad: boolean; wide: number; looks: number; down?: number }) {
    const r = R * (1 + 0.16 * p.wide), up = p.open; c.strokeStyle = INK; c.lineWidth = 4.2;
    c.fillStyle = SKIN; c.beginPath(); c.arc(ex, ey, r + 4, 0, 7); c.fill();
    if (up < 0.25) { c.beginPath(); if (p.glad) c.arc(ex, ey + 7, r * 0.8, Math.PI * 1.12, Math.PI * 1.88); else c.arc(ex, ey - 5, r * 0.85, Math.PI * 0.14, Math.PI * 0.86); c.stroke(); return; }
    c.fillStyle = '#f6f1e0'; c.beginPath(); c.arc(ex, ey, r, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(70, 84, 96, .35)'; c.beginPath(); c.arc(ex, ey - r * 1.25, r * 1.2, 0, 7); c.fill(); const lx = ex - p.looks * r * 0.42, ly = ey + r * (p.down ?? 0.3 - 0.3 * p.wide), i = r * (0.56 - 0.12 * p.wide); c.fillStyle = '#7a5a1c'; c.beginPath(); c.arc(lx, ly, i, 0, 7); c.fill(); c.fillStyle = '#d6a63a'; c.beginPath(); c.arc(lx, ly + i * 0.15, i * 0.8, 0, 7); c.fill(); c.fillStyle = '#14100c'; c.beginPath(); c.arc(lx, ly, i * 0.55, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(lx - i * 0.35, ly - i * 0.4, i * 0.26, 0, 7); c.fill();
    if (p.wide < 0.4) { c.fillStyle = DARK; c.beginPath(); c.rect(ex - r - 2, ey - r - 2, 2 * r + 4, r * 0.52 * (1 - p.wide * 2.4)); c.fill(); } c.restore(); c.beginPath(); c.arc(ex, ey, r, 0, 7); c.stroke();
}
/** what of him comes up over the wall in round one: the crown of his head from before, three spikes, two eyes. `top`: how high it is, `foot`: where the wall hides him; `spikes` alone while he hides */
export function drakePeek(c: C2, x: number, top: number, foot: number, shows: number, p: { open: number; glad: boolean; wide: number; looks: number; down?: number }, breath: number): boolean {
  if (!loadDrake()) return false; c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.2;
  for (const [d, h] of [[-25, 31], [25, 31], [0, 42]] as const) { const y = top + 7 + Math.abs(d) * 0.34 + breath; c.beginPath(); c.moveTo(x + d - 13, y + 9); c.quadraticCurveTo(x + d - 7, y - h * 0.5, x + d + 5 + d * 0.2, y - h); c.quadraticCurveTo(x + d + 6, y - h * 0.4, x + d + 13, y + 9); c.closePath(); fillAlong(c, cachedLinearGradient(c, 0, 0, 0, 1, [[0, '#efe9d4'], [0.55, '#d3ccb4'], [1, '#9d9780']]), x + d - 12, 0, x + d + 14, 0); c.stroke(); }
  if (shows >= 1) {
    c.beginPath(); c.moveTo(x - 37, foot); c.quadraticCurveTo(x - 41, top + 26, x - 30, top + 12); c.quadraticCurveTo(x - 17, top - 3, x, top); c.quadraticCurveTo(x + 17, top - 3, x + 30, top + 12); c.quadraticCurveTo(x + 41, top + 26, x + 37, foot); c.closePath(); fillAlong(c, cachedLinearGradient(c, 0, 0, 0, 1, [[0, '#8b9b8c'], [0.45, SKIN], [1, DARK]]), x - 38, 0, x + 38, 0); c.stroke();
    c.lineWidth = 2; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x - 9, top + 5); c.quadraticCurveTo(x, top + 10, x + 9, top + 5); c.stroke(); c.globalAlpha = 1; c.save(); c.scale(0.68, 0.68); for (const d of [-1, 1]) eye(c, (x + d * 16) / 0.68, (top + 25) / 0.68, 20, { ...p, looks: -p.looks }); c.restore();
  }
  c.restore(); return true;
}
/** his back behind the wall in round one: his neck goes up behind it, and he thinks that hides him. `shiver`: a stone has gone by */
export function drakeBack(c: C2, wall: number, floor: number, t: number, shiver: number, draws = 0): boolean { if (!loadDrake()) return false; const q = AT.low; c.save(); c.translate(wall + 300 + (shiver > 0 ? 2.5 * Math.sin(shiver * 80) : 0), floor + 6); c.scale(-B, B * (1 + 0.012 * Math.sin(t * 2.1) + 0.09 * draws)); c.translate(0, -q.h); img(c, 'low'); c.restore(); return true; }
export function drakeHead(c: C2, p: DrakePose): boolean {
  if (!loadDrake()) return false; const H = AT.head, [ju, jv] = H.jaw, g = 0.46 * p.gape; c.save(); c.translate(p.x, p.y); c.rotate(p.tilt); c.scale(-K, K); c.translate(-66, -58); c.lineJoin = c.lineCap = 'round';
  if (g > 0.02) { const m = [165, 70], k = Math.cos(g), s = Math.sin(g), ex = ju + (m[0] - ju) * k - (m[1] - jv) * s, ey = jv + (m[0] - ju) * s + (m[1] - jv) * k; c.fillStyle = '#3a2427'; c.beginPath(); c.moveTo(ju, jv); c.lineTo(62, 82); c.lineTo(m[0], m[1]); c.lineTo(ex, ey); c.closePath(); c.fill(); c.fillStyle = '#a8656c'; c.beginPath(); c.ellipse(ju + (ex - ju) * 0.55, jv + (ey - jv) * 0.55 - 3, 34, 7, Math.atan2(ey - jv, ex - ju), 0, 7); c.fill(); }
  c.save(); c.translate(ju, jv); c.rotate(g); c.translate(-ju, -jv); img(c, 'jaw'); c.restore();
  if (p.tongue > 0.05) { c.fillStyle = '#c9808a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(168, 76 + 12 * p.tongue, 10, 6 + 13 * p.tongue, -0.2, 0, 7); c.fill(); c.stroke(); }
  img(c, 'head');
  // (the second mouth: the corner that goes down is skin again, and a new one goes up. "Oh." keeps the first)
  if (p.smile > 0.3) { for (const [x, y, r] of [[46, 91, 15], [36, 98, 12], [56, 86, 9]] as const) { c.fillStyle = cachedRadialGradient(c, x, y, r * 0.45, x, y, r, [[0, 'rgba(122, 138, 124, 1)'], [1, 'rgba(122, 138, 124, 0)']]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(66, 84); c.quadraticCurveTo(48, 92, 36, 80); c.quadraticCurveTo(31, 74, 31, 67); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(25, 72); c.quadraticCurveTo(30, 65, 38, 64); c.stroke(); }
  if (p.air > 0.05) { const r = p.air, x = 78, y = 82, /* (in ten steps: one kept for each) */ n = Math.max(0.1, Math.round(r * 10) / 10); c.fillStyle = cachedRadialGradient(c, x + 8, y - 14 * n, 4, x, y, 44 * n, [[0, '#9aa899'], [0.55, SKIN], [1, DARK]]); c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y, 16 + 28 * r, 10 + 21 * r, 0, 0, 7); c.fill(); c.stroke(); }
  // (his eyes, big and round: two, the far one half behind the bridge of his nose)
  for (const [ex, ey, R] of [[110, 27, 16], [78, 33, 20.5]] as const) {
    eye(c, ex, ey, R, p);
  }
  c.restore(); return true;
}

/** all of his pictures, asked for before the first of them is shown (the page waits for them: DrakeToyApp.tsx; in the game the stage's own list does) */
export function warmDrakePaint(): readonly string[] { const v = { x: 0, y: 0, w: 1, h: 1 }; if (typeof document !== 'undefined') { const c = document.createElement('canvas').getContext('2d'); loadDrake(); loadRoom(); loadPokey(); if (c) { rock(c, 0, 0, 1, 1); lair(c, v, 1); } } return [DRAKE_SHEET, ROOM_SHEET, HERO_SHEET, GROUND_SHEET, LAIR_SHEET]; }
