/** NOBODY IS HOME, drawn plain and gray (drakeWall.ts; ENG-W5F): the wall, what sticks out over it, the coal and its light, the lava, dust. A sketch by code for the toy; the paint comes when it is judged */
import { FLOOR, type FloorRound } from './drakeFloor.ts';
import { TURN, type TurnRound } from './drakeTurn.ts';
import { END, type EndScene } from './drakeEnd.ts';
import { STILL, WALL, type WallRound } from './drakeWall.ts';
import { coalUp, TAP } from './tapCoal.ts';

type C2 = CanvasRenderingContext2D;
const INK = '#22222a', G = { stone: ['#7c7c88', '#6c6c78', '#868692', '#74747f'], him: '#a3a3ad', spike: '#d6d6dd', eye: '#fdfbf0', lava: '#8e8e98', rock: '#33333c', heat: '255, 176, 84' };
interface Bit { x: number; y: number; vx: number; vy: number; t: number; T: number; r: number; hot: boolean }
/** what flies about: dust and sparks; the blow's ring; the coal's squash; his spikes' shiver. The picture's own, it changes nothing */
export class WallLook {
  bits: Bit[] = []; ring = { t: 9, x: 0, y: 0, big: false }; squash = 1; shiver = 0; private k = 0; private was = { x: 0, y: 0 }; vx = 0; vy = 0; looks = 0; blink = 1.6;
  burst(x: number, y: number, n: number, v: number, hot: boolean) { for (let i = 0; i < n && this.bits.length < 70; i++) { const a = (i / n) * Math.PI * 2 + (this.k++ % 7), s = v * (0.5 + ((i * 7 + this.k * 3) % 10) / 13); this.bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * (hot ? 1 : 0.3) - v * 0.35, t: 0, T: 0.35 + (i % 4) * 0.08, r: (hot ? 3 : 6) + (i % 3), hot }); } }
  gape = 0; private over = false;
  private mouthTurn(dt: number, f: TurnRound) { const e = f.scene, a = e.on ? e.laughs : f.laughs, say = a > 0 ? 0.55 + 0.45 * Math.sin(a * 22) : e.on ? (e.ring && e.ring.t < 0.25 ? 0.35 : 0) : f.now?.deed === 'hop' && f.now.size > 0.5 ? 0.7 : 0; this.gape += (say - this.gape) * Math.min(1, dt * 16); }
  step(dt: number, q: WallRound, him: number, f?: FloorRound | TurnRound) {
    if (f && 'part' in f) { this.mouthTurn(dt, f); f = undefined; this.over = true; } else this.over = false;
    for (const b of this.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.hot ? 600 : 90) * dt; } this.bits = this.bits.filter((b) => b.t < b.T); this.ring.t += dt; this.squash += (1 - this.squash) * Math.min(1, dt * 13); this.shiver = Math.max(0, this.shiver - dt);
    const c = f ? { x: f.x, y: f.y, phase: f.phase === 'flies' ? 'come' : f.phase === 'home' || f.phase === 'back' ? 'home' : 'spot' } : q.coal; this.vx = (c.x - this.was.x) / dt; this.vy = (c.y - this.was.y) / dt; if (Math.abs(this.vx) > 2500) this.vx = this.vy = 0; this.was = { x: c.x, y: c.y };
    // (he looks at the coal while it flies, and else at Pokey: a little late, as somebody does who is not sure)
    const at = c.phase === 'come' || c.phase === 'home' ? c.x : him, to = Math.max(-1, Math.min(1, (at - q.row.x) / 260)); this.looks += (to - this.looks) * Math.min(1, dt * 7);
    if (f) { const say = f.laughs > 0 ? 0.55 + 0.45 * Math.sin(f.laughs * 22) : f.phase === 'tells' ? Math.min(1, f.t * 3) : f.phase === 'flies' && f.t < 0.2 ? 1 : 0; this.gape += (say - this.gape) * Math.min(1, dt * 16); }
    this.blink = q.eyes >= 1 || f || this.over ? this.blink - dt : 1.6; if (this.blink < -0.14) this.blink = 2.3 + (this.k++ % 3) * 0.6;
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
export function drawWall(c: C2, q: WallRound, L: WallLook, t: number, f?: FloorRound | TurnRound) {
  const R = q.row, F = R.floor, far = R.x - WALL.w / 2 - 2, turn = f && 'part' in f ? f : undefined, floor = f && !('part' in f) ? f : undefined; if (floor && floor.spill > 0) spilt(c, floor, t); if (turn && turn.firm < 1) cools(c, turn, t); const S = turn?.scene.on ? turn.scene : undefined, dx = -(S?.come ?? 0); const pose = S ? poseEnd(S, L) : turn ? poseOf(turn, L) : floor ? poseOver(floor, L) : undefined, lift = pose?.lift ?? 0;
  // (lava, gray as all is: light, and it moves. His floor's edge is before it)
  c.fillStyle = G.lava; c.fillRect(R.edge, F + 12, far - R.edge, 300); c.strokeStyle = '#f0f0f4'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let x = R.edge + 5; x < far - 3; x += 4) { const y = F + 13 + 3.5 * Math.sin(x * 0.2 + t * 3); if (x === R.edge + 5) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
  if (S && S.black > 0) { c.globalAlpha = S.black; c.fillStyle = '#33333b'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(R.edge - 2, F, far - R.edge + 4, 20, 5); c.fill(); c.stroke(); c.globalAlpha = 1; }
  c.save(); c.translate(dx, 0);
  // (his back behind the wall, lower than it, and he thinks that is enough: sideways one sees there is a whole dragon there)
  if (lift > 4) { c.fillStyle = '#8f8f9a'; c.strokeStyle = INK; c.lineWidth = 3.5; for (const d of [44, 138]) { const l = Math.min(34, lift + 6); c.beginPath(); c.roundRect(R.x + d, F - lift - 12, 34, l + 12, 9); c.fill(); c.stroke(); c.beginPath(); c.roundRect(R.x + d - 14, F - lift + l - 9, 50, 14, 7); c.fill(); c.stroke(); } }
  { c.save(); c.translate(0, -lift); const wet = pose?.wet ?? 0, h = f ? 190 * (1 + 0.1 * Math.max(0, pose?.chest ?? 0)) * (1 - 0.42 * Math.max(0, pose?.duck ?? 0)) : Math.min(q.high - 40, 190), x0 = R.x + 20, x1 = R.x + 190, b = 2 * Math.sin(t * 2.1); c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.fillStyle = G.spike; for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.17, x = x0 + (x1 - x0) * u, y = F - h * Math.sqrt(Math.max(0, 1 - ((u - 0.25) / 0.78) ** 2)) + b; c.beginPath(); c.moveTo(x - 12, y + 9); c.lineTo(x + 9 + 20 * wet, y - 27 + 4 * i + 26 * wet); c.lineTo(x + 13, y + 11); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#8f8f9a'; c.beginPath(); c.moveTo(x0, F); c.lineTo(x0, F - h * 0.96 + b); c.bezierCurveTo(x0 + 70, F - h * 1.12 + b, x1 - 10, F - h * 0.8, x1, F); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  // (his tail, on the ground behind him: sideways one sees it. It twitches when a stone has gone by)
  c.fillStyle = G.him; c.strokeStyle = INK; c.lineWidth = 3.5; const w = (L.shiver > 0 ? 16 : 5) * Math.sin(t * (L.shiver > 0 ? 16 : 1.3)); c.beginPath(); c.moveTo(R.x + 160, F - 46); c.quadraticCurveTo(R.x + 230, F - 30, R.x + 300, F - 26 - w); c.quadraticCurveTo(R.x + 230, F - 6, R.x + 160, F - 2); c.closePath(); c.fill(); c.stroke();
  c.restore(); glow(c, R.x, F - q.high - 14, 120, q.glow); if (!f) { smoke(c, R.x + 6, F - q.high - q.shows - 46, t); him(c, q, L, t); }
  q.stones.forEach((s, i) => stone(c, R.x + ((s.k * 37) % 9) - 4 + (i === 0 && q.loose1 ? WALL.out : 0), F - s.up - WALL.h / 2, s.k));
  if (pose) { c.save(); c.translate(dx, 0); leans(c, q, pose, L, t); c.restore(); }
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
    c.save(); c.globalAlpha = 1 - 0.85 * sunk; c.translate(q.x + shake + dead, y); if (f.lit === i && !f.gentle) { const u = f.phase === 'tells' ? Math.min(1, f.t / FLOOR.tells) : 1; c.fillStyle = `rgba(${G.heat}, ${(0.5 * u).toFixed(2)})`; c.beginPath(); c.ellipse(0, 4, FLOOR.w * 0.72, 24, 0, 0, 7); c.fill(); }
    c.fillStyle = red ? '#d98a78' : '#3b3b44'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(-FLOOR.w / 2, 0, FLOOR.w, 42, 11); c.fill(); c.stroke();
    if (red) { c.strokeStyle = '#fff1d0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-22, 8); c.lineTo(-10, 20); c.lineTo(-18, 32); c.moveTo(12, 7); c.lineTo(20, 18); c.lineTo(8, 30); c.stroke(); } else { c.strokeStyle = '#5b5b66'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 7); c.lineTo(20, 7); c.stroke(); } c.restore();
  });
}
/** his head, over the wall: he looks at the stone it will go to, opens his mouth, laughs; with nobody doing anything his chin lies on the wall */
interface Pose { head: number; laughs: number; rests: boolean; tilt: number; /** he looks there (-1 .. 1, his left to right) */ looks: number; lift: number; /** his chin goes down so far (0..1) */ duck: number; /** his paw is over the wall and strikes (0..1) */ paw: number; /** he leans to a side (px) */ side: number; /** nose up, eyes shut, very pleased (0..1) */ proud?: number; /** he holds his breath: cheeks round, eyes wide, no smoke (0..1) */ breath?: number; /** a deep one: his chest (0..1) */ chest?: number; /** his tongue is out, to one side, as one does who is very careful (0..1) */ tongue?: number; /** dripping, his spikes hang (0..1) */ wet?: number }
const poseOver = (f: FloorRound, L: WallLook): Pose => { const back = f.phase === 'back' ? Math.min(1, f.t / 0.3) : f.phase === 'flies' && f.rally > 0 ? Math.max(0, 1 - f.t / 0.15) : 0; return poseOf2(f, L, back); };
/** `back`: he will hit it back: chest full, tongue out, his eyes on the stone it will go to (0..1) */
const poseOf2 = (f: FloorRound, L: WallLook, back: number): Pose => ({ head: f.head, laughs: f.laughs, rests: f.phase === 'waits' && f.still > FLOOR.still, tilt: f.phase === 'tells' ? -0.07 : 0, looks: f.lit === null ? L.looks : Math.max(-1, Math.min(1, (f.stones[f.lit].x - f.one.row.x) / 260)), lift: 0, duck: -0.3 * f.breath, paw: 0, side: f.breath > 0.9 ? 1.5 * Math.sin(f.t * 70) : 0, breath: Math.max(f.breath, back), chest: back, tongue: back });
/** round three: what he copies, as big as he is. While he waits for Pokey to begin he looks away, and peeps */
function poseOf(f: TurnRound, L: WallLook): Pose {
  const q = f.now, u = q ? Math.min(1, q.t / TURN.lasts[q.deed]) : 0, half = 0.62, peeps = f.part === 'mine' && !q && f.idle < TURN.first ? (f.t % 2.6 > 1.7 ? L.looks : 0.9) : L.looks, s = q?.size ?? 0; const p: Pose = { head: 1, laughs: f.laughs, rests: false, tilt: 0, looks: peeps, lift: 0, duck: 0, paw: 0, side: 0 };
  if (q?.deed === 'hop') { p.lift = u < half ? 92 * s * 4 * (u / half) * (1 - u / half) : 0; p.duck = u >= half ? 0.35 * s * Math.sin(((u - half) / (1 - half)) * Math.PI) : 0; } else if (q?.deed === 'duck') p.duck = Math.sin(Math.min(1, u / 0.9) * Math.PI) ** 0.6; else if (q?.deed === 'tap') p.paw = Math.sin(u * Math.PI); else if (q?.deed === 'turn') p.looks = 1; else if (q?.deed === 'run') p.side = 12 * Math.sin(u * Math.PI * 4);
  if (f.part === 'his' && !q && f.t < TURN.thinks) p.tilt = 0.1 * Math.sin(f.t * 5); if (f.waits && f.hopping < 0) p.paw = Math.max(p.paw, 0.3); if (f.proud > 0 && !q) { const k = Math.min(1, f.proud * 4, (TURN.proud - f.proud) * 6); p.tilt = 0.3 * k; p.duck = -0.5 * k; p.proud = k; p.side = 3 * Math.sin(f.t * 7) * k; } if (f.no > 0) p.side = 9 * Math.sin(f.no * 27); return p;
}
function leans(c: C2, q: WallRound, f: Pose, L: WallLook, t: number) {
  const R = q.row, wet = f.wet ?? 0, rests = f.rests, bob = f.laughs > 0 ? 5 * Math.abs(Math.sin(f.laughs * 11)) : 0, caught = q.top > q.high + 4, X = R.x - 14 * f.head + f.side, Y = R.floor - Math.max(q.top, 40) - (rests ? 24 : 40) * f.head + 30 * (1 - f.head) - bob - f.lift + (f.duck > 0 ? 58 : 26) * f.duck, tilt = -0.12 * L.gape + (rests ? 0.08 : 0) + f.tilt + 0.1 * f.duck;
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.fillStyle = G.him; c.beginPath(); c.moveTo(R.x + 18, Y + 4); c.quadraticCurveTo(R.x + 74, Y + 20, R.x + 62, R.floor - Math.max(20, q.high - 60) - f.lift); c.lineTo(R.x + 44, R.floor - 6); c.lineTo(R.x + WALL.w / 2 - 6, R.floor - 6); c.lineTo(R.x + WALL.w / 2 - 6, Y + 30); c.closePath(); c.fill(); c.stroke();
  c.save(); c.translate(X, Y); c.rotate(tilt); c.fillStyle = G.spike; for (const [d, h] of [[2, 30], [24, 36], [44, 28]] as const) { c.beginPath(); c.moveTo(d - 11, -22 + d * 0.22); c.lineTo(d + 8 + 24 * wet, -22 - h * (1 - 0.75 * wet) + d * 0.25); c.lineTo(d + 13, -18 + d * 0.3); c.closePath(); c.fill(); c.stroke(); }
  // (under jaw, then the head with its long nose toward Pokey)
  const g = L.gape; c.fillStyle = '#8b8b96'; c.save(); c.translate(26, 10); c.rotate(-0.42 * g); c.beginPath(); c.moveTo(8, 0); c.lineTo(-74, 2); c.quadraticCurveTo(-84, 12, -70, 17); c.lineTo(4, 20); c.closePath(); c.fill(); c.stroke(); c.restore();
  if (f.tongue) { c.fillStyle = '#d98a9a'; c.beginPath(); c.ellipse(-60, 22, 7, 5 + 11 * f.tongue, 0.25, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = G.him; c.beginPath(); c.moveTo(-58, 12); c.quadraticCurveTo(-66, -8, -44, -11); c.quadraticCurveTo(-22, -34, 10, -30); c.quadraticCurveTo(48, -26, 48, 4); c.quadraticCurveTo(46, 22, 26, 17); c.lineTo(-52, 14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.ellipse(-50, -1, 3.4, 2.4, 0, 0, 7); c.fill();
  const air = f.breath ?? 0; if (air > 0.05) { c.fillStyle = G.him; c.beginPath(); c.ellipse(6, 10, 14 + 20 * air, 8 + 15 * air, -0.1, 0, 7); c.fill(); c.stroke(); }
  const shut = (L.blink < 0 && !air) || !!f.proud || (f.laughs > 0 && !caught), r = caught ? 14 : 12.5 + 3 * air, dx = f.looks; for (const [ex, k] of [[-22, 0.86], [2, 1]] as const) { if (shut) { c.lineWidth = 4; c.beginPath(); c.arc(ex, -10, 9 * k, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.lineWidth = 3.5; continue; } c.fillStyle = G.eye; c.beginPath(); c.arc(ex, -13, r * k, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(ex + 5 * dx * k, -13 + (caught ? 0 : 5), (caught ? 4 : 5.8) * k, 0, 7); c.fill(); }
  if (wet) { c.fillStyle = '#e8eef2'; for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i * 0.27) % 1; c.beginPath(); c.ellipse(-58 + i * 27, 18 + 58 * u * u, 2.6, 4.6 * (1 - 0.4 * u), 0, 0, 7); c.fill(); } }
  c.restore(); if (air < 0.1 && !wet) smoke(c, X - 52, Y - 14, t);
  if (f.paw > 0.02) { const k = f.paw; c.save(); c.translate(R.x - 30 - 62 * k, R.floor - q.high - 8 - 40 * k); c.rotate(-0.7 * k); c.fillStyle = '#8b8b96'; c.lineWidth = 3.5; c.beginPath(); c.roundRect(0, -13, 70 * k + 14, 26, 12); c.fill(); c.stroke(); c.fillStyle = G.spike; for (const d of [-8, 1, 10]) { c.beginPath(); c.moveTo(2, d - 5); c.lineTo(-12, d); c.lineTo(2, d + 5); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
}
const poseEnd = (e: EndScene, L: WallLook): Pose => ({ head: 1, laughs: e.laughs, rests: false, tilt: 0.34 * e.breath + (e.part === 'near' || e.part === 'sits' ? -0.05 : 0) - (e.part === 'steps' && e.t < END.looks ? 0.16 : 0), looks: L.looks, lift: e.lifts, duck: 0.35 * e.sits - 0.35 * e.breath, paw: e.ball >= 0 && e.ball < 0.3 && e.t < 1.4 ? 0.8 : 0, side: 0, breath: 0.8 * e.breath, chest: e.breath, wet: e.wet });
/** the end, before him: the spark, Pokey's pot, the white coal, the square ring, the cold coal that he rolls over, the pot's song; and the white */
export function drawEnd(c: C2, e: EndScene, him: { x: number; y: number }, v: { x: number; y: number; w: number; h: number }, t: number) {
  const R = e.one.row, F = R.floor, P = R.edge - END.pot, k = Math.min(1, e.part === 'steps' ? e.t * 2 : 1); c.lineJoin = 'round'; c.strokeStyle = INK; c.globalAlpha = k;
  // (the spark: by Pokey's foot, then in four small hops to the pot, and there it lies down)
  { const u = e.spark, x0 = him.x - 34, sx = x0 + (P - x0) * u, sy = F - 9 - 20 * Math.abs(Math.sin(u * 4 * Math.PI)), low = Math.max(0, Math.min(1, (e.lies - END.back) / 0.4)), back = u >= 1 && e.lies < END.back ? -1 : 1, w = 9 + 5 * low, h = 17 - 8 * low + 1.5 * Math.sin(t * 13); glow(c, sx, sy, 24, 1); c.fillStyle = '#ffcf8a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx - w, sy); c.quadraticCurveTo(sx - w, sy + 9, sx, sy + 9); c.quadraticCurveTo(sx + w, sy + 9, sx + w, sy); c.quadraticCurveTo(sx + w * 0.7, sy - h * 0.5, sx + 2, sy - h); c.quadraticCurveTo(sx - w * 0.8, sy - h * 0.5, sx - w, sy); c.fill(); c.stroke(); c.fillStyle = INK; for (const d of [-3, 4]) { c.beginPath(); if (low > 0.5) { c.rect(sx + d - 2, sy + 2, 4, 1.6); } else c.arc(sx + d + 1.5 * back, sy + 1, 1.7, 0, 7); c.fill(); } }
  // (the pot: on his back, over his head, on the ground)
  { const x = him.x - 20 * (1 - e.lift), y = him.y - 46 - 62 * e.lift, g = e.down, X = x + (P - x) * g, Y = y + (F - 34 - y) * g - 60 * g * (1 - g); c.save(); c.translate(X + (e.sings ? 0.8 * Math.sin(t * 30) : 0), Y); if (g > 0.9) { c.lineWidth = 4; c.beginPath(); c.moveTo(-14, 10); c.lineTo(-19, 33); c.moveTo(14, 10); c.lineTo(19, 33); c.stroke(); } if (e.lit) glow(c, 0, 0, 30, 0.7); c.fillStyle = '#7d7d89'; c.lineWidth = 3; c.beginPath(); c.moveTo(-17, -12); c.quadraticCurveTo(-26, 14, 0, 15); c.quadraticCurveTo(26, 14, 17, -12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#9a9aa6'; c.beginPath(); c.roundRect(-20, -17, 40, 8, 4); c.fill(); c.stroke(); c.fillStyle = '#f4f0dc'; c.beginPath(); c.roundRect(-10, -4, 20, 9, 2); c.fill(); c.restore();
    if (e.sings > 0) for (let i = 0; i < 2; i++) { const u = (e.sings / 1.4 + i / 2) % 1; c.globalAlpha = Math.sin(Math.PI * u); c.fillStyle = c.strokeStyle = '#f4f0dc'; c.lineWidth = 2.5; const nx = X + 6 + 14 * Math.sin(u * 5 + i), ny = Y - 24 - 58 * u; c.beginPath(); c.ellipse(nx, ny, 5, 3.8, -0.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(nx + 4.5, ny - 1); c.lineTo(nx + 4.5, ny - 17); c.lineTo(nx + 10, ny - 12); c.stroke(); c.globalAlpha = 1; c.strokeStyle = INK; } }
  if (e.coal) { const { x, y } = e.coal; for (const [r, a] of [[46, 0.16], [30, 0.3], [21, 0.6]] as const) { c.fillStyle = `rgba(255, 255, 255, ${a})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#ffffff'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, TAP.r * 0.8, 0, 7); c.fill(); c.stroke(); }
  if (e.ring) { const { x, y, t: s } = e.ring, r = 10 + 13 * Math.min(1, s / 1.2), a = Math.max(0, Math.min(1, (7 - s) / 2)); c.save(); c.globalAlpha = 0.9 * a; c.translate(x, y); c.rotate(0.12 * Math.sin(s * 1.4)); c.strokeStyle = '#e8e8ee'; c.lineWidth = 8; c.strokeRect(-r, -r, 2 * r, 2 * r); c.restore(); }
  if (e.ball >= 0) { const x = e.ballX; c.save(); c.translate(x, F - TAP.r); c.rotate(x / TAP.r); c.fillStyle = '#4a4a55'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 9; i++) { const A = (i / 9) * Math.PI * 2, d = TAP.r * (i % 2 ? 0.92 : 1.05); if (i) c.lineTo(Math.cos(A) * d, Math.sin(A) * d); else c.moveTo(d, 0); } c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#6e6e7a'; c.beginPath(); c.moveTo(-9, -3); c.lineTo(-2, 2); c.lineTo(8, -4); c.stroke(); c.restore(); }
  c.globalAlpha = 1; if (e.white > 0) { c.fillStyle = `rgba(250, 250, 252, ${e.white.toFixed(3)})`; c.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80); }
}
/** the lava goes back under his floor, which is black and firm */
function cools(c: C2, f: TurnRound, t: number) { const R = f.one.row, x0 = R.edge - 2 * FLOOR.apart - FLOOR.w - 14; c.fillStyle = G.lava; c.globalAlpha = 1 - f.firm; c.fillRect(x0, R.floor + 8 + 40 * f.firm, R.edge - x0, 300); c.globalAlpha = 1; void t; }
/** round three's coal: it lies there, small and glad; hops on the spot, and when it is struck by both it goes through the wall */
export function drawOurs(c: C2, f: TurnRound, L: WallLook, t: number) {
  const R = f.one.row, F = R.floor, u = f.through >= 0 ? f.through / 0.42 : 0, x = f.x + (R.x + 60 - f.x) * u - (f.nudged && f.part !== 'ours' ? 34 : 0), y = F - TAP.r - (f.through >= 0 ? f.flew + (22 - f.flew) * u * u : f.up), big = f.part === 'ours' && f.hopping === 2 ? 1 : 0;
  if (f.part !== 'done') { c.fillStyle = 'rgba(16, 16, 22, .4)'; c.beginPath(); c.ellipse(x, F + 3, TAP.r * (1.2 - f.up / 320), 5, 0, 0, 7); c.fill(); glow(c, x, y, 46 + 30 * big + 5 * Math.sin(t * 7), 1); c.save(); c.translate(x, y); c.fillStyle = '#ffcf8a'; c.beginPath(); c.moveTo(-TAP.r * 0.85, 0); c.quadraticCurveTo(-TAP.r * 0.7, -TAP.r * 1.2, 3 * Math.sin(t * 17), -TAP.r * (1.9 + 0.5 * big)); c.quadraticCurveTo(TAP.r * 0.7, -TAP.r * 1.2, TAP.r * 0.85, 0); c.fill(); lump(c); c.restore(); }
  for (const s of f.one.loose) { c.globalAlpha = Math.min(1, (2.4 - s.t) * 2); stone(c, s.x, s.y, 3, s.a); c.globalAlpha = 1; } flying(c, L);
}
/** before him: the coal of round two, and where it will come down */
export function drawFlight(c: C2, f: FloorRound, L: WallLook, t: number) {
  const R = f.one.row, F = R.floor, on = f.phase === 'flies' || f.phase === 'home' || f.phase === 'back'; if (f.phase === 'flies') { const u = Math.min(1, f.t / f.flies); c.fillStyle = 'rgba(16, 16, 22, .42)'; c.beginPath(); c.ellipse(f.stones[f.to].x, F + 4, 10 + 14 * u, 3 + 4 * u, 0, 0, 7); c.fill(); }
  if (on) { glow(c, f.x, f.y, f.close ? 104 : f.his ? 70 : 48, 1); c.save(); c.translate(f.x, f.y); const V = Math.hypot(L.vx, L.vy), a = V > 40 ? Math.atan2(-L.vy, -L.vx) : -Math.PI / 2, long = TAP.r * (1.2 + Math.min(1.5, V / 280)); c.save(); c.rotate(a + 0.12 * Math.sin(t * 19)); c.fillStyle = '#ffcf8a'; c.beginPath(); c.moveTo(0, -TAP.r * 0.85); c.quadraticCurveTo(long * 0.7, -TAP.r * 0.7, TAP.r * 0.5 + long, 0); c.quadraticCurveTo(long * 0.7, TAP.r * 0.7, 0, TAP.r * 0.85); c.fill(); c.restore(); c.rotate(t * 5); lump(c); c.restore(); }
  for (const s of f.one.loose) { c.globalAlpha = Math.min(1, (2.4 - s.t) * 2); stone(c, s.x, s.y, 3, s.a); c.globalAlpha = 1; } flying(c, L);
}
function lump(c: C2) { c.fillStyle = G.rock; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 9; i++) { const A = (i / 9) * Math.PI * 2, d = TAP.r * (i % 2 ? 0.92 : 1.05); if (i) c.lineTo(Math.cos(A) * d, Math.sin(A) * d); else c.moveTo(d, 0); } c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#ffb454'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -3); c.lineTo(-3, 2); c.lineTo(1, -7); c.lineTo(10, -5); c.moveTo(-3, 2); c.lineTo(3, 11); c.stroke(); }
function flying(c: C2, L: WallLook) {
  for (const b of L.bits) { const u = b.t / b.T; c.fillStyle = b.hot ? `rgba(255, 200, 120, ${(1 - u).toFixed(2)})` : `rgba(205, 205, 214, ${(0.65 * (1 - u)).toFixed(2)})`; c.beginPath(); c.arc(b.x, b.y, b.r * (b.hot ? 1 - 0.6 * u : 0.8 + u), 0, 7); c.fill(); }
  if (L.ring.t < 0.24) { const u = L.ring.t / 0.24; c.strokeStyle = '#fff3d8'; c.lineWidth = 7 * (1 - u) + 1; c.beginPath(); c.arc(L.ring.x, L.ring.y, (L.ring.big ? 30 : 18) + 42 * u, 0, 7); c.stroke(); }
}
