/**
 * WHAT FELL AND LIES IN HIS WAY (dugLumps.ts, dugHallPiece.ts; ENG-W7DIG): a stone of his carving on its edge, the stone hat off a sleeper's head, a root that came down with the earth. Each is flat on top,
 * where he stands, and as wide as it is solid. NAMED STAND-INS, code-drawn.
 */
import type { LumpLook } from '../dugLumps.ts';
import { MATERIALS } from '../pictures/materials.ts';

const C = { ink: '#3a3a41', stone: MATERIALS.stone.ground, pale: '#a9a9b2', dark: '#63636c', root: '#7a5c40', bark: '#9a7857', deep: '#4e3b2b', earth: '#6b5139' } as const;
/** its left and top at (x, y), `w` by `h`. `piece`: a square of his own carving, drawn into a place */
export function drawLump(ctx: CanvasRenderingContext2D, look: LumpLook, x: number, y: number, w: number, h: number, piece?: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
  const shape = (p: ReadonlyArray<readonly [number, number]>) => { ctx.beginPath(); p.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); };
  if (look === 'tile') {
    // (it stands on its edge, leaning: a thick slab, its broken corner beside it)
    const face = [[7, 1], [w - 11, 1], [w - 3, h], [1, h]] as const;
    ctx.fillStyle = C.dark; shape([[w - 13, 1], [w - 2, 6], [w + 5, h], [w - 5, h]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.stone; shape(face); ctx.fill();
    if (piece) { ctx.save(); shape(face); ctx.clip(); piece(ctx, -4, -h * 0.35, w + 4, h * 1.7); ctx.restore(); }
    shape(face); ctx.stroke();
    ctx.strokeStyle = C.pale; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(w - 15, 4); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.fillStyle = C.stone; ctx.lineWidth = 3; shape([[-13, h], [-8, h - 9], [-1, h - 6], [1, h]]); ctx.fill(); ctx.stroke();
  } else if (look === 'hat') {
    // (carved of the same stone as the sleeper it fell off: a round brim, a drum with a row of notches, a flat lid; it lies a little tipped in its own dust)
    const box = (a: number, b: number, c: number, d: number, r: number, fill: string) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(a, b, c, d, r); ctx.fill(); ctx.stroke(); };
    box(-7, h - 11, w + 14, 11, 5.5, C.pale);
    box(8, 7, w - 16, h - 17, 3, C.stone);
    ctx.fillStyle = C.dark; for (let k = 0; k < 5; k++) { const a = 13 + k * 8.4; ctx.beginPath(); ctx.moveTo(a, h - 12); ctx.lineTo(a + 3.8, 13); ctx.lineTo(a + 7.6, h - 12); ctx.closePath(); ctx.fill(); }
    box(3, 1, w - 6, 9, 4.5, C.pale);
    ctx.fillStyle = C.stone; ctx.beginPath(); ctx.arc(w + 13, h - 4, 4, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  } else {
    // (a thick root in a low bow, out of the floor and in again, its thin ends in the air, earth still on it)
    ctx.beginPath(); ctx.rect(-20, -20, w + 40, h + 20); ctx.clip();
    ctx.fillStyle = C.earth; ctx.beginPath(); ctx.ellipse(6, h - 1, 14, 5, 0, Math.PI, 0); ctx.ellipse(w - 6, h - 1, 14, 5, 0, Math.PI, 0); ctx.fill();
    const bow = (dy: number) => { ctx.beginPath(); ctx.moveTo(4, h - 1); ctx.quadraticCurveTo(6, 9 + dy, 20, 9 + dy); ctx.lineTo(w - 20, 9 + dy); ctx.quadraticCurveTo(w - 6, 9 + dy, w - 4, h - 1); ctx.stroke(); };
    ctx.strokeStyle = C.deep; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(24, 13); ctx.quadraticCurveTo(22, 25, 28, 30); ctx.moveTo(38, 14); ctx.quadraticCurveTo(43, 21, 40, 27); ctx.moveTo(w - 8, 18); ctx.quadraticCurveTo(w + 7, 14, w + 9, 5); ctx.stroke();
    ctx.lineWidth = 18; bow(1); ctx.strokeStyle = C.root; ctx.lineWidth = 13; bow(1); ctx.strokeStyle = C.bark; ctx.lineWidth = 4; bow(-1.5);
    ctx.strokeStyle = C.deep; ctx.lineWidth = 2; ctx.beginPath(); for (const k of [22, 34, 45]) { ctx.moveTo(k, 9); ctx.lineTo(k + 5, 12); } ctx.stroke();
  }
  ctx.restore();
}
