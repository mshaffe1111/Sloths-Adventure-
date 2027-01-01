/**
 * 5-10's picture (ENG-W89; the rules and where everything stands: direct/teaHarness.ts). The Queen is carved from her own calm pictures, her china and furniture are World 5's (reference/art/w5-queen/pack.py: teaArtData.ts),
 * and she is put together here every frame. HER EYES AND HER MOUTH ARE PAINTED HERE, for they live: one face for each feeling. Every length in the world's px.
 */
import { cachedLinearGradient, cachedRadialGradient } from './gradCache.ts';
import { trackAtlas } from './atlasLoader.ts';
import { PARLOUR, PARLOUR_URL, TEA_DOTS, TEA_PARTS, TEA_URL, type TeaPart } from './teaArtData.ts';

type C = CanvasRenderingContext2D;
export type TeaThing = keyof typeof TEA_PARTS;
const PIC: Record<'her' | 'room', { im: HTMLImageElement | null; ready: boolean }> = { her: { im: null, ready: false }, room: { im: null, ready: false } };
/** asked for, and there: both pictures */
export function loadTeaArt(): boolean {
  for (const k of ['her', 'room'] as const) { const p = PIC[k]; if (p.im || typeof Image === 'undefined') continue; const im = (p.im = new Image()); trackAtlas(im, k === 'her' ? TEA_URL : PARLOUR_URL, () => { p.ready = true; }, () => { p.im = null; }, () => { p.im = null; p.ready = false; }); }
  return PIC.her.ready && PIC.room.ready;
}
/** a thing with its own point at the origin */
function part(c: C, n: TeaThing, sx = 1, sy = sx) { const im = PIC.her.im, P: TeaPart = TEA_PARTS[n]; if (im && PIC.her.ready) c.drawImage(im, P.x, P.y, P.w, P.h, -P.ox * sx, -P.oy * sy, (P.w / TEA_DOTS) * sx, (P.h / TEA_DOTS) * sy); }
/** ... and where it stands. `way` -1: the other way round */
export function put(c: C, n: TeaThing, x: number, y: number, way = 1, k = 1, tilt = 0) { c.save(); c.translate(x, y); if (tilt) c.rotate(tilt); if (way < 0) c.scale(-1, 1); part(c, n, k); c.restore(); }

/** her parlour: the great web, the arches in the mist, the floor that comes forward, her carpet. Past its edges it goes on in its own colours */
export function drawParlour(c: C, cx: number, floor: number, v: { x: number; y: number; w: number; h: number }) {
  loadTeaArt(); const x0 = v.x - 40, y0 = v.y - 40, x1 = v.x + v.w + 40, y1 = v.y + v.h + 40, L = cx - PARLOUR.left, T = floor - PARLOUR.up, im = PIC.room.im; c.fillStyle = '#5a4a80'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (!im || !PIC.room.ready) return; const k = im.width / PARLOUR.w, a = Math.max(L, x0), b = Math.min(L + PARLOUR.w, x1), p = Math.max(T, y0), q = Math.min(T + PARLOUR.h, y1); if (b <= a || q <= p) return;
  c.drawImage(im, (a - L) * k, (p - T) * k, (b - a) * k, (q - p) * k, a, p, b - a, q - p);
  // (its last dots drawn out, where a phone shows more)
  if (p > y0) c.drawImage(im, (a - L) * k, 0, (b - a) * k, 1, a, y0, b - a, p - y0 + 1); if (q < y1) c.drawImage(im, (a - L) * k, im.height - 1, (b - a) * k, 1, a, q - 1, b - a, y1 - q + 1);
  if (a > x0) c.drawImage(im, 0, (p - T) * k, 1, (q - p) * k, x0, p, a - x0 + 1, q - p); if (b < x1) c.drawImage(im, im.width - 1, (p - T) * k, 1, (q - p) * k, b - 1, p, x1 - b + 1, q - p);
}

export type Face = 'calm' | 'busy' | 'glad' | 'brave' | 'polite' | 'oh' | 'true';
const K = 1.72, INK = '#180e0e', FUR = '#5c423c', WHITE = '#fff6e8';
/** lids: how low they hang in the middle, how they slant away from it, how round (shares of the eye) */
const LIDS: Record<Exclude<Face, 'true'>, readonly [number, number, number]> = { glad: [-0.12, 0, 0.16], busy: [-0.42, -0.05, 0.1], polite: [-0.3, 0.34, 0.05], calm: [-0.72, 0, 0.12], brave: [-1.05, 0.3, 0], oh: [-1.3, 0, 0] };
const BEADS = [[27.5, -13, 3.3], [30.8, -4.5, 2.5], [4.6, -13.8, 2.3]] as const;
const oval = (c: C, x: number, y: number, rx: number, ry = rx) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };
const dot = (c: C, col: string, x: number, y: number, rx: number, ry = rx) => { c.fillStyle = col; oval(c, x, y, rx, ry); c.fill(); };
/** her face, its middle at the origin, in her head's own px (1.72 to one of the world's) */
function face(c: C, f: Face, lx: number, ly: number, t: number) {
  const glad = f === 'glad' || f === 'true', wide = f === 'brave' || f === 'oh' ? 1.16 : 1, blink = f !== 'true' && f !== 'oh' && t % 4.3 < 0.13; c.lineCap = 'round'; c.lineJoin = 'round';
  // (her cheeks)
  for (const m of [-1, 1]) { const a = glad ? 0.55 : f === 'polite' ? 0.08 : 0.22; c.save(); c.translate(m * 20, 5); c.scale(1, 0.62); c.fillStyle = cachedRadialGradient(c, 0, 0, 1, 0, 0, 10, [[0, `rgba(214,96,86,${a})`], [0.5, `rgba(214,96,86,${a * 0.6})`], [1, 'rgba(214,96,86,0)']]); c.fillRect(-10, -10, 20, 20); c.restore(); }
  // (three small pairs, beads)
  for (const [ex, ey, r] of BEADS) for (const m of [-1, 1]) {
    const x = m * ex; c.strokeStyle = INK; if (f === 'true' || blink) { c.lineWidth = 1.1; c.beginPath(); c.arc(x, ey + r * 0.6, r * 0.9, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); continue; }
    dot(c, INK, x, ey, r + 0.9); dot(c, '#7e2e26', x, ey, r); dot(c, '#3a1212', x + 0.4 * lx, ey + 0.5 + 0.4 * ly, r * 0.68); dot(c, '#ffecde', x - r * 0.32, ey - r * 0.38, r * 0.33);
    const k = f === 'glad' ? 0.1 : f === 'polite' ? 0.05 : f === 'busy' ? -0.3 : null; if (k !== null) { const a = Math.asin(k); c.fillStyle = FUR; c.beginPath(); c.arc(x, ey, r + 0.4, Math.PI - a, Math.PI * 2 + a); c.closePath(); c.fill(); c.lineWidth = 0.8; c.stroke(); }
  }
  for (const m of [-1, 1]) {
    const cx = m * 14.2, ey = -4.8, rx = 8.1 * wide, ry = 8.6 * wide; c.strokeStyle = INK;
    if (f === 'true' || blink) { // (shut; and at the last they smile themselves)
      const up = f === 'true' ? 5.4 : -2.4; c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx - rx, ey + 1.6); c.quadraticCurveTo(cx, ey + 1.6 - 2 * up, cx + rx, ey + 1.6); c.stroke(); c.lineWidth = 1; for (const k of [0.6, 0.85, 1.02]) { const X = cx + m * rx * k, Y = ey + 1.6 - up * (1 - Math.min(1, k * k)); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + m * 2.7, Y - (f === 'true' ? 1 : -1) * (1.5 - k)); c.stroke(); } continue;
    }
    const L = LIDS[f as Exclude<Face, 'true'>], lid = (q: number) => ey + ry * (L[0] + L[1] * q * m + L[2] * (q * q - 0.5)), pr = f === 'brave' ? 4.1 : f === 'glad' ? 5.4 : 4.9, px = cx + lx * rx * 0.4 - m * 0.7, py = ey + ly * ry * 0.34;
    dot(c, INK, cx, ey, rx + 1.15, ry + 1.15); c.save(); oval(c, cx, ey, rx, ry); c.clip(); c.fillStyle = cachedLinearGradient(c, 0, ey - ry, 0, ey + ry, [[0, '#d6beaa'], [1, WHITE]]); c.fillRect(cx - rx, ey - ry, 2 * rx, 2 * ry);
    dot(c, INK, px, py, pr + 0.55, pr * 1.06 + 0.55); c.save(); c.translate(px, py); c.fillStyle = cachedLinearGradient(c, 0, -pr, 0, pr, [[0, '#3e1e18'], [1, '#b06438']]); oval(c, 0, 0, pr, pr * 1.06); c.fill(); c.restore(); dot(c, '#140a0c', px, py - 0.2, pr * 0.58, pr * 0.62); dot(c, '#fffffa', px - pr * 0.34, py - pr * 0.42, pr * 0.34, pr * 0.32); c.globalAlpha = 0.85; dot(c, '#fff0dc', px + pr * 0.36, py + pr * 0.42, pr * 0.15); c.globalAlpha = 1;
    // (her lid)
    c.beginPath(); c.moveTo(cx - rx * 1.2, ey - ry * 1.4); for (let q = -1.2; q <= 1.21; q += 0.2) c.lineTo(cx + q * rx, lid(q)); c.lineTo(cx + rx * 1.2, ey - ry * 1.4); c.closePath(); c.fillStyle = cachedLinearGradient(c, 0, ey - ry, 0, ey, [[0, '#46302e'], [1, '#805e52']]); c.fill(); c.lineWidth = 1.2; c.stroke(); c.restore();
    c.lineWidth = 1.2; for (const k of [0.7, 0.98]) { const X = cx + m * rx * k, Y = Math.min(ey, lid(m * k)) + (k > 0.9 ? 0.3 * ry : 0); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + m * 3, Y - 1.9 + k * 0.6); c.stroke(); }
    // (her brow goes up in the middle)
    if (f === 'brave' || f === 'polite') { c.strokeStyle = '#2c1c1c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(cx - m * rx, ey - ry * 1.13 - 1.9); c.quadraticCurveTo(cx, ey - ry * 1.25, cx + m * rx, ey - ry * 1.13 + 1.9); c.stroke(); }
  }
  const Y = 11.2; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); const smile = (half: number, deep: number, x = 0) => { c.moveTo(x - half, Y - deep * 0.35); c.quadraticCurveTo(x, Y + deep * 1.65, x + half, Y - deep * 0.35); }, dimples = (x: number, y: number) => { for (const m of [-1, 1]) { c.moveTo(m * x + m * 1.2, y - 2); c.quadraticCurveTo(m * x + m * 2.6, y, m * x + m * 0.4, y + 1.4); } };
  if (f === 'glad') { smile(11, 4.4); dimples(11, Y - 1.4); c.stroke(); } else if (f === 'calm') { smile(8, 2.7); c.stroke(); } else if (f === 'busy') { smile(4.8, 1.8, lx * 1.5); c.stroke(); }
  else if (f === 'brave') { c.lineWidth = 1.7; c.moveTo(-7.4, Y + 1.2); for (let k = 1; k <= 14; k++) c.lineTo(-7.4 + (k * 14.8) / 14, Y + 1.2 + 0.6 * Math.sin(k * 1.2 + t * 8)); c.stroke(); } else if (f === 'polite') { c.moveTo(-5.6, Y + 1.9); c.quadraticCurveTo(0, Y + 1.2, 5.6, Y + 1.9); c.stroke(); }
  else if (f === 'oh') { dot(c, INK, 0, Y + 1.4, 3.1, 3.7); dot(c, '#7a282c', 0, Y + 2.8, 2, 1.9); }
  else { c.beginPath(); c.moveTo(-11, Y - 2.6); c.quadraticCurveTo(0, Y + 0.6, 11, Y - 2.6); c.quadraticCurveTo(7, Y + 7, 0, Y + 7); c.quadraticCurveTo(-7, Y + 7, -11, Y - 2.6); c.closePath(); c.fillStyle = '#701e26'; c.fill(); c.save(); c.clip(); dot(c, '#e2706c', 0, Y + 6.4, 5.4, 3.4); c.fillStyle = '#fff8ec'; c.beginPath(); c.moveTo(-7.5, Y - 3); c.lineTo(7.5, Y - 3); c.lineTo(6.6, Y + 0.6); c.quadraticCurveTo(0, Y + 1.8, -6.6, Y + 0.6); c.closePath(); c.fill(); c.restore(); c.stroke(); c.beginPath(); dimples(11.4, Y - 2.6); c.stroke(); }
}
/** from her shoulder to her hand: a leg of hers, drawn as long as it must be, with its own soft bend (its foot lies there from where it joins her, px) */
const REACH = { x: -84, y: 87 } as const, SPAN = Math.hypot(REACH.x, REACH.y), LIES = Math.atan2(REACH.y, REACH.x);
/** THE HOSTESS, the middle of her face at (x, y), on her thread from `top`. `looks`: what her eyes are on; `arms`: where her hands are, and how much of each arm one sees; `glow`: how much the General's iron glows on her, 0 to 1; it never comes off (World 10 shows how: the lead, 12-30) */
export function drawQueen(c: C, x: number, y: number, looks: { x: number; y: number }, t: number, top: number, arms: ReadonlyArray<readonly [number, number, number?]>, f: Face, glow: number) {
  const soft = f === 'glad' || f === 'true', droop = f === 'polite' ? 0.16 : f === 'brave' ? 0.07 : soft ? -0.1 : 0, still = f === 'brave' || f === 'oh' || f === 'polite'; x += soft ? 3.5 * Math.sin(t * 3) : 0; const breath = 1 + 0.008 * Math.sin(t * 2.1);
  thread(c, x, top, y - 82); const w = (k: number) => (still ? 0.012 : 0.045) * Math.sin(t * 1.5 + k);
  // (three pairs of legs, the far one in the shade; in front of them her back; and her arms behind her head)
  const leg = (n: 'legA' | 'legB', m: number, lx: number, ly: number, a: number) => { c.save(); c.translate(x + m * lx, y + ly); if (m > 0) c.scale(-1, 1); c.rotate(a); part(c, n); c.restore(); };
  for (const m of [-1, 1]) { leg('legA', m, 40, -44, 0.3 - droop + w(m)); } c.save(); c.translate(x, y); shade(c, 0, -30, 108, 0.34); c.restore();
  for (const m of [-1, 1]) { leg('legA', m, 46, -24, -0.24 - droop + w(2 + m)); leg('legB', m, 38, -6, -0.35 - droop * 0.6 + w(4 + m)); }
  c.save(); c.translate(x, y - 46); part(c, 'dome', 1, breath); c.restore();
  for (const [ax, ay, seen = 1] of arms) { const m = ax < x ? -1 : 1, sx = x + m * 42, sy = y - 20, dx = -Math.abs(ax + m * 4 - sx), dy = ay - 2 - sy, l = Math.hypot(dx, dy); c.save(); c.globalAlpha *= seen; c.translate(sx, sy); if (m > 0) c.scale(-1, 1); c.rotate(Math.atan2(dy, dx)); c.scale(l / SPAN, 0.95); c.rotate(-LIES); part(c, 'legA'); c.restore(); }
  // (her throat under her chin, and round it the General's iron: one band for all who wear it, painted in reference/art/w5-queen/coat.py; the red stone in front lives, as the cat's: lightCatArt.ts)
  c.save(); c.translate(x, y); part(c, 'collar'); c.translate(0, 49.5); ruby(c, 24, 0.75 * glow); c.fillStyle = `rgb(${Math.round(70 + 185 * glow)},${Math.round(62 + 42 * glow)},${Math.round(78 + 4 * glow)})`; c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -6.5); c.lineTo(4.6, 0); c.lineTo(0, 6.5); c.lineTo(-4.6, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
  c.save(); c.translate(x, y); part(c, 'head'); c.scale(K, K); face(c, f, Math.max(-1, Math.min(1, (looks.x - x) / 150)), Math.max(-1, Math.min(1, (looks.y - y) / 110)), t); c.restore();
}
/** her hand behind what it holds */
export const drawHand = (c: C, x: number, y: number, m: number) => put(c, 'hand', x - m * 7, y - 9, m, 0.95, m * 1.5);
export function thread(c: C, x: number, y0: number, y1: number) { c.strokeStyle = 'rgba(250,246,255,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); }
/** the red light round the stone on her collar, painted once */
let RUBY: HTMLCanvasElement | null = null;
function ruby(c: C, r: number, a: number) {
  if (typeof document === 'undefined' || a <= 0.01) return; if (!RUBY) { RUBY = document.createElement('canvas'); RUBY.width = RUBY.height = 64; const q = RUBY.getContext('2d'); if (!q) return; const g = q.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,72,56,1)'); g.addColorStop(0.3, 'rgba(255,72,56,.52)'); g.addColorStop(0.65, 'rgba(255,72,56,.14)'); g.addColorStop(1, 'rgba(255,72,56,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); }
  const was = c.globalAlpha; c.globalAlpha = was * Math.min(1, a); c.drawImage(RUBY, -r, -r, 2 * r, 2 * r); c.globalAlpha = was;
}
/** a soft shadow, painted once and then only laid down (PERFORMANCE-RULES §8) */
let SHADE: HTMLCanvasElement | null = null;
export function shade(c: C, x: number, y: number, r: number, a: number, flat = 0.75) {
  if (typeof document === 'undefined') return; if (!SHADE) { SHADE = document.createElement('canvas'); SHADE.width = SHADE.height = 64; const q = SHADE.getContext('2d'); if (!q) return; const g = q.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(34,18,48,1)'); g.addColorStop(0.55, 'rgba(34,18,48,.55)'); g.addColorStop(1, 'rgba(34,18,48,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); }
  const was = c.globalAlpha; c.globalAlpha = was * a; c.drawImage(SHADE, x - r, y - r * flat, 2 * r, 2 * r * flat); c.globalAlpha = was;
}
/** one of her tables from x0 to x1, its top at y: bare wood to run on, her lace at both ends. `stir`: a cup is on its way to that end; `low`: it stands on the floor */
export function drawTable(c: C, x0: number, x1: number, y: number, low: boolean, stir: ReadonlyArray<-1 | 1>, t: number) {
  for (const x of [x0 + 30, x1 - 30]) { /* (the lowest stands: on two round feet, each with its shadow) */ if (low) shade(c, x, y + 48, 20, 0.6, 0.28); put(c, low ? 'foot' : 'post', x, y + 12); if (low) { c.strokeStyle = '#2c1816'; c.lineWidth = 1.6; dot(c, '#6b3d28', x, y + 46.5, 8.5, 4); c.stroke(); dot(c, '#9a6242', x - 1.5, y + 45.3, 5, 1.4); } }
  c.save(); c.translate(x0, y); part(c, 'board', (x1 - x0) / 380, 1); c.restore();
  for (const e of [-1, 1] as const) { const on = stir.includes(e), x = e < 0 ? x0 + 41 : x1 - 41; c.save(); c.translate(x, y); if (on) { c.rotate(0.035 * Math.sin(t * 13)); c.scale(1 + 0.03 * Math.sin(t * 9), 1 + 0.07 * Math.sin(t * 9 + 1)); } part(c, 'lace', 1, 0.82); if (on) { c.strokeStyle = `rgba(255,236,170,${(0.55 + 0.35 * Math.sin(t * 9)).toFixed(2)})`; c.lineWidth = 3; oval(c, 0, 8, 42, 11); c.stroke(); } c.restore(); }
}
