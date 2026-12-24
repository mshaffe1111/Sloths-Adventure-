/**
 * WATER TO A MARK on toy rows (ENG-W6TIDE; tide.ts, wheels.ts): `?fixture=lowtide`, `?fixture=marks` (or after a #), in a DEV build and in Matt's
 * test-link build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-72 'lowtide'  the sea floor, dry: under two walls with a hole high in each, over a mast that lies there, past a canoe, a raft and a barrel lying about, to a wet wall of mud in the
 *                   rock. He digs it (softMud.ts). The sea comes in and lifts him past all of it; home over the top, through the two holes,
 *                   the mud after him, up into the nest of the mast, which stands now, to the door that stood far too high
 *   6-73 'marks'    a pit whose water lifts a raft and a barrel to make a long leap hops; a pool that sinks and shows a way under a wall; gray that comes up
 *                   under him as he climbs, rests when he rests, and goes clear from the top down and carries him
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { tideMoves, tideRests } from '../tide.ts';

export const LOW_TOY = '6-72', MARKS_TOY = '6-73';
/** STAND-INS (the words are the lead's) */
export const TIDE_WORDS = {
  low: { name: 'Low Tide', description: 'Let the sea in. Swim home.' },
  marks: { name: 'To The Mark', description: 'Move the water. Then use it.' },
  door: 'The door is way up there!',
  dig: 'Wet mud! Push on against it!',
  push: 'Push on against the wheel!',
  sea: 'The sea is coming in! It carries you!',
  home: 'The gray is waking up. Swim home!',
  raft: 'The water lifts the raft. Hop!',
  sinks: 'It sinks. There is a way under!',
  gray: 'It only climbs when you climb.',
  clears: 'It went clear! Let go!',
} as const;

/** 6-72: the basin from its left bank, where the door is, to the wet mud at its right end */
export const LOW = { width: 3400, height: 1640, bed: 1500, land: 560, mark: 760, start: 1080, x0: 360, x1: 3000, far: 744, walls: [1080, 1960], mud: [2840, 2930], spawn: 420 } as const;
export function lowToyLayout(_setting: Setting): DirectLayout {
  const T = LOW, wall = (x: number, hole: number): Floor[] => [{ x0: x, x1: x + 64, y: T.far - 120, thin: hole - (T.far - 120) }, { x0: x, x1: x + 64, y: hole + 170, thin: 1360 - hole - 170 }];
  return {
    deeds: true, width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.start }, exit: { x: 150, floor: T.land },
    beats: [
      {
        name: 'A the sea floor', x0: 0, x1: T.x1,
        floors: [{ x0: 0, x1: T.x0, y: T.land }, { x0: T.x0, x1: 640, y: T.start }, { x0: 640, x1: T.x1, y: T.bed }, { x0: 890, x1: 1040, y: T.start, thin: 40 }, { x0: T.x0, x1: 450, y: T.land, thin: 30 }, { x0: 380, x1: 480, y: 738, thin: 48 }, ...wall(T.walls[0], 890), ...wall(T.walls[1], 1010), { x0: 1340, x1: 1500, y: 1250, thin: 26 }, { x0: 2440, x1: 2600, y: 1180, thin: 26 }, { x0: T.mud[0] - 20, x1: T.mud[1] + 20, y: 1000, thin: 370 }],
        petals: [{ x: 700, floor: T.bed, n: 3, apart: 90 }, { x: 2350, floor: T.bed, n: 3, apart: 90 }],
        digs: [{ id: 'sea', kind: 'wall', x0: T.mud[0], x1: T.mud[1], top: 1370, floor: T.bed }],
        tides: [{
          id: 'sea', x0: T.x0, x1: T.x1, bed: T.bed, from: 'dry', fish: 6,
          moves: [{ when: { open: 'sea', at: { x: T.mud[0] - 30, floor: T.bed } }, to: T.mark, gush: { x: T.x1, y: 1330, dir: -1 }, mud: { from: 'right', at: 2700 }, back: { x: 3120, floor: T.far } }],
          masts: [{ x: 560, floor: T.start, long: 430, lies: 1, w: 100 }],
          floats: [{ kind: 'canoe', x: 1160, w: 170, on: T.bed }, { kind: 'raft', x: 1620, w: 170, on: T.bed }, { kind: 'barrel', x: 2230, w: 72, on: T.bed }],
          petals: [[2500, 800], [2100, 1090], [1990, 1120], [1880, 1080], [1420, 790], [1112, 980], [1010, 900], [620, 780]],
        }],
        says: [
          { x: T.spawn, text: TIDE_WORDS.door, story: 'Pokey' }, { x: T.mud[0] - 300, text: TIDE_WORDS.dig, teach: true, warn: true, unless: tideMoves('sea', 0), beforeX: T.x1 },
          { x: T.x0, text: TIDE_WORDS.sea, story: 'Pokey', on: tideMoves('sea', 0) }, { x: T.x0, text: TIDE_WORDS.home, teach: true, does: 'swim', beforeX: T.x1, on: tideRests('sea', 0) },
        ],
      },
      { name: 'B the far bank', x0: T.x1, x1: T.width, floors: [{ x0: T.x1, x1: T.width, y: T.far }] },
    ],
  };
}

/** 6-73: the gray that climbs when he climbs, and carries him; a pit and its raft; a pool that sinks */
export const MARKS = { width: 4700, height: 2000, low: 1340, shaft: 1060, shaftBed: 1800, land: 640, pit: [1760, 2420], pitBed: 980, pool: [3000, 3940], poolBed: 1004 } as const;
/** the shaft's ledges: from side to side, each a plain hop up from the one under it, and wider on Easy. The first is over the bank: a miss there is dry */
export const marksSteps = (setting: Setting): Floor[] => Array.from({ length: 8 }, (_, i) => { const w = setting === 'easy' ? 210 : 180, x = i % 2 ? 750 : 500; return { x0: x, x1: x + w, y: MARKS.low - 84 * (i + 1), thin: 30 }; });
export function marksToyLayout(setting: Setting): DirectLayout {
  const T = MARKS, [p0, p1] = T.pit, [q0, q1] = T.pool, land = (x0: number, x1: number, y: number = T.land): Floor => ({ x0, x1, y });
  const steps = marksSteps(setting), last = steps[steps.length - 1], stair = (x: number, w: number, y: number): Floor => ({ x0: Math.min(x, x + w), x1: Math.max(x, x + w), y });
  return {
    deeds: true, width: T.width, height: T.height, spawn: { x: 150, floor: T.low }, exit: { x: T.width - 240, floor: T.land }, flagsMet: true,
    beats: [
      {
        name: 'A it climbs when he climbs', x0: 0, x1: T.shaft,
        floors: [land(0, 700, T.low), land(700, T.shaft, T.shaftBed), ...steps], flags: [3, 5].map((i) => ({ x: (steps[i].x0 + steps[i].x1) / 2, floor: steps[i].y })),
        tides: [{
          id: 'sky', x0: 0, x1: T.shaft, bed: T.shaftBed, from: T.low + 110, gray: true, follows: { gap: 300, top: steps[5].y + 90 }, fish: 5,
          moves: [{ when: { above: last.y + 2, x0: last.x0, x1: last.x1 }, to: T.land + 16, clear: 'bed', shows: { x: 780, y: 1010 }, back: { x: T.shaft + 150, floor: T.land } }],
        }],
        says: [{ x: 330, text: TIDE_WORDS.gray, teach: true, warn: true, unless: tideMoves('sky', 0), beforeX: T.shaft }, { x: 0, text: TIDE_WORDS.clears, teach: true, does: 'swim', on: tideMoves('sky', 0), passX: T.shaft + 20 }],
      },
      {
        name: 'B the pit and the raft', x0: T.shaft, x1: p1,
        floors: [land(T.shaft, p0), land(p0 + 290, p1, T.pitBed), stair(p0, 100, T.land + 92), stair(p0 + 100, 100, T.land + 184), stair(p0 + 200, 90, T.land + 270)],
        flags: [{ x: T.shaft + 260, floor: T.land }],
        wheels: [{ id: 'pit', x: 1620, floor: T.land, pipe: [[1620, T.land + 40], [1620, T.pitBed + 90], [p1 + 90, T.pitBed + 90], [p1 + 90, T.land + 120], [p1 + 20, T.land + 120]], shows: { x: (p0 + p1) / 2 + 60, y: T.land + 80 } }],
        tides: [{
          id: 'pit', x0: p0, x1: p1, bed: T.pitBed, from: 'dry', fish: 3,
          moves: [{ when: { wheel: 'pit' }, to: T.land + 16, gush: { x: p1, y: T.land + 120, dir: -1 } }],
          floats: [{ kind: 'raft', x: p0 + 320, w: 140, on: T.pitBed }, { kind: 'barrel', x: p0 + 530, w: 72, on: T.pitBed }],
        }],
        says: [{ x: T.shaft + 280, text: TIDE_WORDS.push, teach: true, warn: true, unless: tideMoves('pit', 0), beforeX: T.pit[0] }, { x: 1500, text: TIDE_WORDS.raft, teach: true, unless: tideMoves('pool', 0), on: tideRests('pit', 0), passX: p1 + 40 }],
      },
      {
        name: 'C it sinks', x0: p1, x1: T.width,
        floors: [land(p1, q0), land(q0 + 300, q1 - 300, T.poolBed), { x0: 3430, x1: 3500, y: T.land - 190, thin: T.poolBed - 130 - (T.land - 190) }, land(q1, T.width),
          ...[0, 1, 2].flatMap((i) => [stair(q0 + i * 100, 100, T.land + 92 * (i + 1)), stair(q1 - i * 100, -100, T.land + 92 * (i + 1))])],
        flags: [{ x: p1 + 200, floor: T.land }], lookAlong: [{ at: p1 + 200, floor: T.land, path: [[q0 + 60, T.land - 60], [(q0 + q1) / 2, T.land + 60]] }],
        wheels: [{ id: 'pool', x: q0 - 130, floor: T.land, pipe: [[q0 - 110, T.land + 60], [q0 - 40, T.land + 60], [q0 - 40, T.poolBed - 30]], shows: { x: (q0 + q1) / 2, y: T.land + 200 } }],
        tides: [{ id: 'pool', x0: q0, x1: q1, bed: T.poolBed, from: T.land + 16, moves: [{ when: { wheel: 'pool' }, to: 'dry' }], fish: 4 }],
        says: [{ x: q0 - 320, text: TIDE_WORDS.sinks, teach: true, does: 'dive', on: tideMoves('pool', 0), passX: 3520 }],
      },
    ],
  };
}
export const TIDE_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[LOW_TOY, lowToyLayout], [MARKS_TOY, marksToyLayout]];
