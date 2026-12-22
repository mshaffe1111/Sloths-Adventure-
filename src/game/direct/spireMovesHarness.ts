/**
 * ONE WORLD 4 MOVE PER RING, ON THE TURNING WALL (4-9's piece 7, ENG-49B; World 4's mix: "Six rings, a flag each; one World 4 move per
 * ring: a vine band to shimmy (4-4), crumbling steps, a chimes gust lane, a frond that grows while he stands (4-3), a ledge that only
 * comes round under a short glide"): `?fixture=spireMoves` / `window.__play('4-75')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 * The spire as 4-96's (R 160, rings 270 apart), climbed ring by ring, each ring starting one turn further round. Every ring runs on
 * under the one above it, so a miss lands on the ring below (piece 2). The moves, in order up:
 *   ring 0 -> 1  CRUMBLING STEPS: a stump, then two crumbling steps up onto ring 1 (they grow back: regrow.ts)
 *   ring 1       a VINE BAND to shimmy: a gap past any jump, the vine strung over it (the shimmy rope, look 'vine')
 *   ring 1 -> 2  a climbing vine (as between every ring: the way up)
 *   ring 2       a CHIMES GUST LANE: the chime first, then the gust down the ring (taught on flat ring, no gap)
 *   ring 3       a FROND that grows while he stands: a gap past any jump, bridged as he waits
 *   ring 4       the GLIDE LEDGE (piece 4): a gap past the double jump and inside a short glide; the exit on the far ledge
 * A flag on each ring. He starts on the foot.
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import { circ, type SpireSpec } from '../spire/spire.ts';
import { LEDGE_FACE } from '../spire/spireArt.ts';

export const SPIRE_MOVES_TOY = '4-75';
/** the toy's numbers (world px): the spire, the rings, and each move's own */
export const MOVES_ROW = {
  r: 160, ringH: 270, foot: 1500, x0: 200, turns: 6, depth: 35, height: 1700,
  /** the steps up onto ring 1: a stump on the foot, then two crumbling steps (thin, so he walks under them with room), each this wide,
   *  this far apart and this far over the last; the last step's rise onto ring 1 is what is left (they hold the engine's own time) */
  step: { w: 100, gap: 10, stump: 60, rise: 75, thin: 30 },
  /** ring 1's vine band: the gap from this far into the ring, this wide; the vine this far over the floor (as clawHarness's) */
  vine: { at: 350, gap: 450, over: 44, up: { normal: 190, easy: 170 } },
  /** the climbing vine up to each ring stands this far before the ring's start; the ring starts this far before its turn */
  climb: 80, start: 60,
  /** ring 2's gust lane and its chime, from the ring's start */
  gust: { chime: 150, x0: 200, x1: 750 },
  /** ring 3's frond: its stand ends this far in, the gap (its bridge) this wide, unrolled in this long (s) */
  frond: { edge: 300, stand: 120, gap: 520, fill: { normal: 3, easy: 2 } },
  /** ring 4's glide ledge: the gap, Normal and Easy (past every flown jump, inside a short glide: spireGlide.test.ts; Easy's is not
   *  narrower: its landing forgiveness carries a jump further, and at 360 a late double jump crossed),
   *  from this far into the ring; the far ledge this long */
  glide: { at: 300, gap: { normal: 380, easy: 380 }, far: 420 },
} as const;

/** the toy's spire (spire.ts) */
export function spireMovesSpec(): SpireSpec {
  const T = MOVES_ROW;
  return { r: T.r, ringH: T.ringH, ringY: T.foot, x0: T.x0, turns: T.turns, depth: T.depth, top: -4000, foot: T.foot + LEDGE_FACE.h };
}

/** ring k's floor and the x where ring k starts (its turn, k) */
export const ringY = (k: number): number => MOVES_ROW.foot - k * MOVES_ROW.ringH;
export const ringStart = (k: number): number => Math.round(MOVES_ROW.x0 + k * circ(spireMovesSpec()));

/** where the glide ledge's gap is (its two edges and its floor), on a setting: read by the tests */
export function glideGap(setting: Setting): { x0: number; x1: number; y: number } {
  const T = MOVES_ROW, s4 = ringStart(4), x0 = s4 + T.glide.at;
  return { x0, x1: x0 + T.glide.gap[setting], y: ringY(4) };
}

export function spireMovesLayout(setting: Setting): DirectLayout {
  const T = MOVES_ROW, s = spireMovesSpec();
  const S = [0, 1, 2, 3, 4].map(ringStart);
  const g = glideGap(setting);
  const width = g.x1 + T.glide.far + T.x0;
  const shelf = (x0: number, x1: number, y: number, crumble = false): Floor => ({ x0: Math.round(x0), x1: Math.round(x1), y, style: 'moss_stone', thin: LEDGE_FACE.h, ...(crumble ? { crumble: true as const } : {}) });
  const beats: Beat[] = [];
  // ring 0, the foot, all the way along
  beats.push({ name: 'ring 0, the foot', x0: 0, x1: width, floors: [shelf(0, width, ringY(0))], flags: [] });
  // ring 0 -> 1: a stump, then the crumbling steps
  const st = T.step, b0 = S[1] - st.gap - st.w, a0 = b0 - st.gap - st.w, z0 = a0 - st.gap - st.w;
  const stepY = (i: number) => ringY(0) - st.stump - i * st.rise;
  const thinStep = (x: number, y: number): Floor => ({ ...shelf(x, x + st.w, y, true), thin: st.thin });
  beats.push({ name: 'crumbling steps', x0: z0, x1: S[1], floors: [{ x0: z0, x1: z0 + st.w, y: stepY(0), style: 'moss_stone' }, thinStep(a0, stepY(1)), thinStep(b0, stepY(2))] });
  // ring 1: the vine band over its gap
  const v = T.vine, v0 = S[1] + v.at, v1 = v0 + v.gap;
  beats.push({
    name: 'ring 1, the vine band', x0: S[1], x1: width,
    floors: [shelf(S[1], v0, ringY(1)), shelf(v1, width, ringY(1))],
    roots: [{ x0: v0 - v.over, x1: v1 + v.over, floor: ringY(1), up: v.up[setting], required: true, bare: true }],
    flags: [{ x: S[1] + 120, floor: ringY(1) }],
  });
  // rings 2, 3, 4: each reached by a climbing vine just before its start
  for (const k of [2, 3, 4]) {
    beats.push({ name: `climb to ring ${k}`, x0: S[k] - T.climb - 40, x1: S[k], climbs: [{ x: S[k] - T.climb, top: ringY(k), bottom: ringY(k - 1) }] });
  }
  const r2 = S[2] - T.start;
  beats.push({
    name: 'ring 2, the gust lane', x0: r2, x1: width, floors: [shelf(r2, width, ringY(2))],
    gusts: [{ x0: S[2] + T.gust.x0, x1: S[2] + T.gust.x1, floor: ringY(2), dir: 1, chimes: [S[2] + T.gust.chime] }],
    flags: [{ x: S[2] + 60, floor: ringY(2) }],
  });
  const r3 = S[3] - T.start, f = T.frond, fe = S[3] + f.edge;
  beats.push({
    name: 'ring 3, the frond', x0: r3, x1: width, floors: [shelf(r3, fe, ringY(3)), shelf(fe + f.gap, width, ringY(3))],
    patience: [{ id: 'frond', kind: 'frond', x0: fe - f.stand, x1: fe, floor: ringY(3), fill: f.fill[setting], span: f.gap, dir: 1 }],
    flags: [{ x: S[3] + 60, floor: ringY(3) }],
  });
  const r4 = S[4] - T.start;
  beats.push({
    name: 'ring 4, the glide ledge', x0: r4, x1: width, floors: [shelf(r4, g.x0, ringY(4)), shelf(g.x1, g.x1 + T.glide.far, ringY(4))],
    flags: [{ x: S[4] + 60, floor: ringY(4) }],
  });
  return {
    width, height: T.height, spire: s,
    spawn: { x: Math.round(T.x0 + 0.4 * circ(s)), floor: ringY(0) },
    exit: { x: Math.round(g.x1 + T.glide.far - 120), floor: ringY(4) },
    beats,
  };
}

