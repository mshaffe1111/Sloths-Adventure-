/**
 * THE GREAT HAND, BURIED (7-6's last floor; 7-7 lays the same one; the same giant's as 7-10's, copyHandPiece.ts; ENG-W7DIG): it lies palm up, flat, and it only ever rises, seen from its side
 * like a hand under a tray: its fingers long to the left, its arm going down into the dark. One finger of it stands up out of the floor by itself, on its own long joints, its print to him: so that anybody sees before he jumps that this is no stone. It has no face; that it has heard him is seen in its print and its creases: they glow, line by line, as
 * the breath runs. The tops are flat where he stands. NAMED STAND-INS, code-drawn, gray.
 */
export const HAND = { skin: '#8b93a0', pale: '#a8b0bc', under: '#737c89', deep: '#5c6470', ink: '#3a3f49', light: '#ffd98a' } as const;

/** the lines of a finger's print, round (x, y), the widest `r` wide; `light` (0..1) of them glow, from the middle out */
function print(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, light: number) {
  const n = 4;
  ctx.lineWidth = Math.max(1.6, r * 0.1);
  for (let k = 0; k < n; k++) {
    const q = r * (0.22 + (0.78 * k) / (n - 1)), lit = Math.max(0, Math.min(1, light * n - k));
    ctx.strokeStyle = HAND.ink; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(x, y + q * 0.25, q, q * 0.86, 0, Math.PI * 0.86, Math.PI * 2.14); ctx.stroke();
    if (lit > 0) { ctx.strokeStyle = HAND.light; ctx.globalAlpha = lit; ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}
const shape = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[], fill: string) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.stroke(); };

/** the finger that stands up by itself: its tip's top left at (x, y), `w` wide, its joints going down to `foot` (px). `light`: how far it has heard him. `t`: a clock (s), `gives`: it is about to
 *  bend away under him (0..1): it shivers */
export function drawGreatFinger(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, foot: number, light: number, t: number, gives: number) {
  const dx = gives > 0 ? Math.sin(t * 60) * 2.2 * gives : 0, tip = Math.min(118, foot - y);
  ctx.save();
  ctx.translate(dx, 0);
  // (the joints under the tip, each a little narrower and darker, down into the hole)
  for (let k = Math.ceil((foot - y - tip) / 110); k >= 1; k--) { const top = y + tip - 22 + (k - 1) * 110, h = Math.min(134, foot - top), in_ = Math.min(k, 3) * 4; if (h > 8) shape(ctx, x + 4 + in_, top, w - 8 - in_ * 2, h, 16, k === 1 ? HAND.under : HAND.deep); }
  shape(ctx, x + 1.5, y + 1.5, w - 3, tip, [24, 24, 30, 30], HAND.skin);
  // (where he stands: flat, and paler)
  ctx.fillStyle = HAND.pale; ctx.beginPath(); ctx.roundRect(x + 14, y + 3, w - 28, 7, 3.5); ctx.fill();
  print(ctx, x + w / 2, y + 58, w * 0.31, light);
  ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 16, y + tip - 9); ctx.quadraticCurveTo(x + w / 2, y + tip - 2, x + w - 16, y + tip - 9); ctx.stroke();
  ctx.restore();
}

/** a finger lying flat, from its tip at `tip` to the palm at `root`, its top at y, `h` thick; its joints glow as it hears */
function lying(ctx: CanvasRenderingContext2D, tip: number, root: number, y: number, h: number, fill: string, light: number) {
  const long = root - tip;
  shape(ctx, tip, y, long + 20, h, [h * 0.5, 6, 6, h * 0.5], fill);
  ctx.lineWidth = 2.4;
  [0.36, 0.7].forEach((u, k) => {
    const x = tip + long * u, lit = Math.max(0, Math.min(1, light * 2 - k));
    ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.quadraticCurveTo(x + 5, y + h * 0.45, x + 1, y + h * 0.8);
    ctx.strokeStyle = HAND.ink; ctx.globalAlpha = 0.8; ctx.stroke();
    if (lit > 0) { ctx.strokeStyle = HAND.light; ctx.globalAlpha = lit; ctx.stroke(); }
    ctx.globalAlpha = 1;
  });
}
/** the palm, seen from its side, as one holds a tray: the arm straight up out of the dark (down to `foot`), the hand bent back flat over it, four fingers long to the left, one under the
 *  other as they lie behind each other, the thumb before them. Its top's left at (x, y), `w` wide, flat all along where he stands. `light`: how far its creases glow */
export function drawGreatPalm(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, foot: number, light: number) {
  const right = x + w, root = x + w * 0.56, a = x + w * 0.62, b = right - 8;
  // the arm and the wrist
  if (foot > y + 60) {
    ctx.beginPath(); ctx.moveTo(a + 4, foot); ctx.lineTo(a + 10, y + 170); ctx.quadraticCurveTo(a + 12, y + 110, root + 6, y + 62); ctx.lineTo(b, y + 50); ctx.quadraticCurveTo(b - 14, y + 120, b - 6, y + 170); ctx.lineTo(b, foot);
    ctx.fillStyle = HAND.deep; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.lineWidth = 2.4; for (const k of [0, 12]) { ctx.beginPath(); ctx.moveTo(a + 16, y + 126 + k); ctx.quadraticCurveTo((a + b) / 2, y + 134 + k, b - 14, y + 124 + k); ctx.stroke(); }
  }
  // the fingers, the furthest first: the little one short, the long one to the very end
  lying(ctx, x + w * 0.2, root, y + 40, 24, HAND.deep, light);
  lying(ctx, x + w * 0.09, root, y + 28, 26, HAND.under, light);
  lying(ctx, x + w * 0.04, root, y + 15, 27, HAND.under, light);
  lying(ctx, x + 1.5, root, y + 2, 28, HAND.skin, light);
  // the palm, thick at its heel
  ctx.beginPath(); ctx.moveTo(root - 4, y + 2); ctx.lineTo(right - 12, y + 2); ctx.quadraticCurveTo(right - 1, y + 4, right - 1.5, y + 26); ctx.quadraticCurveTo(right - 2, y + 70, right - 34, y + 76); ctx.lineTo(root + 24, y + 74); ctx.quadraticCurveTo(root - 2, y + 66, root - 4, y + 2);
  ctx.fillStyle = HAND.skin; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 3; ctx.stroke();
  // the thumb, before it, hanging a little: never up in his way
  ctx.save(); ctx.translate(right - 34, y + 48); ctx.rotate(-0.22);
  shape(ctx, -w * 0.36, -13, w * 0.38, 28, [14, 10, 10, 14], HAND.pale);
  ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-w * 0.17, -9); ctx.quadraticCurveTo(-w * 0.17 + 5, 0, -w * 0.17, 10); ctx.stroke();
  ctx.restore();
  // where he stands: flat, all of it
  ctx.beginPath(); ctx.roundRect(x, y, w, 8, 4); ctx.fillStyle = HAND.pale; ctx.fill(); ctx.strokeStyle = HAND.ink; ctx.lineWidth = 2; ctx.stroke();
}
