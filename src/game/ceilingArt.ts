/**
 * ceilingArt — the look of a ceiling that stops his head (ceilingStone.ts, ENG-W6LIGHTS): NAMED STAND-INS, code-drawn in gray, till their paint. It must look like nothing he has ever hopped
 * through: great square stones, dark, and he sees their UNDERSIDE, a deep slab going back over his head. A face lies across it asleep, looking down; open, the stone stands up at the back of its
 * hole like a lid, and its face looks out at him from there.
 */
import { HALL } from './dugPaint.ts'; // [ENG-W6MUD]
import { CEIL, fallWide, isShut, stoneLeft, type CeilingRow, type CeilingStone } from './ceilingStone.ts';

const G = { top: '#8d8d96', front: '#5e5e68', front2: '#666670', under: '#44444d', under2: '#4a4a54', joint: '#2c2c33', edge: '#26262b', light: '#fffbe8', face: '#b9b9c2', faceEdge: '#8b8b95', dark: '#1d1d22' } as const;
/** how far down behind his head the underside is seen (px) */
const DEEP = 14;
const TAU = Math.PI * 2;

/** the sleeping, breathing, waking face, `w` by `h`, its middle at (x, y); `open` its lids, `swell` how it breathes in, `him` where it looks */
function face(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, open: number, swell: number, gx: number, gy: number) {
  const ex = w * 0.25, ey = -h * 0.08, r = h * 0.27 * (1 + 0.1 * swell);
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = G.faceEdge; ctx.beginPath(); ctx.roundRect(-w / 2 - 2 * swell, -h / 2 - swell, w + 4 * swell, h + 2 * swell, h * 0.36); ctx.fill();
  ctx.fillStyle = G.face; ctx.beginPath(); ctx.roundRect(-w / 2 + 3 - 2 * swell, -h / 2 + 3 - swell, w - 6 + 4 * swell, h - 6 + 2 * swell, h * 0.32); ctx.fill();
  // (the brow, one long bar; the nose)
  ctx.fillStyle = G.faceEdge; ctx.fillRect(-w * 0.41, -h * 0.4 - 3 * open - 2 * swell, w * 0.82, 5);
  ctx.beginPath(); ctx.moveTo(-5, -h * 0.2); ctx.lineTo(5, -h * 0.2); ctx.lineTo(11, h * 0.2); ctx.lineTo(-11, h * 0.2); ctx.fill();
  for (const d of [-1, 1]) {
    if (open < 0.1) { ctx.strokeStyle = G.edge; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(d * ex - r, ey); ctx.quadraticCurveTo(d * ex, ey + r * 0.8, d * ex + r, ey); ctx.stroke(); continue; }
    ctx.fillStyle = G.edge; ctx.beginPath(); ctx.ellipse(d * ex, ey, r + 3, (r + 3) * open, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = G.light; ctx.beginPath(); ctx.ellipse(d * ex, ey, r, r * open, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = G.edge; ctx.beginPath(); ctx.arc(d * ex + gx * r * 0.45, ey + gy * r * 0.45 * open, r * 0.42, 0, TAU); ctx.fill();
  }
  // (its mouth: a line asleep; round as it draws its breath; open, it smiles)
  ctx.fillStyle = G.edge; ctx.beginPath(); ctx.ellipse(0, h * 0.33, 12 - 5 * swell, 2 + 5 * swell, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
const look = (x: number, y: number, him: { x: number; y: number }): [number, number] => { const dx = him.x - x, dy = him.y - 60 - y, f = Math.max(1, Math.hypot(dx, dy)); return [dx / f, dy / f]; };

export function drawCeiling(ctx: CanvasRenderingContext2D, r: CeilingRow, stones: readonly CeilingStone[], breath: number, him: { x: number; y: number }) {
  const T = CEIL.thick, rim = (CEIL.w - CEIL.hole) / 2;
  stones.forEach((s, i) => {
    const x = stoneLeft(r, i), shut = isShut(s), dy = s.bump >= 0 ? -Math.sin((s.bump / CEIL.shake) * Math.PI) * 4 : 0, y = r.y + dy;
    // [ENG-W6MUD] a plain stone and a cracked one, carved (hall.py `roof`): the light in the crack runs out to its corners as it goes, and dust comes down
    if (s.kind !== 'F' && HALL.load()) {
      if (!shut) { if (s.kind !== 'c') for (const a of [0, CEIL.w - rim]) { const p = HALL.part('roof0')!, k = p.c.width / p.w; ctx.drawImage(p.c, (a - p.x) * k, 0, rim * k, p.c.height, x + a, y + p.y, rim, p.h); } return; }
      const u = s.kind === 'c' && s.phase === 'breath' ? Math.min(1, s.t / CEIL.crack) : 0, q = u ? Math.sin(s.t * 70) * 1.6 : 0;
      HALL.put(ctx, s.kind === 'c' ? 'roofCrack' : (['roof0', 'roof1', 'roof2'] as const)[(i * 2 + Math.round(r.x / CEIL.w)) % 3], x + q, y);
      if (u) { HALL.put(ctx, 'roofGoes', x + q, y, false, 1, u); for (let k = 0; k < 9; k++) { const v = (s.t * (1.6 + (k % 3) * 0.4) + k * 0.31) % 1; ctx.globalAlpha = 1 - v; ctx.fillStyle = '#b8ab90'; ctx.beginPath(); ctx.arc(x + 14 + ((k * 47) % 112), y + T + DEEP + v * 64, 1.6 + (k % 3) * 0.8, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
      return;
    }
    // what is seen of it from below, going back: each stone its own, narrower as it goes
    const under = (a: number, b: number, f: string) => { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(a, y + T); ctx.lineTo(b, y + T); ctx.lineTo(b - 5, y + T + DEEP); ctx.lineTo(a + 5, y + T + DEEP); ctx.closePath(); ctx.fill(); };
    if (shut) {
      ctx.fillStyle = i % 2 ? G.front2 : G.front; ctx.fillRect(x, y, CEIL.w, T);
      under(x, x + CEIL.w, i % 2 ? G.under2 : G.under);
    } else if (s.kind === 'c') return; else {
      for (const a of [x, x + CEIL.w - rim]) { ctx.fillStyle = G.front; ctx.fillRect(a, y, rim, T); under(a, a + rim, G.under); }
    }
    ctx.fillStyle = G.top;
    if (shut) ctx.fillRect(x, y, CEIL.w, 6); else { ctx.fillRect(x, y, rim, 6); ctx.fillRect(x + CEIL.w - rim, y, rim, 6); }
    ctx.strokeStyle = G.joint; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y + T); ctx.moveTo(x + CEIL.w, y + 6); ctx.lineTo(x + CEIL.w, y + T); ctx.stroke();
    if (!shut) return;
    if (s.kind === 'F') {
      const u = s.phase === 'breath' ? Math.min(1, s.t / breath) : 0, [gx, gy] = look(x + CEIL.w / 2, y + 34, him);
      face(ctx, x + CEIL.w / 2, y + 6 + (T + DEEP - 6) / 2, 112, T + DEEP - 7, s.blink > 0 ? 0 : s.phase === 'breath' ? 1 : 0, u * u * (3 - 2 * u), gx, gy);
      // (a light runs round its stone and meets as the breath ends)
      if (u > 0) { ctx.strokeStyle = G.light; ctx.lineWidth = 4; ctx.beginPath(); for (const d of [-1, 1]) { const m = x + CEIL.w / 2, w = CEIL.w / 2 - 6, side = Math.min(1, u * 2), foot = Math.max(0, u * 2 - 1); ctx.moveTo(m + d * w, y + 10); ctx.lineTo(m + d * w, y + 10 + (T + DEEP - 16) * side); if (foot) ctx.lineTo(m + d * w * (1 - foot), y + T + DEEP - 6); } ctx.stroke(); }
    } else if (s.kind === 'c') {
      // (cracked: light in the crack, right through it, and out to its corners as it runs; it trembles, and dust comes down)
      const u = s.phase === 'breath' ? Math.min(1, s.t / CEIL.crack) : 0, m = x + CEIL.w / 2, q = u ? Math.sin(s.t * 70) * 1.6 : 0;
      crack(ctx, m + q, y, u, T + DEEP);
      if (u) { ctx.fillStyle = G.face; for (let k = 0; k < 9; k++) { const v = (s.t * (1.6 + (k % 3) * 0.4) + k * 0.31) % 1, X = x + 14 + ((k * 47) % 112); ctx.globalAlpha = 1 - v; ctx.fillRect(X, y + T + DEEP + v * 64, 3 + (k % 3), 3 + (k % 3)); } ctx.globalAlpha = 1; }
    } else {
      // (plain: rough, nobody)
      ctx.strokeStyle = G.joint; ctx.lineWidth = 2; ctx.beginPath(); const c = x + 34 + ((i * 53) % 60); ctx.moveTo(c, y + 8); ctx.lineTo(c + 9, y + 20); ctx.lineTo(c + 2, y + T); ctx.lineTo(c + 7, y + T + 9); ctx.moveTo(c + 48, y + 14); ctx.lineTo(c + 40, y + T); ctx.stroke();
    }
  });
}
/** a crack through a stone, `deep` from its top: `u` how far it has run */
function crack(ctx: CanvasRenderingContext2D, m: number, y: number, u: number, deep: number) {
  const run = (w: number, f: string) => { ctx.strokeStyle = f; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(m - 8, y + 2); ctx.lineTo(m + 5, y + deep * 0.3); ctx.lineTo(m - 7, y + deep * 0.58); ctx.lineTo(m + 3, y + deep - 2); for (const d of [-1, 1]) { const a = 22 + 40 * u; ctx.moveTo(m - 1, y + deep * 0.44); ctx.lineTo(m + d * a * 0.5, y + deep * (0.44 - d * 0.14)); ctx.lineTo(m + d * a, y + deep * (0.46 + d * 0.1)); } ctx.stroke(); };
  run(7 + 2 * u, G.joint); run(2.4 + 2 * u, u ? G.light : G.face);
}
/** a cracked stone on its way down, and lying: flat, its corners gone, the bits of them about it */
export function drawFallen(ctx: CanvasRenderingContext2D, x: number, s: CeilingStone) {
  const f = s.fall!, m = x + CEIL.w / 2, w = fallWide(s) / 2, T = CEIL.thick, y = f.y;
  if (HALL.load()) { // [ENG-W6MUD]
    const p = HALL.part('roofDown')!, k = w / 60, u = s.t / 0.5; ctx.drawImage(p.c, m + (p.x - 60) * k, y + p.y, p.w * k, p.h);
    if (f.lies && u < 1) { ctx.globalAlpha = 0.5 * (1 - u); ctx.fillStyle = '#b8ab90'; for (const d of [-1, 1]) for (const q of [0, 1, 2]) { ctx.beginPath(); ctx.arc(m + d * (w + 10 + u * 46 + q * 9), y + T - 6 - q * 7 * u, 7 + 9 * u - q * 2, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
    return;
  }
  ctx.fillStyle = G.front2; ctx.beginPath(); ctx.moveTo(m - w, y); ctx.lineTo(m + w, y); ctx.lineTo(m + w + 6, y + T * 0.55); ctx.lineTo(m + w - 2, y + T); ctx.lineTo(m - w + 4, y + T); ctx.lineTo(m - w - 6, y + T * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.top; ctx.fillRect(m - w, y, w * 2, 6); crack(ctx, m, y, 0.3, T);
  if (f.lies) { ctx.fillStyle = G.front; for (const [a, h, b] of [[-w - 30, 13, 17], [-w - 14, 19, 15], [-w - 4, 8, 7], [w - 2, 17, 15], [w + 13, 11, 16]]) { ctx.beginPath(); ctx.moveTo(m + a, y + T); ctx.lineTo(m + a + 3, y + T - h); ctx.lineTo(m + a + b, y + T - h + 4); ctx.lineTo(m + a + b + 2, y + T); ctx.fill(); }
    // (the dust it threw up)
    const u = s.t / 0.5; if (u < 1) { ctx.globalAlpha = 0.6 * (1 - u); ctx.fillStyle = G.face; for (const d of [-1, 1]) for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.arc(m + d * (w + 10 + u * 46 + k * 9), y + T - 6 - k * 7 * u, 7 + 9 * u - k * 2, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; } }
}
/** opened: the stone stands up at the back of its hole, its face to us, awake, and stays */
export function drawLid(ctx: CanvasRenderingContext2D, x: number, y: number, s: CeilingStone, him: { x: number; y: number }) {
  const u = s.phase === 'swing' ? Math.min(1, s.t / CEIL.swing) : 1, e = 1 - (1 - u) * (1 - u), h = 66 * e + (u < 1 ? Math.sin(u * Math.PI) * 6 : 0), rim = (CEIL.w - CEIL.hole) / 2, [gx, gy] = look(x + CEIL.w / 2, y - h / 2, him);
  // (the hole: the dark behind it)
  ctx.fillStyle = G.dark; ctx.fillRect(x + rim, y, CEIL.hole, CEIL.thick);
  ctx.fillStyle = G.joint; ctx.beginPath(); ctx.roundRect(x + rim - 2, y - h, CEIL.hole + 4, h, [8, 8, 0, 0]); ctx.fill();
  ctx.fillStyle = G.under2; ctx.beginPath(); ctx.roundRect(x + rim + 2, y - h + 4, CEIL.hole - 4, Math.max(0, h - 4), [6, 6, 0, 0]); ctx.fill();
  if (h > 30) face(ctx, x + CEIL.w / 2, y - h / 2 + 1, 100, h - 14, 0.85, 0, gx, gy);
}
