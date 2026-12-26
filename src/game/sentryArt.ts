/**
 * sentryArt — the stone sentry of World 7 as he is painted (sentrySprite.ts's sheet), in what he does now (sentryMan.ts): asleep, awake, walking, his spear always up; the
 * painted attack is never used. STAND-INS until they are painted: his bald head and the arm that holds the moss, dust at his feet, the present, the flower. What is made
 * from his picture is made once, as his sheet comes in, never in a frame.
 */
import { canvasLost } from './canvasLost.ts';
import { hallArm, hallCrown, hallCrumb, hallDust, hallParcel, hallRound, hallSandLow, loadHall } from './hallStone.ts';
import { SENTRY } from './sentryMan.ts';
import { SENTRY_FRAMES, SENTRY_SEQ, type SentryFrame } from './sentryAnimData.ts';
import { SENTRY_H, sentryReady, sentrySheet } from './sentrySprite.ts';
import type { Gift, Man } from './sentryMan.ts';

type G = CanvasRenderingContext2D;
const F: Record<string, SentryFrame> = SENTRY_FRAMES, K = SENTRY_H / 381, CYCLE = 105;
/** his pictures: awake, asleep (he blinks in his clip), and where his head and his moss are in them (the clip's px, from the picture's left top) */
const AWAKE = 'idle_16', ASLEEP = 'idle_07', HEAD = { x: 4, y: 84, w: 146, moss: 30 } as const, EYE1 = { x: 67, y: 162 } as const;
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** (ENG-W6LEAF) EACH POSE HE SHOWS IS CUT ONCE, small: off his great sheets (2048 x 4009) three men cost 7-10 50 ms of 85 a frame on a slowed machine (DIRECT-65, 12-23). A cut's px a px of the
 *  sheet: 2.5 of the screen's for one of the world's, more than any phone draws */
const CUT = 5 / 8, poses = new Map<string, HTMLCanvasElement>();
function pose(name: string): HTMLCanvasElement | null {
  const had = poses.get(name); if (had && !canvasLost(had, 'sentry')) return had;
  const f = F[name], im = sentrySheet(f.s); if (!im || typeof document === 'undefined') return null;
  const c = cv(Math.round(f.w * CUT), Math.round(f.h * CUT)), g = c.getContext('2d'); if (!g) return null;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, f.x, f.y, f.w, f.h, 0, 0, c.width, c.height); poses.set(name, c); return c;
}
/** all he shows, awake: made as the level is, never in a frame of play */
const SHOWN = [AWAKE, 'idle_05', ...SENTRY_SEQ.walk];
interface Made { asleep: HTMLCanvasElement; bald: HTMLCanvasElement; moss: HTMLCanvasElement }
let made: Made | null = null, crowned = false;
function make(): Made | null {
  if (made && crowned === loadHall() && !canvasLost(made.asleep, 'sentry') && !canvasLost(made.bald, 'sentry') && !canvasLost(made.moss, 'sentry')) return made;
  if (!sentryReady() || typeof document === 'undefined') return null;
  const cut = (name: string, edit: (d: Uint8ClampedArray, w: number, h: number) => void) => {
    const f = F[name], a = cv(f.w, f.h), g = a.getContext('2d', { willReadFrequently: true }); if (!g) return null;
    g.drawImage(sentrySheet(f.s)!, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    const im = g.getImageData(0, 0, f.w, f.h); edit(im.data, f.w, f.h); g.putImageData(im, 0, 0);
    const b = cv(Math.round(f.w * CUT), Math.round(f.h * CUT)), q = b.getContext('2d')!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, b.width, b.height); a.width = a.height = 0; return b;
  };
  /** moss: green over its blue and red, near the top of his head */
  const green = (d: Uint8ClampedArray, i: number) => d[i + 1] > d[i + 2] * 1.25 && d[i + 1] > d[i] * 0.98 && d[i + 3] > 40;
  // asleep: the light in his belly out, his stone a shade darker
  const asleep = cut(ASLEEP, (d) => { for (let i = 0; i < d.length; i += 4) { const lit = d[i + 2] > d[i] + 34 && d[i + 1] > d[i] + 28; if (lit) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3 * 0.42; d[i] = v; d[i + 1] = v * 1.03; d[i + 2] = v * 1.05; } else { d[i] *= 0.9; d[i + 1] *= 0.9; d[i + 2] *= 0.94; } } });
  // the moss alone, off the top of his head; and he without it
  const top = (y: number, x: number) => y >= HEAD.y - 8 && y < HEAD.y + HEAD.moss && x >= 0 && x < HEAD.x + HEAD.w;
  const moss = cut(AWAKE, (d, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!top(y, x) || !(green(d, i) || y < HEAD.y + 8)) d[i + 3] = 0; } });
  const bald = cut(AWAKE, (d, w) => { for (let y = 0; y < HEAD.y + HEAD.moss; y++) for (let x = 0; x < HEAD.x + HEAD.w; x++) if (top(y, x)) d[(y * w + x) * 4 + 3] = 0; });
  if (!asleep || !moss || !bald) return null;
  // (his bald crown: round, smooth, and a little shiny)
  const g = bald.getContext('2d')!, x0 = HEAD.x + 3, x1 = HEAD.x + HEAD.w - 14, y1 = HEAD.y + HEAD.moss + 1; g.scale(CUT, CUT);
  crowned = hallCrown(g, x0 - 7, y1 - 34);
  if (!crowned) {
  g.beginPath(); g.moveTo(x0, y1); g.bezierCurveTo(x0 + 2, HEAD.y - 14, x1 - 2, HEAD.y - 14, x1, y1); g.closePath(); g.fillStyle = '#6f706a'; g.fill();
  g.beginPath(); g.moveTo(x0, y1); g.bezierCurveTo(x0 + 2, HEAD.y - 14, x1 - 2, HEAD.y - 14, x1, y1); g.lineWidth = 7; g.strokeStyle = '#14120f'; g.stroke();
  g.beginPath(); g.ellipse(x0 + 40, HEAD.y + 10, 20, 6, -0.25, 0, 7); g.fillStyle = 'rgba(235, 238, 226, 0.75)'; g.fill();
  }
  return (made = { asleep, moss, bald });
}
export function warmSentries(): void { zed(); if (make()) for (const n of SHOWN) pose(n); }

/** a z, made once: dark, a light rim round it, so that it is seen on the wall, on an arch and before a moss */
let z1: HTMLCanvasElement | null = null;
function zed(): HTMLCanvasElement | null {
  if (z1 && !canvasLost(z1, 'sentry')) return z1; if (typeof document === 'undefined') return null; const c = cv(64, 64), g = c.getContext('2d'); if (!g) return null;
  g.lineJoin = g.lineCap = 'round'; for (const [w, q] of [[21, '#fffbe8'], [9.5, '#26262b']] as const) { g.lineWidth = w; g.strokeStyle = q; g.beginPath(); g.moveTo(17, 17); g.lineTo(47, 17); g.lineTo(17, 47); g.lineTo(47, 47); g.stroke(); }
  return (z1 = c);
}
/** (ENG-W6LEAF) HE STANDS IN THE LIGHT OF WHERE HE IS: in 7-8 the evening outside, the cold inside. The same picture, its stone laid out in the hour's own colours (SCOUT-W6's, as the tower's are); his eyes and
 *  his rune shine on, his moss stays moss. Made once a pose, as the level is made; null: as he is painted */
export type SentryLight = 'sun' | 'room';
const HOURS: Record<SentryLight, ReadonlyArray<readonly [number, number, number, number]>> = { sun: [[0, 28, 12, 32], [0.16, 51, 24, 46], [0.36, 106, 52, 68], [0.58, 179, 98, 80], [0.8, 240, 160, 112], [1, 255, 214, 164]], room: [[0, 18, 10, 28], [0.16, 31, 20, 48], [0.36, 58, 44, 84], [0.58, 104, 90, 140], [0.8, 163, 150, 196], [1, 217, 208, 238]] };
let stands: SentryLight | null = null;
export const sentryLight = (q: SentryLight | null): void => { stands = q; };
const lit = new WeakMap<HTMLCanvasElement, Partial<Record<SentryLight, HTMLCanvasElement>>>();
function inLight(c: HTMLCanvasElement): HTMLCanvasElement {
  const q = stands; if (!q) return c; const all = lit.get(c) ?? lit.set(c, {}).get(c)!, had = all[q]; if (had && !canvasLost(had, 'sentry')) return had;
  const o = cv(c.width, c.height), g = o.getContext('2d', { willReadFrequently: true }); if (!g) return c; g.drawImage(c, 0, 0); const im = g.getImageData(0, 0, o.width, o.height), d = im.data, R = HOURS[q];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue; const r = d[i], e = d[i + 1], b = d[i + 2]; if (b > r + 34 && e > r + 28) continue; // (what shines)
    const u = Math.min(1, ((0.3 * r + 0.59 * e + 0.11 * b) / 255) * 2.05), k = Math.max(1, R.findIndex((z) => z[0] >= u)), A = R[k - 1], B = R[k], f = (u - A[0]) / (B[0] - A[0]), moss = Math.max(0, Math.min(1, (e - (r * 0.55 + b * 0.45) - 6) / 16)) * 0.7, own = 0.24 + moss * 0.76, gain = moss > 0.05 ? 1.25 : 1.1;
    d[i] = own * r * gain + (1 - own) * (A[1] + (B[1] - A[1]) * f); d[i + 1] = own * e * gain + (1 - own) * (A[2] + (B[2] - A[2]) * f); d[i + 2] = own * b * gain + (1 - own) * (A[3] + (B[3] - A[3]) * f);
  }
  g.putImageData(im, 0, 0); const p = cv(o.width, o.height); p.getContext('2d')!.drawImage(o, 0, 0); o.width = o.height = 0; all[q] = p; return p;
}
/** all he shows, in both lights: made as the level is, never in a frame of play */
export function warmLights(): void { const m = make(); if (!m) return; for (const q of ['sun', 'room'] as const) { stands = q; for (const c of [m.asleep, m.bald, m.moss, ...SHOWN.map(pose)]) if (c) inLight(c); } stands = null; }

/** a small white flower, its middle at (x, y) */
function flower(g: G, x: number, y: number) { g.strokeStyle = '#4c6b2f'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x, y); g.stroke(); g.fillStyle = '#fffdf2'; for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; g.beginPath(); g.arc(x + Math.cos(a) * 2.9, y - 1 + Math.sin(a) * 2.9, 2.3, 0, 7); g.fill(); } g.fillStyle = '#f0b93a'; g.beginPath(); g.arc(x, y - 1, 1.7, 0, 7); g.fill(); }
/** dust at his feet, 1 to 3 deep; `k` how much of it is still on him as he shivers */
function dust(g: G, deep: number) {
  if (!deep || hallDust(g, deep)) return;
  const w = 24 + 5 * deep, h = 3 + 5 * deep; g.fillStyle = '#c9bfa6'; g.beginPath(); g.moveTo(-w, 1); g.bezierCurveTo(-w * 0.6, -h * 1.1, -4, -h * 0.7, 2, -h); g.bezierCurveTo(w * 0.4, -h * 1.2, w * 0.7, -h * 0.4, w, 1); g.closePath(); g.fill();
  g.fillStyle = '#e4dcc6'; g.beginPath(); g.ellipse(-w * 0.32, -h * 0.55, w * 0.3, h * 0.24, -0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * 0.36, -h * 0.6, w * 0.24, h * 0.2, 0.1, 0, 7); g.fill();
}

/** him: his feet at (m.x, m.y); `t` the game's time */
export function drawSentryMan(g: G, m: Man, t: number): void {
  const pic = make(); if (!pic) { g.fillStyle = '#6f706a'; g.fillRect(m.x - 17, m.y - 74, 34, 74); return; }
  const shiver = m.phase === 'shivers' ? Math.sin(m.t * 70) * 1.5 * (1 - m.t / 0.7) : m.phase === 'hears' && m.t < 0.18 ? Math.sin(m.t * 60) * 0.8 : m.ears > 0 ? Math.sin(m.ears * 45) * 2.4 : 0, ah = m.sneeze > 0 ? 1 - m.sneeze / 0.8 : 0, stir = m.stir > 0 ? Math.sin((1 - m.stir / 0.7) * Math.PI) : 0, yawn = m.yawn ? Math.sin((1 - m.yawn / SENTRY.yawn) * Math.PI) ** 0.7 : 0;
  g.save(); g.imageSmoothingQuality = 'high'; /* (ENG-LIGHT: small, off a big picture; a lean level's plain filter left his edge and his spear jagged) */ g.translate(m.x + shiver, m.y);
  // (his shadow stays on the floor when he hops)
  const up = m.up ?? 0; g.fillStyle = 'rgba(0, 0, 0, 0.22)'; g.beginPath(); g.ellipse(0, 1 + up, 26 - up * 0.2, 4.5, 0, 0, 7); g.fill();
  g.scale(m.face, 1);
  const awake = m.eyes > 0.5 && !(ah > 0.2 && ah < 0.7), name = !awake ? ASLEEP : m.goes ? SENTRY_SEQ.walk[Math.floor((((m.gone / CYCLE) % 1) + 1) % 1 * SENTRY_SEQ.walk.length)] : t % 3.4 < 0.13 || yawn > 0.25 ? 'idle_05' : AWAKE, f = F[name];
  if (!awake) g.rotate(0.035 + 0.008 * Math.sin(t * 1.5) + 0.075 * stir); else if (ah > 0) g.rotate(ah < 0.45 ? -0.16 * (ah / 0.45) : 0.24 * (1 - (ah - 0.45) / 0.55)); else if (yawn > 0) g.rotate(-0.11 * yawn); else if (m.down > 0.02) g.rotate(0.07 * m.down);
  const lifted = m.moss > 0.02 && awake, x0 = -f.ax * K, y0 = -f.ay * K, src = !awake ? pic.asleep : lifted ? pic.bald : pose(name);
  if (src) g.drawImage(inLight(src), x0, y0, f.w * K, f.h * K);
  // (one eye half open: he has heard something)
  if (m.peeks > 0.05) { const ex = x0 + EYE1.x * K, ey = y0 + EYE1.y * K, k = m.peeks; g.fillStyle = 'rgba(120, 240, 255, 0.16)'; for (const r of [12, 9]) { g.beginPath(); g.arc(ex, ey, r * k, 0, 7); g.fill(); } g.fillStyle = '#14120f'; g.beginPath(); g.ellipse(ex, ey, 6.6, 1.5 + 4 * k, 0, 0, 7); g.fill(); g.fillStyle = '#7cecff'; g.beginPath(); g.ellipse(ex, ey + 0.4, 5, 0.5 + 3 * k, 0, 0, 7); g.fill(); }
  // (he yawns: his mouth comes open, wide)
  if (yawn > 0.05 && awake) { const ex = x0 + (EYE1.x + 4) * K, ey = y0 + (EYE1.y + 38) * K; g.fillStyle = '#14120f'; g.beginPath(); g.ellipse(ex, ey, 6.5, 1 + 6.5 * yawn, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a35'; g.beginPath(); g.ellipse(ex, ey + 2.4 * yawn, 4.2, 0.4 + 3.4 * yawn, 0, 0, 7); g.fill(); }
  let my = 0;
  if (lifted) {
    // his free arm, up with the moss
    my = -17 * m.moss; const hx = x0 + (HEAD.x + 12) * K, hy = y0 + (HEAD.y + 16) * K + my;
    const arm = hallArm(g, -11, -34, hx, hy, false); if (!arm) { g.lineCap = 'round'; for (const [c, w] of [['#14120f', 8], ['#6b6d64', 5]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-11, -34); g.quadraticCurveTo(-23, -44, hx - 3, hy); g.stroke(); } }
    g.save(); g.translate(x0 + (HEAD.x + HEAD.w / 2) * K, y0 + (HEAD.y + 14) * K + my); g.rotate(-0.16 * m.moss); g.drawImage(inLight(pic.moss), -(HEAD.x + HEAD.w / 2) * K, -(HEAD.y + 14) * K, f.w * K, f.h * K); g.restore();
    if (arm) hallArm(g, -11, -34, hx, hy, true); else { g.fillStyle = '#6b6d64'; g.strokeStyle = '#14120f'; g.lineWidth = 1.5; g.beginPath(); g.arc(hx, hy, 4, 0, 7); g.fill(); g.stroke(); }
  }
  if (m.row.flower) flower(g, x0 + 62 * K, y0 + (HEAD.y - 6) * K + my);
  g.restore();
  // (out of the sand: he shakes it out of his ears, left and right)
  if (m.ears > 0) { g.fillStyle = '#d6c79f'; for (let i = 0; i < 10; i++) { const u = (t * 2.6 + i * 0.1) % 1, d = i % 2 ? 1 : -1; g.globalAlpha = 1 - u; const sx = m.x + d * (18 + 26 * u), sy = m.y - 56 - 16 * u + 46 * u * u; if (!hallCrumb(g, false, sx, sy, 0.8)) g.fillRect(sx - 2, sy - 2, 4, 4); } g.globalAlpha = 1; }
  // (he has shivered, and sleeps on: a z over his head. Never for a knock that did not reach him: it read as "try another", READ-2)
  if (stir > 0.05 && m.dust && m.snores) { g.globalAlpha = Math.min(1, stir * 1.6); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#26262b'; for (const [zx, zy, k] of [[20, -86, 1], [31, -100, 0.7]] as const) { const x = m.x + m.face * -zx - 5, y = m.y + zy - 8 * (1 - m.stir / 0.7); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11 * k, y); g.lineTo(x, y + 11 * k); g.lineTo(x + 11 * k, y + 11 * k); g.stroke(); } g.globalAlpha = 1; }
  // (ENG-W6LEAF: his feet are blown clean, and Pokey is near: he snores, one z after the other out of his moss, each man in his own time)
  if (m.naps && m.naps > 0.02 && !(stir > 0.05 && m.snores)) for (const k of [0, 0.5]) { const u = (((t / 2.6 + m.row.x * 0.00137 + k) % 1) + 1) % 1, s = 15 + 11 * u, z = zed(); if (!z) break; g.globalAlpha = m.naps * Math.min(1, u * 6, (1 - u) * 3); g.drawImage(z, m.x - m.face * (12 + 20 * u) + 3 * Math.sin(u * 9) - s / 2, m.y - 84 - 46 * u - s / 2, s, s); g.globalAlpha = 1; }
  if (m.dust) { g.save(); g.translate(m.x, m.y); if (!m.row.swept || m.given) dust(g, m.row.swept ? 1 : m.dust); if (m.phase === 'shivers') { g.fillStyle = '#d9cfb8'; for (let i = 0; i < 9; i++) { const u = (m.t * 1.7 + i * 0.13) % 1; g.globalAlpha = 1 - u; const sx = -20 + ((i * 17) % 41), sy = -70 + 68 * u; if (!hallCrumb(g, false, sx, sy, 0.7)) g.fillRect(sx, sy, 3, 3); } } g.restore(); }
}
/** a friend out of the picture: a round window at the edge of the screen, its point toward him (screen px) */
export function drawWindow(g: G, m: Man, x: number, y: number, side: -1 | 1, t: number, size = 1): void {
  const r = 27, k = 0.72;
  g.save(); g.translate(x, y); g.scale(size, size);
  const ring = hallRound(g, side); if (!ring) { g.fillStyle = '#26262b'; g.beginPath(); g.moveTo(side * (r + 10), 0); g.lineTo(side * (r - 5), -11); g.lineTo(side * (r - 5), 11); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
  g.beginPath(); g.arc(0, 0, ring ? 22 : r - 3, 0, 7); if (!ring) { g.fillStyle = '#fffbe8'; g.fill(); } g.clip();
  const low = m.pit ? 13 + 2 * Math.sin(t * 9) : 0; g.scale(k, k);
  drawSentryMan(g, { ...m, x: -13, y: 56 + low, face: 1, dust: 0, gift: null }, t);
  if (m.pit) { g.translate(0, 26); if (hallSandLow(g)) { g.restore(); return; } g.translate(0, -26); g.fillStyle = '#d6c79f'; g.fillRect(-60, 24, 120, 60); g.fillStyle = '#c2b186'; for (let i = 0; i < 5; i++) g.fillRect(-30 + i * 14, 32 + (i % 2) * 7, 7, 3); }
  g.restore();
}
/** a present out of his arm: a small parcel, a knot of vine round it */
export function drawGift(g: G, q: Gift): void {
  if (q.got) return;
  g.save(); g.translate(q.x, q.y); g.rotate(((q.x * 0.11) % 6.28) * Math.min(1, Math.abs(q.to - q.x) / 20)); if (hallParcel(g)) { g.restore(); return; } g.fillStyle = '#2b2019'; g.fillRect(-10, -9, 20, 18); g.fillStyle = '#d98a4a'; g.fillRect(-8, -7, 16, 14); g.fillStyle = '#5f8a3a'; g.fillRect(-2, -7, 4, 14); g.fillRect(-8, -2, 16, 4); g.restore();
}
