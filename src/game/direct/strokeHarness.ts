/**
 * HIS CLIMB PAINTS THE PICTURE on a toy climb (ENG-W6STROKE; stroke.ts): `?fixture=stroke` (or after a #), in a DEV build and in Matt's test-link build;
 * the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look, w6dawn.
 *
 *   6-83 'stroke'  nine storeys of ink roots wound from side to side, a gap or two to hop on each, a root to climb at its end. A miss is a drop to
 *                  the storey under it: a blot, and the line goes on. Gray
 *                  water lies under the first; on the way a claw root, a creaking branch and two lianas.
 *                  VITE_STROKE_WALKED (a dev server's own) opens it with the whole road behind him, for the draw check.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { WALKED } from '../pieces/strokePiece.ts';
import type { ClawRootRow } from '../clawRoot.ts';
import type { InkClimb, InkLiana, InkRoot } from '../stroke.ts';

export const STROKE_TOY = '6-83';
/** STAND-INS (the words are the lead's) */
export const STROKE_WORDS = { stroke: { name: 'Ink', description: 'Climb. The colour comes with you.' }, first: 'It was all paper before you came.' } as const;
const W = 2300, RISE = 410, STOREYS = 9, TOP = 700, FOOT = TOP + RISE * (STOREYS - 1), IN = 60;

/** a gap a liana carries him over (px), and how far over the floors its end hangs: low, as 5-4's do, so he takes it at a hop's height */
const SWING = { normal: 270, easy: 240, up: 20, under: 90 } as const;
/** three paper birds over a floor with no way up from it: a fall there puts him back (strokeBirds.ts) */
const BIRDS = { n: 3, w: 120, gap: 52, hold: { normal: 1.4, easy: 2 }, under: 200 } as const;
/** the creaking branch: how long it is (px), and how long it holds (s): a slow child is over it in under two */
const BRANCH = { w: 260, normal: 2.4, easy: 3.4 } as const;
export const strokeRoad = (setting: Setting) => {
  const roots: InkRoot[] = [], climbs: InkClimb[] = [], petals: Array<{ x: number; floor: number; n: number }> = [], flags: Array<{ x: number; floor: number }> = [];
  const claws: ClawRootRow[] = [], lianas: InkLiana[] = [];
  const hop = setting === 'easy' ? 90 : 120, looks = ['shelf', 'arch', 'shelf', 'plank'] as const;
  for (let k = 0; k < STOREYS; k++) {
    const y = FOOT - k * RISE, right = k % 2 === 0, last = k === STOREYS - 1;
    // (he climbs at one side; the storey over it begins beside the climb, and the next climb is at the other side)
    const x0 = k === 0 ? 60 : right ? 60 + IN + 84 : 60, x1 = k === 0 ? W - 60 : right ? W - 60 : W - 60 - IN - 84;
    // (the first storey is whole: there is nothing under it)
    const gaps = k === 0 ? [] : k % 3 === 2 ? [0.36, 0.66] : [0.5], flock = BIRDS.n * BIRDS.w + (BIRDS.n + 1) * BIRDS.gap, wide = k === 7 ? flock : k === 5 ? (setting === 'easy' ? SWING.easy : SWING.normal) : hop, cuts = [x0, ...gaps.flatMap((u) => { const m = Math.round(x0 + (x1 - x0) * u); return [m - wide / 2, m + wide / 2]; }), x1];
    for (let i = 0; i < cuts.length; i += 2) {
      // (what else he climbs on in 6-8, one of each, to see it in ink: a claw root, a creaking branch, lianas over two gaps)
      if (k === 2 && i === 2) claws.push({ x0: cuts[i], x1: cuts[i + 1], y, roll: true, catch: true, from: 'both' });
      else if (k === 4 && i === 2) roots.push({ x0: cuts[i], x1: cuts[i] + BRANCH.w, y, creak: BRANCH[setting] }, { x0: cuts[i] + BRANCH.w + 10, x1: cuts[i + 1], y, look: 'shelf' });
      else roots.push({ x0: cuts[i], x1: cuts[i + 1], y, look: looks[(k + i) % 4] });
    }
    // (a ledge close under each: a miss is a hop back up, not a storey lost; without it a child fell eight times)
    if (k === 5) for (const u of gaps) { const m = Math.round(x0 + (x1 - x0) * u); lianas.push({ x: m, top: y - 400, bottom: y - SWING.up }); roots.push({ x0: m - wide / 2 - 20, x1: m + wide / 2 + 20, y: y + SWING.under, look: 'plank' }); }
    if (k === 7) {
      const a = Math.round(x0 + (x1 - x0) * gaps[0]) - flock / 2;
      for (let i = 0; i < BIRDS.n; i++) { const x = a + BIRDS.gap + i * (BIRDS.w + BIRDS.gap); roots.push({ x0: x, x1: x + BIRDS.w, y: y - 8 * i, look: 'heron', creak: BIRDS.hold[setting] }); }
      roots.push({ x0: a - 60, x1: a + flock + 60, y: y + BIRDS.under, look: 'shelf' });
    }
    if (!last) climbs.push({ x: right ? W - 60 - IN - 60 : 60 + IN + 60, top: y - RISE, bottom: y });
    petals.push({ x: Math.round((x0 + x1) / 2) - 500, floor: y, n: 3 });
    if (k && k % 3 === 0) flags.push({ x: right ? x0 + 220 : x1 - 220, floor: y });
  }
  return { roots, climbs, petals, flags, claws, lianas };
};
/** the way up it, a place every 9 px: along each storey and up the climb at its end */
const road = (R: { roots: InkRoot[]; climbs: InkClimb[] }): Array<[number, number]> => {
  const out: Array<[number, number]> = [[200, FOOT]];
  const to = (x: number, y: number) => { const [a, b] = out[out.length - 1], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 9)); for (let i = 1; i <= n; i++) out.push([a + ((x - a) * i) / n, b + ((y - b) * i) / n]); };
  for (const c of R.climbs) { to(c.x, c.bottom); to(c.x, c.top); }
  to(W - 240, TOP);
  return out;
};
export function strokeToyLayout(setting: Setting): DirectLayout {
  const R = strokeRoad(setting);
  WALKED.road = import.meta.env?.VITE_STROKE_WALKED ? road(R) : null;
  return {
    width: W, height: FOOT + 260, spawn: { x: 200, floor: FOOT }, exit: { x: W - 240, floor: TOP },
    stroke: { x0: 0, x1: W, top: TOP - 420, foot: FOOT + 180, roots: R.roots, climbs: R.climbs, lianas: R.lianas },
    beats: [{ name: 'the climb', x0: 0, x1: W, flags: R.flags, petals: R.petals, clawRoots: R.claws, floors: [{ x0: 0, x1: 44, y: FOOT + 40 }, { x0: W - 44, x1: W, y: FOOT + 40 }, { x0: 0, x1: W, y: FOOT + 210 }], water: [{ kind: 'gray', x0: 44, x1: W - 44, y: FOOT + 64, bed: FOOT + 210 }], says: [{ x: 420, text: STROKE_WORDS.first, story: 'Pokey', band: [FOOT - 200, FOOT + 20] }] }],
  };
}
