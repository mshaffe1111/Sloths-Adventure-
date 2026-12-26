/**
 * eyelids — his own eyelids over the whole picture, from 0 (open) to 1 (shut): ENG-W6BASKET's, out of 8-9's toy (746a63a41, pieces/woodVoicePiece.ts: "his eyes are closing"), for every World 8 toy
 * that shuts them. In view units, on a piece's 'screen' layer.
 */
export function drawEyelids(ctx: CanvasRenderingContext2D, w: number, h: number, shut: number, ink = 'rgba(20,18,30,0.96)'): void {
  if (shut <= 0) return;
  // (1.45: at 1 the two meet over the whole width, at the corners too, where the lids' edges bend away)
  const d = h * 0.5 * Math.min(1, shut) * (1 + 0.45 * Math.min(1, shut)), at = (top: boolean, y: number) => (top ? y : h - y);
  ctx.fillStyle = ink;
  for (const top of [true, false]) {
    ctx.beginPath(); ctx.moveTo(0, at(top, 0)); ctx.lineTo(w, at(top, 0)); ctx.lineTo(w, at(top, d * 0.7)); ctx.quadraticCurveTo(w / 2, at(top, d * 1.3), 0, at(top, d * 0.7)); ctx.closePath(); ctx.fill();
  }
}
