/**
 * A MISS OFF A CRUMBLING RUN ON A SPIRE, AND THE CLIMB BACK (ENG-SPIRECRUMBLE; spire/ringFall.ts): the ring-catch toy's spire (4-97,
 * spireCatchHarness.ts) with ring 2 laid as 4-9 lays a crumbling run: a ledge, a run of crumbling ledges with hops between them, a ledge
 * on; ring 1 under it all the way round (a miss lands there) with a back-up vine up to ring 2 before the run's near edge. Laid under the
 * ring-catch toy's id by its tests (spireCrumble.test.ts, crumbleHold.test.ts), and with `flat` the same rows with no spire (a stage with no spire: nothing runs).
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { circ } from '../spire/spire.ts';
import { LEDGE_FACE } from '../spire/spireArt.ts';
import { CATCH_ROW, spireCatchSpec } from './spireCatchHarness.ts';

/** the run (as 4-9's MOVES.crumble on Normal): where it starts on ring 2, its ledges' width, the hop between them, how many; and the
 *  back-up vine this far before the run's near edge */
export const CRUMBLE_ROW = { at: 2.2, w: 110, hop: 90, n: 5, back: 180 } as const;

/** the run's ledges (x0, x1) on ring 2, and the run's two ends */
export function crumbleRun(): { x0: number; x1: number; ledges: Array<[number, number]> } {
  const s = spireCatchSpec(), c = circ(s), R = CRUMBLE_ROW, x0 = Math.round(s.x0 + R.at * c);
  const ledges = Array.from({ length: R.n }, (_, i): [number, number] => [x0 + R.hop + i * (R.w + R.hop), x0 + R.hop + i * (R.w + R.hop) + R.w]);
  return { x0, x1: x0 + R.hop + R.n * (R.w + R.hop), ledges };
}

/** `hold`: the run's ledges laid with Floor.crumbleAfter (ENG-SPIRECRUMBLE job 2's test) */
export function spireCrumbleLayout(_setting: Setting, flat = false, hold?: number): DirectLayout {
  const T = CATCH_ROW, s = spireCatchSpec(), c = circ(s), y1 = T.foot - T.ringH, y2 = T.foot - 2 * T.ringH;
  const width = Math.ceil(T.x0 * 2 + T.turns * c), run = crumbleRun();
  const shelf = (x0: number, x1: number, y: number, crumble = false): Floor => ({ x0: Math.round(x0), x1: Math.round(x1), y, style: 'moss_stone', thin: LEDGE_FACE.h, ...(crumble ? { crumble: true as const, ...(hold !== undefined ? { crumbleAfter: hold } : {}) } : {}) });
  const floors: Floor[] = [
    shelf(0, width, T.foot), shelf(0, width, y1),
    shelf(run.x0 - 2 * c / 3, run.x0, y2), ...run.ledges.map(([a, b]) => shelf(a, b, y2, true)), shelf(run.x1, run.x1 + 2 * c / 3, y2),
  ];
  return {
    width, height: T.height, ...(flat ? {} : { spire: s }),
    spawn: { x: run.x0 - 60, floor: y2 },
    exit: { x: Math.round(T.x0 + (T.turns - 0.5) * c), floor: T.foot },
    beats: [{ name: 'A the spire, a crumbling run', x0: 0, x1: width, floors, climbs: [{ x: run.x0 - CRUMBLE_ROW.back, top: y2, bottom: y1 }] }],
  };
}
