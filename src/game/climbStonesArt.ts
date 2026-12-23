/**
 * climbStonesArt — the stones that climb with him, drawn (climbStones.ts, ENG-W6LEAF): NAMED STAND-INS in the gray of World 7's faces, each baked once and
 * stamped, through the ONE lookup `stonePic` (a painted frame of the same name drops in there). He has to know a stone again, so each has its own shape: one,
 * two or three teeth hang under it, and the same teeth are cut under the eyes that open in the wall. An eye shut is a line, open a round hole with light in it.
 */
import { STONE, nextShown, wallBreath, outNow, stoneFace, type Stone, type StoneRun } from './climbStones.ts';
import { canvasLost } from './canvasLost.ts';
import { drawPaint, loadPaint, painted } from './paintSockets.ts';

type G = CanvasRenderingContext2D;
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#a9a9b1', TOP = '#d6d6dc', LIGHT = '#fffbe8', HOLE = '#3a3a41';
const D = 2, W = STONE.w, H = 48;
const baked = new Map<string, HTMLCanvasElement>();
const make = (key: string, w: number, h: number, paint: (g: G) => void): HTMLCanvasElement | null => {
  const had = baked.get(key);
  if (had && !canvasLost(had, `climbing stone ${key}`)) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w * D; c.height = h * D;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(D, D); g.lineJoin = g.lineCap = 'round';
  paint(g);
  baked.set(key, c);
  return c;
};
const teeth = (g: G, x: number, y: number, n: number, size: number, fill: string) => {
  for (let i = 0; i < n; i++) { const tx = x + (i - (n - 1) / 2) * size * 1.35; g.beginPath(); g.moveTo(tx - size / 2, y); g.lineTo(tx + size / 2, y); g.lineTo(tx, y + size); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); }
};
/** the round hole of the one that stays home, cut for its round belly */
const round = (g: G) => { g.beginPath(); g.moveTo(9, 4); g.lineTo(W - 9, 4); g.quadraticCurveTo(W - 7, 40, W / 2, 40); g.quadraticCurveTo(7, 40, 9, 4); g.closePath(); };
/** `ledge`: the stone itself, its teeth under it, no eyes. `slot`: the hole in the wall it comes out of next, its own teeth cut under it. `eyes0..2`: shut, half, open. `yawn`: a mouth */
/** `home`: the one that stays home (a round belly, no teeth), `burrow`: its hole, `burrowRim`: the light round it. `brow`: one cross brow, for its left eye. `huff`: a puff out of its cheek */
export function stonePic(name: 'ledge' | 'teeth' | 'slot' | 'rim' | 'eyes' | 'pupils' | 'yawn' | 'home' | 'burrow' | 'burrowRim' | 'brow' | 'huff', i: number): HTMLCanvasElement | null {
  if (name === 'home') return make('home', W, H, (g) => { g.beginPath(); g.moveTo(8, 12); g.quadraticCurveTo(8, 43, W / 2, 43); g.quadraticCurveTo(W - 8, 43, W - 8, 12); g.closePath(); g.fillStyle = BODY; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(38, 38, 43, 0.16)'; g.beginPath(); g.ellipse(W / 2, 40, 25, 7, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(1.5, 1.5, W - 3, 13, 6); g.fillStyle = TOP; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); });
  if (name === 'burrow') return make('burrow', W, H, (g) => { round(g); g.fillStyle = HOLE; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); });
  if (name === 'burrowRim') return make('burrowRim', W, H, (g) => { round(g); g.strokeStyle = '#ffcf6e'; g.lineWidth = 4; g.stroke(); });
  if (name === 'brow') return make('brow', 24, 14, (g) => { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(4, 4); g.lineTo(20, 10); g.stroke(); });
  if (name === 'huff') return make('huff', 30, 20, (g) => { g.fillStyle = '#e9e9ea'; g.strokeStyle = EDGE; g.lineWidth = 2; g.beginPath(); g.arc(8, 11, 5, 0, 7); g.arc(16, 8, 6.5, 0, 7); g.arc(23, 12, 4.5, 0, 7); g.stroke(); g.fill(); });
  if (name === 'ledge') return make(`ledge${i}`, W, H, (g) => { teeth(g, W / 2, STONE.thin - 2, i + 1, 17, BODY); g.beginPath(); g.roundRect(1.5, 1.5, W - 3, STONE.thin - 3, 6); g.fillStyle = BODY; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = TOP; g.fillRect(5, 3, W - 10, 4); });
  if (name === 'teeth') return make(`teeth${i}`, W, 24, (g) => teeth(g, W / 2, 2, i + 1, 17, BODY));
  if (name === 'slot') return make(`slot${i}`, W, H, (g) => { g.beginPath(); g.roundRect(5, 2, W - 10, STONE.thin - 2, 9); g.fillStyle = HOLE; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); teeth(g, W / 2, STONE.thin + 5, i + 1, 11, HOLE); });
  if (name === 'rim') return make('rim', W, STONE.thin + 4, (g) => { g.beginPath(); g.roundRect(4, 2, W - 8, STONE.thin - 2, 9); g.strokeStyle = '#ffcf6e'; g.lineWidth = 4; g.stroke(); });
  if (name === 'pupils') return make('pupils', 8, 8, (g) => { g.fillStyle = INK; g.beginPath(); g.arc(4, 4, 3.6, 0, 7); g.fill(); });
  if (name === 'yawn') return make('yawn', 26, 26, (g) => { g.fillStyle = INK; g.beginPath(); g.ellipse(13, 13, 11, 12, 0, 0, 7); g.fill(); g.fillStyle = '#7b5a5a'; g.beginPath(); g.ellipse(13, 18, 7, 5, 0, 0, 7); g.fill(); });
  return make(`eyes${i}`, 48, 24, (g) => {
    for (const x of [12, 36]) {
      if (!i) { g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - 8, 10); g.quadraticCurveTo(x, 15, x + 8, 10); g.stroke(); continue; }
      g.fillStyle = INK; g.beginPath(); g.arc(x, 12, 11, 0, 7); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.arc(x, 12, 8, 0, 7); g.fill();
      if (i === 1) { g.fillStyle = EDGE; g.beginPath(); g.arc(x, 11, 10.5, Math.PI, 0); g.fill(); g.fillStyle = INK; g.fillRect(x - 11, 9.5, 22, 2.5); }
    }
  });
}
export function warmStones(n: number, home = false): void { if (home) for (const q of ['home', 'burrow', 'burrowRim', 'brow', 'huff'] as const) stonePic(q, 0); loadPaint('ledges'); for (let k = 0; k < Math.min(3, n); k++) { stonePic('ledge', k); stonePic('slot', k); stonePic('eyes', k); } stonePic('pupils', 0); stonePic('yawn', 0); stonePic('rim', 0); }

const put = (ctx: G, p: HTMLCanvasElement | null, x: number, y: number, w: number, h: number) => { if (p) ctx.drawImage(p, x, y, w, h); };
/** a pair of eyes, their middle at (x, y), looking at him */
function eyes(ctx: G, x: number, y: number, open: number, size: number, at: { x: number; y: number }) {
  const n = open <= 0.02 ? 0 : open < 0.75 ? 1 : 2;
  put(ctx, stonePic('eyes', n), x - 24 * size, y - 12 * size, 48 * size, 24 * size);
  if (!n) return;
  const far = Math.max(1, Math.hypot(at.x - x, at.y - y)), dx = ((at.x - x) / far) * 3.4 * size, dy = n === 1 ? 3 * size : ((at.y - y) / far) * 3.4 * size;
  for (const e of [-12, 12]) put(ctx, stonePic('pupils', 0), x + (e - 4) * size + dx, y - 4 * size + dy, 8 * size, 8 * size);
}
/** the eyes in the wall, where stone `mark` comes out next */
export function drawNextEyes(ctx: G, l: Stone, r: StoneRun, mark: number, him: { x: number; y: number }): void {
  const p = nextShown(l, r);
  if (!p) return;
  const look = stoneFace(l, r), B = wallBreath(r), k = 1 + 0.14 * look.start + 0.1 * B.chest, w = l.w ?? STONE.w, y = p.y + (l.home ? 21 : 13);
  put(ctx, l.home ? stonePic('burrow', 0) : stonePic('slot', Math.min(2, mark)), p.x - (w * k) / 2, p.y, w * k, H);
  // (the light runs round its hole from the middle out, and is all the way round as it comes)
  const rim = B.near > 0.02 ? stonePic(l.home ? 'burrowRim' : 'rim', 0) : null;
  if (rim) { const u = B.near; ctx.drawImage(rim, rim.width * (0.5 - u / 2), 0, rim.width * u, rim.height, p.x - (w * k * u) / 2, p.y, w * k * u, l.home ? H : STONE.thin + 4); }
  if (look.yawn > 0.02) { eyes(ctx, p.x, y - 6, 0, 0.7, him); put(ctx, stonePic('yawn', 0), p.x - 12 * look.yawn, y + 1 - 6 * look.yawn, 24 * look.yawn, 24 * look.yawn); } else { eyes(ctx, p.x, y, l.home ? Math.min(0.5, look.open) : look.open, 0.86 * k, him); if (l.home && look.open > 0.02) brows(ctx, p.x, y - 9); }
}
/** two brows drawn down, their middle at (x, y) */
function brows(ctx: G, x: number, y: number): void {
  const brow = stonePic('brow', 0);
  if (brow) for (const d of [-1, 1] as const) { ctx.save(); ctx.translate(x + d * 11, y); ctx.scale(-d, 1); ctx.drawImage(brow, -12, -5, 24, 14); ctx.restore(); }
}
/** the ledge as it is now: out of the wall behind him it grows toward us, and back into it it shrinks */
export function drawStone(ctx: G, l: Stone, r: StoneRun, mark: number, him: { x: number; y: number }): void {
  const k = outNow(r), p = l.places[r.at], pic = l.home ? stonePic('home', 0) : stonePic('ledge', Math.min(2, mark)), look = stoneFace(l, r);
  if (!pic || k <= 0.02) return;
  const w = (l.w ?? STONE.w) * (0.72 + 0.28 * k), y = p.y + look.shiver * 1.6 * Math.sin((r.t + r.stir) * 70);
  // (THE PAINT, when it is in: the stone asleep or awake, and the engine's own teeth under it, by which he knows it again)
  if (painted('ledges') && mark < 3 && !l.home) {
    const n = `ledge${mark + 1}${look.open > 0 ? 'awake' : ''}`, kx = w / STONE.w, ky = 0.25 + 0.75 * k;
    put(ctx, stonePic('teeth', mark), p.x - w / 2, y + (1 - k) * 9 + 30 * ky, w, 24 * ky);
    if (drawPaint(ctx, 'ledges', n, p.x, y + (1 - k) * 9, kx, ky)) return;
  }
  ctx.drawImage(pic, p.x - w / 2, y + (1 - k) * 9, w, H * (0.25 + 0.75 * k));
  if (k <= 0.8) return;
  eyes(ctx, p.x, y + (l.home ? 25 : 14), look.open, 0.8, him);
  if (!l.home || !look.open) return;
  // (cross: its brows down, and a huff out of both cheeks as he lands)
  brows(ctx, p.x, y + 16 - look.start * 2);
  for (const d of [-1, 1] as const) {
    const huff = stonePic('huff', 0), u = r.phase === 'breath' ? r.t / 0.7 : 1;
    if (huff && u < 1) { const a = ctx.globalAlpha; ctx.globalAlpha = a * (1 - u) * 0.95; ctx.save(); ctx.translate(p.x + d * (w / 2 - 4 + 26 * Math.sqrt(u)), y + 30 - 8 * u); ctx.scale(d * (0.5 + 0.6 * u), 0.5 + 0.6 * u); ctx.drawImage(huff, -15, -10, 30, 20); ctx.restore(); ctx.globalAlpha = a; }
  }
}
