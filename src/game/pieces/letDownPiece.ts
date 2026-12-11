/**
 * pieces/letDownPiece — THE LET-DOWN ROOT (3-7's P2, ENG-37A; 3-7.md beat 7: "he lets down a rolled root as he passes, so the hub now
 * joins the roof for good, the world changing behind him").
 *
 *   - Laid by a beat's `letDowns` row (direct/lay.ts): a root lies ROLLED at the lip of a roof ledge (`x`, `top`), and its KNOT stands on
 *     a roof root (a rope) at `knot`. Its climb (a plain tree_climb on its line from `top` down to `bottom`, drawn by this piece: Vine.rope)
 *     is OFF while it is rolled: not there for the engine, the route or the bots (Vine.off).
 *   - His middle crossing the knot while he hangs from that root (either way) lets it down: it unrolls (LET_DOWN.unroll s) and its climb is
 *     there from that step on. It never hurts him.
 *   - It STAYS DOWN after a respawn and on a flag: a respawn puts nothing back, and a run started at a flag (the phone's resume,
 *     engine.ts startAtFlag, which marks every flag up to it reached and then respawns him) finds it down when any flag laid after the
 *     root's beat is reached (`after`: he crossed the knot to get there). A FRESH start (from the map) lays it rolled again: a new run
 *     starts at the start, and the loop is told again.
 * Code-drawn STAND-IN (ENG-37A, named): a tied brown coil on the lip and a knot on the root, then a brown strand with leaf nodes, until
 * the lead's painted pair comes in.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Vine } from '../types.ts';
import { HANG_DROP, ropeYAt } from '../rope.ts';

export const LET_DOWN = {
  /** it unrolls over this long (s) */
  unroll: 0.6,
  /** he hangs from the knot's root when his feet are within this of the root's hang (px: HANG_DROP under it) */
  hangNear: 40,
  /** the stand-in coil's size (px) and the strand's width */
  coil: 34,
  strand: 8,
  /** a leaf node down the strand this often (px) */
  node: 64,
} as const;

/** a let-down root as the stage carries it (direct/lay.ts) */
export interface LetDown {
  /** its climb's vine id, its line, where it is tied (the roof ledge's top) and its tail */
  vineId: number;
  x: number;
  top: number;
  bottom: number;
  /** the knot's x, and the root (rope) it stands on */
  knot: number;
  rope: { x0: number; x1: number; y: number };
  /** the flags laid after its beat: any of them reached means he crossed the knot to get there (a flag's resume finds it down) */
  after: Array<{ x: number; y: number }>;
}

/** did his middle cross the knot between two steps (either way)? */
export const crossedKnot = (was: number, now: number, knot: number): boolean => (was - knot) * (now - knot) <= 0 && was !== now;

/** how far it has unrolled (0 rolled .. 1 hanging whole) at `t` s after it was let down */
export const unrolled = (dtSince: number): number => Math.max(0, Math.min(1, dtSince / LET_DOWN.unroll));

interface Run {
  d: LetDown;
  vine: Vine | undefined;
  /** let down, and when (game time) */
  down: boolean;
  at: number;
  /** his middle last step (NaN: not hanging from its root) */
  was: number;
}

export class LetDownPiece implements StagePiece {
  readonly kind = 'letDown';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: Run[];

  constructor(private readonly stage: GeneratedStage, rows: readonly LetDown[]) {
    this.runs = rows.map((d) => {
      const vine = stage.vines.find((v) => v.id === d.vineId);
      if (vine) vine.off = true;
      return { d, vine, down: false, at: -9, was: NaN };
    });
  }

  private letDown(r: Run, t: number): void {
    r.down = true;
    r.at = t;
    if (r.vine) r.vine.off = false;
  }

  step(_dt: number, host: PieceHost): void {
    const p = host.player;
    // (his x is his middle and his y his feet, as the engine keeps them: engine.ts hangs him at ropeYAt + HANG_DROP)
    const mid = p.x, feet = p.y;
    for (const r of this.runs) {
      if (r.down) continue;
      const R = r.d.rope;
      const on = !!p.hanging && mid >= R.x0 - 4 && mid <= R.x1 + 4 && Math.abs(feet - (ropeYAt({ ...R, id: 0 } as never, mid) + HANG_DROP)) <= LET_DOWN.hangNear;
      if (on && !Number.isNaN(r.was) && crossedKnot(r.was, mid, r.d.knot)) this.letDown(r, host.t);
      r.was = on ? mid : NaN;
    }
  }

  /** a respawn puts nothing back (it stays down); a run started at a flag past it finds it down (engine.ts startAtFlag) */
  respawn(host: PieceHost): void {
    const cps = this.stage.checkpoints ?? [];
    for (const r of this.runs) {
      r.was = NaN;
      if (r.down) continue;
      if (r.d.after.some((f) => cps.some((c) => c.reached && c.x === f.x && c.y === f.y))) this.letDown(r, host.t - LET_DOWN.unroll);
    }
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const v = host.view, x0 = v.x - 100, x1 = v.x + v.w / Math.max(0.01, v.zoom) + 100;
    for (const r of this.runs) {
      const d = r.d;
      if (Math.max(d.x, d.knot) < x0 || Math.min(d.x, d.knot) > x1) continue;
      const k = r.down ? unrolled(host.t - r.at) : 0;
      const len = (d.bottom - d.top) * k;
      ctx.save();
      // (STAND-IN, code-drawn: the hanging strand, a darker edge, a leaf node every LET_DOWN.node px)
      if (len > 1) {
        ctx.fillStyle = '#4a3220';
        ctx.fillRect(d.x - LET_DOWN.strand / 2, d.top, LET_DOWN.strand, len);
        ctx.fillStyle = '#6b4a2c';
        ctx.fillRect(d.x - LET_DOWN.strand / 2 + 2, d.top, 3, len);
        ctx.fillStyle = '#3f6b3a';
        for (let y = d.top + LET_DOWN.node; y < d.top + len - 10; y += LET_DOWN.node) {
          ctx.beginPath();
          ctx.ellipse(d.x + (((y / LET_DOWN.node) | 0) % 2 ? 8 : -8), y, 7, 3.5, 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // (the coil: a bundle of root lying on the ledge's lip, tied; it pays out as it unrolls)
      const k2 = 1 - 0.7 * k, rx = (LET_DOWN.coil * 0.65) * k2, ry = (LET_DOWN.coil * 0.38) * k2, cy = d.top - ry;
      ctx.fillStyle = '#5a3c22';
      ctx.beginPath();
      ctx.ellipse(d.x, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6038';
      ctx.lineWidth = 2;
      for (const f of [0.75, 0.5]) {
        ctx.beginPath();
        ctx.ellipse(d.x, cy, rx * f, ry * f, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // (its tie: a short end hanging over the lip)
      if (k < 0.05) {
        ctx.fillStyle = '#4a3220';
        ctx.fillRect(d.x - 3, d.top - 2, 6, 14);
      }
      // (the KNOT on the root: what lets it down when he creeps over it)
      const R = d.rope, ky = ropeYAt({ ...R, id: 0 } as never, d.knot);
      ctx.fillStyle = r.down ? '#5a3c22' : '#6e4a2a';
      ctx.beginPath();
      ctx.ellipse(d.knot, ky + 1, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a07040';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(d.knot - 6, ky - 3);
      ctx.lineTo(d.knot + 6, ky + 5);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export const LET_DOWN_PIECE: PieceKind = {
  id: 'letDown',
  start(stage) {
    return stage.letDowns?.length ? new LetDownPiece(stage, stage.letDowns) : null;
  },
};
