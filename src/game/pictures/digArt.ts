/** digArt — the look of the dug carving (dig.ts): flat gray and code-drawn, the toy's look until its paint. Drawn in cells (one cell is one
 *  unit). Every thing is told by its shape: a stone is round, a beast has ears and teeth, a pair of eyes is only that. */
import { DIG, type DigGame } from './dig.ts';
import type { Material } from './materials.ts';

/** him: his own colours in any material */
const H = { fur: '#a8683c', dark: '#6b3f22', cream: '#f0dcb8', eye: '#fffbe8', ink: '#26262b' } as const;
const TAU = Math.PI * 2;
const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };

function tunnels(ctx: CanvasRenderingContext2D, g: DigGame) {
  ctx.beginPath();
  for (let y = 0; y < g.rows; y++) for (let x = 0; x < g.cols; x++) {
    const i = g.at(x, y);
    if (!g.dug[i]) continue;
    ctx.moveTo(x, y); ctx.lineTo(x + 0.001, y);
    if (g.right[i] && g.dug[i + 1]) { ctx.moveTo(x, y); ctx.lineTo(x + 1, y); }
    if (g.down[i] && g.dug[i + g.cols]) { ctx.moveTo(x, y); ctx.lineTo(x, y + 1); }
  }
}

/** how far a held stone and he shake (cells): more the longer he holds it */
const tremble = (hold: number) => 0.012 + 0.05 * Math.min(1, hold / 2.5);

function sloth(ctx: CanvasRenderingContext2D, g: DigGame, C: Material) {
  const h = g.him;
  if (h.state === 'in' && h.safe > 0 && Math.floor(h.safe * 8) % 2) ctx.globalAlpha = 0.45;
  ctx.save();
  ctx.translate(h.x, h.y);
  const u = h.state === 'in' ? 1 : h.state === 'rub' ? 1 - h.t / DIG.rub : h.t / DIG.drawn;
  if (h.state !== 'in') {
    // (rubbed out: he goes from the top down behind a cloud of chalk; drawn again: he comes back the same way)
    ctx.beginPath(); ctx.rect(-0.6, 0.6 - 1.2 * u, 1.2, 1.2 * u); ctx.clip();
  }
  const step = h.way ? Math.sin(g.t * 16) * 0.07 : 0, side = h.facing === 'left' ? -1 : 1, up = g.holding;
  ctx.scale(side, 1);
  if (up) {
    // (he holds the stone up: both paws flat on it, his knees bent, and he shakes with it the longer he stands)
    const k = tremble(up.hold);
    ctx.translate(Math.sin(g.t * 41) * k * 0.6, 0.09);
    ctx.strokeStyle = H.dark; ctx.lineWidth = 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.2, 0.02); ctx.lineTo(-0.33, -0.28); ctx.lineTo(-0.25, -0.57); ctx.moveTo(0.22, 0.02); ctx.lineTo(0.35, -0.28); ctx.lineTo(0.27, -0.57); ctx.stroke();
    dot(ctx, -0.25, -0.59, 0.085, H.dark); dot(ctx, 0.27, -0.59, 0.085, H.dark);
    dot(ctx, -0.24, 0.27, 0.12, H.dark); dot(ctx, 0.26, 0.27, 0.12, H.dark);
    ctx.scale(1.06, 0.92);
  } else if (h.facing === 'up' || h.facing === 'down') ctx.rotate(h.facing === 'up' ? -0.35 : 0.35);
  if (!up) { dot(ctx, -0.12, 0.3 + step, 0.12, H.dark); dot(ctx, 0.16, 0.3 - step, 0.12, H.dark); }
  dot(ctx, 0, 0.1, 0.3, H.fur); dot(ctx, 0.08, 0.14, 0.17, H.cream);
  dot(ctx, 0.05, -0.16, 0.27, H.fur); dot(ctx, 0.12, -0.13, 0.19, H.cream);
  dot(ctx, 0.04, -0.14, 0.065, H.dark); dot(ctx, 0.22, -0.14, 0.065, H.dark); dot(ctx, 0.05, -0.15, 0.028, H.eye); dot(ctx, 0.23, -0.15, 0.028, H.eye);
  dot(ctx, 0.14, -0.06, 0.035, H.ink);
  if (!up) dot(ctx, 0.32 + step, 0.12, 0.08, H.dark);
  ctx.restore();
  ctx.globalAlpha = 1;
  if (h.state === 'rub') for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.7 * (1 - h.t / DIG.rub); dot(ctx, h.x + Math.cos(i * 2.1) * 0.5, h.y + 0.6 - 1.2 * u + Math.sin(i * 3.3) * 0.14, 0.13, C.light); }
  ctx.globalAlpha = 1;
}

function beasts(ctx: CanvasRenderingContext2D, g: DigGame, C: Material) {
  for (const b of g.beasts) {
    if (b.state === 'gone') continue;
    const sx = Math.sign(g.him.x - b.x) || 1;
    if (b.state === 'eyes' || b.state === 'home') {
      const blink = (g.t * 0.7 + b.fromX) % 1 < 0.06;
      if (!blink) for (const d of [-0.15, 0.15]) { dot(ctx, b.x + d, b.y, 0.13, C.ink); dot(ctx, b.x + d, b.y, 0.1, C.light); dot(ctx, b.x + d + 0.04 * sx, b.y, 0.045, C.ink); }
      continue;
    }
    ctx.save();
    ctx.translate(b.x, b.y);
    const asleep = b.state === 'sleep', yawn = b.state === 'yawn' ? Math.min(1, (b.until - g.t) / g.spec.yawn) : 0;
    if (b.under >= 0) ctx.scale(1.25, 0.4);
    // (asleep it lies low and breathes; woken, it stretches up and yawns before it comes)
    else if (asleep) { const br = Math.sin(g.t * 2.2 + b.fromX) * 0.05; ctx.translate(0, 0.12 - br * 0.3); ctx.scale(1.08, 0.78 + br); }
    else if (yawn) ctx.scale(1, 1 + Math.sin((1 - yawn) * Math.PI) * 0.18);
    ctx.fillStyle = C.beast;
    ctx.beginPath(); ctx.moveTo(-0.34, -0.1); ctx.lineTo(-0.3, -0.46); ctx.lineTo(-0.08, -0.26); ctx.lineTo(0.08, -0.26); ctx.lineTo(0.3, -0.46); ctx.lineTo(0.34, -0.1); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0.02, 0.38, 0.32, 0, 0, TAU); ctx.fill();
    const step = b.way ? Math.sin(g.t * 12 + b.fromX) * 0.05 : 0;
    dot(ctx, -0.2, 0.32 + step, 0.1, C.beast); dot(ctx, 0.2, 0.32 - step, 0.1, C.beast);
    if (asleep || yawn > 0.35) {
      // (its eyes shut)
      ctx.strokeStyle = C.light; ctx.lineWidth = 0.05;
      for (const d of [-0.14, 0.14]) { ctx.beginPath(); ctx.arc(d, -0.08, 0.08, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
      if (yawn) { const o = Math.sin(((1 - yawn) / 0.65) * Math.PI); ctx.fillStyle = C.light; ctx.beginPath(); ctx.ellipse(0, 0.15, 0.13, 0.03 + 0.13 * o, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0.15, 0.09, 0.01 + 0.1 * o, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
      continue;
    }
    for (const d of [-0.13, 0.15]) { dot(ctx, d, -0.05, 0.09, C.light); dot(ctx, d + 0.03 * sx, -0.05, 0.04, C.ink); }
    ctx.fillStyle = C.light;
    for (const d of [-0.16, -0.02, 0.12]) { ctx.beginPath(); ctx.moveTo(d, 0.13); ctx.lineTo(d + 0.12, 0.13); ctx.lineTo(d + 0.06, 0.24); ctx.fill(); }
    ctx.restore();
  }
}

function stones(ctx: CanvasRenderingContext2D, g: DigGame, C: Material) {
  for (const s of g.stones) {
    if (s.state === 'gone') continue;
    ctx.save();
    ctx.translate(s.x, s.y);
    if (s === g.holding) { ctx.translate(Math.sin(g.t * 41) * tremble(s.hold), 0); ctx.rotate(Math.sin(g.t * 37) * tremble(s.hold)); }
    if (s.state === 'wobble') { ctx.translate(Math.sin(s.t * 34) * 0.06, 0); ctx.rotate(Math.sin(s.t * 34) * 0.12); }
    if (s.state === 'lie') ctx.globalAlpha = Math.min(1, (DIG.lie - s.t) / 0.35);
    dot(ctx, 0, 0, 0.45, C.looseEdge); dot(ctx, 0, 0, 0.4, C.loose);
    ctx.strokeStyle = C.edge; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.arc(0, 0, 0.23, 0.4, 5.2); ctx.stroke();
    ctx.restore();
  }
}

/** the face in the wall, asleep; when the picture is done its eyes open and so does its mouth: the way on */
function face(ctx: CanvasRenderingContext2D, g: DigGame, C: Material) {
  if (!g.face) return;
  const wake = g.done, br = Math.sin(g.t * 1.6) * 0.012;
  ctx.save();
  ctx.translate(g.face.x, g.face.y);
  ctx.fillStyle = C.hard; ctx.beginPath(); ctx.roundRect(-0.47, -0.47, 0.94, 0.94, 0.22); ctx.fill();
  ctx.fillStyle = C.loose; ctx.beginPath(); ctx.roundRect(-0.42, -0.42 - br, 0.84, 0.84 + br, 0.19); ctx.fill();
  ctx.strokeStyle = C.looseEdge; ctx.lineWidth = 0.055;
  // (its brow and its long flat nose: a face of stone, not a beast's)
  ctx.beginPath();
  if (wake) for (const d of [-1, 1]) { ctx.moveTo(0.33 * d, -0.22); ctx.quadraticCurveTo(0.2 * d, -0.37, 0.07 * d, -0.25); }
  else { ctx.moveTo(-0.32, -0.23); ctx.lineTo(-0.06, -0.2); ctx.moveTo(0.06, -0.2); ctx.lineTo(0.32, -0.23); }
  ctx.moveTo(-0.06, -0.2); ctx.lineTo(-0.06, 0.05); ctx.lineTo(0.06, 0.05); ctx.lineTo(0.06, -0.2); ctx.stroke();
  for (const d of [-0.2, 0.2]) {
    if (wake) { dot(ctx, d, -0.07, 0.1, C.looseEdge); dot(ctx, d, -0.07, 0.078, C.light); dot(ctx, d - 0.02, -0.06, 0.038, C.ink); }
    else { ctx.beginPath(); ctx.arc(d, -0.1, 0.085, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke(); }
  }
  // (awake it smiles, and its smile is lit from inside)
  if (wake) { ctx.fillStyle = C.light; ctx.beginPath(); ctx.moveTo(-0.24, 0.14); ctx.quadraticCurveTo(0, 0.21, 0.24, 0.14); ctx.quadraticCurveTo(0.17, 0.38, 0, 0.38); ctx.quadraticCurveTo(-0.17, 0.38, -0.24, 0.14); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-0.14, 0.24); ctx.lineTo(0.14, 0.24); ctx.stroke(); }
  ctx.restore();
}

export function drawDig(ctx: CanvasRenderingContext2D, g: DigGame, cell: number, C: Material) {
  ctx.save();
  ctx.scale(cell, cell);
  ctx.fillStyle = C.ground;
  ctx.fillRect(0, 0, g.cols, g.rows);
  ctx.translate(0.5, 0.5);
  ctx.fillStyle = C.fleck;
  for (let i = 0; i < g.cols * g.rows; i += 2) { const x = i % g.cols, y = Math.floor(i / g.cols); ctx.fillRect(x - 0.3 + ((i * 7) % 5) * 0.12, y - 0.25 + ((i * 3) % 4) * 0.14, 0.13, 0.06); }
  for (let i = 0; i < g.rock.length; i++) if (g.rock[i] && !(g.face && i === g.at(g.face.x, g.face.y))) {
    const x = i % g.cols, y = Math.floor(i / g.cols);
    ctx.fillStyle = C.hard; ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
    ctx.fillStyle = C.hardTop; ctx.fillRect(x - 0.42, y - 0.42, 0.84, 0.1);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  tunnels(ctx, g);
  ctx.strokeStyle = C.edge; ctx.lineWidth = 0.92; ctx.stroke();
  ctx.strokeStyle = C.open; ctx.lineWidth = 0.8; ctx.stroke();
  // the edge he came in at, open: the way out
  ctx.fillStyle = C.light; ctx.fillRect(g.start.x - 0.5, g.start.y - 0.34, 0.16, 0.68);
  for (const s of g.seeds) if (!s.got) {
    const b = Math.sin(g.t * 3 + s.x) * 0.03;
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(s.x, s.y + 0.03, 0.2, 0.27, 0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = C.pick; ctx.beginPath(); ctx.ellipse(s.x, s.y + 0.03, 0.14 + b, 0.21 + b, 0.5, 0, TAU); ctx.fill();
  }
  face(ctx, g, C);
  stones(ctx, g, C); beasts(ctx, g, C);
  sloth(ctx, g, C);
  ctx.restore();
}
