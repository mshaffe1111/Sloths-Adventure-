/**
 * pieces/letDownPiece — THE LET-DOWN ROOT (3-7's P2, ENG-37A; 3-7.md beat 7: "he lets down a rolled root as he passes, so the hub now
 * joins the roof for good, the world changing behind him").
 *
 *   - Laid by a beat's `letDowns` row (direct/lay.ts): a root lies ROLLED at the lip of a roof ledge (`x`, `top`), and its KNOT stands on
 *     a roof root (a rope) at `knot`. Its climb (a plain tree_climb on its line from `top` down to `bottom`, drawn by this piece: Vine.rope)
 *     is OFF while it is rolled: not there for the engine, the route or the bots (Vine.off).
 *   - His middle crossing the knot while he hangs from that root (either way) lets it down: it unrolls (LET_DOWN.unroll s) and its climb is
 *     there from that step on. So does a CATCH at or past the knot (his first hanging step on the root with his middle on the knot or on
 *     its far side from the roll, the row's `x`; ENG-37C): a level hangs the root join-compliant (levelCheck 3b, its end 44 px over the
 *     lip) with the knot just past that lip, and a running jump off the lip catches the root already past it. It never hurts him.
 *   - It STAYS DOWN after a respawn and on a flag: a respawn puts nothing back, and a run started at a flag (the phone's resume,
 *     engine.ts startAtFlag, which marks every flag up to it reached and then respawns him) finds it down when any flag laid after the
 *     root's beat is reached (`after`: he crossed the knot to get there). A FRESH start (from the map) lays it rolled again: a new run
 *     starts at the start, and the loop is told again.
 * PAINTED (rootArt.ts, the lead's Hugging Face cut, catalog rows w3-37#root-roll and w3-37#root-strand): the roll on the lip, then the
 * strand from its tie down, baked once. The knot on the root is a small code-drawn touch.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Vine } from '../types.ts';
import { HANG_DROP, ropeYAt } from '../rope.ts';
import { ROOT_ART, STRAND_CAP, rootArt, rootArtH, warmRootArt } from '../rootArt.ts';

export const LET_DOWN = {
  /** it unrolls over this long (s) */
  unroll: 0.6,
  /** he hangs from the knot's root when his feet are within this of the root's hang (px: HANG_DROP under it) */
  hangNear: 40,
  /** the painted roll's foot sits this far under the ledge's top (px: it lies on the lip, not floating over it) */
  rollSink: 6,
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

/** is his middle at or past the knot: on it, or on its far side from the roll (`roll`, the row's x)? (a catch there lets it down) */
export const pastKnot = (now: number, knot: number, roll: number): boolean => (now - knot) * Math.sign(knot - roll) >= 0;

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
    warmRootArt();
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
      // (a crossing between two hanging steps, either way; or his first hanging step, a catch, at or past the knot)
      if (on && (Number.isNaN(r.was) ? pastKnot(mid, r.d.knot, r.d.x) : crossedKnot(r.was, mid, r.d.knot))) this.letDown(r, host.t);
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
    const roll = rootArt('roll'), strand = rootArt('strand');
    for (const r of this.runs) {
      const d = r.d;
      if (Math.max(d.x, d.knot) < x0 || Math.min(d.x, d.knot) > x1) continue;
      const k = r.down ? unrolled(host.t - r.at) : 0;
      // (the painted strand: its tie drawn once at the lip, then the rest of the picture repeated down as far as it has unrolled)
      const len = (d.bottom - d.top) * k;
      if (strand && len > 1) {
        const W = ROOT_ART.strand.w, H = rootArtH('strand'), capH = H * STRAND_CAP, sc = strand.height / H;
        const left = d.x - W / 2;
        const cap = Math.min(capH, len);
        ctx.drawImage(strand, 0, 0, strand.width, cap * sc, left, d.top - capH * 0.35, W, cap);
        const bodyH = H - capH;
        for (let y = d.top - capH * 0.35 + cap; y < d.top + len; y += bodyH) {
          const h = Math.min(bodyH, d.top + len - y);
          ctx.drawImage(strand, 0, capH * sc, strand.width, h * sc, left, y, W, h);
        }
      }
      // (the painted roll on the ledge's lip, its foot just over the lip; it shrinks into the strand as it pays out)
      if (roll && k < 1) {
        const s = 1 - 0.8 * k, W = ROOT_ART.roll.w * s, H = rootArtH('roll') * s;
        ctx.save();
        ctx.globalAlpha = 1 - k * 0.6;
        ctx.drawImage(roll, d.x - W / 2, d.top + LET_DOWN.rollSink - H, W, H);
        ctx.restore();
      }
      // (the KNOT on the root: what lets it down as he creeps over it; a small code-drawn touch, STAGE-RULES §4)
      const R = d.rope, ky = ropeYAt({ ...R, id: 0 } as never, d.knot);
      ctx.fillStyle = r.down ? '#4f3520' : '#6e4a2a';
      ctx.beginPath();
      ctx.ellipse(d.knot, ky + 1, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a07040';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(d.knot - 6, ky - 3);
      ctx.lineTo(d.knot + 6, ky + 5);
      ctx.stroke();
    }
  }
}

export const LET_DOWN_PIECE: PieceKind = {
  id: 'letDown',
  start(stage) {
    return stage.letDowns?.length ? new LetDownPiece(stage, stage.letDowns) : null;
  },
};
