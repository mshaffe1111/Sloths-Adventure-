/**
 * collarArt — THE GENERAL'S COLLAR on his capuchins (ENG-48A; World 4's mix, 4-8: "That collar. That's his."; the lead's ruling 12-15: ONE
 * painted piece drawn on each pose at a per-frame neck anchor). COLLAR_AT is that table: for every painted pose a collared monkey can be
 * drawn in (w4Play.ts monkeyPose for a lookout or a guard, in every mode), where its neck is in the pose's own frame (fractions of the
 * frame's width and height from its top-left, unmirrored), how wide the collar is there (a fraction of the frame's width) and how it is
 * turned (rad). collarArt.test.ts holds every such pose to having an anchor.
 * The collar is the lead's painted piece (keepArt.ts 'collar', w4-48#collar), its band drawn the anchor's width; the five painted 4-8
 * poses (keepArt.ts) wear it already and get none drawn over them.
 */
import type { W4Piece } from './w4Art.ts';
import { drawKeepCollar } from './keepArt.ts';

export interface CollarAnchor { x: number; y: number; w: number; rot: number }

/** each pose's neck (read off w4-props.webp's frames, ENG-48A: the gridded contact sheet in its report) */
export const COLLAR_AT: Partial<Record<W4Piece, CollarAnchor>> = {
  capPoint: { x: 0.47, y: 0.45, w: 0.3, rot: 0.05 },
  capWorried: { x: 0.56, y: 0.58, w: 0.34, rot: 0 },
  capScreech: { x: 0.42, y: 0.53, w: 0.32, rot: -0.1 },
  capWalk: { x: 0.33, y: 0.47, w: 0.2, rot: 1.1 },
  capEat: { x: 0.46, y: 0.56, w: 0.32, rot: 0.1 },
  capGuard: { x: 0.4, y: 0.6, w: 0.24, rot: -0.7 },
  capStartled: { x: 0.44, y: 0.58, w: 0.26, rot: 0 },
};

/**
 * Draw the collar on a pose drawn `w` wide with its bottom middle at (x, bottom), mirrored with `flip` (as drawW4 places it); `h` is the
 * pose's drawn height. Nothing for a pose with no anchor, or before the painted collar has loaded.
 */
export function drawCollar(ctx: CanvasRenderingContext2D, pose: W4Piece, x: number, bottom: number, w: number, h: number, flip: boolean): void {
  const a = COLLAR_AT[pose];
  if (!a) return;
  const m = flip ? -1 : 1;
  const cx = x + (a.x - 0.5) * w * m, cy = bottom - h + a.y * h;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a.rot * m);
  if (m < 0) ctx.scale(-1, 1);
  drawKeepCollar(ctx, a.w * w);
  ctx.restore();
}
