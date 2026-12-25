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

// ───────────── the look: a stand-in in folded paper until ART-W6's heron
type Ctx = CanvasRenderingContext2D;
type P = readonly [number, number];
const WHITE = '#fdfcf8', FOLD = '#e9e5dc', DEEP = '#cfcac0', LINE = '#24222b';
const mix = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const ease = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** one bird over (x: its middle, y: its back), as it is now */
export function drawPaperBird(ctx: Ctx, b: PaperBird, t: number, still = false): void {
  const { breath, flown } = still ? { breath: 0, flown: NaN } : birdNow(b.floor, t), air = !Number.isNaN(flown);
  const k = (b.x1 - b.x0) / 120, x = (b.x0 + b.x1) / 2;
  const facet = (col: string, ...at: P[]) => { ctx.beginPath(); at.forEach(([u, v], i) => (i ? ctx.lineTo(u, v) : ctx.moveTo(u, v))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  ctx.save();
  ctx.translate(x, b.y);
  ctx.scale(b.dir * k, k);
  ctx.strokeStyle = LINE; ctx.lineJoin = ctx.lineCap = 'round';
  // (one stroke of ink it stands on: it stays when the bird is gone)
  ctx.lineWidth = 5; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.moveTo(-34, 92); ctx.quadraticCurveTo(4, 87, 46, 93); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, 97); ctx.quadraticCurveTo(10, 95, 30, 98); ctx.stroke();
  ctx.globalAlpha = 1;
  if (flown > BIRD.gone) { ctx.restore(); return; }
  if (air) { const f = flight(flown, 1); ctx.translate(f.x / k, f.y / k); ctx.rotate(-0.3 * ease(flown / 0.4)); }
  const settle = breath > 0 ? Math.sin(Math.min(1, breath / BIRD.settled) * Math.PI) : 0, head = air ? 1 : ease((breath - BIRD.settled) / (BIRD.head - BIRD.settled)), wings = air ? 1 : ease((breath - BIRD.head) / (1 - BIRD.head));
  // its legs: long, one a little bent; behind it in the air. Its feet shift as it settles
  ctx.lineWidth = 2.6;
  const foot = air ? null : settle * 5;
  for (const [hip, knee, end] of [[-6, -10, -8], [10, 15, 16]] as const) {
    ctx.beginPath(); ctx.moveTo(hip, 24);
    if (foot === null) { ctx.lineTo(-34, 34 + hip * 0.3); ctx.lineTo(-84, 30 + hip * 0.4); }
    else { const s = hip < 0 ? foot : -foot; ctx.lineTo(knee - settle * 4, 56 + settle * 2); ctx.lineTo(end + s, 90); ctx.lineTo(end + s + 13, 91); }
    ctx.stroke();
  }
  ctx.lineWidth = 2;
  // (a wing: folded along its side, up beside him as it opens, and beating in the air)
  const turn = air ? 1.25 + 0.95 * Math.sin(flown * 17 + 1.2) : wings * 1.9 + (wings > 0 ? Math.sin(t * 40) * 0.05 * wings : 0);
  const wing = (col: string, col2: string, dx: number, size: number) => {
    if (turn < 0.04) return;
    const c = Math.cos(Math.PI - turn), s = Math.sin(Math.PI - turn), at = (u: number, v: number): P => [18 + dx + (u * c + v * s) * size, 4 - (u * s - v * c) * size];
    facet(col, at(0, 0), at(52, -20), at(96, -4), at(40, 8));
    facet(col2, at(0, 0), at(40, 8), at(96, -4), at(58, 20), at(16, 16));
  };
  wing(FOLD, DEEP, 10, 0.92);
  // its body: the flat back he stands on, its side, its belly, its tail
  facet(DEEP, [-34, 13], [36, 13], [12, 29], [-14, 26]);
  facet(FOLD, [-60, 0], [-84, 13], [-34, 14]);
  facet(WHITE, [-60, 0], [48, 0], [36, 14], [-34, 14]);
  // (the brush once more along its belly and under its tail, heavier: white on bare paper, it has to be found at a glance. The lead, 12-23)
  ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(-83, 14); ctx.lineTo(-36, 15.5); ctx.lineTo(-14, 27.5); ctx.lineTo(12, 30.5); ctx.lineTo(37, 14.5); ctx.stroke();
  ctx.lineWidth = 2;
  // its neck, its head: down between its shoulders at rest, up when it wakes, and back at him as it goes
  const back = air && flown < BIRD.looks ? -1 : 1, m = mix([74, -8], [60, -30], head), h = mix([60, -30], [66, -72], head), r = (u: number) => u * back;
  facet(FOLD, [34, 0], [50, 7], [m[0] + 6, m[1] + 3], [m[0] - 5, m[1] - 3]);
  facet(WHITE, [m[0] - 5, m[1] - 3], [m[0] + 6, m[1] + 3], [h[0] + 5, h[1] + 2], [h[0] - 4, h[1]]);
  facet(FOLD, [h[0] - r(3), h[1] - 6], [h[0] - r(24), h[1] - 9], [h[0] - r(2), h[1] - 1]);
  facet(WHITE, [h[0] - r(5), h[1] + 1], [h[0] + r(2), h[1] - 9], [h[0] + r(14), h[1] - 4], [h[0] + r(5), h[1] + 4]);
  facet(DEEP, [h[0] + r(13), h[1] - 6], [h[0] + r(42), h[1] + 1], [h[0] + r(10), h[1] + 1]);
  ctx.fillStyle = LINE; ctx.beginPath(); ctx.arc(h[0] + r(6), h[1] - 3.5, 1.7, 0, 7); ctx.fill();
  if (turn < 0.04) facet(FOLD, [34, 4], [-66, 9], [-20, 17], [22, 14]);
  wing(WHITE, FOLD, 0, 1);
  ctx.restore();
}
