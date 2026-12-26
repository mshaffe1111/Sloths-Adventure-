/**
 * THE NEIGHBOURS and THE HERD on two toy rows (ENG-W6HERD; neighbours.ts): `?fixture=neighbours`, `?fixture=herd` (or after a #), in a DEV build and
 * in Matt's test-link build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's look.
 *
 *   6-75 'neighbours'  one new neighbour at a time over CLEAR water (a miss is a swim): a manatee who never sinks (stand still on her: the yawn),
 *                      turtles that hold him and go under, a calf that swims there and back, a heron that lifts him to a high ledge, caimans asleep, one yawning at each end; then the
 *                      same four over GRAY, one that drifts among them
 *   6-76 'herd'        a ride on one manatee; a low arch, learned over clear; then the herd over gray: three hops, the turtle diving early and the next one coming late, an arch while two go by, a drop, a long leap to the calf, an otter up out of the gap past her, and a great breath up to a high bank;
 *                      five yawns, left to right, and the calf's, late
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { OpenWaterRow } from '../openWater.ts';
import { BREATHES, HERD_NEAR, HERD_YAWNED, herdPlan, LIFTED, onto, WHO, YAWNED, type HerdRow, type NeighbourRow } from '../neighbours.ts';

export const NEIGHBOURS_TOY = '6-75', HERD_TOY = '6-76';
/** STAND-INS (the words are the lead's) */
export const HERD_WORDS = {
  neighbours: { name: 'The Neighbours', description: 'Mind their backs.' },
  herd: { name: 'The Slow Stampede', description: 'Hop when they bubble.' },
  first: 'That rock is breathing. Hop on!',
  turtle: 'If she shivers, hop on!',
  heron: 'Step on when his head is low.',
  caiman: 'Not the yawning end!',
  yawned: "Don't. Don't you start. ...*yawn*",
  ride: 'She knows the way. Hold on!',
  arch: 'Low arch! Jump up and hang.',
  breath: 'She breathes in... flick up and hold!',
  run: 'Is that... are they RUNNING?',
  over: 'They came to see you off.',
} as const;
const LAND = 770, TOP = LAND + 14, BED = TOP + 260;
/** the herd's far bank: no jump reaches it */
const HIGH = TOP - 244;
const ground = (x0: number, x1: number, y = LAND): Floor => ({ x0, x1, y });

/** a row of neighbours from a bank's lip at x, `g` px between each and the next (a yawning end counts as water): what a level writes, by a loop */
function along(x: number, g: number, list: ReadonlyArray<Omit<NeighbourRow, 'x' | 'to'> & { by?: number }>): { rows: NeighbourRow[]; x1: number } {
  const rows: NeighbourRow[] = [];
  let at = x;
  for (const { by, ...q } of list) {
    const k = WHO[q.who], l = k.head && q.face === 'left' ? k.head : 0, r = k.head && q.face !== 'left' ? k.head : 0;
    const mid = at + g + l + k.w / 2;
    rows.push({ ...q, x: mid, ...(by ? { to: mid + by } : {}) });
    at = mid + k.w / 2 + r + (by ?? 0);
  }
  return { rows, x1: at + g };
}
const easy = (s: Setting) => s === 'easy';
export const neighboursRow = (setting: Setting) => {
  const g = setting === 'easy' ? 62 : 76, HIGH = WHO.heron.high!;
  const a = along(760, g, [{ who: 'manatee' }, { who: 'turtle', hold: 3 }, { who: 'turtle', hold: 2.6 }]);
  // (room for the heron's own body between its head and the bank)
  const room = easy(setting) ? 108 : 120, b0 = a.x1 + 460, b = along(b0, g, [{ who: 'turtle' }, { who: 'calf', by: 90 }, { who: 'heron', face: 'left' }]), step = b.x1 + room - g + (easy(setting) ? 5 : 10), bx = b.x1 + room - g, ledge = step + 360;
  const c0 = ledge + 480, c = along(c0, setting === 'easy' ? 58 : 70, [{ who: 'caiman', face: 'left', yawns: 'near' }, { who: 'caiman', face: 'left' }, { who: 'caiman', yawns: 'on' }]);
  const d0 = c.x1 + 480, d = along(d0, setting === 'easy' ? 58 : 70, [{ who: 'turtle', hold: 3 }, { who: 'caiman', face: 'left', yawns: 'near' }, { who: 'manatee', id: 'mum' }, { who: 'heron', face: 'left' }]);
  return { g, a, b0, b, bx, step, ledge, c0, c, d0, d, end: d.x1 + room - (setting === 'easy' ? 58 : 70), high: TOP - HIGH - 14, width: d.x1 + 1350 };
};
export function neighboursToyLayout(setting: Setting): DirectLayout {
  const T = neighboursRow(setting), clear = (x0: number, x1: number): OpenWaterRow => ({ kind: 'clear', x0, x1, y: TOP, bed: BED });
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 300, floor: LAND },
    beats: [
      {
        name: 'A the manatee and the turtles', x0: 0, x1: T.b0, floors: [ground(0, 760), ground(760, T.a.x1, BED), ground(T.a.x1, T.b0)], flags: [{ x: 400, floor: LAND }],
        water: [clear(760, T.a.x1)], neighbours: T.a.rows,
        says: [{ x: 520, text: HERD_WORDS.first, teach: true, unless: onto('manatee'), passX: T.a.rows[0].x + 20 }, { x: 600, text: HERD_WORDS.yawned, story: 'Dot', on: YAWNED, passX: T.a.x1 + 200 }, { x: T.a.rows[0].x, text: HERD_WORDS.turtle, teach: true, unless: onto('turtle'), passX: T.a.x1 }],
      },
      {
        name: 'B the heron', x0: T.b0, x1: T.c0, floors: [ground(T.b0, T.b0), ground(T.b0, T.bx, BED), ground(T.bx, T.step), ground(T.step, T.ledge, T.high), ground(T.ledge, T.c0)].filter((f) => f.x1 > f.x0), flags: [{ x: T.b0 - 200, floor: LAND }],
        water: [clear(T.b0, T.bx)], neighbours: T.b.rows,
        says: [{ x: T.b0 - 230, text: HERD_WORDS.heron, teach: true, unless: onto('heron'), passX: T.step }],
      },
      {
        name: 'C the caimans', x0: T.c0, x1: T.d0, floors: [ground(T.c0, T.c.x1, BED), ground(T.c.x1, T.d0)], flags: [{ x: T.c0 - 240, floor: LAND }],
        water: [clear(T.c0, T.c.x1)], neighbours: T.c.rows,
        says: [{ x: T.c0 - 200, text: HERD_WORDS.caiman, teach: true, unless: onto('caiman'), passX: T.c.x1 }],
      },
      {
        name: 'D all four, over gray', x0: T.d0, x1: T.width, floors: [ground(T.end, T.end + 380, T.high), ground(T.end + 380, T.width)], flags: [{ x: T.d0 - 220, floor: LAND }],
        water: [{ kind: 'gray', x0: T.d0, x1: T.end, y: TOP, bed: BED }], neighbours: T.d.rows,
      },
    ],
  };
}

/** `even`: every back like the rest (the tests' plain herd) */
export const herdRow = (setting: Setting, even = false) => {
  const easy = setting === 'easy', g = easy ? 62 : 76, w = WHO.manatee.w, a0 = 760;
  const ride: NeighbourRow = { who: 'manatee', x: a0 + g + w / 2, to: a0 + g + w / 2 + 420, ride: true };
  const a1 = ride.to! + w / 2 + g, l0 = a1 + 420;
  // the arch, learned over clear water: one carries him to it, another comes for him
  const learn: HerdRow = { x: l0, lines: [{ backs: ['manatee'], by: 330 }, { backs: ['manatee', 'turtle'], by: 240 }], calm: true }, lp = herdPlan(learn, easy);
  const h0 = lp.x1 + 520;
  const herd: HerdRow = { x: h0, lines: even ? [{ backs: ['manatee', 'manatee', 'turtle', 'manatee'], by: 260 }, { backs: ['manatee', 'calf', 'manatee'], by: 300 }] : [{ backs: ['manatee', { who: 'calf', tired: 2.4, gap: 66 }, { who: 'turtle', hold: 2.8, gap: 66 }, { who: 'manatee', late: 1 }], by: 260 }, { backs: ['manatee', { who: 'calf', gap: 130 }, 'manatee'], by: 300 }], breath: 312, calf: 3, goodbye: ['manatee', 'turtle', 'manatee', 'turtle', 'manatee', 'calf'] };
  const plan = herdPlan(herd, easy);
  return { a0, a1, ride, l0, learn, lp, h0, herd, plan, width: plan.x1 + 1700 };
};
export function herdToyLayout(setting: Setting, even = false): DirectLayout {
  const T = herdRow(setting, even), clear = (x0: number, x1: number): OpenWaterRow => ({ kind: 'clear', x0, x1, y: TOP, bed: BED });
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 300, floor: LAND },
    beats: [
      {
        name: 'A the ride', x0: 0, x1: T.a1, floors: [ground(0, T.a0), ground(T.a0, T.a1, BED)], flags: [{ x: 400, floor: LAND }],
        water: [clear(T.a0, T.a1)], neighbours: [T.ride],
        says: [{ x: 520, text: HERD_WORDS.ride, teach: true, unless: onto('ride'), passX: T.a1 }],
      },
      {
        name: 'B the arch', x0: T.a1, x1: T.h0 - 260, floors: [ground(T.a1, T.l0), ground(T.l0, T.lp.x1, BED), ground(T.lp.x1, T.h0)], flags: [{ x: T.a1 + 180, floor: LAND }],
        water: [clear(T.l0, T.lp.x1)], herds: [T.learn],
        says: [{ x: T.l0 - 160, text: HERD_WORDS.arch, teach: true, unless: onto('arch'), passX: T.lp.arches[0].x1 }],
      },
      {
        name: 'C the herd', x0: T.h0 - 260, x1: T.width, floors: [ground(T.plan.x1, T.plan.x1 + 620, HIGH), ground(T.plan.x1 + 620, T.width)], flags: [{ x: T.h0 - 220, floor: LAND }],
        water: [{ kind: 'gray', x0: T.h0, x1: T.plan.x1, y: TOP, bed: BED }], herds: [T.herd],
        // (the otter comes up between the last two, and goes along with them: ringsUp.ts, ENG-W6A)
        rings: [{ at: 'herd', herd: 1, x0: T.h0 + 20, x1: T.plan.x1 - 20, up: 'otter' }],
        says: [{ x: T.h0 - 400, text: HERD_WORDS.run, warn: true, on: HERD_NEAR, passX: T.h0 + 200 }, { x: T.h0, text: HERD_WORDS.breath, warn: true, on: BREATHES, unless: LIFTED }, { x: T.h0, text: HERD_WORDS.over, story: 'Dot', on: HERD_YAWNED }],
      },
    ],
  };
}
export const HERD_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[NEIGHBOURS_TOY, neighboursToyLayout], [HERD_TOY, herdToyLayout]];
