/** lightCat's picture, GRAY (ENG-W6HERD): shapes only, but it is the wiggle that has to be funny, so he is a whole cat. Every layer in the world's px */
import { CAT, type CatHall } from './lightCat.ts';

type C = CanvasRenderingContext2D;
const K = { fur: '#4a4d63', far: '#393c50', pale: '#7d819c', ink: '#14162a', eye: '#a6f08a', in: '#e9b7b0', glow: '#d9ff9a', cap: '#5b5f7a', capLit: '#ffe2a0', stem: '#8b8fa8', dark: '16, 20, 46' };
/** how his back half goes, -1 to 1: slow, then faster, and still for a blink before he leaps */
export const wiggleOf = (t: number, secs: number): number => { const u = t / secs; if (u < 0.12 || u > 0.93) return 0; const w = (u - 0.12) / 0.81; return Math.sin(t * (13 + 13 * w)) * (0.45 + 0.55 * w); };

export function drawHall(c: C, H: CatHall, v: { x: number; y: number; w: number; h: number }, t: number) {
  const F = H.R.floor, lit = H.lit.filter(Boolean).length - (H.done ? 1 : 0) + H.spots, dark = Math.max(0.1, 0.6 - 0.085 * lit);
  c.fillStyle = `rgba(${K.dark}, ${dark.toFixed(2)})`; c.fillRect(v.x - 60, v.y - 60, v.w + 120, v.h + 120);
  H.R.caps.forEach((q, i) => cap(c, q.x, F, i === H.last ? H.grown : H.up, H.lit[i], H.onto === i && H.h > 0 && H.mode === 'puzzled' ? Math.max(0, 1 - H.t * 2.5) : 0, t, q.high, q.spots ? H.spots : undefined));
}
function glow(c: C, x: number, y: number, r: number, a: number, rgb = '217,255,154') { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
/** a mushroom: asleep in round one, a bud; then up; and lit. `press`: he has just come down on it */
function cap(c: C, x: number, F: number, up: number, lit: boolean, press: number, t: number, high: number, spots?: number) {
  const e = up * up * (3 - 2 * up), bud = 31 / high, h = high * (bud + (1 - bud) * e) * (1 - 0.18 * press), w = CAT.cap.half * (spots === undefined ? 1 : 1.28) * (0.36 + 0.64 * e) * (1 + 0.12 * press);
  if (lit) glow(c, x, F - h, 250 + 6 * Math.sin(t * 2 + x), 0.5, '255,226,160');
  c.strokeStyle = K.ink; c.lineWidth = 3.5; c.lineJoin = 'round'; c.fillStyle = lit ? '#f3e6c4' : K.stem;
  c.beginPath(); c.moveTo(x - 13, F); c.quadraticCurveTo(x - 7, F - h / 2, x - 11, F - h + 18); c.lineTo(x + 11, F - h + 18); c.quadraticCurveTo(x + 7, F - h / 2, x + 13, F); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = lit ? K.capLit : K.cap; c.beginPath(); c.moveTo(x - w, F - h + 24); c.quadraticCurveTo(x - w * 0.8, F - h - 4, x, F - h - 4); c.quadraticCurveTo(x + w * 0.8, F - h - 4, x + w, F - h + 24); c.quadraticCurveTo(x, F - h + 36, x - w, F - h + 24); c.closePath(); c.fill(); c.stroke();
  const S = [[-0.5, 13, 7], [0.05, 6, 9], [0.52, 14, 6]] as const; for (let i = 0; i < 3; i++) { const [a, b, r0] = S[i], r = spots === undefined ? r0 : 12, on = lit || (spots ?? 0) > i; if (on && !lit) glow(c, x + a * w, F - h + b, 90, 0.7, '255,226,160'); c.fillStyle = on ? '#fff7dc' : K.pale; c.beginPath(); c.ellipse(x + a * w, F - h + b, r * (0.5 + 0.5 * e), r * 0.6 * (0.5 + 0.5 * e), 0, 0, 7); c.fill(); }
}
/** `part`: its shine lies behind Pokey, and it itself before him */
export function drawBead(c: C, H: CatHall, t: number, part: 'both' | 'shine' | 'bead' = 'both') {
  const b = H.bead; if (b.mode === 'under' || b.h < 0) return; const y = H.R.floor - b.h, out = H.mode === 'flat' ? Math.max(0, 1 - Math.max(0, H.t - CAT.pat) * 5) : 1; if (out <= 0) return;
  if (part !== 'bead') glow(c, b.x, y, b.mode === 'last' ? 60 : 125 + 5 * Math.sin(t * 6), 0.6 * out); if (part === 'shine') return; c.fillStyle = K.glow; c.strokeStyle = K.ink; c.lineWidth = 2.5; c.beginPath(); c.arc(b.x, y, b.mode === 'last' ? 6 : 11, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(b.x - 3, y - 4, 3, 0, 7); c.fill();
}
interface Pose { /** his shoulders and his hips over the floor (px) */ front: number; back: number; /** how long he is */ long: number; /** his hips to the side: the wiggle */ sway: number; head: number; /** his pupils, 0 slits to 1 all black */ wide: number; shut?: number; ears: number; tail: number; paw: number; lick?: number; at?: number; ask?: boolean; walk?: number; you?: boolean; /** one eye open: he is only washing, you see */ peeks?: boolean; /** he looks the other way */ aloof?: boolean }
/** what he is doing now, as a pose */
export function poseOf(H: CatHall, t: number): Pose {
  const p: Pose = { front: 58, back: 60, long: 128, sway: 0, head: 0, wide: 0.35, ears: 0, tail: 0.25 * Math.sin(t * 1.6), paw: 0 }, T = H.t;
  if (H.mode === 'watches') return { ...p, ...(H.bead.mode === 'rests' && Math.abs(H.bead.x - H.x) > CAT.keeps.sees ? { walk: T * 17, long: 146 } : {}), front: 50, wide: 0.7, ears: 1, tail: 0.5 * Math.sin(t * 9) };
  if (H.mode === 'wiggles') { const w = wiggleOf(T, H.secs), k = Math.min(1, T * 6); return { ...p, front: 58 - 32 * k, back: 60 + 12 * k, sway: w, head: 10 * k, wide: 0.7 + 0.3 * k, ears: 1, tail: 1.1 * Math.sin(T * 17), long: 128 - 10 * k }; }
  if (H.mode === 'leaps') { const u = T / H.long; return { ...p, front: 60, back: 52, long: 168, head: -6, wide: 1, ears: -0.6, tail: 0.1, paw: 1, at: u }; }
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
export function drawCat(c: C, H: CatHall, t: number) {
  const P = poseOf(H, t), F = H.R.floor, L = P.long; c.save(); c.translate(H.x, F - H.h); c.scale(H.d, 1); c.lineJoin = c.lineCap = 'round';
  // (his shadow on the way)
  if (H.mode === 'leaps') { c.fillStyle = 'rgba(8,10,24,.45)'; c.beginPath(); c.ellipse(0, H.h - 3, 70, 9, 0, 0, 7); c.fill(); c.rotate((P.at! - 0.45) * 0.9); }
  const hx = -L / 2 + P.sway * 13, hy = -P.back + 6 * Math.abs(P.sway), sx = L / 2, sy = -P.front, air = H.mode === 'leaps' || H.mode === 'down', flat = H.mode === 'flat';
  const leg = (x: number, y: number, k: number, fill: string, back: boolean) => {
    const lift = P.walk ? Math.max(0, Math.sin(P.walk + k)) * 10 : 0, fx = air ? x + (back ? -34 : 40) : x + (P.walk ? Math.cos(P.walk + k) * 16 : back ? 6 : 8), fy = air ? y + 34 : -lift - (back && P.sway ? 4 * Math.max(0, Math.sin(H.t * 26 + k)) : 0);
    if (back && !air && !P.walk) {
      const h = -y, tread = fy; c.fillStyle = fill; c.strokeStyle = K.ink; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(x - 12, y + h * 0.45); c.lineTo(x - 15, tread - 8); c.quadraticCurveTo(x - 16, tread, x - 6, tread); c.lineTo(x + 17, tread); c.quadraticCurveTo(x + 23, tread - 10, x + 12, tread - 12); c.lineTo(x + 3, tread - 13); c.lineTo(x + 12, y + h * 0.42); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(x, y + h * 0.12, 21, Math.max(15, h * 0.42), 0.25, 0, 7); c.fill(); c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + h * 0.12, 21, Math.max(15, h * 0.42), 0.25, -0.6, 2.7); c.stroke(); return;
    }
    c.fillStyle = fill; c.strokeStyle = K.ink; c.lineWidth = 3.5; const w = back ? 19 : 13; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.8, (y + fy) / 2, fx - 9, fy - 6); c.quadraticCurveTo(fx - 10, fy, fx, fy); c.lineTo(fx + 12, fy); c.quadraticCurveTo(fx + 16, fy - 11, fx + 7, fy - 12); c.quadraticCurveTo(x + w, (y + fy) / 2, x + w, y); c.closePath(); c.fill(); c.stroke();
  };
  // his tail, up behind him, and its tip has a mind of its own
  c.strokeStyle = K.ink; const tail = (w: number, col: string) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(hx - 14, hy - 2); if (flat) c.bezierCurveTo(hx - 50, hy + 16, hx - 80, hy + 20, hx - 104, hy + 10 - 22 * P.tail); else c.bezierCurveTo(hx - 56, hy + 4, hx - 62 + 10 * P.tail, hy - 48, hx - 48 + 32 * P.tail, hy - 76 - 6 * P.tail); c.stroke(); }; tail(18, K.ink); tail(11, K.fur);
  if (!flat) { leg(hx + 12, hy + 14, 3.1, K.far, true); leg(sx - 14, sy + 14, 0, K.far, false); }
  // his body: high behind and low in front as he wiggles
  c.fillStyle = K.fur; c.strokeStyle = K.ink; c.lineWidth = 3.5; c.beginPath(); c.moveTo(hx - 24, hy + 8); c.bezierCurveTo(hx - 26, hy - 30, hx + 14, hy - 32, hx + 34, hy - 23); c.bezierCurveTo(0, (hy + sy) / 2 - 20, sx - 30, sy - 22, sx, sy - 20); c.bezierCurveTo(sx + 26, sy - 14, sx + 24, sy + 24, sx - 4, Math.min(-2, sy + 24)); c.quadraticCurveTo(0, Math.min(0, (hy + sy) / 2 + 34), hx + 8, Math.min(-2, hy + 30)); c.bezierCurveTo(hx - 14, Math.min(-2, hy + 30), hx - 24, hy + 24, hx - 24, hy + 8); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = K.far; for (const [a, b] of [[0.18, -4], [0.36, 6], [0.5, -7], [0.66, 3]] as const) { c.beginPath(); c.ellipse(hx + (sx - hx) * a, hy + (sy - hy) * a + b, 7, 5, 0.3, 0, 7); c.fill(); }
  if (!flat) { leg(hx + 2, hy + 14, 0, K.fur, true); if (P.paw < 0.3) leg(sx - 2, sy + 14, 3.1, K.fur, false); }
  // his head: big, low, and all of it on the light
  const X = sx + 30, Y = Math.min(-24, sy - 14 + P.head) + (P.lick ? 3 * P.lick : 0), dx = (H.eyes.x - H.x) * H.d - X, dy = (F - H.eyes.h) - (F - H.h) - Y, far = Math.hypot(dx, dy) || 1, ex = P.you || P.aloof ? 0 : (dx / far) * 4.5, ey = P.you || P.aloof ? 0 : (dy / far) * 4;
  c.save(); c.translate(X, Y); c.rotate(P.you ? 0.1 : P.ask ? 0.22 * Math.sin(H.t * 3) : 0); c.lineWidth = 3.5; c.strokeStyle = K.ink; c.fillStyle = K.fur;
  for (const s of [-1, 1]) { const a = s * (20 + (P.ears < 0 ? 8 : 0)), up = -34 - 7 * P.ears; c.fillStyle = K.fur; c.beginPath(); c.moveTo(a - 13, -18); c.quadraticCurveTo(a - 9 + s * 4, up, a + s * 5, up - 2); c.quadraticCurveTo(a + 12, up + 6, a + 13, -14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = K.in; c.beginPath(); c.ellipse(a + s * 2, -23, 4.5, 7, 0, 0, 7); c.fill(); }
  c.fillStyle = K.fur; c.beginPath(); c.ellipse(0, 0, 37, 31, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = K.pale; c.beginPath(); c.ellipse(3, 14, 18, 12, 0, 0, 7); c.fill(); c.fillStyle = K.in; c.beginPath(); c.moveTo(-3, 6); c.lineTo(9, 6); c.lineTo(3, 12); c.closePath(); c.fill(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(3, 12); c.quadraticCurveTo(-1, 20, -7, 17); c.moveTo(3, 12); c.quadraticCurveTo(7, 20, 13, 17); c.stroke();
  if (P.lick !== undefined) { c.fillStyle = K.in; c.beginPath(); c.ellipse(4, 21, 5, 6 + 3 * P.lick, 0, 0, 7); c.fill(); }
  for (const s of [-1, 1]) {
    const e = s * 15 + 2, open = P.peeks && s > 0 ? 0.9 : 1 - (P.shut ?? 0); if (open < 0.15) { c.lineWidth = 3; c.beginPath(); c.arc(e, -6, 8, 0.2, Math.PI - 0.2); c.stroke(); continue; }
    c.fillStyle = K.eye; c.lineWidth = 3; c.beginPath(); c.ellipse(e, -5, 11.5, 11.5 * open, 0, 0, 7); c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = K.ink; c.beginPath(); c.ellipse(e + ex, -5 + ey, 2.4 + 6.6 * P.wide, 9.5, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(e + ex - 3, -9 + ey, 2.6, 0, 7); c.fill(); c.restore();
  }
  c.lineWidth = 1.8; c.strokeStyle = K.pale; for (const s of [-1, 1]) for (const k of [0, 1]) { c.beginPath(); c.moveTo(3 + s * 17, 12 + 5 * k); c.lineTo(3 + s * 44, 7 + 11 * k + (H.mode === 'wiggles' ? 2 * Math.sin(t * 30 + k) : 0)); c.stroke(); }
  c.restore();
  // the paw he has up: over what is under it, at his mouth, or after the light
  if (P.paw >= 0.1 && (P.paw >= 0.3 || flat)) { const wash = P.lick !== undefined, bx = wash ? X + 8 : flat ? X + 66 : sx + 44, by = wash ? Y + 30 + 3 * P.lick! : flat ? -8 - 46 * P.paw : -12 - 44 * P.paw - (H.mode === 'bats' ? 40 : 0); c.strokeStyle = K.ink; c.lineWidth = 24; c.beginPath(); c.moveTo(sx, sy + 12); c.quadraticCurveTo(sx + 26, sy + 26, bx, by); c.stroke(); c.strokeStyle = K.fur; c.lineWidth = 17; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = K.ink; c.fillStyle = K.fur; c.beginPath(); c.ellipse(bx, by, 14, 10, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore();
}
/** what stands over his head for a moment: nothing under his paw */
export function drawMarks(c: C, H: CatHall) { const m = H.mode === 'puzzled' && H.t > 0.75 && H.t < 2.2 ? '?' : null; if (!m) return; c.save(); c.font = "800 46px 'Outfit', sans-serif"; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = K.ink; c.fillStyle = '#fffbe8'; const x = H.x + H.d * 95, y = H.R.floor - H.h - 108; c.strokeText(m, x, y); c.fillText(m, x, y); c.restore(); }
