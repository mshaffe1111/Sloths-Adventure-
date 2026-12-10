/**
 * pieces/lampPiece — DOT CARRIES THE LIGHT on a stage (ENG-36L; dotLamp.ts is the lamp, lampCheck.ts the level's no-blind-jump check).
 * In each stretch the stage lays (GeneratedStage.lamp) a glowworm rides on Dot's back and her light goes where she goes:
 *   - each step she eases to her place by him (over his front shoulder; one step up or down a vine; one step along a root), never
 *     further than her leash;
 *   - the veil: her light is one oval hole cut in the existing dark (`veil`, zoneArt.ts drawDarkness), and while she lights the veil is
 *     never more than 1 - LAMP.ambient (the grotto's faint glow: never fully black);
 *   - Dot herself (the DOM guide) rests at the lamp between lines (`dotLight`, as 3-4's hum and 3-5's lanterns place her);
 *   - 'glow', over the veil: the glowworm's own warm glow at her, and what hurts glowing on its own (lampCheck.ts selfGlows): the moss on
 *     every pit's rims, the cracks of every crumbling shelf in the stretch.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import type { VeilLight } from '../lightField.ts';
import type { DotLight } from '../dotLight.ts';
import { glowPic } from '../glow.ts';
import { LAMP, lampLight, lampShape, leash, newLamp, stepLamp, type LampState } from '../dotLamp.ts';
import { pitsIn, selfGlows } from '../lampCheck.ts';

/** the self-glows' look (view px): the rim moss's teal and the cracks' warm amber, and how hard they breathe */
export const LAMP_GLOW = {
  moss: '#7cf2c4',
  crack: '#ffcf7a',
  lamp: '#ffe29a',
  /** the moss glow along a rim: this wide (px) and this tall over the lip */
  rimW: 84,
  rimH: 26,
  /** the glowworm's halo at her (px across) and its hot core */
  halo: 92,
  core: 14,
} as const;

interface Rim {
  x: number;
  y: number;
  /** which way the pit lies from the lip (+1: to its right) */
  side: 1 | -1;
}

/** each crumbling shelf's crack lines, made once from its own size: a few short zigzags across its top (world px from its left top) */
function cracksOf(p: Platform): Array<Array<[number, number]>> {
  const n = Math.max(2, Math.min(5, Math.round(p.width / 70)));
  const out: Array<Array<[number, number]>> = [];
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * p.width) / n + ((p.id * 37 + i * 53) % 17) - 8;
    const dir = (p.id + i) % 2 ? 1 : -1;
    out.push([[x, 0], [x + 5 * dir, 7], [x - 3 * dir, 13], [x + 6 * dir, Math.min(22, Math.max(14, p.height * 0.4))]]);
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
    const moss = glowPic(LAMP_GLOW.moss);
    for (let i = 0; i < this.rims.length; i++) {
      const r = this.rims[i];
      if (r.x < x0 || r.x > x1) continue;
      const b = 0.78 + 0.22 * Math.sin(t * 2.1 + i * 1.7);
      const sx = r.x - v.x, sy = r.y - v.y;
      ctx.globalAlpha = 0.55 * b;
      ctx.drawImage(moss, sx - r.side * LAMP_GLOW.rimW * 0.35 - LAMP_GLOW.rimW / 2, sy - LAMP_GLOW.rimH / 2, LAMP_GLOW.rimW, LAMP_GLOW.rimH);
      // (tufts of glowing moss hanging over the lip, brightest at the edge)
      ctx.fillStyle = LAMP_GLOW.moss;
      for (let k = 0; k < 5; k++) {
        const kx = sx - r.side * (4 + k * 11);
        ctx.globalAlpha = (0.95 - k * 0.15) * b;
        ctx.fillRect(kx - 2, sy - 3, 4, 3 + ((k * 7 + i) % 3) * 2);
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
      for (const [w, a] of [[5, 0.22], [1.8, 0.95]] as const) {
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
    // the glowworm on her back: its own warm glow (the painted glowworm is drawn with Dot when its art lands)
    if (this.st) {
      const sx = this.st.x - v.x, sy = this.st.y - v.y;
      const b = 0.85 + 0.15 * Math.sin(t * 3.3);
      const lamp = glowPic(LAMP_GLOW.lamp);
      ctx.globalAlpha = 0.45 * b;
      ctx.drawImage(lamp, sx - LAMP_GLOW.halo / 2, sy - LAMP_GLOW.halo / 2, LAMP_GLOW.halo, LAMP_GLOW.halo);
      ctx.globalAlpha = 0.9 * b;
      ctx.drawImage(lamp, sx - LAMP_GLOW.core / 2, sy + 4 - LAMP_GLOW.core / 2, LAMP_GLOW.core, LAMP_GLOW.core);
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
