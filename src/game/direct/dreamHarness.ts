/**
 * TWO WORLDS ON ONE TREE, GRAY (8-2; dream.ts, pieces/dreamPiece.ts): `window.__play('8-60')`, `?fixture=dream`, or its own page (tools/testlink/build.py --toy w82); in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts).
 *
 *   door    the one thing alone: he hangs over a drop he cannot cross, lets go, and stands on a bough that was a line; the next bloom wakes him on the far side
 *   road    all of it. THE TAPIR lies in the only way through a trunk. Asleep it is up, and he goes through; he wakes, and it lies under him: a step to a ledge too high. Then a gap with a stump
 *           in the middle, too low, and two flowers to wake at: under the first is a twig that leads nowhere, under the second the stump. 
 *           THEN A LEDGE TOO HIGH WITH NO FLOWER BY IT: only a fruit, in the dream. It stays there and eats: he leaves it, goes to another flower, and wakes with a step where he needs one. Three
 *           flowers: the one he came by, one on the floor that leads there, one over a hole (Easy: not that).
 *           THEN TWO FRUITS AND ONE TAPIR, both in the picture as he falls asleep: it comes by the near one, and there, if he stands and waits, it is his step to a shelf that goes over dry; who goes on at once and waits beyond the far one
 *           has led it past, down into the hollow, and there is something to find. THEN PAST ONE: he needs it on the stump, under
 *           himself, and the short road leads by a fruit. From here on it turns over in its sleep. The last flower is a beetle's
 *   hill    the beetle's dream alone
 */
import { DREAM, type Bough, type DreamRow } from '../dream.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const DREAM_TOY = '8-60';
export type DreamWay = 'door' | 'road' | 'hill';
const DOOR: DreamRow = {
  both: [[0, 0, 60, 2000]],
  awake: [[60, 700, 440], [1370, 690, 780]],
  dream: [[560, 740, 320], [940, 660, 330]],
  blooms: [{ x: 690, y: 560 }, { x: 1410, y: 530 }],
  opens: 0,
  mist: 1250,
};
/** the hill's place: his own picture, this many px to one of its own */
const K = 4.4, /** the two stretches put in before it (px) */ FAR = 4885, HX = 6032 + FAR, HY = 500 - 262 * K, on = (x: number, y: number, w: number): Bough => [Math.round(HX + x * K - w / 2), Math.round(HY + y * K), w];
export const ROAD: DreamRow = {
  both: [[0, -900, 60, 3000], /* the trunk with the way through it */ [2280, -900, 250, 1440], [2280, 690, 320, 1500]],
  awake: [
    [60, 700, 440], /* (three to hop, no flat run) */ [1370, 690, 250], [1690, 630, 190], [1950, 690, 330],
    /* past the trunk: low ground, and a ledge too high */ [2600, 900, 900], [3500, 660, 420, 1500],
    /* the gap: a twig that leads nowhere but back up its step to the ledge (it was a pit: W8-PITCH-2), a stump, and the far side */ [3934, 785, 76], [3995, 900, 285], [4750, 870, 280, 1300],
    /* THE LEDGE WITH NO FLOWER BY IT: the floor under it, the ledge, a twig in the hole behind it, and the last floor */ [5060, 640, 1190, 1500], [6250, 400, 190, 1800], [6465, 900, 160], [6645, 400, 505, 1800],
    /* TWO FRUITS, ONE TAPIR: over a hollow a shelf, too high, that goes over dry: by the near fruit it is his step to that. Down in the hollow, by the far one, it is his step to a twig, to something to find, and out */ [7150, 640, 750, 1500], [6940, 160, 805], [7570, 410, 160], [7440, 290, 100], [7900, 400, 520, 1800],
    /* GET IT PAST ONE: a stump in the gap, a twig under the fruit and a step back up from it, the last floor */ [8522, 640, 290], [8420, 520, 130], [9138, 640, 290, 1500], [9580, 400, 500, 1800],
    /* PAST TWO, one low, one high: twigs under them (a step back up from the low one), the stump, the last floor */ [10142, 640, 290], [10080, 520, 110], [10875, 250, 170], [11108, 640, 290, 1500], [11550, 400, 995, 1800],
  ],
  dream: [
    [560, 740, 320], [940, 660, 330], [2040, 690, 240],
    /* up through the crown, and down to its flower */ [2670, 640, 215], [2960, 570, 180], [3150, 660, 170], [3297, 830, 150],
    /* over the gap */ [3600, 690, 300], [3990, 610, 245], [4280, 635, 145], [4470, 610, 225], [4815, 830, 150],
    /* past the first flower and under the second to the fruit, over the place he needs; and on to the third, over a hole */ [5320, 690, 190], [5560, 775, 110], [5690, 780, 215], [5950, 740, 120], [6090, 760, 170], [6330, 850, 110], [6470, 930, 150],
    /* the near fruit, where it comes by, and the far one */ [6690, 440, 200], [6960, 440, 230], [7290, 430, 150], [7490, 490, 140], [7680, 570, 210], /* (under the flower down in the hollow: he drops into it on his way back, and never by the way there; and up again from there: who woke there with no step is not caught) */ [7110, 730, 180], [7330, 640, 115],
    /* the low road, short, by the fruit; and the high one */ [8090, 440, 230], [8390, 540, 170], [8640, 620, 220], [8940, 580, 160], [8390, 365, 130], [8575, 290, 140], [8770, 220, 190], [9020, 270, 120], [9180, 500, 280],
    /* over the first and under the second; or by the one, or by the other */ [9750, 440, 230], [10050, 365, 130], [10235, 290, 140], [10430, 240, 200], [10690, 380, 150], [10900, 530, 200], [11160, 510, 340], [10050, 540, 170], [10290, 630, 220], [10580, 590, 240], [10700, 210, 140], [10900, 180, 190], [11060, 280, 90],
  ],
  blooms: [{ x: 690, y: 560 }, { x: 1410, y: 530 }, { x: 2150, y: 500 }, { x: 3372, y: 602 }, { x: 3720, y: 470 }, { x: 4105, y: 420, decoy: true }, { x: 4890, y: 635 },
    { x: 5410, y: 440 }, { x: 5790, y: 480 }, { x: 6545, y: 700, decoy: true },
    { x: 7080, y: 262, sees: [6800, 7450] }, { x: 7230, y: 525, low: true }, { x: 8200, y: 262 }, { x: 9310, y: 385 }, { x: 9860, y: 262 }, { x: 11280, y: 385 }, { x: 7110 + FAR, y: 262, beetle: true }],
  fruits: [{ x: 6134, y: 610, step: true }, { x: 6830, y: 370, step: true }, { x: 7420, y: 360, step: true }, { x: 8690, y: 560, smells: 260 }, { x: 10310, y: 590, smells: 260 }, { x: 11000, y: 60, smells: 200 }], finds: [{ x: 7480, y: 238 }], restless: 6660, doors: [2, 1.2, 0.6],
  opens: 0,
  tapir: { x: 2440, floor: 690 },
  mist: 1450,
  hill: {
    x: HX, y: HY, k: K, /* (his own back, as it is drawn: who hops off it slides down along it) */ back: [[21, 206], [20, 184], [19, 165], [20, 145], [24, 121], [34, 103], [52, 86], [77, 71], [102, 61], [128, 49]].map(([x, y]) => [Math.round(HX + x * K), Math.round(HY + y * K)] as const), /* (and his other side) */ lip: [Math.round(HX + 277 * K), Math.round(HY + 60 * K)],
    boughs: [[HX - 300, 500, 2100, 400], /* up the leaves, along his knee and his side, round over his back */ on(205, 244.7, 190), on(182, 227.4, 230), on(150, 210.1, 260), on(112, 192.8, 240), on(80, 175.5, 220), on(44, 158.2, 236), on(104, 140.8, 210),
      /* his hip: who slips off his back lands here */ on(38, 195, 190), /* his arm under his chin, and his other hand: who misses his eyelid, here, halfway */ on(184, 157, 458), on(263.5, 158, 190), /* the edge of his hood, by his eye */ on(151, 123.4, 176)],
    lid: on(197, 105, 170), wakes: [7110 + FAR, 400],
  },
};
/** a row, somewhere else */
export function moved(r: DreamRow, dx: number, dy: number): DreamRow {
  const m = (q: Bough): Bough => (q[3] === undefined ? [q[0] + dx, q[1] + dy, q[2]] : [q[0] + dx, q[1] + dy, q[2], q[3]]), at = <T extends { x: number; y: number }>(q: T): T => ({ ...q, x: q.x + dx, y: q.y + dy }), two = (q: readonly [number, number]) => [q[0] + dx, q[1] + dy] as const, h = r.hill;
  return {
    ...r, both: r.both.map(m), awake: r.awake.map(m), dream: r.dream.map(m), mist: r.mist + dy,
    blooms: r.blooms.map((q) => ({ ...at(q), ...(q.sees ? { sees: [q.sees[0] + dx, q.sees[1] + dx] as const } : {}) })),
    ...(r.fruits ? { fruits: r.fruits.map(at) } : {}), ...(r.finds ? { finds: r.finds.map(at) } : {}), ...(r.restless === undefined ? {} : { restless: r.restless + dx }),
    ...(r.tapir ? { tapir: { x: r.tapir.x + dx, floor: r.tapir.floor + dy } } : {}),
    ...(h ? { hill: { ...h, x: h.x + dx, y: h.y + dy, boughs: h.boughs.map(m), lid: m(h.lid), ...(h.back ? { back: h.back.map(two) } : {}), ...(h.lip ? { lip: two(h.lip) } : {}), wakes: two(h.wakes) } } : {}),
  };
}
/** Easy: one flower fewer to choose from, nor what lies under it (a pit without its flower; nor the step up from there); and the floor beyond a stump comes nearer (px) */
const NEARER = 25;
export const eased = (r: DreamRow): DreamRow => {
  const twigs = r.blooms.filter((q) => q.decoy).map((q) => q.x), stump = (x: number) => r.awake.some((q) => q[3] !== undefined && q[2] < 300 && x > q[0] + q[2] && x - q[0] - q[2] < 260);
  return { ...r, blooms: r.blooms.filter((q) => !q.decoy), awake: r.awake.filter((q) => q[2] >= 100 && !twigs.some((x) => x > q[0] && x < q[0] + q[2] && q[2] < 300)).map((q): Bough => (q[3] !== undefined && q[2] >= 400 && stump(q[0]) ? [q[0] - NEARER, q[1], q[2] + NEARER, q[3]] : q)) };
};
export function dreamLayout(s: Setting, way: DreamWay = 'road'): DirectLayout {
  const DY = 900, all = way === 'door' ? DOOR : moved(way === 'hill' ? { ...ROAD, blooms: ROAD.blooms.slice(-1), opens: 0 } : ROAD, 0, DY), r = s === 'easy' ? eased(all) : all, y = way === 'door' ? 0 : DY;
  const width = way === 'door' ? 2300 : 7860 + FAR, at = way === 'hill' ? { x: 6860 + FAR, floor: 400 + y } : { x: 400, floor: 700 + y };
  return { width, height: 2000 + y, spawn: at, exit: way === 'door' ? { x: 2080, floor: 690 } : { x: 7510 + FAR, floor: 400 + y }, gray: 'night', beats: [{ name: 'the dream', x0: 0, x1: width, floors: [], dreams: r }] };
}
export { DREAM };
