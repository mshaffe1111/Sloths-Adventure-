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

function paint(r: ClawRoot): HTMLCanvasElement {
  const w = r.x1 - r.x0, cv = document.createElement('canvas'), h = r.thick;
  cv.width = Math.ceil((w + PAD * 2) * K); cv.height = Math.ceil((h + PAD * 2) * K);
  const c = cv.getContext('2d')!;
  c.scale(K, K); c.translate(PAD, PAD);
  const left = roundsAt(r, -1), right = roundsAt(r, 1), n = Math.max(3, Math.round(w / 60));
  // the wood: its top flat to stand on, its underside bowed a little between knuckles
  c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0);
  if (right) c.bezierCurveTo(w + 22, 0, w + 22, h, w, h); else { c.lineTo(w - 5, h * 0.3); c.lineTo(w + 5, h * 0.55); c.lineTo(w - 9, h); }
  for (let i = n - 1; i >= 0; i--) c.quadraticCurveTo(((i + 0.5) * w) / n, h + 5 + 4 * at(r, i), (i * w) / n, h);
  if (left) c.bezierCurveTo(-22, h, -22, 0, 0, 0); else { c.lineTo(8, h * 0.62); c.lineTo(-5, h * 0.35); }
  c.closePath();
  const g = c.createLinearGradient(0, 0, 0, h + 8);
  g.addColorStop(0, '#efe0bd'); g.addColorStop(0.45, '#d3bd90'); g.addColorStop(1, '#a08560');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  // the grain, and what is left of the dark bark along its middle
  c.strokeStyle = 'rgba(104,78,50,0.45)'; c.lineWidth = 1.4;
  for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(-24, (h * j) / 4); for (let x = 0; x <= w + 24; x += 40) c.quadraticCurveTo(x - 20, (h * j) / 4 + (at(r, x + j) - 0.5) * 9, x, (h * j) / 4); c.stroke(); }
  c.fillStyle = 'rgba(92,70,50,0.6)';
  for (let i = 0; i < n; i++) { const x = ((i + 0.2 + 0.5 * at(r, i + 40)) * w) / n; c.beginPath(); c.ellipse(x, h * (0.42 + 0.2 * at(r, i + 60)), 16 + 12 * at(r, i + 50), 4.5, 0.06, 0, Math.PI * 2); c.fill(); }
  // claw marks in threes, over the top edge and up from the underside
  c.lineCap = 'round';
  for (let i = 0, x = 16; x < w - 16; i++, x += 34 + 22 * at(r, i + 80)) {
    const under = i % 2 === 1, y = under ? h + 3 : 1, d = under ? -1 : 1;
    for (let k = 0; k < 3; k++) {
      c.beginPath(); c.moveTo(x + k * 6, y); c.quadraticCurveTo(x + k * 6 + 3, y + d * 7, x + k * 6 + 2, y + d * (12 + 3 * at(r, i * 3 + k)));
      c.strokeStyle = '#7a5b3a'; c.lineWidth = 2.6; c.stroke();
      c.strokeStyle = 'rgba(255,246,220,0.75)'; c.lineWidth = 0.9; c.stroke();
    }
  }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
  // the curled knob: the end he goes round
  for (const [on, x, s] of [[left, -2, -1], [right, w + 2, 1]] as const) {
    if (!on) continue;
    c.beginPath(); c.arc(x, h / 2, h / 2 + 4, 0, Math.PI * 2); c.fillStyle = '#e6d3a8'; c.fill(); c.lineWidth = 3; c.stroke();
    c.beginPath(); for (let a = 0; a < Math.PI * 4.2; a += 0.2) c.lineTo(x + s * Math.cos(a) * (2 + a * 1.25), h / 2 + Math.sin(a) * (2 + a * 1.25));
    c.strokeStyle = '#8a6a45'; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = INK;
  }
  return cv;
}

class ClawRootPiece implements StagePiece {
  readonly kind = 'clawRoot';
  readonly layers: readonly PieceLayer[] = ['world'];
  private readonly pics: Array<HTMLCanvasElement | null>;
  constructor(private readonly roots: readonly ClawRoot[]) { this.pics = roots.map(() => null); }
  step() { /* the engine moves him (engine.ts clawMove) */ }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 60, x1 = v.x + v.w / v.zoom + 60, y0 = v.y - 60, y1 = v.y + v.h / v.zoom + 60;
    this.roots.forEach((r, i) => {
      if (r.x1 < x0 || r.x0 > x1 || r.y + r.thick < y0 || r.y > y1) return;
      if (canvasLost(this.pics[i], 'clawRoot')) this.pics[i] = null;
      const pic = (this.pics[i] ??= paint(r));
      ctx.drawImage(pic, r.x0 - PAD, r.y - PAD, pic.width / K, pic.height / K);
    });
  }
  /** going round it he is a ball of fur: his own tucked turn (the double jump's), one whole turn from the top to hanging */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const p = host.player, u = p.clawTurn;
    if (u === undefined || !p.hanging) return false;
    return drawHeroSprite(ctx, { ...p, hanging: false, isDoubleJumping: true, somersaultAngle: p.facing * u * Math.PI * 2 }, host.t);
  }
}

export const CLAW_ROOT_PIECE: PieceKind = { id: 'clawRoot', start: (stage) => (stage.clawRoots?.length ? new ClawRootPiece(stage.clawRoots) : null) };
