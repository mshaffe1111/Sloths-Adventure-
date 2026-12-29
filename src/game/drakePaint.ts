/**
 * drakePaint — THE MAGMA DRAKE, painted (9-10; ENG-W5F): head, jaw, neck and two bodies, carved from his own story pictures by tools/art/magmadrake/parts.py, hung on the poses the gray sketch has (drakeWallArt.ts). His eyes are drawn here,
 * for they look at somebody. The pictures look right, he looks left. False while the picture is not in: then the gray is drawn.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w6to10/bosses/drake-parts.json' with { type: 'json' };

type C2 = CanvasRenderingContext2D; type Part = keyof typeof AT;
export const DRAKE_SHEET = new URL('../assets/w6to10/bosses/drake-parts.webp', import.meta.url).href;
const cuts = new Map<Part, HTMLCanvasElement>(); let im: HTMLImageElement | null = null, there = false;
export function loadDrake(): boolean {
  if (im || typeof Image === 'undefined') return there; const img = (im = new Image());
  trackAtlas(img, DRAKE_SHEET, () => { if (img.naturalWidth < 100) return; for (const n of Object.keys(AT) as Part[]) { const p = AT[n], c = document.createElement('canvas'); c.width = p.w; c.height = p.h; c.getContext('2d')?.drawImage(img, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h); cuts.set(n, c); } there = true; }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
const INK = '#141815', SKIN = '#6c7a6d', DARK = '#475348';
/** how big: his head, and the rest of him */ const K = 0.62, B = 0.52;
export interface DrakePose { x: number; y: number; floor: number; wall: number; tilt: number; gape: number; looks: number; /** eyes: 1 open, 0 shut; glad: shut the other way round */ open: number; glad: boolean; wide: number; duck: number; chest: number; air: number; tongue: number; wet: number; lift: number; low: boolean; t: number }
const img = (c: C2, n: Part) => { const q = cuts.get(n); if (q) c.drawImage(q, 0, 0); };
/** where a point of the head is in the world */
const headAt = (p: DrakePose, u: number, v: number) => { const x = -(u - 66) * K, y = (v - 58) * K, k = Math.cos(p.tilt), s = Math.sin(p.tilt); return { x: p.x + x * k - y * s, y: p.y + x * s + y * k }; };
/** his body, behind the wall */
export function drakeBody(c: C2, p: DrakePose): boolean {
  if (!loadDrake()) return false; const n = p.low ? 'low' : 'body', q = AT[n], sq = 1 - 0.26 * Math.max(0, p.duck), br = 1 + 0.012 * Math.sin(p.t * 2.1) + 0.07 * p.chest, x0 = p.wall + (p.low ? 392 : 352), F = p.floor - p.lift;
  c.save(); c.translate(x0, F + 6); c.scale(-B, B * sq * br); c.translate(0, -q.h); img(c, n); c.restore();
  // (his neck, from the shoulders to under his cheek: as long as it has to be)
  const [nu, nv] = q.neck, foot = { x: x0 - nu * B, y: F + 6 - (q.h - nv) * B * sq * br }, top = headAt(p, AT.head.neck[0], AT.head.neck[1]), N = AT.neck, dx = foot.x - top.x, dy = foot.y - top.y, len = Math.hypot(dx, dy), long = N.foot[1] - N.head[1];
  c.save(); c.translate(top.x, top.y); c.rotate(Math.atan2(dy, dx) - Math.PI / 2); c.scale(-K * 0.98, Math.max(0.25, len / long)); c.translate(-N.head[0], -N.head[1]); img(c, 'neck'); c.restore(); return true;
}
export function drakeHead(c: C2, p: DrakePose): boolean {
  if (!loadDrake()) return false; const H = AT.head, [ju, jv] = H.jaw, g = 0.46 * p.gape; c.save(); c.translate(p.x, p.y); c.rotate(p.tilt); c.scale(-K, K); c.translate(-66, -58); c.lineJoin = c.lineCap = 'round';
  if (g > 0.02) { const m = [165, 70], k = Math.cos(g), s = Math.sin(g), ex = ju + (m[0] - ju) * k - (m[1] - jv) * s, ey = jv + (m[0] - ju) * s + (m[1] - jv) * k; c.fillStyle = '#3a2427'; c.beginPath(); c.moveTo(ju, jv); c.lineTo(62, 82); c.lineTo(m[0], m[1]); c.lineTo(ex, ey); c.closePath(); c.fill(); c.fillStyle = '#a8656c'; c.beginPath(); c.ellipse(ju + (ex - ju) * 0.55, jv + (ey - jv) * 0.55 - 3, 34, 7, Math.atan2(ey - jv, ex - ju), 0, 7); c.fill(); }
  c.save(); c.translate(ju, jv); c.rotate(g); c.translate(-ju, -jv); img(c, 'jaw'); c.restore();
  if (p.tongue > 0.05) { c.fillStyle = '#c9808a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(168, 76 + 12 * p.tongue, 10, 6 + 13 * p.tongue, -0.2, 0, 7); c.fill(); c.stroke(); }
  img(c, 'head');
  if (p.air > 0.05) { const r = p.air, x = 78, y = 82, G = c.createRadialGradient(x + 8, y - 14 * r, 4, x, y, 44 * r); G.addColorStop(0, '#9aa899'); G.addColorStop(0.55, SKIN); G.addColorStop(1, DARK); c.fillStyle = G; c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y, 16 + 28 * r, 10 + 21 * r, 0, 0, 7); c.fill(); c.stroke(); }
  // (his eyes, big and round: two, the far one half behind the bridge of his nose)
  for (const [ex, ey, R] of [[110, 27, 16], [78, 33, 20.5]] as const) {
    const r = R * (1 + 0.16 * p.wide), up = p.open; c.strokeStyle = INK; c.lineWidth = 4.2;
    c.fillStyle = SKIN; c.beginPath(); c.arc(ex, ey, r + 4, 0, 7); c.fill();
    if (up < 0.25) { c.beginPath(); if (p.glad) c.arc(ex, ey + 7, r * 0.8, Math.PI * 1.12, Math.PI * 1.88); else c.arc(ex, ey - 5, r * 0.85, Math.PI * 0.14, Math.PI * 0.86); c.stroke(); continue; }
    c.fillStyle = '#f6f1e0'; c.beginPath(); c.arc(ex, ey, r, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(70, 84, 96, .35)'; c.beginPath(); c.arc(ex, ey - r * 1.25, r * 1.2, 0, 7); c.fill(); const lx = ex - p.looks * r * 0.42, ly = ey + r * (0.3 - 0.3 * p.wide), i = r * (0.56 - 0.12 * p.wide); c.fillStyle = '#7a5a1c'; c.beginPath(); c.arc(lx, ly, i, 0, 7); c.fill(); c.fillStyle = '#d6a63a'; c.beginPath(); c.arc(lx, ly + i * 0.15, i * 0.8, 0, 7); c.fill(); c.fillStyle = '#14100c'; c.beginPath(); c.arc(lx, ly, i * 0.55, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(lx - i * 0.35, ly - i * 0.4, i * 0.26, 0, 7); c.fill();
    if (p.wide < 0.4) { c.fillStyle = DARK; c.beginPath(); c.rect(ex - r - 2, ey - r - 2, 2 * r + 4, r * 0.52 * (1 - p.wide * 2.4)); c.fill(); } c.restore(); c.beginPath(); c.arc(ex, ey, r, 0, 7); c.stroke();
  }
  c.restore(); return true;
}
