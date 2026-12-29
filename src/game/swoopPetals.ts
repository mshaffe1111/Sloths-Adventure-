/**
 * swoopPetals — PALE PETALS IN THE VALLEYS HE FLIES THROUGH (8-6, ENG-SWIM; Matt's rule: never more than two screens without a petal). They hang where a good flight goes, one on the way down and one deep, and in the first
 * two valleys one on the way up as well: they show it, without a word. The stage's own petals, counted as any; but the flight has hold of them (Collectible.held, own): it draws them pale by moonlight, he need only come
 * near, and there is no number and no spark: everybody sleeps. `Wave.petals` says where (swoop.ts petalsOf).
 */
import { drawPetal, petalsReady } from './petalSprites.ts';
import { glow } from './swoopGlow.ts';
import type { Collectible } from './types.ts';

/** so near his middle and it is his (px); it goes with him so long (s); its size (px) */
export const PETAL_AIR = { reach: 64, over: 40, goes: 0.8, size: 34 } as const;
/** of the river's sheet the white ones: pale by moonlight */
export const WHITE = [3, 4, 8, 10, 11].map((i) => (i + 0.5) / 7919);
const MOON = [[0, 226, 236, 255, 1], [0.35, 206, 222, 250, 0.4], [1, 190, 210, 245, 0]] as const;

export class PetalsInTheAir {
  /** how many he has, in this run */
  got = 0;
  private readonly gone = new Map<Collectible, number>();
  constructor(readonly all: Collectible[]) {}
  ready(): void { if (this.all.length) petalsReady('river'); }
  /** he at (x, y), his feet; those he has come to, now */
  step(t: number, x: number, y: number): Collectible[] {
    const out = this.all.filter((c) => !c.collected && Math.hypot(c.x - x, c.y - (y - PETAL_AIR.over)) < PETAL_AIR.reach); for (const c of out) { this.gone.set(c, t); this.got++; } return out;
  }
  draw(ctx: CanvasRenderingContext2D, t: number, x0: number, x1: number, him: { x: number; y: number }): void {
    this.all.forEach((c, i) => {
      if (c.x < x0 - 260 || c.x > x1 + 260) return;
      const at = this.gone.get(c), pic = WHITE[i % WHITE.length], rot = i * 1.9 + 0.35 * Math.sin(t * 0.9 + i);
      if (at === undefined) { if (c.collected) return; const y = c.y + 6 * Math.sin(t * 1.3 + i * 1.7); glow(ctx, 'petal', MOON, c.x, y, 40, 40, 0.34); drawPetal(ctx, pic, c.x, y, PETAL_AIR.size, rot, 0.86 + 0.14 * Math.cos(t * 1.1 + i), 1, 'river'); return; }
      // (caught: once round him, and gone)
      const u = (t - at) / PETAL_AIR.goes; if (u < 0 || u >= 1) return;
      const a = rot + u * 7, r = 46 * (1 - u) + 8; drawPetal(ctx, pic, him.x + Math.cos(a) * r, him.y - PETAL_AIR.over + Math.sin(a) * r * 0.8, PETAL_AIR.size * (1 - 0.45 * u), rot + u * 9, Math.cos(u * 9), Math.min(1, 2.4 * (1 - u)), 'river');
    });
  }
}
