/**
 * THE LOOK DOWN (4-9's piece 5, ENG-49B; World 4's mix 4-9: "The look down near the top: the gorge, the falls, the white far below (R2's
 * best thing). Dot: 'Look at the up!' He looks up", the act card's line, the bookend of 4-1). A row (direct/lay.ts Beat.looks) is a spot on
 * a floor (x0..x1) and how far down the look goes (`down`: a y, the white far below); `say`, the level's own line, said as it begins.
 *
 * He stands still on the spot a moment (LOOK.settle s): the view widens down to show from his feet to `down` (PieceHost.frame: the
 * engine's own framed view, eased out and back, him always whole in it), held LOOK.hold s, then it comes back. Any move ends it at once.
 * Once a visit (a life lost starts it fresh). It draws nothing.
 */
import type { PieceKind, PieceHost, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';

/** a look-down spot (world px): the floor's stretch he stands on, its floor, the y the look goes down to, and the level's line */
export interface LookRow { x0: number; x1: number; floor: number; down: number; say?: string }

/** standing still this long starts it (s), it holds this long (s), and still means slower than this (px/s); the view keeps this much
 *  round him (px) */
export const LOOK = { settle: 0.6, hold: 2.5, still: 5, room: 120 } as const;

/** where a look is: not begun, under way (since s), or done this visit */
export type LookState = { phase: 'wait'; still: number } | { phase: 'look'; t: number } | { phase: 'done' };

/** one step of a look's rule for a sloth at (x, y), moving `vx`, `grounded`: the next state, and whether it began now */
export function stepLook(row: LookRow, st: LookState, x: number, y: number, vx: number, grounded: boolean, dt: number): { st: LookState; began: boolean } {
  const on = grounded && x >= row.x0 && x <= row.x1 && Math.abs(y - row.floor) < 2;
  const still = on && Math.abs(vx) < LOOK.still;
  if (st.phase === 'done') return { st, began: false };
  if (st.phase === 'wait') {
    const s = still ? st.still + dt : 0;
    return s >= LOOK.settle ? { st: { phase: 'look', t: 0 }, began: true } : { st: { phase: 'wait', still: s }, began: false };
  }
  const t = st.t + dt;
  return { st: still && t < LOOK.hold ? { phase: 'look', t } : { phase: 'done' }, began: false };
}

class LookDownPiece implements StagePiece {
  readonly kind = 'lookDown';
  readonly layers = [] as const;
  private st: LookState[];
  constructor(private readonly rows: readonly LookRow[]) {
    this.st = rows.map(() => ({ phase: 'wait', still: 0 }));
  }
  step(dt: number, host: PieceHost): void {
    const p = host.player;
    this.rows.forEach((row, i) => {
      const { st, began } = stepLook(row, this.st[i], p.x, p.y, p.vx, p.grounded, dt);
      this.st[i] = st;
      if (began && row.say) host.say?.(row.say);
      if (st.phase === 'look') host.frame({ x0: p.x - LOOK.room, x1: p.x + LOOK.room, y0: p.y - LOOK.room, y1: row.down });
    });
  }
  respawn(): void {
    this.st = this.rows.map(() => ({ phase: 'wait', still: 0 }));
  }
  /** for the tests: each spot's state */
  states(): readonly LookState[] {
    return this.st;
  }
}

export const LOOK_DOWN_PIECE: PieceKind = {
  id: 'lookDown',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.looks?.length ? new LookDownPiece(stage.looks) : null;
  },
};
