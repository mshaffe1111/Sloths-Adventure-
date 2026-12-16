/**
 * pieces/gatePiece — THE WINCH-GATE (ENG-48A P3; World 4's mix, 4-8 floor III: "a winch-gate worked from above lifts after the horn; go
 * under"), on 4-4's horn clock (pieces/winchPiece.ts winchPhase: the horn's `warn`, then the winch works for `jerk` s, then calm). Each gate
 * the stage lays (GeneratedStage.winchGates, from direct/lay.ts Beat.winchGates) is a solid platform across the floor, hung on a rope from a pulley
 * above:
 *   warn   the war horn (audio.ts playHorn) and Dot by his head looks up at it (winchPiece.ts drawHornLook): the gate is still shut
 *   open   the soldiers above haul it up over GATE.move s and hold it there: its foot GATE.lift over the floor, room to walk under
 *   calm   it comes down over GATE.move s and stays shut till the next horn
 * It NEVER comes down on him: while he is under it, it holds where it is. On Easy the lay doubles the warn and the open spell.
 * The gate panel is a plain stand-in (lashed poles) until the lead's painted gate; its frame is 4-4's posts, rope and pulley (lineArt.ts
 * drawWinchFrame: the lead's ruling 12-15, a piece built once and reused).
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { DotLight } from '../dotLight.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { warmDot } from '../dotSprite.ts';
import { drawWinchFrame, warmLineArt } from '../lineArt.ts';
import { drawHornLook, hornLookAt, winchPhase, type Winch } from './winchPiece.ts';

/** a laid gate: its platform (id), where it stands (x, its middle; the floor's y), and its horn clock (winchPiece.ts Winch; `jerk` = open) */
export interface Gate { platform: number; x: number; floor: number; clock: Omit<Winch, 'rope'> }

/**
 * the gate's numbers (px, s): its width and height (about 0.6 x 2.2 Pokey: taller than his highest jump, protoCheck.ts maxRise), how high its foot rises over the floor (room to walk under),
 * how long it takes to rise or come down, how far over its top (risen) the frame's beam is and how far either side its posts stand, and
 * how near (px across) he must be for its horn to sound
 */
export const GATE = { w: 50, h: 200, lift: 125, move: 0.6, beam: 40, frame: 62, near: 900 } as const;

/** how far up the gate is (0 shut, 1 up) at its clock's time t, before the hold while he is under it */
export function gateUp(c: Omit<Winch, 'rope'>, t: number): number {
  const { phase, since } = winchPhase({ ...c, rope: 0 }, t);
  if (phase === 'jerk') return Math.min(1, since / GATE.move);
  if (phase === 'calm') return Math.max(0, 1 - since / GATE.move);
  return 0;
}

class GatePiece implements StagePiece {
  readonly kind = 'gate';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  /** how far up each gate is now (0..1), and the horns sounded (game time of each warn's start, by gate): the tests read them */
  readonly up: number[];
  readonly sounded: number[][];
  /** the gates' platforms, found in the engine's own list (the one it collides with) at the first step */
  private plats: Array<Platform | undefined> = [];
  private look: { x: number; y: number; face: -1 | 1 } | null = null;

  constructor(private readonly gates: readonly Gate[]) {
    this.up = gates.map(() => 0);
    this.sounded = gates.map(() => []);
    warmDot();
    warmLineArt();
  }

  step(_dt: number, host: PieceHost): void {
    const p = host.player, t = host.t;
    if (!this.plats.length || this.plats.some((q) => q && !host.platforms.includes(q))) this.plats = this.gates.map((g) => host.platforms.find((q) => q.id === g.platform));
    let look = false;
    this.gates.forEach((g, i) => {
      const pl = this.plats[i];
      if (!pl) return;
      // (it never comes down on him: under it, it holds where it is)
      const under = Math.abs(p.x - g.x) < GATE.w / 2 + 20 && p.y > pl.y + pl.height - 6;
      const want = gateUp(g.clock, t);
      this.up[i] = want < this.up[i] && under ? this.up[i] : want;
      pl.y = g.floor - GATE.h - GATE.lift * this.up[i];
      const { phase, since } = winchPhase({ ...g.clock, rope: 0 }, t);
      if (phase !== 'warn' || Math.abs(p.x - g.x) > GATE.near) return;
      look = true;
      const start = t - since, heard = this.sounded[i];
      if (!heard.some((s) => Math.abs(s - start) < 0.05)) {
        heard.push(start);
        sound.playHorn();
      }
    });
    this.look = look ? hornLookAt(p) : null;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    if (layer === 'front') {
      if (this.look) drawHornLook(ctx, this.look, host.t);
      return;
    }
    this.gates.forEach((g, i) => {
      const pl = this.plats[i];
      if (!pl || Math.abs(g.x - host.player.x) > 1400) return;
      // (the soldiers' winch frame: two of 4-4's posts on the floor either side, its rope laid as the beam, the pulley under it and the gate's
      // rope down to the gate's top; plain wood and rope until the pictures load)
      const beam = g.floor - GATE.h - GATE.lift - GATE.beam, x0 = g.x - GATE.frame, x1 = g.x + GATE.frame, top = beam + 10;
      if (!drawWinchFrame(ctx, x0, x1, g.x, beam, g.floor, pl.y - top + 6)) {
        ctx.fillStyle = '#5b4426';
        for (const px of [x0, x1]) ctx.fillRect(px - 6, beam - 6, 12, g.floor - beam + 6);
        ctx.fillRect(x0, beam - 4, x1 - x0, 8);
        ctx.strokeStyle = '#8b6b3d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(g.x, top);
        ctx.lineTo(g.x, pl.y);
        ctx.stroke();
      }
      drawGatePanel(ctx, pl);
    });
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

/** the gate's panel (a stand-in until the lead's painted gate): lashed poles, two cross-lashings, pointed feet */
function drawGatePanel(ctx: CanvasRenderingContext2D, pl: Pick<Platform, 'x' | 'y' | 'width' | 'height'>) {
  const n = 4, pw = pl.width / n;
  ctx.save();
  for (let k = 0; k < n; k++) {
    const x = pl.x + k * pw;
    ctx.fillStyle = k % 2 ? '#7c5a36' : '#8b6a43';
    ctx.strokeStyle = '#3b2a17';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 1, pl.y + 4);
    ctx.lineTo(x + pw - 1, pl.y + 4);
    ctx.lineTo(x + pw - 1, pl.y + pl.height - 8);
    ctx.lineTo(x + pw / 2, pl.y + pl.height);
    ctx.lineTo(x + 1, pl.y + pl.height - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#5b4426';
  for (const f of [0.22, 0.7]) ctx.fillRect(pl.x - 3, pl.y + pl.height * f, pl.width + 6, 7);
  ctx.restore();
}

export const GATE_PIECE: PieceKind = {
  id: 'gate',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.winchGates?.length ? new GatePiece(stage.winchGates) : null;
  },
};

