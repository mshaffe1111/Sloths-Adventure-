/**
 * WHAT A FALL COSTS ON A HAND-MADE LEVEL (ENG-W5T; the lead, 12-22; Matt, 2026-10-31: "hurt, then cost a life"). A drop has a price:
 *   'heart'  Normal: one heart, and he is back on the ledge he left; his last heart costs a life. Easy: back on the ledge, nothing lost.
 *   'rest'   Normal: one heart, and he is back at his last rest (his flag, a golden post, the start). Easy: back there, nothing lost.
 *   'life'   what every hand-made level had before this: a life, and back at his flag (Easy: a fall on land is soft, water a life).
 * A level names one for all its drops (DirectLayout.fall) or for one beat's (Beat.fall); a level that names none has its world's (WORLD_FALL),
 * and a world with none keeps 'life', untouched, but for its gray water (openWater.ts GRAY_PRICE). A drop is a fall off the world's bottom or into its deadly water. engine.ts pricedFall.
 *
 * THE LEDGE HE LEFT (LedgeMemory) is the last ground he stood on that is still there as it was laid: never a piece (a trolley's tray, a
 * chair, a leaf: anything laid as one, art 'kit', unless it is the level's ground: Platform.ground, the
 * feast's cloths), never a water's bed (openWater.ts: he waded there, it is no root), never a crumbling, moving or broken one. If that ground has moved or gone since, the
 * one before it.
 */
import type { Enemy, Platform } from './types.ts';

export type FallPrice = 'heart' | 'rest' | 'life';
export const FALL_PRICES: readonly FallPrice[] = ['heart', 'rest', 'life'];
/** a stage's prices, as laid (direct/lay.ts): every drop's, and a beat's own over x0..x1 */
export interface FallPrices { all: FallPrice; at?: Array<{ x0: number; x1: number; price: FallPrice }> }

/** a world's own price for its hand-made levels' drops, by its number (world data): World 5's, from the lead's bar of 12-22; World 7's the same (three of its levels said it themselves) */
export const WORLD_FALL: Readonly<Record<number, FallPrice>> = { 5: 'heart', 7: 'heart' };

/**
 * PUT-BACKS AT ONE PIECE BEFORE DOT SAYS ITS MOVE (the help ladder's first rung, helpRung.ts; reference/specs/help.md §4), by what the world's
 * falls cost: where each takes a heart of his five the third is late, he is on two (the lead, 12-22; DIRECT-53's thumb that never jumps twice).
 * Only her words: the later rungs keep their counts. Unset: the ladder's own 3. A hand-made level may say its own (DirectLayout.helpAt)
 */
export const HEART_HELP_AT = 2;
export const WORLD_HELP_AT: Readonly<Record<number, number>> = { 5: HEART_HELP_AT, 7: HEART_HELP_AT };

export const fallPriceAt = (f: FallPrices | undefined, x: number): FallPrice => f?.at?.find((q) => x >= q.x0 && x < q.x1)?.price ?? f?.all ?? 'life';

/** the narrowest ground he is put back on (px) */
const LEDGE_MIN = 60;
/** he is put back this far from its ends at least, and up to this far in from the edge he left by, so a held thumb does not walk him off */
const IN = 30, BACK = 150;
/** his body for finding him room (px): half his width and his height; and how clear of a creature he is set down */
const HALF = 24, TALL = 89, FOE = 120;

interface Ledge { id: number; x: number; y: number; w: number; at: number }

export class LedgeMemory {
  private laid = new Map<number, { x: number; y: number; w: number }>();
  private last: Ledge[] = [];

  /** `platforms`: the stage's, as it starts: what is ground, and where */
  constructor(platforms: readonly Platform[]) {
    for (const q of platforms) if (this.ground(q)) this.laid.set(q.id, { x: q.x, y: q.y, w: q.width });
  }

  /** ground he may be put back on: solid, wide enough, laid as a floor and not as a piece, and nothing that moves, sinks or gives way */
  private ground(q: Platform): boolean {
    return q.type === 'solid' && !q.broken && q.width >= LEDGE_MIN && (q.art !== 'kit' || !!q.ground) && !q.push && !q.chase && !q.ride && !q.wheel && !q.lift && !q.drift && !q.pad && !q.lily && (!q.bed || !!q.tide) && /* [ENG-W6TIDE] */ q.crumbleAfter === undefined && q.pit !== 'hurt';
  }
  private still(q: Platform | undefined): boolean {
    const l = q && this.laid.get(q.id);
    return !!q && !!l && !q.broken && q.tide !== 'under' && /* [ENG-W6TIDE] */ q.x === l.x && q.y === l.y && q.width === l.w;
  }

  /** he stands on this one (his x) */
  stand(q: Platform | undefined, x: number): void {
    if (!q || !this.still(q)) return;
    const top = this.last[this.last.length - 1];
    if (top?.id === q.id) { top.at = x; return; }
    this.last.push({ id: q.id, x: q.x, y: q.y, w: q.width, at: x });
    if (this.last.length > 8) this.last.shift();
  }

  /** a new life, or placed somewhere else: only what he stands on from now counts */
  forget(): void {
    this.last = [];
  }

  /** where he is set down (feet), having fallen at `fellX`; null: he has stood on no ground since the last forget(). `safe`: what had him reaches some ground too (a
   *  spear out of the gray, theV.ts): the last place he stood on that it does not reach, a ledge further back if it must be; none he remembers: null, his flag */
  back(platforms: readonly Platform[], enemies: ReadonlyArray<Pick<Enemy, 'x' | 'y' | 'defeated'>>, fellX: number, safe?: (x: number, feet: number) => boolean): { x: number; y: number } | null {
    while (this.last.length && !this.still(platforms.find((q) => q.id === this.last[this.last.length - 1].id))) this.last.pop();
    for (let k = this.last.length - 1; safe && k >= 0; k--) {
      const at = this.still(platforms.find((q) => q.id === this.last[k].id)) ? this.placeOn(this.last[k], platforms, enemies, fellX, safe) : null;
      if (at) return at;
    }
    const l = safe ? undefined : this.last[this.last.length - 1];
    return l ? this.placeOn(l, platforms, enemies, fellX) : null;
  }
  /** a place on that ledge with room for him and nobody by it; with `safe`, one that is, or null */
  private placeOn(l: Ledge, platforms: readonly Platform[], enemies: ReadonlyArray<Pick<Enemy, 'x' | 'y' | 'defeated'>>, fellX: number, safe?: (x: number, feet: number) => boolean): { x: number; y: number } | null {
    const x0 = l.x + IN, x1 = l.x + l.w - IN, in_ = Math.min(BACK, l.w / 2);
    const want = Math.max(x0, Math.min(x1, fellX >= l.at ? Math.min(l.at, l.x + l.w - in_) : Math.max(l.at, l.x + in_)));
    // (away from the edge he left by first, then the other way)
    const inward = fellX >= l.at ? -1 : 1;
    const roomy = (x: number) => !platforms.some((q) => q.id !== l.id && !q.broken && q.type !== 'bouncy' && q.x < x + HALF && q.x + q.width > x - HALF && q.y < l.y - 1 && q.y + q.height > l.y - TALL)
      && !platforms.some((q) => q.type === 'bouncy' && !q.broken && q.x < x + HALF && q.x + q.width > x - HALF && Math.abs(q.y + q.height - l.y) < 60);
    const clear = (x: number) => !enemies.some((e) => !e.defeated && Math.abs(e.x - x) < FOE && e.y > l.y - 160 && e.y < l.y + 20);
    let room: number | null = null;
    for (let d = 0; d <= l.w; d += 20) for (const x of d ? [want + inward * d, want - inward * d] : [want]) {
      if (x < x0 || x > x1 || !roomy(x) || (safe && !safe(x, l.y))) continue;
      if (clear(x)) return { x, y: l.y };
      room ??= x;
    }
    return safe && room === null ? null : { x: room ?? want, y: l.y };
  }
}
