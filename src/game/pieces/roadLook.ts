/** the road he walks asleep (sleepWalk.ts), drawn: fireflies shoulder to shoulder, none where a hole is, sinking a little under his feet; GRAY STAND-IN */
import { onRoad, WALK, type Road, type WalkRow, type WalkRun } from '../sleepWalk.ts';

/** what the road winds round, always BEHIND it, its crown running out of the top of the picture; and the two on their limb. GRAY STAND-IN */
export function drawRound(ctx: CanvasRenderingContext2D, l: WalkRow, dream: boolean, t: number) {
  const r = l.round, bark = dream ? '#2c4f7e' : '#43434d', edge = dream ? '#234168' : '#3a3a43', leaf = dream ? '#28527f' : '#3e3e48';
  if (r) {
    const foot = l.soft + 10;
    ctx.fillStyle = bark;
    ctx.beginPath(); ctx.moveTo(r.x - r.w * 0.8, foot); ctx.quadraticCurveTo(r.x - r.w / 2, foot - 90, r.x - r.w / 2, foot - 220); ctx.lineTo(r.x - r.w * 0.42, r.top); ctx.lineTo(r.x + r.w * 0.42, r.top);
    ctx.lineTo(r.x + r.w / 2, foot - 220); ctx.quadraticCurveTo(r.x + r.w / 2, foot - 90, r.x + r.w * 0.8, foot); ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 5;
    for (const k of [-0.25, 0.02, 0.27]) { ctx.beginPath(); ctx.moveTo(r.x + r.w * k, foot - 30); ctx.quadraticCurveTo(r.x + r.w * (k + 0.06), (foot + r.top) / 2, r.x + r.w * k * 0.9, r.top + 60); ctx.stroke(); }
    ctx.fillStyle = leaf;
    for (const [dx, dy, s] of [[-210, 10, 120], [-90, -50, 150], [60, -70, 165], [205, -5, 125], [0, -170, 170]]) { ctx.beginPath(); ctx.ellipse(r.x + dx, r.top + dy, s, s * 0.62, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  const q = l.talk;
  if (!q) return;
  ctx.fillStyle = edge;
  ctx.beginPath(); ctx.roundRect(q.x - 26, q.y, 170, 11, 5); ctx.fill();
  ctx.save(); ctx.translate(q.x * 2, 0); ctx.scale(-1, 1); // (she looks at the road)
  // (a small round bird, and one light beside her)
  ctx.fillStyle = '#7fb59a'; ctx.beginPath(); ctx.ellipse(q.x, q.y - 13, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(q.x + 6, q.y - 28 + Math.sin(t * 9) * 0.8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33483f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x + 13, q.y - 28); ctx.lineTo(q.x + 25, q.y - 30); ctx.stroke();
  ctx.fillStyle = '#1b2420'; ctx.beginPath(); ctx.arc(q.x + 8, q.y - 30, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 226, 130, 0.25)'; ctx.beginPath(); ctx.arc(q.x + 44, q.y - 16, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffeaa0'; ctx.beginPath(); ctx.arc(q.x + 44, q.y - 16, 4.5, 0, Math.PI * 2); ctx.fill();
}

const EVERY = 17;
export function drawRoad(ctx: CanvasRenderingContext2D, r: Road, w: WalkRun, t: number, form: number, view: { x: number; w: number }) {
  const me = onRoad(r, w.s), sinking = w.phase === 'sink' || w.phase === 'down';
  // (the hole he comes to next: the last light before it blinks, slowly, so the hole is seen by more than what is missing)
  const next = w.phase === 'walk' || w.phase === 'look' ? r.holes.find((h) => w.s < (w.air >= 0 ? h.a : h.b - WALK.foot)) : undefined, last = next ? Math.floor((next.a - 0.01) / EVERY) * EVERY : -1, wink = 0.5 + 0.5 * Math.sin(t * 5.2);
  for (let s = 0; s <= r.len; s += EVERY) {
    if (r.holes.some((h) => s > h.a && s < h.b)) continue;
    const q = onRoad(r, s);
    if (q.x < view.x - 40 || q.x > view.x + view.w + 40) continue;
    // (they come in from where they hung, one after another along the way)
    const f = Math.max(0, Math.min(1, form * 2.2 - (s / r.len) * 1.2)), e = 1 - (1 - f) ** 3, far = 1 - e, a = s * 0.37;
    const near = w.air < 0 && !sinking && Math.abs(s - w.s) < 40 ? 1 - Math.abs(s - w.s) / 40 : 0;
    const x = q.x + far * 70 * Math.sin(a * 3.1), y = q.y + 5 + 2 * Math.sin(t * 1.9 + a) + near * 5 - far * (30 + 50 * Math.abs(Math.cos(a * 2.3)));
    const mark = s === last && f >= 1;
    ctx.fillStyle = mark ? `rgba(255, 170, 84, ${0.12 + 0.4 * wink})` : `rgba(255, 214, 120, ${(0.16 + 0.16 * near) * (0.4 + 0.6 * e)})`;
    ctx.beginPath(); ctx.arc(x, y, mark ? 15 + 15 * wink : 15 + 5 * near, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mark ? `rgba(255, 236, 196, ${0.35 + 0.65 * wink})` : `rgba(255, 248, 210, ${0.5 + 0.5 * e})`;
    ctx.beginPath(); ctx.arc(x, y, mark ? 5 + 4.5 * wink : 5.6, 0, Math.PI * 2); ctx.fill();
  }
  // (a miss: a handful of them under him, all the way down)
  if (sinking) for (let k = -3; k <= 3; k++) {
    const x = me.x + k * 11, y = me.y + w.sunk + 4 + k * k * -0.9 + 2 * Math.sin(t * 3 + k);
    ctx.fillStyle = 'rgba(255, 214, 120, 0.25)'; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8d2'; ctx.beginPath(); ctx.arc(x, y, 5.6, 0, Math.PI * 2); ctx.fill();
  }
}
/** the end: the road lets go of its shape, from its foot up; each light rises past him and stays, a star */
export function drawStars(ctx: CanvasRenderingContext2D, r: Road, t: number, now: number) {
  const C = WALK.close, top = Math.min(...r.pts.map((q) => q.y)), x0 = Math.min(...r.pts.map((q) => q.x)), x1 = Math.max(...r.pts.map((q) => q.x)), n = Math.floor(r.len / EVERY);
  for (let k = 0; k <= n; k++) {
    const s = k * EVERY;
    if (r.holes.some((h) => s > h.a && s < h.b)) continue;
    const q = onRoad(r, s), u = Math.max(0, Math.min(1, (t - C.wait - (C.rise * k) / n) / C.up)), e = u * u * (3 - 2 * u), a = Math.abs(Math.sin(k * 78.233) * 43758.5453) % 1, b = Math.abs(Math.sin(k * 12.9898) * 24634.6345) % 1;
    // (scattered over the sky above the last of the road, wider than it was)
    const x = q.x + (x0 - 120 + (x1 - x0 + 330) * a - q.x) * e + 16 * Math.sin(u * 7 + k) * (1 - u) * u * 4, y = q.y + 5 + (top - 130 - 470 * b - q.y) * e, tw = 0.65 + 0.35 * Math.sin(now * (1.3 + a) + k);
    ctx.fillStyle = `rgba(255, 222, 140, ${0.18 - 0.08 * e})`; ctx.beginPath(); ctx.arc(x, y, 15 + 7 * e, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 250, 220, ${1 - (1 - tw) * e})`; ctx.beginPath(); ctx.arc(x, y, 5.6 + (1.4 - 2.6 * b) * e, 0, Math.PI * 2); ctx.fill();
  }
}
/** his eyelid, over the open eye his walk is painted with, till his walk asleep is painted (the lead's list) */
export function drawLid(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, air: boolean) {
  ctx.save();
  ctx.translate(x + dir * (air ? 14.5 : 9.5), y - (air ? 64.5 : 73));
  ctx.fillStyle = '#4a2c1c';
  ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8cfae'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -2, 4.6, 0.35, Math.PI - 0.35); ctx.stroke();
  ctx.restore();
}
