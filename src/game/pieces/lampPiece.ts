/**
 * pieces/lampPiece — DOT CARRIES THE LIGHT on a stage (ENG-36L; dotLamp.ts is the lamp, lampCheck.ts the level's no-blind-jump check).
 * In each stretch the stage lays (GeneratedStage.lamp) a glowworm rides on Dot's back and her light goes where she goes:
 *   - each step she eases to her place by him (over his front shoulder; one step up or down a vine; one step along a root), never
 *     further than her leash;
 *   - the veil: her light is one oval hole cut in the existing dark (`veil`, zoneArt.ts drawDarkness), and while she lights the veil is
 *     never more than 1 - LAMP.ambient (the grotto's faint glow: never fully black);
 *   - Dot herself (the DOM guide) rests at the lamp between lines (`dotLight`, as 3-4's hum and 3-5's lanterns place her);
 *   - 'world', under the veil: what hurts glowing on its own (lampCheck.ts selfGlows), painted (lampArt.ts): the glowing moss on every
 *     pit's lips, every crumbling shelf with its glowing cracks; and each cuts a small glow of its own in the veil (`veil`), so it shows
 *     in the dark wherever her light is, and the light query counts it. (The glowworm is drawn ON Dot, with her sprite: DotGuide.tsx.)
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import type { VeilLight } from '../lightField.ts';
import type { DotLight } from '../dotLight.ts';
import { lampArt, LAMP_ART, warmLampArt } from '../lampArt.ts';
import { LAMP, lampLight, lampShape, leash, newLamp, stepLamp, type LampState } from '../dotLamp.ts';
import { pitsIn, selfGlows } from '../lampCheck.ts';

/** how a pit's lip and a crumbling shelf glow on their own (world px): the painted rim moss's length at each lip, and each one's glow in
 *  the veil (a soft oval, strength `a`): the moss's over its lip, a shelf's over its cracks */
export const LAMP_GLOW = {
  /** the rim moss's end hangs this far past the lip (px) */
  rimOver: 6,
  rimGlow: { r: 46, ry: 26, a: 0.6 },
  shelfOver: 6,
  shelfGlow: { ry: 30, a: 0.5 },
} as const;

interface Rim {
  x: number;
  y: number;
  /** which way the pit lies from the lip (+1: to its right) */
  side: 1 | -1;
}

class LampPiece implements StagePiece {
  readonly kind = 'lamp';
  readonly layers: readonly PieceLayer[] = ['world'];
  private st: LampState | null = null;
  private readonly light: VeilLight = { x: 0, y: 0, r: 0 };
  private readonly rims: Rim[] = [];
  private readonly crumbles: Platform[] = [];
  /** the self-glows' veil lights, made once (moved never: rims and shelves stand still) */
  private readonly glows: Array<{ l: VeilLight; p?: Platform }> = [];

  constructor(private readonly stretches: ReadonlyArray<{ x0: number; x1: number }>, platforms: readonly Platform[]) {
    for (const s of stretches) {
      for (const pit of pitsIn(platforms, s.x0, s.x1)) {
        // (both lips glow: the one he leaves and the one he lands on)
        if (!selfGlows({ kind: 'pit' })) continue;
        this.rims.push({ x: pit.x0, y: pit.rimY, side: 1 }, { x: pit.x1, y: pit.farY, side: -1 });
      }
    }
    for (const p of platforms) if (p.type === 'fragile' && selfGlows({ kind: 'crumble' }) && stretches.some((s) => p.x + p.width > s.x0 && p.x < s.x1)) this.crumbles.push(p);
    const g = LAMP_GLOW;
    for (const r of this.rims) this.glows.push({ l: { x: r.x - r.side * 18, y: r.y + 2, r: g.rimGlow.r, ry: g.rimGlow.ry, a: g.rimGlow.a, still: true } });
    for (const p of this.crumbles) this.glows.push({ l: { x: p.x + p.width / 2, y: p.y + 16, r: p.width * 0.55, ry: g.shelfGlow.ry, a: g.shelfGlow.a, still: true }, p });
    warmLampArt();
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
    // (what hurts glows on its own: each lip's moss and each whole shelf's cracks, in view)
    const v = host.view;
    const x0 = v.x - 200, x1 = v.x + v.w / Math.max(0.01, v.zoom) + 200;
    for (const g of this.glows) if (g.l.x > x0 && g.l.x < x1 && !g.p?.broken) out.push(g.l);
    return 1 - LAMP.ambient;
  }

  dotLight(host: PieceHost, out: DotLight): void {
    if (!this.st) return;
    leash(this.st, host.player);
    out.on = true;
    out.lamp = true;
    out.x = this.st.x;
    out.y = this.st.y;
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const v = host.view;
    const x0 = v.x - 200, x1 = v.x + v.w / Math.max(0.01, v.zoom) + 200;
    // the glowing moss on each pit's lip: the whole painted strip (its own rounded ends: a cut through it read as a slab), at its drawn
    // size, its end at the lip and a little over it, the rest along the ground he stands on
    const rim = lampArt('rim');
    if (rim) {
      const w = (rim.width / rim.height) * LAMP_ART.rim.h;
      for (const r of this.rims) {
        if (r.x < x0 || r.x > x1) continue;
        const dx = r.side > 0 ? r.x + LAMP_GLOW.rimOver - w : r.x - LAMP_GLOW.rimOver;
        ctx.drawImage(rim, dx, r.y - LAMP_ART.rim.top, w, LAMP_ART.rim.h);
      }
    }
    // each crumbling shelf painted whole (its two ends from the picture's two ends), shivering as it is about to go
    const shelf = lampArt('crumble');
    if (shelf) {
      const k = shelf.height / LAMP_ART.crumble.h;
      for (const p of this.crumbles) {
        if (p.broken || p.x + p.width < x0 || p.x > x1) continue;
        const o = LAMP_GLOW.shelfOver;
        const jx = p.fragileTimer !== undefined && p.fragileTimer > 0 ? Math.sin(host.t * 41) * 1.5 : 0;
        const x = p.x - o + jx, y = p.y - LAMP_ART.crumble.top, w = p.width + o * 2, h = LAMP_ART.crumble.h;
        const half = Math.min(shelf.width / 2, (w / 2) * k);
        ctx.drawImage(shelf, 0, 0, half, shelf.height, x, y, w / 2, h);
        ctx.drawImage(shelf, shelf.width - half, 0, half, shelf.height, x + w / 2, y, w / 2, h);
      }
    }
  }
}

export const LAMP_PIECE: PieceKind = {
  id: 'lamp',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.lamp?.length ? new LampPiece(stage.lamp, stage.platforms) : null;
  },
};
