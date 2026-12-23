/**
 * sneezeArt — the great face and its sneeze (sneeze.ts, ENG-W6LEAF): NAMED STAND-INS in the gray of World 7's faces, each baked once and stamped, through the
 * ONE lookup `nosePic` (a painted frame of the same name drops in there). The face is on the wall behind him; the nose stands out of it, and he on that.
 */
import { NOSE, noseLook, type NoseRow, type NoseRun } from './sneeze.ts';
import { canvasLost } from './canvasLost.ts';
import { drawPaint, loadPaint, painted } from './paintSockets.ts';

type G = CanvasRenderingContext2D;
export const NOSE_FRAMES = {
  face: { w: 374, h: 274, what: 'the great face, no eyes, no nose: cheeks, chin, a mouth a little open' },
  nose: { w: 156, h: 172, what: 'the nose from its bridge down; its top edge is the ledge he stands on' },
  ledge: { w: 176, h: 44, what: 'the nose\'s top edge as the edge of a ledge: bright stone, moss hanging over it, a shadow under it' },
  brow: { w: 90, h: 22, what: 'one brow' },
  shut: { w: 76, h: 30, what: 'one eye shut: a line' }, tight: { w: 76, h: 40, what: 'one eye screwed up: an arrow, its point to the nose' }, half: { w: 76, h: 64, what: 'one eye half open' }, wide: { w: 76, h: 64, what: 'one eye wide open, no pupil' },
  pupil: { w: 26, h: 26, what: 'one pupil' }, nostril: { w: 40, h: 28, what: 'one nostril' },
  cold: { w: 22, h: 40, what: 'what hangs from one nostril of somebody with a cold' }, moss: { w: 150, h: 46, what: 'moss hanging over his brow and his cheeks' },
  jet: { w: 96, h: 320, what: 'the water of the sneeze: a pale column, torn at its top and its sides' }, drop: { w: 14, h: 18, what: 'a drop' },
} as const;
export type NoseFrame = keyof typeof NOSE_FRAMES;
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#92929a', NOSEC = '#aeaeb6', TOP = '#dcdce2', LIGHT = '#fffbe8', D = 1.5;
const baked = new Map<NoseFrame, HTMLCanvasElement>();
export function nosePic(name: NoseFrame): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had && !canvasLost(had, `sneeze ${name}`)) return had;
  if (typeof document === 'undefined') return null;
  const f = NOSE_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * D; c.height = f.h * D;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(D, D); g.lineJoin = g.lineCap = 'round';
  PAINT[name](g);
  baked.set(name, c);
  return c;
}
const eye = (g: G, half: boolean) => { g.fillStyle = INK; g.beginPath(); g.ellipse(38, 32, 34, 29, 0, 0, 7); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.ellipse(38, 32, 27, 22, 0, 0, 7); g.fill(); if (half) { g.fillStyle = BODY; g.fillRect(2, 0, 72, 30); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(5, 30); g.lineTo(71, 30); g.stroke(); } };
const PAINT: Record<NoseFrame, (g: G) => void> = {
  face(g) {
    g.beginPath(); g.roundRect(2, 2, 370, 270, 44); g.fillStyle = BODY; g.fill(); g.strokeStyle = EDGE; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#9d9da5'; for (const x of [70, 304]) { g.beginPath(); g.ellipse(x, 178, 44, 30, 0, 0, 7); g.fill(); }
    // (a mouth a little open: what runs down the wall runs out of it)
    g.fillStyle = INK; g.beginPath(); g.ellipse(187, 252, 62, 15, 0, 0, 7); g.fill();
  },
  nose(g) {
    g.beginPath(); g.moveTo(54, 4); g.lineTo(102, 4); g.lineTo(150, 124); g.quadraticCurveTo(154, 166, 116, 166); g.lineTo(40, 166); g.quadraticCurveTo(2, 166, 6, 124); g.closePath();
    g.fillStyle = NOSEC; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
    // (where he stands: the broad flat of it, the lightest thing in the face)
    g.fillStyle = TOP; g.beginPath(); g.roundRect(8, 127, 140, 9, 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  },
  ledge(g) {
    // (its shadow on the nose, then the moss, then the bright stone he stands on, a little wider than the nose: he looks for edges to stand on, and the nose's was a line in a face)
    g.fillStyle = 'rgba(38, 38, 43, 0.38)'; g.beginPath(); g.roundRect(14, 14, 148, 14, 6); g.fill();
    g.beginPath(); g.moveTo(4, 6); g.lineTo(172, 6);
    for (let i = 10; i >= 0; i--) { const x = 4 + i * 15.3, d = 11 + ((i * 5) % 7) * 1.1; g.quadraticCurveTo(x + 15, d + 4, x + 7.6, d + 5); g.quadraticCurveTo(x + 1, d + 4, x, 11); }
    g.closePath(); g.fillStyle = '#7d9a4e'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke();
    g.beginPath(); g.roundRect(2, 2, 172, 9, 4.5); g.fillStyle = '#f3f0d9'; g.fill(); g.stroke();
  },
  brow(g) { g.fillStyle = EDGE; g.beginPath(); g.roundRect(2, 4, 86, 13, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); },
  shut(g) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(8, 9); g.quadraticCurveTo(38, 27, 68, 9); g.stroke(); },
  tight(g) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(12, 6); g.lineTo(62, 20); g.lineTo(12, 34); g.stroke(); },
  half: (g) => eye(g, true), wide: (g) => eye(g, false),
  pupil(g) { g.fillStyle = INK; g.beginPath(); g.arc(13, 13, 11, 0, 7); g.fill(); },
  nostril(g) { g.fillStyle = INK; g.beginPath(); g.ellipse(20, 14, 18, 12, 0, 0, 7); g.fill(); },
  cold(g) { g.beginPath(); g.moveTo(7, 0); g.lineTo(15, 0); g.quadraticCurveTo(14, 16, 19, 27); g.quadraticCurveTo(20, 38, 11, 38); g.quadraticCurveTo(2, 38, 3, 27); g.quadraticCurveTo(8, 16, 7, 0); g.closePath(); g.fillStyle = '#9fd0a6'; g.fill(); g.strokeStyle = '#3f6b57'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#eefaf0'; g.beginPath(); g.ellipse(8, 28, 2, 4, 0, 0, 7); g.fill(); },
  moss(g) { g.beginPath(); g.moveTo(2, 4); g.quadraticCurveTo(75, -4, 148, 4); for (let i = 7; i >= 0; i--) { const x = 2 + i * 18.2; g.quadraticCurveTo(x + 16, 16 + ((i * 7) % 5) * 7, x + 9, 14 + ((i * 7) % 5) * 7); g.quadraticCurveTo(x + 3, 16 + ((i * 3) % 4) * 3, x, 10); } g.closePath(); g.fillStyle = '#6f8a45'; g.fill(); g.strokeStyle = '#3b4a26'; g.lineWidth = 2.5; g.stroke(); },
  jet(g) {
    g.beginPath(); g.moveTo(20, 320);
    for (let y = 300; y > 30; y -= 30) g.quadraticCurveTo((y / 30) % 2 ? 4 : 16, y + 12, 12 + ((y / 30) % 2) * 7, y);
    g.quadraticCurveTo(10, 8, 30, 14); g.quadraticCurveTo(40, -6, 52, 10); g.quadraticCurveTo(76, -2, 82, 24);
    for (let y = 40; y < 320; y += 30) g.quadraticCurveTo((y / 30) % 2 ? 80 : 94, y + 14, 80 + ((y / 30) % 2) * 5, y + 30);
    g.lineTo(76, 320); g.closePath(); g.fillStyle = '#bfe3cb'; g.fill(); g.strokeStyle = '#3f6b57'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#eefaf0'; for (const [x, y, h] of [[34, 40, 250], [56, 70, 220], [68, 30, 120]] as const) { g.beginPath(); g.roundRect(x, y, 6, h, 3); g.fill(); }
  },
  drop(g) { g.beginPath(); g.moveTo(7, 1); g.quadraticCurveTo(14, 11, 7, 17); g.quadraticCurveTo(0, 11, 7, 1); g.fillStyle = '#cdeed6'; g.fill(); g.strokeStyle = '#3f6b57'; g.lineWidth = 1.6; g.stroke(); },
};
export function warmNose(): void { loadPaint('nose'); loadPaint('noseSmall'); for (const n of Object.keys(NOSE_FRAMES) as NoseFrame[]) nosePic(n); }

const put = (ctx: G, n: NoseFrame, x: number, y: number, k = 1, h = k) => { const p = nosePic(n), f = NOSE_FRAMES[n]; if (p) ctx.drawImage(p, x - (f.w * Math.abs(k)) / 2, y - (f.h * h) / 2, f.w * k, f.h * h); };
/** which of its four paintings: asleep, just woken, drawing its breath, the sneeze */
export const paintOf = (r: NoseRun): 'noseface' | 'noseopen' | 'nosebreath' | 'nosesneeze' => { const q = noseLook(r); return r.phase === 'rest' ? 'noseface' : r.phase === 'puff' || q.tickle > 0.6 ? 'nosesneeze' : r.t < r.breath * 0.4 ? 'noseopen' : 'nosebreath'; };
function drip(ctx: G, l: NoseRow, r: NoseRun, x: number): void {
  const c = nosePic('cold'), look = noseLook(r), long = r.phase === 'puff' ? 0 : r.phase === 'breath' ? 1 - 0.75 * look.swell : 0.85 + 0.15 * Math.sin(r.t * 1.7);
  if (c && long > 0) ctx.drawImage(c, x + 34 * ((l.w ?? NOSE.w) / NOSE.w) - 11, l.y + 28, 22, 40 * long);
}
/** the face and its nose, looking at him */
export function drawNose(ctx: G, l: NoseRow, r: NoseRun, him: { x: number; y: number }): void {
  // (THE PAINT, when it is in: one of its four pictures, swelling a little about the nose's tip, which stays where he stands; the drop is the engine's)
  const set = l.small ? 'noseSmall' : 'nose';
  if (painted(set)) { const q = noseLook(r); if (drawPaint(ctx, set, paintOf(r) + (l.small ? 'small' : ''), l.x + q.tickle * 2.4 * Math.sin(r.t * 70), l.y, 1 + 0.025 * q.swell, 1 + 0.02 * q.swell)) { drip(ctx, l, r, l.x); return; } }
  const look = noseLook(r), k = l.small ?? 1, shake = look.tickle * 2.4 * Math.sin(r.t * 70), x = l.x + shake, eyeY = l.y - 98 - 6 * look.swell;
  put(ctx, 'face', l.x, l.y - NOSE.face.top + NOSE.face.h / 2, k, 1);
  for (const s of [-1, 1]) {
    const ex = x + s * 104 * k, name: NoseFrame = look.tickle > 0.35 || look.jet > 0 && look.wet > 0.4 ? 'tight' : look.open > 0.75 ? 'wide' : look.open > 0.02 ? 'half' : 'shut', f = NOSE_FRAMES[name], p = nosePic(name);
    if (p) { ctx.save(); ctx.translate(ex, eyeY); ctx.scale(-s * k, 1); ctx.drawImage(p, -f.w / 2, -f.h / 2, f.w, f.h); ctx.restore(); }
    if (name === 'wide' || name === 'half') { const dx = him.x - ex, dy = him.y - eyeY, far = Math.max(1, Math.hypot(dx, dy)); put(ctx, 'pupil', ex + (dx / far) * 12 * k, eyeY + (name === 'half' ? 9 : (dy / far) * 8), k, name === 'half' ? 0.7 : 1); }
    put(ctx, 'brow', x + s * 100 * k, eyeY - 44 - 12 * look.swell + 16 * look.tickle, k, 1);
  }
  put(ctx, 'moss', l.x - 96 * k, l.y - NOSE.face.top + 26, k, 1); ctx.save(); ctx.translate(l.x + 104 * k, l.y - NOSE.face.top + 22); ctx.scale(-1, 1); put(ctx, 'moss', 0, 0, 0.92 * k, 0.72); ctx.restore();
  const w = (l.w ?? NOSE.w) / NOSE.w, p = nosePic('nose'), wide = 1 + 0.05 * look.swell;
  if (p) ctx.drawImage(p, x - 78 * w * wide, l.y - 127, 156 * w * wide, 172);
  put(ctx, 'ledge', x, l.y - 2 + NOSE_FRAMES.ledge.h / 2, w * wide, 1);
  // (it hangs from one nostril, is sniffed up a little with every breath of its sleep, and goes with the sneeze)
  drip(ctx, l, r, x);
  for (const s of [-1, 1]) put(ctx, 'nostril', x + s * 34 * w, l.y + 24, 0.72 + 0.42 * look.swell, 0.7 + 0.5 * look.swell);
}
/** the sneeze: its water up from the nostrils, and what falls from it */
export function drawSneeze(ctx: G, l: NoseRow, r: NoseRun): void {
  const look = noseLook(r), p = nosePic('jet');
  if (look.jet <= 0 || look.wet <= 0 || !p) return;
  const tall = l.rise * look.jet, was = ctx.globalAlpha;
  ctx.globalAlpha = was * Math.min(1, look.wet * 1.4) * 0.85;
  ctx.drawImage(p, l.x - 40 - 6 * (1 - look.wet), l.y + 14 - tall, 80 + 12 * (1 - look.wet), tall);
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, u = r.t / NOSE.puff; put(ctx, 'drop', l.x + s * (30 + (26 + i * 13) * u), l.y - 20 - tall * (0.2 + 0.1 * i) - 60 * u + 220 * u * u, 1.1 - 0.08 * i); }
  ctx.globalAlpha = was;
}
