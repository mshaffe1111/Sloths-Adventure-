/**
 * swoopHer — WHAT THE SECOND SHADOW DOES OVER THREE OF HER VALLEYS, AND HE AFTER HER (8-6, ENG-SWIM; the lead, 12-25: "in each she does something she has not done yet, and he copies it").
 *   combs    she goes so deep that her wing tip combs the treetops: pale petals lie there, and up they fly; and those she left fly up round him, if he dares as deep
 *   rolls    on her way up she turns over once, on her back and round again; and as he comes up his leaf turns him with her
 *   beside   she glides on ahead, slower and slower, till she is beside him, her wing at his leaf, for one breath; and then she is gone upward, and he flies the last one alone
 * Only to be seen: nothing here moves him, hurts him or counts. No word, no level's name. `Wave.her` says over which valley (swoop.ts).
 */
import { dipOf, type Crest, type Flight, type SwoopRow, type Treetops } from './swoop.ts';
import { drawPetal, petalsReady } from './petalSprites.ts';

export type HerTrick = 'combs' | 'rolls' | 'beside';
export const HERS = {
  /** so many petals, so far to each side of the valley's bottom (px); her wing tip lifts those this near to it, he those this near while he is no higher over the leaves (px); they are in the air so long (s) */
  petals: { many: 26, wide: 200, hers: 50, his: 64, low: 130, lasts: 2.6 },
  /** her shadow is so much larger there: she is that near the leaves (share, and over how far, px) */
  near: { more: 0.24, wide: 190 },
  /** once over, so long (s); he begins so long after his leaf has opened (s) */
  roll: { lasts: 0.85, after: 0.14 },
  /** she draws ahead in so long, so far (s, px); slower and slower for so long, till she is so far before him (s, px); so long beside him; and up and away in so long, that much smaller (s, share) */
  beside: { ahead: 0.5, more: 130, slows: 1.5, off: 112, stays: 1.8, up: 0.8, small: 0.45 },
} as const;
const soft = (u: number): number => { const q = Math.max(0, Math.min(1, u || 0)); return q * q * (3 - 2 * q); };
/** (of the river's sheet the white ones: pale by moonlight) */
const WHITE = [3, 4, 8, 10, 11].map((i) => (i + 0.5) / 7919);
interface Petal { x: number; y: number; c: number; rot: number; size: number; /** she lifts every second one, the others are his */ hers: boolean; /** since when it is in the air (game time) */ up: number; way: number }

export class HerThree {
  private readonly at: Partial<Record<HerTrick, number>> = {};
  readonly petals: Petal[] = [];
  /** since when she turns over, he does, and she flies beside him (game time) */
  private hers = NaN;
  private his = NaN;
  private by = NaN;
  private dip = 0;
  private t = 0;
  constructor(row: SwoopRow, private readonly c: readonly Crest[], T: Treetops) {
    row.waves.forEach((w, i) => { if (w.her) this.at[w.her] = i; });
    const i = this.at.combs; if (i === undefined) return;
    const P = HERS.petals, d = dipOf(row, c, i); this.dip = d.x;
    for (let n = 0; n < P.many; n++) { const u = ((n * 0.618) % 1) * 2 - 1, x = d.x + P.wide * u; this.petals.push({ x, y: T.at(x) + 2 + ((n * 5) % 9), c: WHITE[n % WHITE.length], rot: n * 1.9, size: 24 + ((n * 7) % 11), hers: n % 2 === 0, up: NaN, way: n % 3 - 1 }); }
  }
  /** the pictures it needs */
  ready(): void { if (this.petals.length) petalsReady('river'); }
  /** he comes back to a game that was cut off: over all this already, or not yet */
  resume(crest: number): void { if (crest > (this.at.beside ?? Infinity)) this.by = -99; }
  /** `o`: where she is; `opened`: his leaf has opened out of a drop in this step; `back`: he is being thrown back. True as she goes: one beat of her wings */
  step(t: number, f: Pick<Flight, 'x' | 'y' | 'mode'>, crest: number, o: { x: number; mode: Flight['mode'] } | null, opened: boolean, back: boolean, T: Treetops): boolean {
    const was = this.t, P = HERS.petals; this.t = t;
    const { combs, rolls, beside } = this.at;
    if (combs === crest) {
      if (f.mode === 'perch') { for (const p of this.petals) if (t - p.up > P.lasts) p.up = NaN; }
      else for (const p of this.petals) if (Number.isNaN(p.up) && ((p.hers && o && Math.abs(o.x + 40 - p.x) < P.hers) || (!back && Math.abs(f.x - p.x) < P.his && T.at(f.x) - f.y < P.low))) p.up = t;
    }
    if (rolls === crest) { if (back || f.mode === 'perch') this.hers = this.his = NaN; else { if (o && Number.isNaN(this.hers) && o.mode === 'rise') this.hers = t; if (opened) this.his = t + HERS.roll.after; } }
    if (f.mode === 'dive' || f.mode === 'perch' || back) this.his = NaN;
    if (beside !== undefined) {
      if (crest <= beside && (back || f.mode === 'perch')) this.by = NaN;
      else if (Number.isNaN(this.by) && ((crest === beside && opened) || crest > beside)) this.by = t - (crest > beside ? HERS.beside.ahead : 0);
    }
    const B = HERS.beside, goes = this.by + B.ahead + B.slows + B.stays; return was < goes && t >= goes;
  }
  /** she is on her way up and away, or gone: nothing to follow any more */
  get leaves(): boolean { const B = HERS.beside; return this.t - this.by >= B.ahead + B.slows + B.stays; }
  /** how she is laid there now, for a shadow at x `sx` with him at x `hx`; null: gone */
  look(sx: number, hx: number, crest: number): { x: number; size: number; turn: number; there: number } | null {
    const s = this.t - this.by, B = HERS.beside, R = HERS.roll;
    const near = this.at.combs === crest ? soft(1 - Math.abs(sx - this.dip) / HERS.near.wide) : 0, turn = Math.cos(2 * Math.PI * soft((this.t - this.hers) / R.lasts));
    if (!(s >= 0)) return { x: sx, size: 1 + HERS.near.more * near, turn: Math.abs(turn) < 0.1 ? 0.1 : turn, there: 1 };
    const e = soft((s - B.ahead) / B.slows), up = soft((s - B.ahead - B.slows - B.stays) / B.up); if (up >= 1) return null;
    return { x: hx + (sx - hx + B.more * soft(s / B.ahead)) * (1 - e) + B.off * e + 60 * up, size: 1 - B.small * up, turn: 1, there: 1 - up };
  }
  /** beside him her wings are out, whatever her way says */
  get glides(): boolean { return this.t - this.by >= 0; }
  /** how far his leaf has turned him over (radians; 0: he hangs as ever) */
  get turned(): number { const u = (this.t - this.his) / HERS.roll.lasts; return u > 0 && u < 1 ? -2 * Math.PI * soft(u) : 0; }
  /** the petals, those that lie there (`up` false) or those in the air */
  draw(ctx: CanvasRenderingContext2D, up: boolean, x0: number, x1: number): void {
    for (const p of this.petals) {
      const s = this.t - p.up, flies = s >= 0; if (p.x < x0 - 200 || p.x > x1 + 200 || flies !== up) continue;
      if (!flies) { drawPetal(ctx, p.c, p.x, p.y, p.size, p.rot, 0.75, 0.9, 'river'); continue; }
      if (s > HERS.petals.lasts) continue;
      // (up with a rush, then down as slowly as petals do)
      const rise = 150 * (1 - Math.exp(-2.6 * s)) - 26 * s * s, sway = Math.sin(s * 3 + p.rot) * 14; drawPetal(ctx, p.c, p.x + (p.way * 26 + 34) * s + sway, p.y - rise * (0.7 + (p.size - 24) / 20), p.size, p.rot + s * 2.4, Math.cos(p.rot + s * 4), Math.min(1, (HERS.petals.lasts - s) * 1.4), 'river');
    }
  }
}
