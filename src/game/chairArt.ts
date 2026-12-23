/**
 * chairArt — the look of a wall of chairs and of a chair alone (chairWall.ts, ENG-W6LIGHTS): NAMED STAND-INS, code-drawn in gray, till their paint. The wall is a block of cut stones, each
 * animal's own stone among them with its face asleep on it; out, the chair stands from the wall: its back with the face, and a pale seat under it, which is what he stands on.
 */
import { CHAIR, ledgeUp, rowsUp, type ChairWallRow } from './chairWall.ts';
import { drawAnimal, type AnimalInk } from './animalArt.ts';

const G = { stone: '#a3a3ab', stone2: '#989aa1', joint: '#7c7c85', edge: '#55555c', back: '#c3c3ca', seat: '#efeee6', seatEdge: '#3a3a41', creeper: '#6d7a6c' } as const;
const AWAKE: AnimalInk = { fur: '#4a4a52', pale: '#e9e8e0', light: '#fffbe8', ink: '#1f1f24' };
/** asleep in the stone: cut in it, no more than a shade of it */
const ASLEEP: AnimalInk = { fur: '#83838c', pale: '#b4b4bc', light: '#b4b4bc', ink: '#5f5f68' };

export function drawWall(ctx: CanvasRenderingContext2D, r: ChairWallRow) {
  const w = CHAIR.cols * CHAIR.col, flights = r.from.length;
  for (let f = 0; f < flights; f++) {
    const top = r.floor - rowsUp(f * CHAIR.cols + CHAIR.cols - 1) * CHAIR.row - CHAIR.row, foot = r.floor - (f ? ledgeUp(f) : 0), h = foot - top;
    // (its broken edge: a stone out here, one gone there, creeper over the top; never cut off square)
    ctx.fillStyle = G.joint; ctx.fillRect(r.x - 6, top - 4, w + 12, h + 4);
    for (let k = 0; k * CHAIR.row < h; k++) for (const d of [-1, 1]) { const out = ((k * 7 + (d > 0 ? 3 : 0)) % 4) * 7; if (out) { ctx.fillStyle = k % 2 ? G.stone : G.stone2; ctx.fillRect(d < 0 ? r.x - 6 - out : r.x + w + 6, top + k * CHAIR.row + 3, out, CHAIR.row - 6); } }
    for (let y = 0, k = 0; y < h; y += CHAIR.row, k++) for (let c = 0; c < CHAIR.cols; c++) {
      ctx.fillStyle = (c + k) % 2 ? G.stone : G.stone2;
      ctx.fillRect(r.x + c * CHAIR.col + 1, top + y + 1, CHAIR.col - 2, Math.min(CHAIR.row, h - y) - 2);
    }
    // (its top is broken too: a stone still up here and there)
    if (f === flights - 1) for (const [c, up] of [[0, 26], [1, 12], [3, 20]]) { ctx.fillStyle = G.joint; ctx.fillRect(r.x + c * CHAIR.col - 2, top - up - 4, CHAIR.col + 2, up + 2); ctx.fillStyle = c % 2 ? G.stone2 : G.stone; ctx.fillRect(r.x + c * CHAIR.col + 1, top - up - 1, CHAIR.col - 4, up); }
    ctx.strokeStyle = G.creeper; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    for (const [x, l] of [[-14, 70], [4, 44], [w - 8, 58], [w + 12, 104]]) { ctx.moveTo(r.x + x, top - 6); ctx.quadraticCurveTo(r.x + x + 9, top + l / 2, r.x + x - 3, top + l); }
    ctx.stroke();
  }
}

/** a chair, its seat's middle at x, its seat's top at y; `k` how far it is out, `eyes` how open, `him` whom it looks at; `alone`: on a post, no wall behind it */
export function drawChair(ctx: CanvasRenderingContext2D, x: number, y: number, animal: number, k: number, eyes: number, him: { x: number; y: number }, shake = 0, alone = false) {
  const B = CHAIR.back, my = y - B.h / 2 - 1, dx = him.x - x, dy = him.y - 60 - my, far = Math.max(1, Math.hypot(dx, dy)), look = { open: eyes, x: dx / far, y: dy / far };
  if (k <= 0 && !alone) {
    // (in: its own stone, the face asleep in it, or awake and waiting)
    drawAnimal(ctx, animal, x, y - CHAIR.row / 2, 44, eyes > 0.02 ? AWAKE : ASLEEP, look);
    return;
  }
  const s = alone ? Math.max(0.05, k) : 0.72 + 0.28 * k, w = B.w * s, h = B.h * s, X = x + shake * 1.5;
  ctx.globalAlpha = alone ? k : 1;
  if (alone) { ctx.fillStyle = G.edge; ctx.fillRect(x - 7, y + CHAIR.lip, 14, 60); ctx.fillRect(x - 20, y + CHAIR.lip + 50, 40, 10); }
  ctx.fillStyle = G.seatEdge; ctx.beginPath(); ctx.roundRect(X - w / 2 - 3, y - h - 3, w + 6, h + 6, [16, 16, 4, 4]); ctx.fill();
  ctx.fillStyle = G.back; ctx.beginPath(); ctx.roundRect(X - w / 2, y - h, w, h, [14, 14, 2, 2]); ctx.fill();
  drawAnimal(ctx, animal, X, y - h / 2 - 1, 58 * s, AWAKE, look);
  const sw = CHAIR.w * s;
  ctx.fillStyle = G.seatEdge; ctx.fillRect(X - sw / 2, y, sw, CHAIR.lip);
  ctx.fillStyle = G.seat; ctx.fillRect(X - sw / 2 + 3, y + 2, sw - 6, CHAIR.lip - 6);
  ctx.globalAlpha = 1;
}
/** a ledge at a wall, in a gray toy, as pieces/grayPiece.ts draws its floors */
export function drawLedge(ctx: CanvasRenderingContext2D, q: { x: number; y: number; width: number; height: number }) {
  ctx.fillStyle = '#74747c'; ctx.fillRect(q.x, q.y, q.width, q.height);
  ctx.fillStyle = '#8e8e97'; ctx.fillRect(q.x, q.y, q.width, 8);
  ctx.fillStyle = '#55555c'; ctx.fillRect(q.x, q.y + 8, q.width, 3);
}
/** he is at a shut wall: the carving he walked past glows */
export function drawCarvingGlow(ctx: CanvasRenderingContext2D, x: number, floor: number, t: number) {
  const u = 0.5 + 0.5 * Math.sin(t * 3.2);
  ctx.strokeStyle = '#fff3c4';
  for (const [m, a] of [[126, 0.9], [134, 0.5], [144, 0.25]] as const) { ctx.globalAlpha = a * (0.35 + 0.65 * u); ctx.lineWidth = 8; ctx.strokeRect(x - m, floor - 128 - m, 2 * m, 2 * m); }
  ctx.globalAlpha = 1;
}
/** a gray toy has no painted petal: its stand-in, a five-petalled flower */
export function drawLoosePetal(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.2) * 0.5);
  ctx.fillStyle = '#d9688c'; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 8, 6, a, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
