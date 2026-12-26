/**
 * strokeBirds — THE PAPER BIRDS of an ink stage (stroke.ts, InkRoot look 'heron'; ENG-W6STROKE, DIRECT-68's 6-8): a step that is a heron folded out of the
 * blank paper. He stands on its back; it holds one breath, always the same long (`creak`), and the breath is seen: it settles, lifts its head, opens its
 * wings; then it gets up and flies out of the picture, never falls. It is never coloured.
 *
 * It is a crumbling step (Matt, 2026-10-28, regrow.ts): flown, it is gone, and whole again only when he is put back. A fall from the birds to a floor under
 * them IS a put-back (the lead, 12-23), or he would stand under steps that are gone with no way up: he comes back to the firm ground he left for them.
 */
import type { PlayerState, Platform } from './types.ts';
import type { InkClimb, InkRoot } from './stroke.ts';
import { regrowDelay } from './regrow.ts';
import { loadPaperBird, paperHeron, paperStroke } from './paperHeron.ts';

export const BIRD = {
  /** how wide it may be (px), and how long it may hold (s) */
  wide: [100, 140], hold: [0.8, 3],
  /** its share of the breath gone as it has settled, and as its head is up; then its wings open */
  settled: 0.25, head: 0.6,
  /** it is out of the picture (s), and it looks back at him for so long */
  gone: 2.4, looks: 0.55,
  /** a floor this far under a bird, and this near it across, is where a miss lands (px): a long leap flies past. Off a bird's back, any floor lower down is */
  under: 60, near: 420,
  /** ... and no deeper than this under the ground he leapt from: past it he is a storey down, by his own way (px) */
  deep: 330,
  /** the birds he left firm ground for are no more than this over it (px): three hops up */
  over: 420,
} as const;
/** the first one gets up: a laid line may wait on it (StageHint.on) */
export const BIRD_UP = 'heron:up';

export interface PaperBird { x0: number; x1: number; y: number; dir: 1 | -1; floor: Platform }
export function birdFaults(q: InkRoot): string[] {
  const at = `the paper bird at x ${q.x0}..${q.x1}`, w = q.x1 - q.x0, out: string[] = [];
  if (!(w >= BIRD.wide[0] && w <= BIRD.wide[1])) out.push(`${at} is ${w} px wide: ${BIRD.wide[0]} to ${BIRD.wide[1]}`);
  if (!(q.creak! >= BIRD.hold[0] && q.creak! <= BIRD.hold[1])) out.push(`${at} holds ${q.creak ?? 'for ever'}: say how long, \`creak\` ${BIRD.hold[0]} to ${BIRD.hold[1]} s`);
  return out;
}

/** where a bird is in its breath (0..1; 0 at rest) or its flight (s; NaN: it has not flown, Infinity: long gone) */
export function birdNow(f: Platform, t: number): { breath: number; flown: number } {
  if (f.broken) return { breath: 1, flown: f.regrowAt === undefined ? Infinity : Math.max(0, t - (f.regrowAt - regrowDelay(f.id))) };
  return { breath: f.fragileTimer === undefined ? 0 : Math.min(1, Math.max(0, 1 - f.fragileTimer / (f.hold || 1))), flown: NaN };
}
/** how far it has flown from its place, `s` seconds after it got up */
export const flight = (s: number, dir: number): { x: number; y: number } => ({ x: dir * (70 * s + 150 * s * s), y: -(60 * s + 190 * s * s) });

/** THE FLOCK: every paper bird of a stage, and the put-back a fall from them is */
export class PaperBirds {
  readonly birds: PaperBird[];
  /** the last firm ground he stood on that is no bird */
  private firm: { x: number; y: number } | null = null;
  private up = false;
  /** the lowest bird he has stood on since, or none */
  private rode: number | null = null;
  constructor(roots: readonly InkRoot[], floors: readonly Platform[], climbs: readonly InkClimb[] = []) {
    this.birds = roots.filter((q) => q.look === 'heron').flatMap((q) => {
      const floor = floors.find((p) => p.type === 'fragile' && p.x === q.x0 && p.y === q.y);
      // (all of a storey look the way he goes over them, away from the climb he came up by: their heads are never in his way, nor in each other's)
      const by = climbs.filter((c) => Math.abs(c.top - q.y) < 160).sort((a, b) => Math.abs(a.x - q.x0) - Math.abs(b.x - q.x0))[0];
      return floor ? [{ x0: q.x0, x1: q.x1, y: q.y, dir: by && by.x > q.x0 ? -1 : 1, floor } as PaperBird] : [];
    });
    // (its picture is asked for with the level, not when he first sees one)
    if (this.birds.length) loadPaperBird();
  }
  /** a step of him: true when he fell from them, with where he is put back */
  step(p: Pick<PlayerState, 'x' | 'y' | 'grounded'>, floors: readonly Platform[], moment?: (name: string) => void): { x: number; y: number } | null {
    if (!this.birds.length) return null;
    if (!this.up && this.birds.some((b) => b.floor.broken)) { this.up = true; moment?.(BIRD_UP); }
    if (!p.grounded) return null;
    const on = floors.find((f) => !f.broken && Math.abs(f.y - p.y) < 8 && p.x >= f.x - 14 && p.x <= f.x + f.width + 14);
    if (!on) return null;
    const bird = this.birds.find((b) => b.floor === on);
    if (bird) { this.rode = Math.max(this.rode ?? -Infinity, bird.y); return null; }
    const from = this.firm;
    const rode = this.rode;
    this.rode = null;
    if (from && rode !== null && on.y > rode + BIRD.under && on.y > from.y + BIRD.under) return from;
    if (from && from.y < on.y - BIRD.under && on.y < from.y + BIRD.deep && this.birds.some((b) => on.y > b.y + BIRD.under && b.y > from.y - BIRD.over && b.y < from.y + 160 && p.x > b.x0 - BIRD.near && p.x < b.x1 + BIRD.near)) return from;
    const rim = Math.min(36, on.width / 2);
    this.firm = { x: Math.max(on.x + rim, Math.min(on.x + on.width - rim, p.x)), y: on.y };
    return null;
  }
}

// ───────────── the look (its folds: paperHeron.ts)
type Ctx = CanvasRenderingContext2D;
const ease = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** one bird over (x: its middle, y: its back), as it is now; nothing till its picture is in */
export function drawPaperBird(ctx: Ctx, b: PaperBird, t: number, still = false): void {
  const { breath, flown } = still ? { breath: 0, flown: NaN } : birdNow(b.floor, t), air = !Number.isNaN(flown);
  const k = (b.x1 - b.x0) / 120, x = (b.x0 + b.x1) / 2;
  ctx.save();
  ctx.translate(x, b.y);
  ctx.scale(b.dir * k, k);
  if (flown > BIRD.gone) { ctx.restore(); return; }
  // (one stroke of ink it stands on: it dries away as the bird goes)
  const wet = air ? 1 - ease(flown / 0.9) : 1;
  if (wet > 0) { ctx.globalAlpha = wet; paperStroke(ctx); ctx.globalAlpha = 1; }
  if (air) { const f = flight(flown, 1); ctx.translate(f.x / k, f.y / k); ctx.rotate(-0.3 * ease(flown / 0.4)); }
  const settle = breath > 0 ? Math.sin(Math.min(1, breath / BIRD.settled) * Math.PI) : 0, head = air ? 1 : ease((breath - BIRD.settled) / (BIRD.head - BIRD.settled)), wings = air ? 1 : ease((breath - BIRD.head) / (1 - BIRD.head));
  // (its wings: shut along its side, up beside him as they open, and beating in the air)
  const turn = air ? 1.25 + 0.95 * Math.sin(flown * 17 + 1.2) : wings * 1.9 + (wings > 0 ? Math.sin(t * 40) * 0.05 * wings : 0);
  paperHeron(ctx, settle, head, turn, air, air && flown < BIRD.looks ? -1 : 1);
  ctx.restore();
}
