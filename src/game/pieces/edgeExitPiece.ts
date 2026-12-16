/**
 * pieces/edgeExitPiece — THE LAST LIP (ENG-47A piece 6; 4-7 "Off the Edge" in World 4's mix: "the last lip at a sheer drop: the one stop
 * in the stage. Dot says nothing. He steps off on purpose, and the leaf carries him down into the white to the river: a short played
 * ending", ruling 5: not a test, so the glide's own clock, GLIDE.maxTime, does not apply). The stage's shrine stands at the lip's edge
 * (GeneratedStage.edgeExit, laid by direct/lay.ts Beat.edgeExit); when he reaches it (the exit's own moment, StagePiece.exit) he walks the
 * last steps to the edge, steps off, the leaf opens under him (the game's own glide, he rides it) and he sails down EDGE_EXIT.drift seconds into the white (the stage's
 * gorge mist or whatever lies under it), drifting on and swaying, the camera with him. The clear card waits for it (exitHolds); a tap ends
 * it (skip). The piece places him itself each step (carry): the engine's own movement, floors and falls leave him be while it does.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceLayer, PieceHost, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { drawGlideLeaf } from '../glide.ts';
import { drawGlideSprite } from '../leafSprites.ts';

/** the lip at the stage's end: the edge's x, the floor's height there, the way off it, and how far he sails down (px) */
export interface EdgeExit { x: number; floor: number; dir: 1 | -1; drop: number }

export const EDGE_EXIT = {
  /** his walk to the edge (px/s), and how far past it he steps */
  walk: 120,
  past: 16,
  /** the sail down: how long (s), his speed out and down (px/s), the sway (px, Hz), the leaf's opening (s) */
  drift: 3.6,
  out: 70,
  down: 0,
  sway: 10,
  swayHz: 0.7,
  open: 0.25,
  /** the white he sails into (a mist band under the edge): its top lies within this many px over the sail's end, so he is in view all
   *  the way down and sinks into it as the ending ends (direct/lay.ts checks it; with 4-43's white 300 px under the lip of a 700 px sail,
   *  he was hidden behind it for the last two seconds, the screen empty: ENG-47A's stills, 12-15) */
  sink: 200,
} as const;

/** his place in the ending at `e` seconds after it began from (x0, y0): walking, then sailing; `done` past its end */
export function edgeExitAt(ex: EdgeExit, x0: number, y0: number, e: number): { x: number; y: number; vx: number; vy: number; air: boolean; open: number; done: boolean } {
  const edge = ex.x + ex.dir * EDGE_EXIT.past;
  const walkT = Math.max(0, (edge - x0) * ex.dir) / EDGE_EXIT.walk;
  if (e < walkT) return { x: x0 + ex.dir * EDGE_EXIT.walk * e, y: y0, vx: ex.dir * EDGE_EXIT.walk, vy: 0, air: false, open: 0, done: false };
  const s = e - walkT, u = Math.min(1, s / EDGE_EXIT.drift);
  // (down at a glide's pace, eased in from the step off, so the whole drop is sailed in the drift's time)
  const down = ex.drop * (u * u * (3 - 2 * u) * 0.35 + u * 0.65);
  const x = edge + ex.dir * (EDGE_EXIT.out * s + Math.sin(s * Math.PI * 2 * EDGE_EXIT.swayHz) * EDGE_EXIT.sway);
  return { x, y: y0 + down, vx: ex.dir * EDGE_EXIT.out, vy: ex.drop / EDGE_EXIT.drift, air: true, open: Math.min(1, s / EDGE_EXIT.open), done: s >= EDGE_EXIT.drift };
}

class EdgeExitPiece implements StagePiece {
  readonly kind = 'edgeExit';
  readonly layers: readonly PieceLayer[] = ['world'];
  /** the ending began at (game time, his place); NaN before */
  private t0 = NaN;
  private x0 = 0;
  private y0 = 0;
  private over = false;

  constructor(private readonly ex: EdgeExit) {}

  step() {}

  exit(host: PieceHost) {
    this.t0 = host.t;
    this.x0 = host.player.x;
    this.y0 = host.player.y;
    this.over = false;
  }

  exitHolds(): boolean {
    return !Number.isNaN(this.t0) && !this.over;
  }

  skip() {
    if (!Number.isNaN(this.t0)) this.over = true;
  }

  /** the ending places him (after the engine's own step): true while it does */
  carry(host: PieceHost): boolean {
    if (Number.isNaN(this.t0) || this.over) return false;
    const a = edgeExitAt(this.ex, this.x0, this.y0, host.t - this.t0);
    const p = host.player;
    p.x = a.x;
    p.y = a.y;
    p.vx = a.vx;
    p.vy = a.vy;
    p.grounded = !a.air;
    p.facing = this.ex.dir;
    if (a.done) this.over = true;
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    if (Number.isNaN(this.t0)) return;
    const a = edgeExitAt(this.ex, this.x0, this.y0, host.t - this.t0);
    if (!a.air || a.open <= 0.02) return;
    const p = host.player;
    // (the game's own leaf, as a glide draws it: engine.ts render)
    if (!drawGlideSprite(ctx, p.x, p.y, a.open, host.t, this.ex.dir * 0.25, 1)) drawGlideLeaf(ctx, p.x, p.y, a.open, host.t, this.ex.dir * 0.25, 1);
  }
}

export const EDGE_EXIT_PIECE: PieceKind = {
  id: 'edgeExit',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.edgeExit ? new EdgeExitPiece(stage.edgeExit) : null;
  },
};
