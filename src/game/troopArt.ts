/** 8-3's monkeys in gray (ENG-W5E): rounds, two arms, and the eyes. A stand-in for paint; the eyes are what the level is read by. */
import { FONT_UI } from './fonts.ts';
import { paintBough, painted, paintMonkey } from './troopPaint.ts';
export interface MonkeyLook { /** how it hangs out (rad) */ a: number; /** its hands up and its eyes wide, 0..1 */ up: number; open: boolean; has?: boolean; /** she hangs from no bough of her own */ bare?: boolean; /** her arms stretched this much further (px) */ long?: number; /** one hand over her mouth, shaking with laughter (1); both hands, she can no more (2) */ laughs?: number; /** (in paint: troopPaint.ts Grip) who she is, where in the world, and what she holds, in her own turned px */ key?: string; wx?: number; wy?: number; hold?: readonly [{ x: number; y: number }, { x: number; y: number }]; /** the way it looks */ lx: number; ly: number; ox?: number; oy?: number; back?: boolean; rest: number; t: number; i: number }
const ARM = 144;
export function eyePair(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, r: number, open: boolean, ex: number, ey: number, iris = '#f29a2e') {
  for (const d of [-1, 1]) {
    ctx.fillStyle = open ? iris : '#574f5c'; ctx.beginPath(); ctx.arc(x + d * 12.5 * k, y, r * k, 0, 7); ctx.fill();
    if (open) { ctx.fillStyle = '#1c1a20'; ctx.beginPath(); ctx.arc(x + (d * 12.5 + ex) * k, y + ey * k, 5.5 * k, 0, 7); ctx.fill(); }
    else { ctx.strokeStyle = '#2c2830'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(x + d * 12.5 * k, y - 2 * k, 8 * k, 0.2, Math.PI - 0.2); ctx.stroke(); }
  }
}
export function drawMonkey(ctx: CanvasRenderingContext2D, m: { x: number; y: number }, o: MonkeyLook) {
  if (painted()) { if (!o.bare) paintBough(ctx, m.x, m.y); paintMonkey(ctx, m, o.bare ? o : { wx: m.x, wy: m.y, ...o }); return; }
  const { a, up, open } = o, has = !!o.has, ox = o.ox ?? 0, oy = o.oy ?? 0;
  if (!o.bare) { ctx.fillStyle = '#4a4a55'; ctx.fillRect(m.x - 74, m.y - 13, 148, 13); }
  const ha = o.laughs ?? 0;
  ctx.save(); ctx.translate(m.x + ha * 5.5 * Math.sin(o.t * 34), m.y + ha * 5 * Math.abs(Math.sin(o.t * 17))); ctx.rotate(-a);
  ctx.strokeStyle = ctx.fillStyle = o.back ? '#a9a2a0' : '#6d6472'; ctx.lineCap = 'round';
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(-6, 26); ctx.moveTo(9, -4); ctx.lineTo(6, 26); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 42, 19, 26, 0, 0, 7); ctx.fill();
  // its arms: down to its hands; wide apart, when he may come; asleep they hang limp
  const c = Math.cos(a), s = Math.sin(a), rx = ox * c - oy * s, ry = ox * s + oy * c, hx = !has && up > 0.05 ? 9 + 17 * up : 9, hy = ARM + (open ? o.rest * (1 - up) : -34) + (o.long ?? 0);
  ctx.lineWidth = 8; ctx.beginPath(); if (ha < 0.5) { ctx.moveTo(-14, 52); ctx.quadraticCurveTo(-24, 100, -hx + rx, hy + ry); } if (ha < 2) { ctx.moveTo(14, 52); ctx.quadraticCurveTo(24, 100, hx + rx, hy + ry); } ctx.stroke();
  ctx.beginPath(); if (ha < 0.5) ctx.arc(-hx + rx, hy + ry, 7, 0, 7); if (ha < 2) ctx.arc(hx + rx, hy + ry, 7, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 78, 23, 0, 7); ctx.fill();
  const n = Math.hypot(o.lx, o.ly) || 1;
  eyePair(ctx, 0, 78, 1, open ? 12.5 + 3.5 * (has ? 0.4 : up) : 12, open, ((o.lx * c - o.ly * s) / n) * 5, ((o.lx * s + o.ly * c) / n) * 5, o.back ? '#9ccf3a' : '#f29a2e');
  // (the other troop: brows drawn down over the eyes, and a grin)
  if (o.back) { ctx.strokeStyle = '#3a3436'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-28, 58); ctx.lineTo(-4, 68); ctx.moveTo(28, 58); ctx.lineTo(4, 68); ctx.stroke(); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 88, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke(); }
  // (the hand over her mouth: her head is upside down, so the mouth is over the eyes; and the eyes are two happy arches)
  if (ha >= 0.5) { ctx.strokeStyle = ctx.fillStyle = '#c9c3c1'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-14, 52); ctx.quadraticCurveTo(-42, 74, -4, 95); if (ha >= 2) { ctx.moveTo(14, 52); ctx.quadraticCurveTo(42, 74, 4, 95); } ctx.stroke(); ctx.beginPath(); ctx.arc(-1, 95, 10, 0, 7); ctx.fill(); }
  if (!open) { const u = (o.t * 0.5 + o.i * 0.3) % 1; ctx.fillStyle = '#c9c3d0'; ctx.globalAlpha *= 1 - u; ctx.font = `700 20px ${FONT_UI}`; ctx.fillText('z', 30 + u * 12, 70 - u * 34); }
  ctx.restore();
}
/** one of the babies: a ball with eyes and four little arms; `turn` as it flies */
export function drawBaby(ctx: CanvasRenderingContext2D, x: number, y: number, turn: number, lx: number, ly: number, light = false) {
  const n = Math.hypot(lx, ly) || 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  if (light) { ctx.fillStyle = 'rgba(255, 224, 140, 0.35)'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); }
  ctx.strokeStyle = ctx.fillStyle = '#8f8494'; ctx.lineCap = 'round'; ctx.lineWidth = 5;
  ctx.beginPath(); for (const [dx, dy] of [[-17, -12], [17, -12], [-13, 17], [13, 17]]) { ctx.moveTo(0, 0); ctx.lineTo(dx, dy); } ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill();
  const c = Math.cos(turn), s = Math.sin(turn);
  eyePair(ctx, 0, -2, 0.62, 12.5, true, ((lx * c + ly * s) / n) * 5, ((-lx * s + ly * c) / n) * 5);
  ctx.restore();
}
