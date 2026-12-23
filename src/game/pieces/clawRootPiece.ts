/**
 * clawRootPiece — how a marked root LOOKS, and him going round it (clawRoot.ts; ENG-W6CLAW). A CODE-DRAWN STAND-IN until its paint: told from bare
 * wood by its shape, not only its colour: pale where claws have worn the bark away, scored in threes on the top AND the underside, a fat curled
 * knob at an end he can go round, a plain snapped end where he cannot. The engine does the moving (engine.ts clawMove); this only draws.
 */
import { canvasLost } from '../canvasLost.ts';
import type { ClawRoot } from '../clawRoot.ts';
import { roundsAt } from '../clawRoot.ts';
import { drawHeroSprite } from '../heroSprite.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const PAD = 26, INK = '#2f241c';
/** the picture's px a world px, sharp on a phone */
const K = 2;
/** a steady 0..1 for the nth mark of this root: the same root always looks the same */
const at = (r: ClawRoot, n: number): number => { const s = Math.sin((r.x0 * 0.37 + n * 12.9898) * 43.758) * 1000; return s - Math.floor(s); };

/** how far the wood's middle line leans off straight at t (0..1 along it), px: a long slow bend. The top he stands on stays within 3 px of flat */
const bend = (r: ClawRoot, t: number): number => Math.sin(t * Math.PI * (1.3 + at(r, 1)) + at(r, 2) * 6) * 3;

function paint(r: ClawRoot): HTMLCanvasElement {
  const w = r.x1 - r.x0, cv = document.createElement('canvas'), h = r.thick;
  cv.width = Math.ceil((w + PAD * 2) * K); cv.height = Math.ceil((h + PAD * 2) * K);
  const c = cv.getContext('2d')!;
  c.scale(K, K); c.translate(PAD, PAD);
  const left = roundsAt(r, -1), right = roundsAt(r, 1), step = 12, n = Math.ceil(w / step);
  // (a root is thickest at its heart and thins to a bare end; swollen a little at each knuckle)
  const thin = (t: number): number => Math.min(left ? 1 : 0.55 + t * 3.2, right ? 1 : 0.55 + (1 - t) * 3.2, 1);
  const knuckle = (t: number): number => 3.5 * Math.max(0, Math.sin(t * w * 0.021 + at(r, 3) * 6)) ** 3;
  const top = (t: number) => bend(r, t) + (1 - thin(t)) * h * 0.16 - knuckle(t) * 0.25, low = (t: number) => h * (0.16 + 0.84 * thin(t)) + bend(r, t) * 1.6 + knuckle(t);
  const edge = (f: (t: number) => number, back: boolean) => { for (let i = 0; i <= n; i++) { const t = (back ? n - i : i) / n; c.lineTo(t * w, f(t)); } };
  c.beginPath(); edge(top, false); c.quadraticCurveTo(w + (right ? 20 : 9), (top(1) + low(1)) / 2, w, low(1)); edge(low, true); c.quadraticCurveTo(left ? -20 : -9, (top(0) + low(0)) / 2, 0, top(0)); c.closePath();
  const g = c.createLinearGradient(0, -3, 0, h + 8);
  for (const [q, k] of [[0, '#fbf0d2'], [0.14, '#ead6a9'], [0.42, '#c3a676'], [0.72, '#7f6244'], [1, '#4a3627']] as const) g.addColorStop(q, k);
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.lineCap = 'round';
  // the grain runs with the bend and closes up toward the belly, as it does on a round thing
  for (const [q, a] of [[0.24, 0.3], [0.4, 0.38], [0.55, 0.42], [0.68, 0.45], [0.79, 0.5], [0.88, 0.5]] as const) {
    c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n; c.lineTo(t * w, top(t) + (low(t) - top(t)) * (q + 0.035 * Math.sin(t * w * 0.03 + q * 20 + at(r, 7) * 6))); }
    c.strokeStyle = `rgba(74,52,32,${a})`; c.lineWidth = 1.5; c.stroke();
  }
  // strips of the old dark bark it still wears, along its side, torn at both ends
  for (let i = 0; i < Math.round(w / 95); i++) {
    const x = ((i + 0.15 + 0.6 * at(r, i + 40)) * w) / Math.round(w / 95), t = Math.min(1, x / w), y = top(t) + (low(t) - top(t)) * (0.45 + 0.25 * at(r, i + 60)), l = 20 + 22 * at(r, i + 50);
    c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x - l * 0.3, y - 7, x + l, y - 2); c.quadraticCurveTo(x + l * 0.2, y + 6, x - l, y); c.fillStyle = 'rgba(62,45,32,0.8)'; c.fill();
  }
  // the light along its top
  c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n; c.lineTo(t * w, top(t) + 3.4); } c.strokeStyle = 'rgba(255,251,232,0.85)'; c.lineWidth = 2.2; c.stroke();
  // claws, where paws go: hooked over the top edge, and round the belly from below, in threes, not every pace the same
  for (let i = 0, x = 26; x < w - 26; i++, x += 46 + 34 * at(r, i + 80)) {
    const under = at(r, i + 90) > 0.45, t = x / w, y = under ? low(t) - 1 : top(t) + 1, d = under ? -1 : 1, lean = (at(r, i + 100) - 0.5) * 8;
    for (let k = 0; k < 3; k++) {
      const len = 13 + 5 * at(r, i * 3 + k + 110) - Math.abs(k - 1) * 2;
      c.beginPath(); c.moveTo(x + k * 6.5, y); c.quadraticCurveTo(x + k * 6.5 + lean * 0.2, y + d * len * 0.5, x + k * 6.5 + lean, y + d * len);
      c.strokeStyle = under ? '#e8d3a6' : '#7c5a37'; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = under ? '#3d2b1d' : 'rgba(255,249,226,0.8)'; c.lineWidth = 0.9; c.stroke();
    }
  }
  c.restore();
  c.beginPath(); edge(top, false); c.quadraticCurveTo(w + (right ? 20 : 9), (top(1) + low(1)) / 2, w, low(1)); edge(low, true); c.quadraticCurveTo(left ? -20 : -9, (top(0) + low(0)) / 2, 0, top(0)); c.closePath();
  c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
  // the curled knob: the end he goes round
  for (const [on, t, s] of [[left, 0, -1], [right, 1, 1]] as const) {
    if (!on) continue;
    const x = t * w + s * 2, y = (top(t) + low(t)) / 2, R = h / 2 + 3, k = c.createRadialGradient(x - 5, y - 8, 3, x, y, R);
    k.addColorStop(0, '#fbf0d2'); k.addColorStop(0.55, '#d2b888'); k.addColorStop(1, '#6d5239');
    c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fillStyle = k; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.beginPath(); for (let a = 0; a < Math.PI * 4; a += 0.2) c.lineTo(x + s * Math.cos(a) * (2 + a * 1.2), y + Math.sin(a) * (2 + a * 1.2));
    c.strokeStyle = '#7c5a37'; c.lineWidth = 2.2; c.stroke();
  }
  return cv;
}

/** an old stump standing on the root: dark bark, a broken crown, its foot spread over the pale wood. Plainly in the way */
function paintStump(r: ClawRoot, q: { x0: number; x1: number; up: number }, n: number): HTMLCanvasElement {
  const w = q.x1 - q.x0, h = q.up, cv = document.createElement('canvas');
  cv.width = Math.ceil((w + PAD * 2) * K); cv.height = Math.ceil((h + PAD * 2) * K);
  const c = cv.getContext('2d')!;
  c.scale(K, K); c.translate(PAD, PAD);
  c.beginPath(); c.moveTo(-12, h + 3); c.quadraticCurveTo(3, h - 10, 2, h - 44); c.lineTo(1, 14);
  const m = Math.max(4, Math.round(w / 16));
  for (let i = 0; i <= m; i++) c.lineTo((i / m) * w, i % 2 ? -9 * at(r, n * 31 + i) : 5 + 9 * at(r, n * 31 + i));
  c.lineTo(w - 1, 16); c.lineTo(w - 2, h - 44); c.quadraticCurveTo(w - 3, h - 10, w + 12, h + 3); c.closePath();
  const g = c.createLinearGradient(0, 0, w, 0);
  for (const [k, col] of [[0, '#3b2c21'], [0.25, '#6b5140'], [0.6, '#4c3a2d'], [1, '#291e17']] as const) g.addColorStop(k, col);
  c.fillStyle = g; c.fill();
  c.save(); c.clip(); c.lineCap = 'round';
  for (let i = 1, k = Math.round(w / 13); i < k; i++) {
    const x = (i * w) / k; c.beginPath(); c.moveTo(x, -8); for (let y = 24; y < h + 8; y += 34) c.quadraticCurveTo(x + (at(r, i * 7 + y) - 0.5) * 12, y - 17, x + (at(r, i * 5 + y) - 0.5) * 5, y);
    c.strokeStyle = i % 2 ? 'rgba(20,13,9,0.7)' : 'rgba(150,118,90,0.35)'; c.lineWidth = i % 2 ? 2 : 1.3; c.stroke();
  }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
  return cv;
}

class ClawRootPiece implements StagePiece {
  readonly kind = 'clawRoot';
  readonly layers: readonly PieceLayer[] = ['world'];
  private readonly rows: Array<{ x0: number; x1: number; y0: number; y1: number; make: () => HTMLCanvasElement; pic: HTMLCanvasElement | null }>;
  constructor(roots: readonly ClawRoot[]) {
    this.rows = roots.flatMap((r) => [
      ...(r.stumps ?? []).map((q, n) => ({ x0: q.x0, x1: q.x1, y0: r.y - q.up, y1: r.y, make: () => paintStump(r, q, n), pic: null })),
      { x0: r.x0, x1: r.x1, y0: r.y, y1: r.y + r.thick, make: () => paint(r), pic: null },
    ]);
  }
  step() { /* the engine moves him (engine.ts clawMove) */ }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60, y0 = v.y - 60, y1 = v.y + v.h / v.zoom + 60;
    for (const q of this.rows) {
      if (q.x1 < x0 || q.x0 > x1 || q.y1 < y0 || q.y0 > y1) continue;
      if (canvasLost(q.pic, 'clawRoot')) q.pic = null;
      q.pic ??= q.make();
      ctx.drawImage(q.pic, q.x0 - PAD, q.y0 - PAD, q.pic.width / K, q.pic.height / K);
    }
  }
  /** going round it he is a ball of fur: his own tucked turn (the double jump's), one whole turn from the top to hanging */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player, u = p.clawTurn;
    if (u === undefined || !p.hanging) return false;
    return drawHeroSprite(ctx, { ...p, hanging: false, isDoubleJumping: true, somersaultAngle: p.facing * u * Math.PI * 2 }, host.t);
  }
}

export const CLAW_ROOT_PIECE: PieceKind = { id: 'clawRoot', start: (stage) => (stage.clawRoots?.length ? new ClawRootPiece(stage.clawRoots) : null) };
