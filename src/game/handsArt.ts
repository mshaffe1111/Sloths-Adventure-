/**
 * handsArt — HIS TWO HANDS on the wall, drawn (hands.ts, ENG-W6LEAF). Every picture is a NAMED STAND-IN (HANDS_FRAMES) at its true size against Pokey
 * (89 px) through the ONE lookup `pic`: a painted frame of the same name drops in there. His faces are Matt's own portraits (heroSprite.ts). Baked once as
 * the stage starts and stamped: no gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2).
 * The left hand is amber and the right hand is green everywhere: on the glass, on its own holds, round its own wrist.
 */
import { heroFace } from './heroSprite.ts';
import type { Hand, HandsWall, Side } from './hands.ts';
import { HANDS } from './hands.ts';

export const HANDS_FRAMES = {
  rock: { w: 256, h: 256, n: 1, what: 'the wall: gray rock, worn, repeating both ways' },
  lip: { w: 256, h: 40, n: 1, what: 'the edge of a ledge, grass hanging over it' },
  hold: { w: 58, h: 40, n: 3, what: 'a hold: a knob of paler rock with a lit top; the lip on top of the wall, worn by hands; a wet one: dark, blue and shining, water running off it' },
  drop: { w: 8, h: 13, n: 1, what: 'a drop of water, falling off a wet hold' },
  far: { w: 92, h: 92, n: 2, what: 'the ring round a hold just too far for that hand as he hangs: broken, amber and green' },
  glow: { w: 92, h: 92, n: 2, what: 'the ring round a hold that hand can have now: amber for the left, green for the right' },
  body: { w: 78, h: 96, n: 1, what: 'Pokey from in front without arms or head: belly, strap, bag, feet drawn up against the wall' },
  head: { w: 74, h: 74, n: 4, what: 'his head: looking at the hand that is out; eyes squeezed shut; oh no; pleased' },
  arm: { w: 26, h: 74, n: 2, what: 'an arm in two pieces, each hung from its top: from the shoulder to the elbow; from the elbow to the wrist, bandaged' },
  paw: { w: 40, h: 40, n: 4, what: 'his hand: shut on a hold, wrist tied amber; open and feeling, amber; the same two, green' },
  pad: { w: 132, h: 132, n: 4, what: 'the thumb\'s place on the glass: up, a thin ring and a paw in it, amber; down, filled; the same two, green' },
  thumb: { w: 74, h: 132, n: 1, what: 'a thumb, pale, to show how: comes up from below' },
  close: { w: 200, h: 200, n: 1, what: 'the ring that shuts on both his hands while the thunder comes' },
  dust: { w: 20, h: 14, n: 1, what: 'a puff of grit as he takes hold' },
} as const;
export type HandsFrame = keyof typeof HANDS_FRAMES;
type G = CanvasRenderingContext2D;
const DENSITY = 2, INK = '#37221a', FUR = '#b97a43', FUR_D = '#8b5230', FUR_L = '#d29a5c', CREAM = '#f3dcae', BAND = '#ecdcbc';
export const HAND_COL = ['#ffb545', '#8fe070'] as const;
const baked = new Map<string, HTMLCanvasElement>();
/** THE ONE LOOKUP. Null while a sheet it is made from is not in yet */
export function pic(name: HandsFrame, i = 0): HTMLCanvasElement | null {
  const key = `${name}${i}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = HANDS_FRAMES[name], c = document.createElement('canvas'), d = DENSITY;
  c.width = f.w * d; c.height = f.h * d;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(d, d);
  if (PAINT[name](g, f.w, f.h, i) === false) return null;
  baked.set(key, c);
  return c;
}
export function warmHands(): void { for (const [n, f] of Object.entries(HANDS_FRAMES) as Array<[HandsFrame, { n: number }]>) for (let i = 0; i < f.n; i++) pic(n, i); }
export const paintHands = (n: HandsFrame, i: number, g: G): void => { PAINT[n](g, HANDS_FRAMES[n].w, HANDS_FRAMES[n].h, i); };

const shape = (g: G, col: string | CanvasGradient, path: () => void, lw = 2.4, ink = INK) => { g.beginPath(); path(); g.closePath(); g.fillStyle = col; g.fill(); if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
const seeded = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const FACES = ['face_happy', 'face_calm_closed', 'face_surprised', 'face_laugh'] as const;
const PAINT: Record<HandsFrame, (g: G, w: number, h: number, i: number) => void | false> = {
  rock(g, w, h) {
    const r = seeded(31);
    g.fillStyle = '#565e63'; g.fillRect(0, 0, w, h);
    // (slabs, each drawn again a width and a height off, so it repeats with no seam)
    for (let k = 0; k < 26; k++) {
      const x = r() * w, y = r() * h, a = 34 + r() * 46, b = 16 + r() * 24, tilt = (r() - 0.5) * 0.5, c = ['#5e676c', '#4f575c', '#646d72', '#596166'][k % 4];
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(x + dx, y + dy); g.rotate(tilt); shape(g, c, () => { g.moveTo(-a, b * 0.3); g.lineTo(-a * 0.7, -b * 0.8); g.lineTo(a * 0.5, -b); g.lineTo(a, -b * 0.1); g.lineTo(a * 0.6, b * 0.9); g.lineTo(-a * 0.6, b); }, 1.6, '#424a4f'); g.restore(); }
    }
    g.strokeStyle = 'rgba(200, 214, 220, 0.12)'; g.lineWidth = 2;
    for (let k = 0; k < 16; k++) { const x = 14 + r() * (w - 60), y = 14 + r() * (h - 30); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 + r() * 20, y + (r() - 0.5) * 8); g.stroke(); }
  },
  lip(g, w, h) {
    shape(g, '#788187', () => { g.rect(-4, 8, w + 8, h - 14); }, 2.4, '#30373b');
    g.fillStyle = '#5d7a4c'; g.fillRect(0, 3, w, 11);
    for (let x = 0; x < w; x += 8) shape(g, x % 16 ? '#6d8d57' : '#5d7a4c', () => { g.moveTo(x, 8); g.lineTo(x + 10, 8); g.lineTo(x + 5 + ((x * 7) % 5), 17 + ((x * 13) % 9)); }, 0);
  },
  hold(g, w, h, i) {
    const m = w / 2;
    shape(g, ['#8d989e', '#b8a98e', '#3f5f78'][i], () => { g.moveTo(m - 24, h * 0.52); g.quadraticCurveTo(m - 24, 8, m - 6, 7); g.quadraticCurveTo(m + 22, 5, m + 24, h * 0.5); g.quadraticCurveTo(m + 14, h - 5, m, h - 5); g.quadraticCurveTo(m - 18, h - 6, m - 24, h * 0.52); }, 2.8, '#2c3337');
    shape(g, ['#c3ced3', '#e6d9bd', '#7fb6d8'][i], () => { g.moveTo(m - 19, h * 0.42); g.quadraticCurveTo(m - 18, 10, m - 4, 10); g.quadraticCurveTo(m + 17, 9, m + 19, h * 0.38); g.quadraticCurveTo(m, h * 0.24, m - 19, h * 0.42); }, 0);
    if (i === 2) { g.strokeStyle = '#e8f8ff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(m - 13, 14); g.quadraticCurveTo(m - 6, 10, m + 3, 11); g.stroke(); for (const [x, l] of [[-14, 8], [-3, 12], [10, 7]] as const) shape(g, '#8fd0f0', () => { g.moveTo(m + x - 3, h - 10); g.lineTo(m + x + 3, h - 10); g.lineTo(m + x + 2, h - 10 + l * 0.7); g.quadraticCurveTo(m + x, h - 9 + l, m + x - 2, h - 10 + l * 0.7); }, 1.2, '#24475e'); }
  },
  drop(g, w, h) { shape(g, '#a9def8', () => { g.moveTo(w / 2, 1); g.quadraticCurveTo(w, h * 0.6, w / 2, h - 1); g.quadraticCurveTo(0, h * 0.6, w / 2, 1); }, 1.2, '#24475e'); },
  far(g, w, h, i) { g.strokeStyle = 'rgba(16, 22, 26, 0.5)'; g.lineWidth = 6; g.setLineDash([9, 10]); g.beginPath(); g.arc(w / 2, h / 2, 31, 0, 7); g.stroke(); g.strokeStyle = HAND_COL[i]; g.lineWidth = 3.4; g.stroke(); g.setLineDash([]); },
  glow(g, w, h, i) { const m = w / 2, s = g.createRadialGradient(m, m, 20, m, m, m); s.addColorStop(0, `${HAND_COL[i]}00`); s.addColorStop(0.42, `${HAND_COL[i]}b0`); s.addColorStop(1, `${HAND_COL[i]}00`); g.fillStyle = s; g.fillRect(0, 0, w, h); g.strokeStyle = HAND_COL[i]; g.lineWidth = 3; g.beginPath(); g.arc(m, m, 30, 0, 7); g.stroke(); },
  body(g, w, h) {
    const m = w / 2;
    // (his legs first, knees out, soles on the wall)
    for (const d of [-1, 1]) {
      shape(g, FUR_D, () => { g.moveTo(m + d * 8, 58); g.quadraticCurveTo(m + d * 36, 54, m + d * 32, 74); g.quadraticCurveTo(m + d * 30, 88, m + d * 20, 90); g.lineTo(m + d * 9, 88); g.quadraticCurveTo(m + d * 14, 74, m + d * 4, 70); });
      for (const t of [-5, 0, 5]) shape(g, CREAM, () => { g.ellipse(m + d * 17 + t, 91, 2.5, 4, 0, 0, 7); }, 1.2);
    }
    shape(g, FUR, () => { g.moveTo(m - 20, 6); g.quadraticCurveTo(m, 0, m + 20, 6); g.quadraticCurveTo(m + 32, 36, m + 24, 62); g.quadraticCurveTo(m, 80, m - 24, 62); g.quadraticCurveTo(m - 32, 36, m - 20, 6); });
    shape(g, FUR_L, () => { g.moveTo(m - 20, 14); g.quadraticCurveTo(m - 28, 36, m - 21, 56); g.quadraticCurveTo(m - 22, 34, m - 14, 14); }, 0);
    shape(g, CREAM, () => { g.ellipse(m + 2, 44, 15, 24, 0, 0, 7); }, 0);
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(m + 18, 10); g.quadraticCurveTo(m + 2, 36, m - 23, 54); g.stroke(); g.strokeStyle = '#7b4524'; g.lineWidth = 4.2; g.stroke();
    shape(g, '#7b4524', () => { g.moveTo(m - 33, 50); g.lineTo(m - 13, 48); g.lineTo(m - 12, 64); g.quadraticCurveTo(m - 22, 70, m - 32, 65); }, 2.2);
    shape(g, '#93572f', () => { g.moveTo(m - 33, 50); g.lineTo(m - 13, 48); g.quadraticCurveTo(m - 20, 60, m - 32, 57); }, 1.4);
  },
  head(g, w, h, i) {
    g.save(); g.beginPath(); g.ellipse(w / 2, h * 0.49, w * 0.45, h * 0.455, 0, 0, 7); g.clip();
    const ok = heroFace(g, FACES[i], -w * 0.1, -h * 0.04, w * 1.2);
    g.restore();
    if (!ok) return false;
  },
  arm(g, w, h, i) {
    const m = w / 2;
    if (!i) { shape(g, FUR, () => { g.moveTo(m - 9.5, 8); g.quadraticCurveTo(m, -3, m + 9.5, 8); g.lineTo(m + 8, h - 8); g.quadraticCurveTo(m, h + 2, m - 8, h - 8); }); shape(g, FUR_L, () => { g.moveTo(m - 6, 10); g.lineTo(m - 2, 9); g.lineTo(m - 2, h - 12); g.lineTo(m - 5, h - 12); }, 0); return; }
    shape(g, FUR, () => { g.moveTo(m - 8, 8); g.quadraticCurveTo(m, -2, m + 8, 8); g.lineTo(m + 7.5, h - 6); g.quadraticCurveTo(m, h, m - 7.5, h - 6); });
    // (the bandage Matt draws him with)
    shape(g, BAND, () => { g.moveTo(m - 8.6, 30); g.lineTo(m + 8.6, 27); g.lineTo(m + 8.4, h - 9); g.lineTo(m - 8.4, h - 8); }, 2);
    g.strokeStyle = '#a58a66'; g.lineWidth = 1.5; for (const y of [37, 44, 51, 58]) { g.beginPath(); g.moveTo(m - 7.5, y + 2); g.lineTo(m + 7.5, y - 2); g.stroke(); }
  },
  paw(g, w, h, i) {
    const m = w / 2, open = i % 2 === 1, col = HAND_COL[i >> 1];
    if (open) {
      for (const [dx, a] of [[-9, -0.35], [0, 0], [9, 0.35]] as const) { g.save(); g.translate(m + dx, 16); g.rotate(a); shape(g, CREAM, () => { g.moveTo(-3.4, 0); g.quadraticCurveTo(-3, -14, 1.5, -15); g.quadraticCurveTo(4, -8, 3.4, 0); }, 1.8); g.restore(); }
      shape(g, FUR_D, () => { g.ellipse(m, 23, 12.5, 10.5, 0, 0, 7); });
    } else {
      shape(g, FUR_D, () => { g.ellipse(m, 20, 14, 11.5, 0, 0, 7); });
      // (his claws, down over the hold)
      for (const dx of [-8.5, 0, 8.5]) shape(g, CREAM, () => { g.moveTo(m + dx - 3.6, 17); g.quadraticCurveTo(m + dx - 4, 31, m + dx + 1, 33); g.quadraticCurveTo(m + dx + 5, 28, m + dx + 3.6, 16); }, 1.8);
    }
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 7.5; g.beginPath(); g.moveTo(m - 9, h - 6); g.lineTo(m + 9, h - 6); g.stroke(); g.strokeStyle = col; g.lineWidth = 4.4; g.stroke();
  },
  pad(g, w, h, i) {
    const m = w / 2, down = i % 2 === 1, col = HAND_COL[i >> 1];
    if (down) { const s = g.createRadialGradient(m, m, 10, m, m, 56); s.addColorStop(0, `${col}aa`); s.addColorStop(0.8, `${col}66`); s.addColorStop(1, `${col}22`); g.fillStyle = s; g.beginPath(); g.arc(m, m, 56, 0, 7); g.fill(); }
    else { g.fillStyle = 'rgba(16, 24, 28, 0.34)'; g.beginPath(); g.arc(m, m, 50, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(16, 22, 26, 0.55)'; g.lineWidth = down ? 9 : 7; g.beginPath(); g.arc(m, m, down ? 55 : 50, 0, 7); g.stroke();
    g.strokeStyle = col; g.lineWidth = down ? 5.5 : 3.6; if (!down) g.setLineDash([13, 9]); g.stroke(); g.setLineDash([]);
    // (his paw in it: a pad and three claws; down, shut)
    g.globalAlpha = down ? 1 : 0.85;
    shape(g, col, () => { g.ellipse(m, m + 8, 16, 13, 0, 0, 7); }, 2.4, 'rgba(24, 26, 24, 0.7)');
    for (const [dx, a] of [[-13, -0.4], [0, 0], [13, 0.4]] as const) { g.save(); g.translate(m + dx, m - 4); g.rotate(a); shape(g, '#fff6df', () => { const L = down ? 11 : 20; g.moveTo(-4.4, 2); g.quadraticCurveTo(-4, -L, 1, -L); g.quadraticCurveTo(5, -L * 0.5, 4.4, 2); }, 2, 'rgba(24, 26, 24, 0.7)'); g.restore(); }
  },
  thumb(g, w, h) {
    const m = w / 2, s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(255, 250, 240, 0.92)'); s.addColorStop(0.6, 'rgba(255, 250, 240, 0.7)'); s.addColorStop(1, 'rgba(255, 250, 240, 0)');
    g.beginPath(); g.moveTo(m - 24, h); g.lineTo(m - 24, 32); g.quadraticCurveTo(m - 24, 4, m, 4); g.quadraticCurveTo(m + 24, 4, m + 24, 32); g.lineTo(m + 24, h); g.closePath(); g.fillStyle = s; g.fill();
    g.strokeStyle = 'rgba(40, 36, 30, 0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(m - 24, h * 0.7); g.lineTo(m - 24, 32); g.quadraticCurveTo(m - 24, 4, m, 4); g.quadraticCurveTo(m + 24, 4, m + 24, 32); g.lineTo(m + 24, h * 0.7); g.stroke();
    g.beginPath(); g.moveTo(m - 14, 30); g.quadraticCurveTo(m - 13, 11, m, 11); g.quadraticCurveTo(m + 13, 11, m + 14, 30); g.stroke();
  },
  close(g, w) { const m = w / 2; g.strokeStyle = 'rgba(20, 26, 40, 0.5)'; g.lineWidth = 12; g.beginPath(); g.arc(m, m, 88, 0, 7); g.stroke(); g.strokeStyle = '#f4f8ff'; g.lineWidth = 7; g.stroke(); },
  dust(g, w, h) { g.fillStyle = 'rgba(214, 220, 222, 0.8)'; for (const [x, y, q] of [[6, 8, 4.5], [12, 6, 5], [15, 9, 3.6]] as const) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } void w; void h; },
};
/** a picture, its middle at (x, y) */
export function put(ctx: G, name: HandsFrame, i: number, x: number, y: number, k = 1, a = 1): void {
  const c = pic(name, i), f = HANDS_FRAMES[name];
  if (!c || a <= 0.01) return;
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * a; ctx.drawImage(c, x - (f.w * k) / 2, y - (f.h * k) / 2, f.w * k, f.h * k); ctx.globalAlpha = was;
}
/** the wall behind him, between these x's, from `top` to `foot`; and the ledges on it */
export function drawWall(ctx: G, x0: number, x1: number, top: number, foot: number, vy0: number, vy1: number, ledges: readonly number[]): void {
  const c = pic('rock'), f = HANDS_FRAMES.rock;
  if (!c) return;
  const d = c.width / f.w;
  for (let y = Math.max(top, Math.floor(vy0 / f.h) * f.h); y < Math.min(foot, vy1);) {
    const ny = Math.min(foot, (Math.floor(y / f.h) + 1) * f.h), sy = y - Math.floor(y / f.h) * f.h;
    for (let x = x0; x < x1;) { const nx = Math.min(x1, (Math.floor(x / f.w) + 1) * f.w), sx = x - Math.floor(x / f.w) * f.w; ctx.drawImage(c, sx * d, sy * d, (nx - x) * d, (ny - y) * d, x, y, nx - x, ny - y); x = nx; }
    y = ny;
  }
  const l = pic('lip');
  if (l) for (const y of [...ledges, top]) if (y > vy0 - 40 && y < vy1 + 40) for (let x = x0; x < x1; x += 256) { const n = Math.min(256, x1 - x); ctx.drawImage(l, 0, 0, n * DENSITY, l.height, x, y - 10, n, 40); }
}
/** one arm, from his shoulder to his hand, its elbow out to the side and down: two pieces, stretched a little when it must reach */
function drawArm(ctx: G, sx: number, sy: number, hx: number, hy: number, side: Side): void {
  const up = pic('arm', 0), fore = pic('arm', 1), f = HANDS_FRAMES.arm;
  if (!up || !fore) return;
  const L = 62, dx = hx - sx, dy = hy - sy, d = Math.max(1, Math.hypot(dx, dy)), len = Math.max(L, d / 2 + 0.5), h = Math.sqrt(Math.max(0, len * len - (d * d) / 4)), out = side ? 1 : -1;
  // (the elbow: of the two places it could be, the one further out)
  let ex = (sx + hx) / 2 + (-dy / d) * h, ey = (sy + hy) / 2 + (dx / d) * h;
  const fx = (sx + hx) / 2 + (dy / d) * h, fy = (sy + hy) / 2 - (dx / d) * h;
  if ((fx - ex) * out > 0) { ex = fx; ey = fy; }
  const piece = (c: HTMLCanvasElement, x0: number, y0: number, x1: number, y1: number) => { const n = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(x0 - x1, y1 - y0)); ctx.drawImage(c, -f.w / 2, -6, f.w, n + 12); ctx.restore(); };
  piece(up, sx, sy, ex, ey);
  piece(fore, ex, ey, hx, hy + 8);
}
/** him on the wall: legs and belly, his arms to wherever his hands are, his head turned to the hand that is out */
export function drawPokeyOn(ctx: G, w: HandsWall, t: number): boolean {
  const body = pic('body'), fb = HANDS_FRAMES.body;
  if (!body || !pic('head', 0)) return false;
  const [l, r] = w.hands, out = l.does === 'out' || l.does === 'go' ? 0 : r.does === 'out' || r.does === 'go' ? 1 : -1, tilt = Math.max(-0.3, Math.min(0.3, -w.vx * 0.0011)), squeeze = !Number.isNaN(w.flash) || w.rolls || w.boomed < 0.3;
  const shaking = w.rolls ? Math.sin(t * 70) * 3 : 0, x = w.x + shaking, y = w.y;
  const arm = (h: Hand, s: Side) => drawArm(ctx, x + (s ? 1 : -1) * HANDS.shoulder.x, y + HANDS.shoulder.y, h.x, h.y, s);
  // (an arm hanging by his side is before his belly, one over his head behind his head)
  ctx.save(); ctx.translate(x, y - 24); ctx.rotate(tilt); ctx.drawImage(body, -fb.w / 2, -6, fb.w, fb.h - 4); ctx.restore();
  w.hands.forEach((h, i) => arm(h, i as Side));
  const face = w.state === 'falls' || w.state === 'slides' ? 2 : squeeze ? 1 : w.state === 'climbs' ? 3 : 0, look = face === 0 && out === 0 ? -1 : 1, fh = HANDS_FRAMES.head, head = pic('head', face);
  const nod = out >= 0 && face === 0 ? (out ? 0.16 : -0.16) : 0;
  if (head) { ctx.save(); ctx.translate(x + (out < 0 ? 0 : out ? 3 : -3), y - 44 + (squeeze ? 6 : 0)); ctx.rotate(tilt * 0.5 + nod); ctx.scale(look, 1); ctx.drawImage(head, -fh.w / 2, -fh.h / 2, fh.w, fh.h); ctx.restore(); }
  w.hands.forEach((h, i) => { const on = h.does === 'hold', k = on && h.took < 0.16 ? 1.28 - (h.took / 0.16) * 0.28 : 1; put(ctx, 'paw', i * 2 + (on || h.does === 'off' ? 0 : 1), h.x, h.y + (on ? 2 : 0), k); });
  return true;
}
