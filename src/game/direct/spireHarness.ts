/**
 * THE TURNING SPIRE, BARE, on one toy row (ENG-49A's first proof; 4-9 Nothing Climbs My Cliffs in World 4's mix: "the camera faces the
 * spire; walking turns it; ledges come round"): `?fixture=spire` / `window.__play('4-96')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 * A spire of radius SPIRE_ROW.r: its rings written once in turn space and laid SPIRE_ROW.turns times side by side (spire.ts unroll).
 * Ring 0 is the foot's walk all the way round; ring 1 is five ledges with a hop between each; rings 2 and 3 are ledges overhead that
 * come round as he walks (the proof's picture: nothing up there is reached yet). He starts on ring 1, two turns in.
 * Read by spire.test.ts (the strip repeats every turn) and tools/perf/spireprof.mjs (the frame time, both shapes).
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { circ, unroll, type RingLedge, type SpireSpec } from '../spire/spire.ts';
import { LEDGE_FACE } from '../spire/spireArt.ts';

export const SPIRE_TOY = '4-96';
/** the toy's spire and rings (world px): the foot's ring, the three above it a ring apart, the margin before turn 0 */
export const SPIRE_ROW = { r: 160, ringH: 270, foot: 1200, rings: 3, turns: 12, x0: 200, depth: 35, spawnTurn: 2, height: 1400 } as const;

/** the toy's spire (spire.ts) */
export function spireToySpec(): SpireSpec {
  const T = SPIRE_ROW;
  return { r: T.r, ringH: T.ringH, ringY: T.foot, x0: T.x0, turns: T.turns, depth: T.depth, top: -4000, foot: T.foot + LEDGE_FACE.h };
}

/** the toy's rings in turn space: ring 0 all round, then 5, 4 and 3 ledges, each ring's ledges turned a little from the one below */
export function spireToyRings(): RingLedge[] {
  const T = SPIRE_ROW, c = circ(spireToySpec()), u = c / 1005;
  const ring = (n: number, w: number, turn: number, k: number): RingLedge[] =>
    Array.from({ length: n }, (_, i) => { const a0 = turn * u + (i * c) / n; return { a0, a1: a0 + w * u, y: T.foot - k * T.ringH }; });
  return [{ a0: 0, a1: c, y: T.foot }, ...ring(5, 131, 0, 1), ...ring(4, 150, 90, 2), ...ring(3, 180, 40, 3)];
}

export function spireToyLayout(_setting: Setting): DirectLayout {
  const T = SPIRE_ROW, s = spireToySpec(), c = circ(s);
  const floors: Floor[] = unroll(s, spireToyRings()).map((l) => ({ x0: l.x0, x1: l.x1, y: l.y, style: 'moss_stone', thin: LEDGE_FACE.h }));
  const width = Math.ceil(T.x0 * 2 + T.turns * c);
  return {
    width, height: T.height, spire: s,
    spawn: { x: Math.round(T.x0 + T.spawnTurn * c + 60), floor: T.foot - T.ringH },
    exit: { x: Math.round(T.x0 + (T.turns - 0.5) * c), floor: T.foot },
    beats: [{ name: 'A the spire, bare', x0: 0, x1: width, floors }],
  };
}
