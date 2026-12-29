/** NOBODY IS HOME, drawn plain and gray (drakeWall.ts; ENG-W5F): the wall, what sticks out over it, the coal and its light, the lava, dust. A sketch by code for the toy; the paint comes when it is judged */
import { FLOOR, type FloorRound } from './drakeFloor.ts';
import { STILL, WALL, type WallRound } from './drakeWall.ts';
import { coalUp, TAP } from './tapCoal.ts';

type C2 = CanvasRenderingContext2D;
const INK = '#22222a', G = { stone: ['#7c7c88', '#6c6c78', '#868692', '#74747f'], him: '#a3a3ad', spike: '#d6d6dd', eye: '#fdfbf0', lava: '#8e8e98', rock: '#33333c', heat: '255, 176, 84' };
interface Bit { x: number; y: number; vx: number; vy: number; t: number; T: number; r: number; hot: boolean }
/** what flies about: dust and sparks; the blow's ring; the coal's squash; his spikes' shiver. The picture's own, it changes nothing */
export class WallLook {
  bits: Bit[] = []; ring = { t: 9, x: 0, y: 0, big: false }; squash = 1; shiver = 0; private k = 0; private was = { x: 0, y: 0 }; vx = 0; vy = 0; looks = 0; blink = 1.6;
  burst(x: number, y: number, n: number, v: number, hot: boolean) { for (let i = 0; i < n && this.bits.length < 70; i++) { const a = (i / n) * Math.PI * 2 + (this.k++ % 7), s = v * (0.5 + ((i * 7 + this.k * 3) % 10) / 13); this.bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * (hot ? 1 : 0.3) - v * 0.35, t: 0, T: 0.35 + (i % 4) * 0.08, r: (hot ? 3 : 6) + (i % 3), hot }); } }
  gape = 0;
  step(dt: number, q: WallRound, him: number, f?: FloorRound) {
    for (const b of this.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.hot ? 600 : 90) * dt; } this.bits = this.bits.filter((b) => b.t < b.T); this.ring.t += dt; this.squash += (1 - this.squash) * Math.min(1, dt * 13); this.shiver = Math.max(0, this.shiver - dt);
    const c = f ? { x: f.x, y: f.y, phase: f.phase === 'flies' ? 'come' : f.phase === 'home' ? 'home' : 'spot' } : q.coal; this.vx = (c.x - this.was.x) / dt; this.vy = (c.y - this.was.y) / dt; if (Math.abs(this.vx) > 2500) this.vx = this.vy = 0; this.was = { x: c.x, y: c.y };
    // (he looks at the coal while it flies, and else at Pokey: a little late, as somebody does who is not sure)
    const at = c.phase === 'come' || c.phase === 'home' ? c.x : him, to = Math.max(-1, Math.min(1, (at - q.row.x) / 260)); this.looks += (to - this.looks) * Math.min(1, dt * 7);
    if (f) { const say = f.laughs > 0 ? 0.55 + 0.45 * Math.sin(f.laughs * 22) : f.phase === 'tells' ? Math.min(1, f.t * 3) : f.phase === 'flies' && f.t < 0.2 ? 1 : 0; this.gape += (say - this.gape) * Math.min(1, dt * 16); }
    this.blink = q.eyes >= 1 || f ? this.blink - dt : 1.6; if (this.blink < -0.14) this.blink = 2.3 + (this.k++ % 3) * 0.6;
  }
}
function glow(c: C2, x: number, y: number, r: number, k: number) { if (k <= 0) return; for (const [s, a] of [[1, 0.14], [0.64, 0.2], [0.34, 0.4]] as const) { c.fillStyle = `rgba(${G.heat}, ${(a * Math.min(1, k)).toFixed(3)})`; c.beginPath(); c.arc(x, y, r * s, 0, 7); c.fill(); } }
/** him, as much as is over the wall: his back's spikes, the dome of his head, two eyes. `S` px over the wall's top */
function him(c: C2, q: WallRound, L: WallLook, t: number) {
  const F = q.row.floor, S = q.shows, x = q.row.x + (L.shiver > 0 ? 3 * Math.sin(L.shiver * 90) : 0), top = F - q.high - S - (q.laughs > 0 ? 4 * Math.abs(Math.sin(q.laughs * 14)) : 0), breath = q.eyes > 0 || S > 1 ? 0 : 1.5 * Math.sin(t * 2.1); c.lineWidth = 3.5; c.lineJoin = 'round'; c.strokeStyle = INK;
  c.fillStyle = G.spike; for (const [d, h] of [[-24, 34], [0, 44], [24, 34]] as const) { const y = top + 6 + Math.abs(d) * 0.34 + breath; c.beginPath(); c.moveTo(x + d - 13, y + 8); c.lineTo(x + d + 2, y - h); c.lineTo(x + d + 13, y + 8); c.closePath(); c.fill(); c.stroke(); }
  if (S < 1) return;
  c.fillStyle = G.him; c.beginPath(); c.moveTo(x - 33, F - q.high + 26); c.lineTo(x - 33, top + 30); c.quadraticCurveTo(x - 31, top + 2, x, top); c.quadraticCurveTo(x + 31, top + 2, x + 33, top + 30); c.lineTo(x + 33, F - q.high + 26); c.closePath(); c.fill(); c.stroke();
  // (caught: wide open. Else as he dares)
  const caught = q.top > q.high + 2 && q.eyes < 0.05, R = caught ? 14.5 : 13, shut = !caught && (L.blink < 0 || q.laughs > 0), /* (caught: at Pokey; or after the stone, there it goes; or down, at what is left) */ after = q.drops % 3 === 2, low = q.drops % 3 === 0;
  for (const d of [-1, 1]) { const X = x + d * 15, Y = top + 24; if (shut) { c.beginPath(); c.moveTo(X - 10, Y); c.quadraticCurveTo(X, Y + (q.laughs > 0 ? -12 : 7), X + 10, Y); c.stroke(); continue; } c.fillStyle = G.eye; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(X + (caught ? (after ? 6 : low ? -1.5 : L.looks * 5.5) : L.looks * 5.5), Y + (caught ? (after ? 1 : low ? 7 : 0) : 4), caught ? 4 : 6.2, 0, 7); c.fill(); }
}
function smoke(c: C2, x: number, y: number, t: number) { for (let i = 0; i < 3; i++) { const u = (t * 0.28 + i / 3) % 1; c.strokeStyle = `rgba(235, 235, 240, ${(0.5 * Math.sin(Math.PI * u)).toFixed(2)})`; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); const X = x + 10 * Math.sin(t + i * 2) * u, Y = y - 80 * u; c.moveTo(X, Y); c.quadraticCurveTo(X + 11, Y - 10, X, Y - 19); c.quadraticCurveTo(X - 10, Y - 28, X, Y - 36); c.stroke(); } }
function stone(c: C2, x: number, y: number, k: number, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = G.stone[(k * 7) % 4]; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(-WALL.w / 2 + 2, -WALL.h / 2 + 1, WALL.w - 4, WALL.h - 2, 7); c.fill(); c.stroke(); c.restore(); }

/** behind Pokey: the lava, him, the wall */
export function drawWall(c: C2, q: WallRound, L: WallLook, t: number, f?: FloorRound) {
  const R = q.row, F = R.floor, far = R.x - WALL.w / 2 - 2; if (f && f.spill > 0) spilt(c, f, t);
  // (lava, gray as all is: light, and it moves. His floor's edge is before it)
  c.fillStyle = G.lava; c.fillRect(R.edge, F + 12, far - R.edge, 300); c.strokeStyle = '#f0f0f4'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let x = R.edge + 5; x < far - 3; x += 4) { const y = F + 13 + 3.5 * Math.sin(x * 0.2 + t * 3); if (x === R.edge + 5) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
  // (his back behind the wall, lower than it, and he thinks that is enough: sideways one sees there is a whole dragon there)
  { const h = Math.min(q.high - 40, 190), x0 = R.x + 20, x1 = R.x + 190, b = 2 * Math.sin(t * 2.1); c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.fillStyle = G.spike; for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.17, x = x0 + (x1 - x0) * u, y = F - h * Math.sqrt(Math.max(0, 1 - ((u - 0.25) / 0.78) ** 2)) + b; c.beginPath(); c.moveTo(x - 12, y + 9); c.lineTo(x + 9, y - 27 + 4 * i); c.lineTo(x + 13, y + 11); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#8f8f9a'; c.beginPath(); c.moveTo(x0, F); c.lineTo(x0, F - h * 0.96 + b); c.bezierCurveTo(x0 + 70, F - h * 1.12 + b, x1 - 10, F - h * 0.8, x1, F); c.closePath(); c.fill(); c.stroke(); }
  // (his tail, on the ground behind him: sideways one sees it. It twitches when a stone has gone by)
  c.fillStyle = G.him; c.strokeStyle = INK; c.lineWidth = 3.5; const w = (L.shiver > 0 ? 16 : 5) * Math.sin(t * (L.shiver > 0 ? 16 : 1.3)); c.beginPath(); c.moveTo(R.x + 160, F - 46); c.quadraticCurveTo(R.x + 230, F - 30, R.x + 300, F - 26 - w); c.quadraticCurveTo(R.x + 230, F - 6, R.x + 160, F - 2); c.closePath(); c.fill(); c.stroke();
  glow(c, R.x, F - q.high - 14, 120, q.glow); if (!f) { smoke(c, R.x + 6, F - q.high - q.shows - 46, t); him(c, q, L, t); }
  q.stones.forEach((s, i) => stone(c, R.x + ((s.k * 37) % 9) - 4 + (i === 0 && q.loose1 ? WALL.out : 0), F - s.up - WALL.h / 2, s.k));
  if (f) leans(c, f, L, t);
}
/** before him: the coal, its shadow and light, what flies */
export function drawCoal(c: C2, q: WallRound, L: WallLook, t: number) {
  const o = q.coal, F = q.row.floor, lies = o.phase === 'spot' && q.still > STILL.after, y = lies ? F - TAP.r : o.y, on = o.phase !== 'wait' && o.phase !== 'away', live = 1 - q.dark;
  if (on) {
    const k = o.phase === 'come' ? Math.min(1, o.t / o.arc.T) : 1 - Math.min(1, coalUp(o, F) / 160), sx = o.phase === 'come' ? o.arc.x1 : o.x; if (o.phase !== 'home') { c.fillStyle = 'rgba(16, 16, 22, .4)'; c.beginPath(); c.ellipse(sx, F + 3, TAP.r * (0.5 + 0.7 * k), 3 + 3 * k, 0, 0, 7); c.fill(); }
    glow(c, o.x, y, 46 + 5 * Math.sin(t * 7), live * (lies ? 0.55 : 1)); c.save(); c.translate(o.x, y);
    const V = Math.hypot(L.vx, L.vy), a = V > 40 ? Math.atan2(-L.vy, -L.vx) : -Math.PI / 2, long = TAP.r * (1.2 + Math.min(1.5, V / 280)) * (lies ? 0.75 : 1) * live; if (long > 2) { c.save(); c.rotate(a + 0.12 * Math.sin(t * 19)); c.fillStyle = '#ffcf8a'; c.beginPath(); c.moveTo(0, -TAP.r * 0.85); c.quadraticCurveTo(long * 0.7, -TAP.r * 0.7, TAP.r * 0.5 + long, 0); c.quadraticCurveTo(long * 0.7, TAP.r * 0.7, 0, TAP.r * 0.85); c.fill(); c.restore(); }
    c.scale(2 - L.squash, L.squash); c.rotate(o.x / (TAP.r * 2.4)); c.fillStyle = G.rock; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 9; i++) { const A = (i / 9) * Math.PI * 2, d = TAP.r * (i % 2 ? 0.92 : 1.05); if (i) c.lineTo(Math.cos(A) * d, Math.sin(A) * d); else c.moveTo(d, 0); } c.closePath(); c.fill(); c.stroke();
    if (live > 0) { c.globalAlpha = live; c.strokeStyle = '#ffb454'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -3); c.lineTo(-3, 2); c.lineTo(1, -7); c.lineTo(10, -5); c.moveTo(-3, 2); c.lineTo(3, 11); c.stroke(); c.globalAlpha = 1; } c.restore();
  }
  for (const s of q.loose) { c.globalAlpha = Math.min(1, (2.4 - s.t) * 2); stone(c, s.x, s.y, 3, s.a); c.globalAlpha = 1; }
  flying(c, L);
}

/** the lava over his floor, and three stones in it: black holds, red (light, cracked, it shakes under him) does not; the one it will come down on is lit */
function spilt(c: C2, f: FloorRound, t: number) {
  const R = f.one.row, F = R.floor, x0 = f.stones[0].x - FLOOR.w / 2 - 14, k = f.spill; c.fillStyle = '#25252c'; c.fillRect(x0, F - 7, R.edge - x0, 20); c.fillStyle = G.lava; c.fillRect(x0, F + 12 + 60 * (1 - k), R.edge - x0 + 1, 330);
  c.strokeStyle = '#f0f0f4'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let x = x0 + 4; x < R.edge; x += 4) { const y = F + 13 + 60 * (1 - k) + 3.5 * Math.sin(x * 0.2 + t * 3); if (x === x0 + 4) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
  f.stones.forEach((q, i) => {
    const on = f.at === i && !f.hop, sunk = Number.isNaN(q.gone) ? 0 : Math.min(1, q.gone / FLOOR.sinks) * (q.gone > FLOOR.back - 0.4 ? (FLOOR.back - q.gone) / 0.4 : 1), red = q.hot > 0, shake = red && on ? 2.2 * Math.sin(t * 60) * Math.min(1, q.hot) : 0, y = F + 46 * sunk + (on ? 2 : 0), dead = f.no > 0 && on ? 3 * Math.sin(f.no * 50) : 0;
    c.save(); c.globalAlpha = 1 - 0.85 * sunk; c.translate(q.x + shake + dead, y); if (f.aims === i && !f.gentle) { const u = f.phase === 'tells' ? Math.min(1, f.t / FLOOR.tells) : 1; c.fillStyle = `rgba(${G.heat}, ${(0.5 * u).toFixed(2)})`; c.beginPath(); c.ellipse(0, 4, FLOOR.w * 0.72, 24, 0, 0, 7); c.fill(); }
    c.fillStyle = red ? '#d98a78' : '#3b3b44'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(-FLOOR.w / 2, 0, FLOOR.w, 42, 11); c.fill(); c.stroke();
    if (red) { c.strokeStyle = '#fff1d0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-22, 8); c.lineTo(-10, 20); c.lineTo(-18, 32); c.moveTo(12, 7); c.lineTo(20, 18); c.lineTo(8, 30); c.stroke(); } else { c.strokeStyle = '#5b5b66'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 7); c.lineTo(20, 7); c.stroke(); } c.restore();
  });
}
/** his head, over the wall: he looks at the stone it will go to, opens his mouth, laughs; with nobody doing anything his chin lies on the wall */
function leans(c: C2, f: FloorRound, L: WallLook, t: number) {
  const q = f.one, R = q.row, rests = f.phase === 'waits' && f.still > FLOOR.still, bob = f.laughs > 0 ? 5 * Math.abs(Math.sin(f.laughs * 11)) : 0, caught = q.top > q.high + 4, X = R.x - 14 * f.head, Y = R.floor - q.top - (rests ? 24 : 40) * f.head + 30 * (1 - f.head) - bob, tilt = -0.12 * L.gape + (rests ? 0.08 : 0) + (f.phase === 'tells' ? -0.07 : 0);
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.fillStyle = G.him; c.beginPath(); c.moveTo(R.x + 18, Y + 4); c.quadraticCurveTo(R.x + 74, Y + 20, R.x + 52, R.floor - q.high + 60); c.lineTo(R.x + 40, R.floor - 6); c.lineTo(R.x + WALL.w / 2 - 6, R.floor - 6); c.lineTo(R.x + WALL.w / 2 - 6, Y + 30); c.closePath(); c.fill(); c.stroke();
  c.save(); c.translate(X, Y); c.rotate(tilt); c.fillStyle = G.spike; for (const [d, h] of [[2, 30], [24, 36], [44, 28]] as const) { c.beginPath(); c.moveTo(d - 11, -22 + d * 0.22); c.lineTo(d + 8, -22 - h + d * 0.25); c.lineTo(d + 13, -18 + d * 0.3); c.closePath(); c.fill(); c.stroke(); }
  // (under jaw, then the head with its long nose toward Pokey)
  const g = L.gape; c.fillStyle = '#8b8b96'; c.save(); c.translate(26, 10); c.rotate(-0.42 * g); c.beginPath(); c.moveTo(8, 0); c.lineTo(-74, 2); c.quadraticCurveTo(-84, 12, -70, 17); c.lineTo(4, 20); c.closePath(); c.fill(); c.stroke(); c.restore();
  c.fillStyle = G.him; c.beginPath(); c.moveTo(-58, 12); c.quadraticCurveTo(-66, -8, -44, -11); c.quadraticCurveTo(-22, -34, 10, -30); c.quadraticCurveTo(48, -26, 48, 4); c.quadraticCurveTo(46, 22, 26, 17); c.lineTo(-52, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.ellipse(-50, -1, 3.4, 2.4, 0, 0, 7); c.fill();
  const shut = L.blink < 0 || (f.laughs > 0 && !caught), r = caught ? 14 : 12.5, at = f.aims, dx = at === null ? L.looks : Math.max(-1, Math.min(1, (f.stones[at].x - R.x) / 260)); for (const [ex, k] of [[-22, 0.86], [2, 1]] as const) { if (shut) { c.lineWidth = 4; c.beginPath(); c.arc(ex, -10, 9 * k, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.lineWidth = 3.5; continue; } c.fillStyle = G.eye; c.beginPath(); c.arc(ex, -13, r * k, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(ex + 5 * dx * k, -13 + (caught ? 0 : 5), (caught ? 4 : 5.8) * k, 0, 7); c.fill(); }
  c.restore(); smoke(c, X - 52, Y - 14, t);
}
/** before him: the coal of round two, and where it will come down */
export function drawFlight(c: C2, f: FloorRound, L: WallLook, t: number) {
  const R = f.one.row, F = R.floor, on = f.phase === 'flies' || f.phase === 'home'; if (f.phase === 'flies') { const u = Math.min(1, f.t / f.flies); c.fillStyle = 'rgba(16, 16, 22, .42)'; c.beginPath(); c.ellipse(f.stones[f.to].x, F + 4, 10 + 14 * u, 3 + 4 * u, 0, 0, 7); c.fill(); }
  if (on) { glow(c, f.x, f.y, f.his ? 74 : 48, 1); c.save(); c.translate(f.x, f.y); const V = Math.hypot(L.vx, L.vy), a = V > 40 ? Math.atan2(-L.vy, -L.vx) : -Math.PI / 2, long = TAP.r * (1.2 + Math.min(1.5, V / 280)); c.save(); c.rotate(a + 0.12 * Math.sin(t * 19)); c.fillStyle = '#ffcf8a'; c.beginPath(); c.moveTo(0, -TAP.r * 0.85); c.quadraticCurveTo(long * 0.7, -TAP.r * 0.7, TAP.r * 0.5 + long, 0); c.quadraticCurveTo(long * 0.7, TAP.r * 0.7, 0, TAP.r * 0.85); c.fill(); c.restore(); c.rotate(t * 5); lump(c); c.restore(); }
  for (const s of f.one.loose) { c.globalAlpha = Math.min(1, (2.4 - s.t) * 2); stone(c, s.x, s.y, 3, s.a); c.globalAlpha = 1; } flying(c, L);
}
function lump(c: C2) { c.fillStyle = G.rock; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 9; i++) { const A = (i / 9) * Math.PI * 2, d = TAP.r * (i % 2 ? 0.92 : 1.05); if (i) c.lineTo(Math.cos(A) * d, Math.sin(A) * d); else c.moveTo(d, 0); } c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#ffb454'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -3); c.lineTo(-3, 2); c.lineTo(1, -7); c.lineTo(10, -5); c.moveTo(-3, 2); c.lineTo(3, 11); c.stroke(); }
function flying(c: C2, L: WallLook) {
  for (const b of L.bits) { const u = b.t / b.T; c.fillStyle = b.hot ? `rgba(255, 200, 120, ${(1 - u).toFixed(2)})` : `rgba(205, 205, 214, ${(0.65 * (1 - u)).toFixed(2)})`; c.beginPath(); c.arc(b.x, b.y, b.r * (b.hot ? 1 - 0.6 * u : 0.8 + u), 0, 7); c.fill(); }
  if (L.ring.t < 0.24) { const u = L.ring.t / 0.24; c.strokeStyle = '#fff3d8'; c.lineWidth = 7 * (1 - u) + 1; c.beginPath(); c.arc(L.ring.x, L.ring.y, (L.ring.big ? 30 : 18) + 42 * u, 0, 7); c.stroke(); }
}
