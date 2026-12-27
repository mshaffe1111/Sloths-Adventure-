/**
 * hungVine — A CREEPER HUNG OVER A LEDGE'S END, its foot in the air (Vine.hung, direct/lay.ts Climb.hung; DIRECT-62, 7-7's way up to the Thorn Gate). World 7's way up is a stone column, and a stone that stands
 * ends on the ground (the lead's sweep, SCOUT-W6 12-24): one that must begin over his head is a plant, as leafy as the column's roots, so that what is green is climbed there too. The picture alone.
 */
import { vineTile } from './castArt.ts';
import { layRope } from './ropeArt.ts';
import { drawLeafPiece } from './leafSprites.ts';

const THICK = 14, LEAF = { every: 23, w: 27 } as const, KEYS = ['green_A01_3', 'green_A02_3'] as const;
/** its path, kept from frame to frame: along the ledge's top, over its end, down, and its tip curled away */
const pts: Array<[number, number]> = Array.from({ length: 9 }, () => [0, 0]);
const at = (i: number, x: number, y: number) => { pts[i][0] = x; pts[i][1] = y; };
/** `edge`: the ledge's end it hangs over, left or right of the climb at `x` */
export function drawHungVine(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number, edge: number): void {
  const d = x > edge ? 1 : -1;
  at(0, edge - d * 52, top - 2); at(1, edge - d * 30, top - 6); at(2, edge - d * 8, top - 8); at(3, x - d * 9, top - 3); at(4, x - d * 1, top + 12);
  at(5, x, top + 34); at(6, x, bottom - 26); at(7, x + d * 3, bottom - 10); at(8, x + d * 12, bottom - 1);
  const v = vineTile();
  if (v) layRope(ctx, v.src, pts, THICK, v.tile);
  else { ctx.strokeStyle = '#6f7d2f'; ctx.lineWidth = THICK * 0.8; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < pts.length; i++) (i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1])); ctx.stroke(); }
  for (let y = top + 8, i = 0; y < bottom - 8; y += LEAF.every, i++) { const s = i % 2 ? 1 : -1; drawLeafPiece(ctx, KEYS[i % 2], x + s * 13, y, LEAF.w - (i % 3) * 2, 0, { rot: -s * (0.7 + (i % 3) * 0.12) }); }
  drawLeafPiece(ctx, KEYS[0], edge - d * 40, top - 12, 22, 0, { rot: 0.3 }); drawLeafPiece(ctx, KEYS[1], edge - d * 16, top - 15, 24, 0, { rot: -0.3 });
}
