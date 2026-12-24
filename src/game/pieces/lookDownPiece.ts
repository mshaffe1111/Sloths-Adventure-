/**
 * THE LOOK DOWN (4-9's piece 5, ENG-49B; World 4's mix 4-9: "The look down near the top: the gorge, the falls, the white far below (R2's
 * best thing). Dot: 'Look at the up!' He looks up", the act card's line, the bookend of 4-1). A row (direct/lay.ts Beat.looks) is a spot on
 * a floor (x0..x1) and how far down the look goes (`down`: a y, the white far below); `say`, the level's own line, said as it begins.
 *
 * He stands still on the spot a moment (LOOK.settle s): the view widens down to show from his feet to `down` (PieceHost.frame: the
 * engine's own framed view, eased out and back, him always whole in it), held LOOK.hold s, then it comes back. Any move ends it at once.
 * Once a visit (a life lost starts it fresh). It draws nothing.
 *
 * A SPOT THAT SHARES ITS PLACE WITH A STORY PANEL (ENG-SPIREFOOT; lookAtPanel) plays for everyone instead, as the panel closes, so nobody
 * who keeps walking misses what Pokey is talking about: the world stays held as the panel held it (nothing can hurt, move or drop him), and
 * the view itself goes down to the white, stays a moment and comes back, never wider (PANEL_LOOK; engine.ts beginPanelLook, stepPanelLook).
 * After its first moment a new press brings the view home quickly; he is off when it is back on him, never out of the view. A key held since
 * before is no new press. Once a visit, as the panel is.
 */
import type { PieceKind, PieceHost, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { InputState } from '../types.ts';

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

/** the look a panel's close plays (s): the view goes down, stays on the white and comes back, eased at both ends; a press counts after
 *  `free`, and brings it back in `quick`; with less motion asked for (the phone's setting) it cuts to the white, stays `still` and cuts back.
 *  `foot`: the row's `down` stands this far down the view (a share of its height) at the lowest */
export const PANEL_LOOK = { down: 1.2, hold: 0.6, back: 1.2, free: 0.5, quick: 0.4, still: 1.8, foot: 0.8 } as const;

/** a panel's look under way: how long (s), and once a press ended it, when that was and how far down the view then was (0..1) */
export interface PanelLook { t: number; cut: { t: number; u: number } | null; still: boolean }
export const startPanelLook = (still: boolean): PanelLook => ({ t: 0, cut: null, still });

/** the look spot that shares its place with a panel at (x, feet y), or undefined */
export const lookAtPanel = (rows: readonly LookRow[] | undefined, spot: { x: number; y: number }): LookRow | undefined =>
  rows?.find((r) => spot.x >= r.x0 && spot.x <= r.x1 && Math.abs(spot.y - r.floor) < 2);

const ease = (k: number): number => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
/** how far down the view is now (0: on him, 1: on the white) */
export function panelLookU(l: PanelLook): number {
  const P = PANEL_LOOK;
  if (l.still) return l.cut || l.t >= P.still ? 0 : 1;
  if (l.cut) return l.cut.u * (1 - ease((l.t - l.cut.t) / P.quick));
  return l.t < P.down + P.hold ? ease(l.t / P.down) : 1 - ease((l.t - P.down - P.hold) / P.back);
}
/** one step of it, `press`: a new press came this step; false once the view is back on him (he is off) */
export function stepPanelLook(l: PanelLook, press: boolean, dt: number): boolean {
  const P = PANEL_LOOK, eps = 1e-6;
  l.t += dt;
  // (on its way back already and home sooner than a cut would bring it: it runs on)
  if (press && !l.cut && l.t > P.free && l.t < P.down + P.hold + P.back - P.quick) l.cut = { t: l.t, u: panelLookU(l) };
  if (l.still) return !l.cut && l.t < P.still - eps;
  return l.cut ? l.t < l.cut.t + P.quick - eps : l.t < P.down + P.hold + P.back - eps;
}

/** the jump's bit in heldBits */
export const HELD_JUMP = 16;
/** what is held down now, a bit each: a bit on that was off the step before is a new press (letting go is none) */
export const heldBits = (s: InputState): number =>
  (s.left ? 1 : 0) | (s.right ? 2 : 0) | (s.up ? 4 : 0) | (s.down ? 8 : 0) | (s.jumpPressed || s.jumpHeld ? HELD_JUMP : 0) | (s.punchPressed ? 32 : 0) | (s.kickPressed ? 64 : 0);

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
    // (a spot a panel stands on is the panel's own look, played as it closes: engine.ts beginPanelLook)
    const rows = stage.looks?.filter((r) => !stage.panels?.some((p) => lookAtPanel([r], p)));
    return rows?.length ? new LookDownPiece(rows) : null;
  },
};
