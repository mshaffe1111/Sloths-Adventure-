/**
 * greatBirdArt — the great stone bird, a NAMED STAND-IN in the grays of ART-W6's small one (stoneBirdArt.ts), seen from the front, he hanging from the bar in its feet (greatBird.ts,
 * ENG-W6LEAF). Each part is baked once and stamped, through the ONE lookup `greatPic`: a painted part of the same name and size drops in there.
 */
import { GREAT, type BirdUp } from './greatBird.ts';
import { canvasLost } from './canvasLost.ts';

type G = CanvasRenderingContext2D;
/** `x`, `y`: the point of the part that lies on its place in the bird (px of the world) */
export const GREAT_FRAMES = {
  bar: { w: 140, h: 30, x: 70, y: 5, what: 'the bar of old stone in its feet; he hangs from it' },
  body: { w: 200, h: 176, x: 100, y: 176, what: 'its body from the front: a round stone breast, rows of cut feathers, moss on its shoulders' },
  leg: { w: 40, h: 152, x: 20, y: 40, what: 'one leg, its thigh up into the body, and its toes round the bar' },
post: { w: 52, h: 150, x: 26, y: 0, what: 'one post of the gate it sleeps on, from under the bar down to the floor' },
  cap: { w: 60, h: 24, x: 30, y: 24, what: 'what the bar rests on, on top of each post' },
  head: { w: 132, h: 120, x: 66, y: 112, what: 'its head from the front, a cut crest, a beak; no eyes' },
  shut: { w: 34, h: 20, x: 17, y: 10, what: 'one eye shut' }, open: { w: 34, h: 34, x: 17, y: 17, what: 'one eye open' },
  wing: { w: 190, h: 150, x: 12, y: 34, what: 'one wing thrown open to the right, its shoulder at the left: five stone feathers' },
  fold: { w: 60, h: 150, x: 16, y: 12, what: 'one wing folded at its side' },
} as const;
export type GreatFrame = keyof typeof GREAT_FRAMES;
const INK = '#17191a', BASE = '#969a92', DARK = '#6b706d', LIGHT = '#bfc2b6', WING = '#a3a79d', BEAK = '#c29a52', FOOT = '#b08a48', MOSS = '#7f9a35', MOSS_LIT = '#adc255', D = 2;
const baked = new Map<GreatFrame, HTMLCanvasElement>();
export function greatPic(name: GreatFrame): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had && !canvasLost(had, `great bird ${name}`)) return had;
  if (typeof document === 'undefined') return null;
  const f = GREAT_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * D; c.height = f.h * D;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(D, D); g.lineJoin = g.lineCap = 'round';
  PAINT[name](g);
  baked.set(name, c);
  return c;
}
/** a carved shape: its colour, light from above and shade below laid inside it, then its ink */
function carved(g: G, path: () => void, base: string, lit: () => void, ink = 4) { g.beginPath(); path(); g.fillStyle = base; g.fill(); g.save(); g.clip(); lit(); g.restore(); g.beginPath(); path(); g.strokeStyle = INK; g.lineWidth = ink; g.stroke(); }
const blob = (g: G, x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const moss = (g: G, x: number, y: number, w: number) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 16, x + w, y); for (let i = 5; i >= 0; i--) g.quadraticCurveTo(x + (w * (i + 0.7)) / 6, y + 14 + ((i * 5) % 3) * 5, x + (w * i) / 6, y + 4); g.closePath(); g.fillStyle = MOSS; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); g.fillStyle = MOSS_LIT; g.beginPath(); g.ellipse(x + w / 2, y - 3, w * 0.36, 3, 0, 0, 7); g.fill(); };
const PAINT: Record<GreatFrame, (g: G) => void> = {
  bar(g) { carved(g, () => g.roundRect(3, 5, 134, 20, 5), '#8b8f87', () => { g.fillStyle = '#dfe0d2'; g.fillRect(0, 5, 140, 6); g.fillStyle = DARK; g.fillRect(0, 19, 140, 10); }, 3); g.strokeStyle = INK; g.lineWidth = 1.6; for (const x of [42, 56, 70, 84, 98]) { g.beginPath(); g.moveTo(x - 5, 19); g.lineTo(x, 13); g.lineTo(x + 5, 19); g.stroke(); } },
  body(g) {
    carved(g, () => { g.moveTo(100, 6); g.bezierCurveTo(166, 6, 194, 60, 186, 112); g.bezierCurveTo(180, 154, 140, 172, 100, 172); g.bezierCurveTo(60, 172, 20, 154, 14, 112); g.bezierCurveTo(6, 60, 34, 6, 100, 6); g.closePath(); }, BASE, () => {
      blob(g, 100, 188, 96, 44, DARK); blob(g, 100, 6, 70, 22, LIGHT);
      g.strokeStyle = 'rgba(23, 25, 26, 0.72)'; g.lineWidth = 2.6;
      for (let r = 0; r < 5; r++) for (let i = 0; i < 5 + (r % 2); i++) { const x = 100 + (i - (4 + (r % 2)) / 2) * 25, y = 62 + r * 19; g.beginPath(); g.moveTo(x - 11, y); g.quadraticCurveTo(x, y + 15, x + 11, y); g.stroke(); }
    });
    moss(g, 20, 36, 52); moss(g, 128, 36, 52);
  },
  post(g) { carved(g, () => { g.moveTo(8, -4); g.lineTo(44, -4); g.lineTo(46, 154); g.lineTo(6, 154); g.closePath(); }, '#83877f', () => { g.fillStyle = LIGHT; g.fillRect(6, 0, 7, 150); g.fillStyle = DARK; g.fillRect(36, 0, 14, 150); }, 3.4); g.strokeStyle = INK; g.lineWidth = 2; for (const y of [36, 76, 114]) { g.beginPath(); g.moveTo(8, y); g.lineTo(24, y); g.moveTo(30, y); g.lineTo(44, y); g.stroke(); } g.beginPath(); g.moveTo(18, 64); g.lineTo(26, 48); g.lineTo(34, 64); g.closePath(); g.stroke(); moss(g, 9, 122, 26); },
  cap(g) { carved(g, () => g.roundRect(3, 3, 54, 18, 4), '#8b8f87', () => { g.fillStyle = LIGHT; g.fillRect(0, 0, 60, 7); }, 3); },
  leg(g) { g.translate(0, 40); carved(g, () => { g.moveTo(8, -38); g.lineTo(32, -38); g.lineTo(28, 10); g.lineTo(26, 84); g.lineTo(14, 84); g.closePath(); }, FOOT, () => { g.fillStyle = 'rgba(255, 240, 200, 0.35)'; g.fillRect(12, -40, 5, 130); }, 3); g.strokeStyle = INK; g.lineWidth = 1.8; for (const y of [24, 42, 60]) { g.beginPath(); g.moveTo(14, y); g.lineTo(26, y); g.stroke(); }
    for (const x of [4, 14, 24]) carved(g, () => g.roundRect(x, 82, 12, 28, 6), FOOT, () => { g.fillStyle = 'rgba(255, 240, 200, 0.35)'; g.fillRect(x, 82, 4, 28); }, 2.6); },
  head(g) {
    carved(g, () => { g.moveTo(20, 64); g.bezierCurveTo(18, 36, 34, 26, 40, 24); g.lineTo(34, 6); g.lineTo(54, 18); g.lineTo(66, 3); g.lineTo(78, 18); g.lineTo(98, 6); g.lineTo(92, 24); g.bezierCurveTo(98, 26, 114, 36, 112, 64); g.bezierCurveTo(112, 98, 92, 114, 66, 114); g.bezierCurveTo(40, 114, 20, 98, 20, 64); g.closePath(); }, BASE, () => { blob(g, 66, 122, 58, 24, DARK); blob(g, 66, 26, 40, 9, LIGHT); });
    carved(g, () => { g.moveTo(50, 66); g.quadraticCurveTo(66, 58, 82, 66); g.lineTo(66, 98); g.closePath(); }, BEAK, () => { g.fillStyle = 'rgba(60, 40, 10, 0.35)'; g.beginPath(); g.moveTo(66, 60); g.lineTo(90, 60); g.lineTo(66, 100); g.fill(); }, 3);
  },
  shut(g) { g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.moveTo(5, 6); g.quadraticCurveTo(17, 18, 29, 6); g.stroke(); },
  open(g) { blob(g, 17, 17, 15, 15, INK); blob(g, 17, 17, 11.6, 11.6, '#f4e3a4'); blob(g, 17, 18, 5.4, 6, INK); blob(g, 14.6, 14.6, 1.9, 1.9, '#ffffff'); },
  wing(g) {
    const tips = [[182, 16], [186, 46], [172, 74], [146, 98], [112, 114]] as const;
    carved(g, () => { g.moveTo(6, 28); g.quadraticCurveTo(80, -6, 182, 14); let i = 0; for (const [x, y] of tips) { g.lineTo(x, y); if (i < 4) g.lineTo(x - 26 + i * 2, y + 14 + i * 2); i++; } g.quadraticCurveTo(60, 110, 10, 62); g.closePath(); }, WING, () => { blob(g, 90, 6, 100, 16, LIGHT); g.fillStyle = DARK; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(70, 82, 120, 130); g.lineTo(0, 150); g.fill(); });
    g.strokeStyle = INK; g.lineWidth = 2.4; for (const [x, y] of [[158, 32], [160, 60], [142, 86], [116, 104]] as const) { g.beginPath(); g.moveTo(x, y); g.lineTo(44 + (x - 116) * 0.4, 36 + (y - 32) * 0.35); g.stroke(); }
    for (const x of [30, 50]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 8, 24); g.lineTo(x + 17, 38); g.closePath(); g.stroke(); }
  },
  fold(g) { carved(g, () => { g.moveTo(14, 6); g.quadraticCurveTo(50, 12, 54, 60); g.quadraticCurveTo(54, 112, 30, 146); g.lineTo(22, 128); g.lineTo(12, 134); g.lineTo(10, 108); g.quadraticCurveTo(0, 60, 14, 6); g.closePath(); }, WING, () => { blob(g, 30, 14, 26, 16, LIGHT); blob(g, 4, 120, 18, 60, DARK); }, 3.4); g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.moveTo(24, 50); g.lineTo(32, 34); g.lineTo(41, 50); g.closePath(); g.moveTo(24, 74); g.lineTo(26, 124); g.moveTo(38, 74); g.lineTo(36, 118); g.stroke(); },
};
export function warmGreatBird(): void { for (const n of Object.keys(GREAT_FRAMES) as GreatFrame[]) greatPic(n); }

const put = (ctx: G, n: GreatFrame, x: number, y: number, dir: 1 | -1 = 1, turn = 0, k = 1) => {
  const p = greatPic(n), f = GREAT_FRAMES[n];
  if (!p) return;
  if (dir === 1 && !turn && k === 1) { ctx.drawImage(p, x - f.x, y - f.y, f.w, f.h); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, k); if (turn) ctx.rotate(turn); ctx.drawImage(p, -f.x, -f.y, f.w, f.h); ctx.restore();
};
/** the gate it slept on, its foot on the floor at y */
export function drawGate(ctx: G, x: number, y: number): void {
  const h = GREAT.bar - GREAT.thin - 16, p = greatPic('post'), f = GREAT_FRAMES.post;
  for (const d of [-1, 1] as const) {
    if (p) ctx.drawImage(p, 0, 0, p.width, h * D, x + d * 88 - f.x, y - h, f.w, h);
    put(ctx, 'cap', x + d * 88, y - h + 4);
  }
}
/** the bird, its bar's top middle at (b.x, b.y); he hangs under it */
export function drawGreatBird(ctx: G, b: BirdUp, t: number): void {
  const flies = b.phase === 'fly' || b.phase === 'top', beat = Math.sin(t * Math.PI * 2 * 1.5) * b.beat, lift = b.open * 8 - (b.phase === 'breath' ? b.wings * 12 : 0) + (flies ? beat * -5 : 0) + (b.open ? 0 : Math.sin(t * 1.7) * 1.6);
  ctx.save(); ctx.translate(b.x, b.y); if (b.lean) ctx.rotate(b.lean);
  const breast = -82 - lift;
  // (its wings: folded asleep; thrown out as it draws breath; beating as it rises, spread still as it glides)
  if (b.wings > 0) for (const d of [-1, 1] as const) put(ctx, 'wing', d * 74, breast - 128, d, flies ? -0.12 + beat * 0.62 : 0.6 - b.wings * 1.1);
  for (const d of [-1, 1] as const) put(ctx, 'leg', d * 44, -92, d);
  put(ctx, 'body', 0, breast);
  if (b.wings <= 0) for (const d of [-1, 1] as const) put(ctx, 'fold', d * 74, breast - 150, d);
  // (asleep its head is sunk on its breast)
  const hy = breast - 142 + (1 - b.open) * 26;
  put(ctx, 'head', 0, hy);
  for (const d of [-1, 1] as const) put(ctx, b.open > 0.5 ? 'open' : 'shut', d * 25, hy - 58, d, 0, b.open > 0.5 ? Math.min(1, b.open * 1.2) : 1);
  put(ctx, 'bar', 0, 0);
  ctx.restore();
}
