/**
 * courtArt — the look of the court's wall (courtWall.ts), code-drawn and gray: the toy's, until its paint. Every block has a face with its eyes shut: any of
 * them may answer. The one that is called opens its eyes in its block a breath before it comes: that is how he knows where. A chair that has heard him
 * fills with light from its foot as the breath runs, and goes when it is full. Told apart by shape as well as by shade, with the sound off.
 */
import { COURT, colX, seatY, sillY, type Chair, type CourtLaid, type CourtRun } from './courtWall.ts';

const INK = '#26262b', EDGE = '#5b5b63', WALL = '#a9a9b1', OTHER = '#b3b3bb', BACK = '#8a8a93', TOP = '#dcdce1', SEAT = '#c9c9cf', LIGHT = '#fffbe8', GLOW = '#d9d2b0', HOLE = '#4c4c54';
const FACE = { w: 40, h: 46, eyeX: 9, eyeY: 20, eyeR: 6.5, mouthY: 33 } as const;

function shutFace(ctx: CanvasRenderingContext2D, x: number, top: number) {
  ctx.fillRect(x - FACE.eyeX - 6, top + FACE.eyeY, 11, 2.5);
  ctx.fillRect(x + FACE.eyeX - 5, top + FACE.eyeY, 11, 2.5);
  ctx.fillRect(x - 5, top + FACE.mouthY, 10, 2.5);
}

/** it is out, or called: till then it is a block like any other */
const awake = (c: Chair): boolean => c.come !== null || c.out > 0;

/** the wall itself: its blocks, all shut, its sills and the plinth it stands on. `y0`, `y1`: what of it is in the picture */
export function drawCourt(ctx: CanvasRenderingContext2D, r: CourtLaid, run: CourtRun, y0: number, y1: number) {
  const n = COURT.five, L = r.x - (n / 2) * COURT.col, W = n * COURT.col;
  for (let f = 0; f < r.lists.length; f++) {
    const base = r.floor - f * COURT.row * (n + 1);
    ctx.fillStyle = EDGE;
    ctx.fillRect(L - 8, base - COURT.row, W + 16, COURT.row);
    ctx.fillStyle = BACK;
    ctx.fillRect(L - 5, base - COURT.row + 3, W + 10, COURT.row - 3);
    for (let k = 0; k < n; k++) {
      const top = seatY(r, f * n + k) - COURT.row;
      if (top > y1 || top + COURT.row < y0) continue;
      ctx.fillStyle = EDGE;
      ctx.fillRect(L - 3, top, W + 6, COURT.row);
      for (let c = 0; c < n; c++) {
        const own = run.order?.[f][k] === c ? run.chairs[f * n + k] : null, mine = own && awake(own) ? own : null;
        ctx.fillStyle = mine && mine.out > 0 ? HOLE : (k + c) % 2 ? WALL : OTHER;
        ctx.fillRect(L + c * COURT.col + 1.5, top + 1.5, COURT.col - 3, COURT.row - 3);
        if (mine) continue;
        ctx.fillStyle = EDGE;
        shutFace(ctx, L + (c + 0.5) * COURT.col, top + 6);
      }
    }
    const y = sillY(r, f);
    ctx.fillStyle = EDGE;
    ctx.fillRect(r.x - COURT.sill / 2, y, COURT.sill, COURT.sillThick);
    ctx.fillStyle = TOP;
    ctx.fillRect(r.x - COURT.sill / 2 + 3, y + 3, COURT.sill - 6, COURT.sillThick - 9);
  }
}

/** a chair: its back with the face on it, and its seat, further out of the wall the further it has slid */
export function drawChair(ctx: CanvasRenderingContext2D, r: CourtLaid, k: number, col: number, c: Chair, breath: number, at: { x: number; y: number }) {
  if (!awake(c)) return;
  const x = colX(r, col), y = seatY(r, k), o = c.out * (2 - c.out), big = 1 + 0.06 * o, w = FACE.w * big, h = FACE.h * big, top = y - h;
  // (its shadow on the wall falls lower the further out it is)
  if (o > 0) { ctx.fillStyle = 'rgba(38,38,43,0.28)'; ctx.fillRect(x - COURT.seat / 2 + 6 * o, y + COURT.thick, COURT.seat, 14 * o); }
  ctx.fillStyle = EDGE;
  ctx.fillRect(x - w / 2 - 2, top - 2, w + 4, h + 2);
  ctx.fillStyle = BACK;
  ctx.fillRect(x - w / 2, top, w, h);
  // (the breath, as light rising in its back: of one he has trodden on, and of one that is called)
  const u = c.go !== null ? 1 - c.go / breath : c.come !== null ? Math.min(1, c.t / Math.max(0.01, c.t + c.come)) : 0;
if (u > 0) { ctx.fillStyle = GLOW; ctx.fillRect(x - w / 2, y - h * u, w, h * u); ctx.fillStyle = LIGHT; ctx.fillRect(x - w / 2, y - h * u - 1.5, w, 3); }
  const wide = c.go !== null || c.come !== null ? 1.5 : 0, far = Math.max(1, Math.hypot(at.x - x, at.y - top - FACE.eyeY)), gx = (at.x - x) / far, gy = (at.y - top - FACE.eyeY) / far;
  for (const d of [-1, 1]) {
    const ex = x + d * FACE.eyeX, ey = top + FACE.eyeY;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex, ey, FACE.eyeR + wide, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.arc(ex, ey, FACE.eyeR + wide - 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + gx * 2.5, ey + gy * 2.5, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = INK;
  if (wide) { ctx.beginPath(); ctx.ellipse(x, top + FACE.mouthY + 1, 4, 4.5, 0, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(x - 6, top + FACE.mouthY, 12, 2.5);
  if (o <= 0) return;
  const s = COURT.col - 6 + (COURT.seat - COURT.col + 6) * o, thick = COURT.thick * (0.5 + 0.5 * o);
  ctx.fillStyle = EDGE;
  ctx.fillRect(x - s / 2, y, s, thick);
  ctx.fillStyle = u > 0 && c.go !== null ? LIGHT : TOP;
  ctx.fillRect(x - s / 2 + 2, y + 1.5, s - 4, thick * 0.45);
  ctx.fillStyle = SEAT;
  ctx.fillRect(x - s / 2 + 2, y + 1.5 + thick * 0.45, s - 4, thick * 0.55 - 3);
}
