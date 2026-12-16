/**
 * pieces/winchPiece — THE HORN ON THE LINE (ENG-44A P2; 4-4 "Both Hands" in World 4's mix: "on a horn the line ahead jerks and sags
 * (they're working a winch); stop on your line, wait for it to settle, go"): each winch the stage lays (GeneratedStage.winches, from
 * direct/lay.ts Beat.winches) works ONE soldiers' line on a clock held to the stage's bar:
 *   warn   a war horn sounds (audio.ts playHorn) and Dot, by his head, looks up at it (her own 'gasp' frame, tilted up): the cue reads
 *          sideways too, with the sound off. On Easy the warn is twice as long (the lay doubles it)
 *   jerk   the line jerks and sags (Rope.jerk, the drawn sag; ropeArt.ts): whoever hangs from it is shaken off, and it cannot be caught
 *          (engine.ts updateRope). Every other line holds still: hanging still on his own line through a horn is safe
 *   calm   the rest of the cycle: the line is a line again
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Rope } from '../types.ts';
import type { DotLight } from '../dotLight.ts';
import { sound } from '../audio.ts';
import { drawDotFrame, poseFrame, warmDot } from '../dotSprite.ts';

/** a laid winch: the rope (id) it works, its cycle (s: period, the warn, the jerk, where the cycle starts) */
export interface Winch { rope: number; period: number; warn: number; jerk: number; offset: number }

/**
 * the horn's numbers: the jerk's sag (px at the line's middle, about 0.6 Pokey) and its shake (px, Hz); how near the line (px across) he
 * must be for its horn to sound and Dot to look up; her place by his head (px over his feet) and her drawn size and upward tilt (rad)
 */
export const WINCH = { sag: 52, shake: 9, hz: 11, near: 900, head: 104, k: 0.6, tilt: -0.5 } as const;

export type WinchPhase = 'calm' | 'warn' | 'jerk';
/** where a winch's cycle is at game time t: its phase and how far into it (s) */
export function winchPhase(w: Winch, t: number): { phase: WinchPhase; since: number } {
  const u = (((t - w.offset) % w.period) + w.period) % w.period;
  if (u < w.warn) return { phase: 'warn', since: u };
  if (u < w.warn + w.jerk) return { phase: 'jerk', since: u - w.warn };
  return { phase: 'calm', since: u - w.warn - w.jerk };
}
/** the line's drawn sag at its middle while it jerks (px): it drops in fast, shakes, and comes back up over the jerk's last third */
export function winchSag(w: Winch, since: number): number {
  const fall = Math.min(1, since / 0.15), rise = Math.min(1, (w.jerk - since) / (w.jerk / 3));
  return Math.max(0, WINCH.sag * Math.min(fall, rise) + WINCH.shake * Math.sin(since * WINCH.hz * Math.PI * 2));
}

/** Dot by his head looking up at a horn (the cue reads sideways too, with the sound off): where she is for him now (WINCH.head over his feet,
 *  behind him the way he faces). Shared by every piece a horn works (the winch-gate too, pieces/gatePiece.ts) */
export const hornLookAt = (p: { x: number; y: number; facing: number }): { x: number; y: number; face: -1 | 1 } =>
  ({ x: p.x - p.facing * 30, y: p.y - WINCH.head, face: (p.facing < 0 ? -1 : 1) });

/** draw Dot looking up at a horn (her own 'gasp' frame, tilted up; a green dot until her pictures load) */
export function drawHornLook(ctx: CanvasRenderingContext2D, d: { x: number; y: number; face: -1 | 1 }, t: number): void {
  if (!drawDotFrame(ctx, poseFrame('gasp', t), d.x, d.y, WINCH.k, d.face, WINCH.tilt * d.face)) {
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(d.x, d.y, 11, 0, Math.PI * 2);
    ctx.fill();
  }
}

class WinchPiece implements StagePiece {
  readonly kind = 'winch';
  readonly layers: readonly PieceLayer[] = ['front'];
  /** the horns sounded (game time of each warn's start, by winch): one per cycle. The tests read it */
  readonly sounded: number[][];
  /** Dot is looking up at a horn now (by his head): drawn here, the guide's Dot held */
  private look: { x: number; y: number; face: -1 | 1 } | null = null;
  private readonly ropes: Array<Rope | undefined>;

  constructor(private readonly winches: readonly Winch[], ropes: readonly Rope[]) {
    this.sounded = winches.map(() => []);
    this.ropes = winches.map((w) => ropes.find((r) => r.id === w.rope));
    warmDot();
  }

  step(_dt: number, host: PieceHost): void {
    const p = host.player, t = host.t;
    let look = false;
    this.winches.forEach((w, i) => {
      const rope = this.ropes[i];
      if (!rope) return;
      const { phase, since } = winchPhase(w, t);
      rope.jerk = phase === 'jerk' ? winchSag(w, since) : 0;
      const near = p.x > rope.x0 - WINCH.near && p.x < rope.x1 + WINCH.near;
      if (phase !== 'warn' || !near) return;
      look = true;
      const start = t - since, heard = this.sounded[i];
      if (!heard.some((s) => Math.abs(s - start) < 0.05)) {
        heard.push(start);
        sound.playHorn();
      }
    });
    this.look = look ? hornLookAt(p) : null;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const d = this.look;
    if (!d) return;
    drawHornLook(ctx, d, host.t);
  }

  dotLight(_host: PieceHost, out: DotLight): void {
    if (!this.look) return;
    out.on = true;
    out.held = true;
    out.x = this.look.x;
    out.y = this.look.y;
  }

  respawn(): void {
    this.look = null;
  }
}

export const WINCH_PIECE: PieceKind = {
  id: 'winch',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.winches?.length ? new WinchPiece(stage.winches, stage.ropes ?? []) : null;
  },
};
