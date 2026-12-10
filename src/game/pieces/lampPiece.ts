/**
 * pieces/lampPiece — DOT CARRIES THE LIGHT on a stage (ENG-36L; dotLamp.ts is the lamp, lampCheck.ts the level's no-blind-jump check).
 * In each stretch the stage lays (GeneratedStage.lamp) a glowworm rides on Dot's back and her light goes where she goes:
 *   - each step she eases to her place by him (over his front shoulder; one step up or down a vine; one step along a root), never
 *     further than her leash;
 *   - the veil: her light is one oval hole cut in the existing dark (`veil`, zoneArt.ts drawDarkness), and while she lights the veil is
 *     never more than 1 - LAMP.ambient (the grotto's faint glow: never fully black);
 *   - Dot herself (the DOM guide) rests at the lamp between lines (`dotLight`, as 3-4's hum and 3-5's lanterns place her);
 *   - 'glow', over the veil: what hurts glowing on its own (lampCheck.ts selfGlows): the moss on every pit's rims, the cracks of every
 *     crumbling shelf in the stretch. (The glowworm and its own glow are drawn ON Dot, with her sprite, when its painting lands: a glow
 *     drawn here at the lamp parted from her whenever she flew to say a line.)
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import type { VeilLight } from '../lightField.ts';
import type { DotLight } from '../dotLight.ts';
import { glowCopies, glowScaleNow, pickGlow } from '../glow.ts';
import { LAMP, lampLight, lampShape, leash, newLamp, stepLamp, type LampState } from '../dotLamp.ts';
import { pitsIn, selfGlows } from '../lampCheck.ts';

/** the self-glows' look (view px): the rim moss's teal and the cracks' warm amber, and how hard they breathe */
export const LAMP_GLOW = {
  moss: '#7cf2c4',
  crack: '#ffcf7a',
  /** the moss glow along a rim: this wide (px) and this tall over the lip */
  rimW: 84,
  rimH: 26,
} as const;

/** the moss beads on a rim (px from the lip, inward; px under its top; size; strength): along the edge and drooping over it */
const RIM_BEADS: ReadonlyArray<readonly [number, number, number, number]> = [
  [2, 0, 20, 0.95], [12, -1, 16, 0.8], [24, 0, 13, 0.6], [38, -1, 10, 0.45], [-1, 7, 12, 0.75], [1, 14, 8, 0.55],
];

interface Rim {
  x: number;
  y: number;
  /** which way the pit lies from the lip (+1: to its right) */
  side: 1 | -1;
}

/** each crumbling shelf's cracks, made once from its own size and id: a few jagged lines from its top down its face, drifting one way with
 *  a short branch (world px from its left top) */
function cracksOf(p: Platform): Array<Array<[number, number]>> {
  const n = Math.max(2, Math.min(5, Math.round(p.width / 60)));
  const depth = Math.min(26, Math.max(14, p.height * 0.75));
  const out: Array<Array<[number, number]>> = [];
  const r = (k: number) => (((p.id * 97 + k * 131) % 23) / 23) * 2 - 1;
  for (let i = 0; i < n; i++) {
    const x0 = ((i + 0.5) * p.width) / n + r(i) * 10;
    const dir = r(i + 7) > 0 ? 1 : -1;
    const pts: Array<[number, number]> = [[x0, 0]];
    let x = x0;
    for (let k = 1; k <= 4; k++) {
      x += dir * (3 + Math.abs(r(i * 5 + k)) * 5) + r(i * 3 + k) * 2;
      pts.push([x, (depth * k) / 4]);
    }
    out.push(pts);
    // (a short branch off its second joint)
    out.push([pts[2], [pts[2][0] - dir * 7, pts[2][1] + depth * 0.3]]);
  }
  return out;
}

class LampPiece implements StagePiece {
  readonly kind = 'lamp';
  readonly layers: readonly PieceLayer[] = ['glow'];
  private st: LampState | null = null;
  private readonly light: VeilLight = { x: 0, y: 0, r: 0 };
  private readonly rims: Rim[] = [];
  private readonly crumbles: Array<{ p: Platform; cracks: Array<Array<[number, number]>> }> = [];

  constructor(private readonly stretches: ReadonlyArray<{ x0: number; x1: number }>, platforms: readonly Platform[]) {
    for (const s of stretches) {
      for (const pit of pitsIn(platforms, s.x0, s.x1)) {
        // (both lips glow: the one he leaves and the one he lands on)
        if (!selfGlows({ kind: 'pit' })) continue;
        this.rims.push({ x: pit.x0, y: pit.rimY, side: 1 }, { x: pit.x1, y: pit.farY, side: -1 });
      }
    }
    for (const p of platforms) if (p.type === 'fragile' && selfGlows({ kind: 'crumble' }) && stretches.some((s) => p.x + p.width > s.x0 && p.x < s.x1)) this.crumbles.push({ p, cracks: cracksOf(p) });
  }

  private on(host: PieceHost): boolean {
    const mid = host.player.x + host.player.width / 2;
    return this.stretches.some((s) => mid >= s.x0 && mid <= s.x1);
  }

  step(dt: number, host: PieceHost): void {
    if (!this.on(host)) {
      this.st = null;
      return;
    }
    if (!this.st) this.st = newLamp(host.player);
    else stepLamp(this.st, host.player, dt);
  }

  respawn(host: PieceHost): void {
    this.st = this.on(host) ? newLamp(host.player) : null;
  }

  /** her light in the veil, and the faint glow its stretch keeps */
  veil(host: PieceHost, out: VeilLight[]): number | void {
    if (!this.st) return;
    // (held on her leash at draw time too: a respawn or a fall between steps never shows her light left behind)
    leash(this.st, host.player);
    out.push(lampLight(this.st, lampShape(host.view.h > host.view.w, host.easy), this.light));
    return 1 - LAMP.ambient;
  }

  dotLight(host: PieceHost, out: DotLight): void {
    if (!this.st) return;
    leash(this.st, host.player);
    out.on = true;
    out.x = this.st.x;
    out.y = this.st.y;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const v = host.view;
    const x0 = v.x - 120, x1 = v.x + v.w / Math.max(0.01, v.zoom) + 120;
    const t = host.t;
    ctx.save();
    // what hurts glows on its own: the moss on each pit's lips
    // (each glow from the baked copy nearest its size on screen: never a big one squeezed small, PERFORMANCE-RULES §8.1)
    const beads = glowCopies(LAMP_GLOW.moss, 'fly');
    const px = glowScaleNow(ctx);
    for (let i = 0; i < this.rims.length; i++) {
      const r = this.rims[i];
      if (r.x < x0 || r.x > x1) continue;
      const b = 0.8 + 0.2 * Math.sin(t * 2.1 + i * 1.7);
      const sx = r.x - v.x, sy = r.y - v.y;
      // (a soft band of glow on the lip's top, then beads of glowing moss along its edge and drooping over it, biggest at the edge)
      ctx.globalAlpha = 0.35 * b;
      ctx.drawImage(pickGlow(beads, LAMP_GLOW.rimW * px), sx - r.side * LAMP_GLOW.rimW * 0.3 - LAMP_GLOW.rimW / 2, sy - LAMP_GLOW.rimH / 2, LAMP_GLOW.rimW, LAMP_GLOW.rimH);
      for (let k = 0; k < RIM_BEADS.length; k++) {
        const [dx, dy, d, a] = RIM_BEADS[k];
        const tw = 0.85 + 0.15 * Math.sin(t * 3.1 + k * 2.3 + i);
        ctx.globalAlpha = a * b * tw;
        ctx.drawImage(pickGlow(beads, d * px), sx - r.side * dx - d / 2, sy + dy - d / 2, d, d);
      }
    }
    // and the cracks of every crumbling shelf, a warm line in each
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (let i = 0; i < this.crumbles.length; i++) {
      const { p, cracks } = this.crumbles[i];
      if (p.broken || p.x + p.width < x0 || p.x > x1) continue;
      const shake = p.fragileTimer && p.fragileTimer > 0 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 22)) : 0.75 + 0.25 * Math.sin(t * 2.6 + i);
      ctx.strokeStyle = LAMP_GLOW.crack;
      for (const [w, a] of [[4.5, 0.2], [1.5, 0.9]] as const) {
        ctx.lineWidth = w;
        ctx.globalAlpha = a * shake;
        ctx.beginPath();
        for (const c of cracks) {
          ctx.moveTo(p.x + c[0][0] - v.x, p.y + c[0][1] - v.y);
          for (let k = 1; k < c.length; k++) ctx.lineTo(p.x + c[k][0] - v.x, p.y + c[k][1] - v.y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export const LAMP_PIECE: PieceKind = {
  id: 'lamp',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.lamp?.length ? new LampPiece(stage.lamp, stage.platforms) : null;
  },
};
