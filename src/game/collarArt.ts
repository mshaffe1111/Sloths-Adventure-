/**
 * collarArt — THE GENERAL'S COLLAR on his capuchins (ENG-48A; World 4's mix, 4-8: "That collar. That's his."; the lead's ruling 12-15: ONE
 * painted piece drawn on each pose at a per-frame neck anchor). COLLAR_AT is that table: for every painted pose a collared monkey can be
 * drawn in (w4Play.ts monkeyPose for a lookout or a guard, in every mode), where its neck is in the pose's own frame (fractions of the
 * frame's width and height from its top-left, unmirrored), how wide the collar is there (a fraction of the frame's width) and how it is
 * turned (rad). collarArt.test.ts holds every such pose to having an anchor.
 * Until the lead's painted collar lands, the collar is a plain stand-in drawn here (an iron band and a red tag), at the same anchor.
 */
import type { W4Piece } from './w4Art.ts';

export interface CollarAnchor { x: number; y: number; w: number; rot: number }

/** each pose's neck (read off w4-props.webp's frames, ENG-48A: the gridded contact sheet in its report) */
export const COLLAR_AT: Partial<Record<W4Piece, CollarAnchor>> = {
  capPoint: { x: 0.47, y: 0.45, w: 0.3, rot: 0.05 },
  capWorried: { x: 0.56, y: 0.51, w: 0.36, rot: 0 },
  capScreech: { x: 0.42, y: 0.53, w: 0.32, rot: -0.1 },
  capWalk: { x: 0.33, y: 0.47, w: 0.2, rot: 1.1 },
  capEat: { x: 0.46, y: 0.56, w: 0.32, rot: 0.1 },
  capGuard: { x: 0.4, y: 0.6, w: 0.24, rot: -0.7 },
  capStartled: { x: 0.44, y: 0.58, w: 0.26, rot: 0 },
};

/**
 * Draw the collar on a pose drawn `w` wide with its bottom middle at (x, bottom), mirrored with `flip` (as drawW4 places it); `h` is the
 * pose's drawn height. Nothing for a pose with no anchor.
 */
export function drawCollar(ctx: CanvasRenderingContext2D, pose: W4Piece, x: number, bottom: number, w: number, h: number, flip: boolean): void {
  const a = COLLAR_AT[pose];
  if (!a) return;
  const m = flip ? -1 : 1;
  const cx = x + (a.x - 0.5) * w * m, cy = bottom - h + a.y * h;
  const cw = a.w * w, ch = Math.max(3, cw * 0.32);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a.rot * m);
  // (the iron band, its lit rim, and the General's red tag hanging from it)
  ctx.fillStyle = '#3f3f46';
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, cw / 2, ch / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#a1a1aa';
  ctx.beginPath();
  ctx.ellipse(0, -ch * 0.12, cw / 2 - 1, ch / 2 - 1.2, 0, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.strokeStyle = '#450a0a';
  ctx.beginPath();
  ctx.moveTo(-cw * 0.12, ch * 0.35);
  ctx.lineTo(cw * 0.12, ch * 0.35);
  ctx.lineTo(0, ch * 0.35 + cw * 0.26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
