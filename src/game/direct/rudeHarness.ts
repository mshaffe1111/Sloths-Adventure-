/**
 * WORLD 5'S RUDE PIECES on toy rows (ENG-W5G; w5Rude.ts the rules, w5RudePlay.ts the play, w5RudeLay.ts the rows). DEV only, in no world's list. A
 * toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. All on World 5's own config (5-1's look).
 *
 *   5-50 `?fixture=cloth`    a cloth he may creep under or hop over; a cloth under a low shelf (under is the only way); a long cloth with a butler
 *                            pouring over it
 *   5-51 `?fixture=butlers`  a butler pouring on the open road; one with a cup; TEA FOR THE FLOWER (a cloth, a butler, a wilted flower, a ledge
 *                            too high to jump); the last butler, who bows
 *   5-52 `?fixture=tugs`     a drawer as the step to a high ledge; a cloth whipped off its table, the step to a higher one; a ribbon she won't pull;
 *                            the trolley on its silk rail, ridden over a gap
 *   5-53 `?fixture=camp`     the pot with his name, four sleepers in a ring and the empty chair with the note under the bell, up a tall bank
 *   5-49 `?fixture=tea`      hot tea on the road, then a butler over a trolley's rail: duck on the tray
 *   5-54 `?fixture=tree`     the tree with three ways up: two storeys, each climbed by a net, a vine or boughs, all three back to the one trunk
 *
 * (5-50 and 5-51 have 250 px of earth under the road: with more, a sideways phone sets the road so high that the HUD's plank covers the butler.)
 *
 * Read by rudeRow.test.ts (every bot), rudePlay.test.ts (the real engine) and tools/engine/w5gtoybar.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

const S = 'moss_stone' as const;
const floor = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: S });

export const CLOTH_TOY = '5-50';
export const CLOTH_ROW = { y: 900, width: 4700, plain: { x0: 700, x1: 1000 }, low: { x0: 1800, x1: 2160 }, long: { x0: 2900, x1: 3500 }, range: { x0: 2960, x1: 3440 }, perch: 715, exit: 4450 } as const;
export function clothToyLayout(_s: Setting): DirectLayout {
  const T = CLOTH_ROW, y = T.y;
  return {
    width: T.width, height: 1150, spawn: { x: 160, floor: y }, exit: { x: T.exit, floor: y },
    beats: [
      { name: 'A the first cloth', x0: 0, x1: 1400, floors: [floor(0, 1400, y)], cloths: [{ ...T.plain, floor: y, id: 'plain' }] },
      {
        name: 'B under is the only way', x0: 1400, x1: 2500, floors: [floor(1400, 2500, y), { ...floor(T.low.x0 + 30, T.low.x1 - 30, 480), thin: 325 }],
        flags: [{ x: 1480, floor: y }], cloths: [{ ...T.low, floor: y, id: 'low', low: true }],
      },
      {
        name: 'C the butler over the cloth', x0: 2500, x1: 3900, floors: [floor(2500, 3900, y)],
        flags: [{ x: 2560, floor: y }], cloths: [{ ...T.long, floor: y, id: 'long' }], butlers2: [{ kind: 'pour', ...T.range, floor: y, perch: T.perch }],
      },
      { name: 'D home', x0: 3900, x1: T.width, floors: [floor(3900, T.width, y)], flags: [{ x: 4000, floor: y }] },
    ],
  };
}

export const BUTLER_TOY = '5-51';
export const BUTLER_ROW = {
  y: 900, high: 670, width: 5300, open: { x0: 800, x1: 1250 }, perch: 715, cup: 1950,
  cloth: { x0: 2700, x1: 3040 }, range: { x0: 2760, x1: 3396 }, flower: 3355, ledge: 3446, last: 4350, exit: 5000,
} as const;
export function butlerToyLayout(_s: Setting): DirectLayout {
  const T = BUTLER_ROW, y = T.y;
  return {
    width: T.width, height: 1150, spawn: { x: 160, floor: y }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A he pours on the road', x0: 0, x1: 1500, floors: [floor(0, 1500, y)], butlers2: [{ kind: 'pour', ...T.open, floor: y, perch: T.perch }] },
      { name: 'B the cup', x0: 1500, x1: 2350, floors: [floor(1500, 2350, y)], flags: [{ x: 1560, floor: y }], butlers2: [{ kind: 'cup', x: T.cup, floor: y }] },
      {
        name: 'C tea for the flower', x0: 2350, x1: T.ledge, floors: [floor(2350, T.ledge, y)],
        flags: [{ x: 2420, floor: y }], cloths: [{ ...T.cloth, floor: y, id: 'flower' }], butlers2: [{ kind: 'pour', ...T.range, floor: y, perch: T.perch, stands: 'left' }], thirsty: [{ x: T.flower, floor: y }],
      },
      { name: 'D the last butler bows', x0: T.ledge, x1: T.width, floors: [floor(T.ledge, T.width, T.high)], flags: [{ x: 3700, floor: T.high }], butlers2: [{ kind: 'cup', x: T.last, floor: T.high, bow: true }] },
    ],
  };
}

/** A BUTLER OVER THE RAIL (tests and stills; on the butlers' toy id): a 720 px gap that only the trolley crosses, he pours halfway; `at` s into his beat at the start */
export const RAIL_TEA = { y: 900, gap: { x0: 1300, x1: 2020 }, butler: 1660, perch: 715, width: 3000, exit: 2700 } as const;
export function railTeaLayout(_s: Setting, at = 0, hot = true): DirectLayout {
  const T = RAIL_TEA, y = T.y;
  return {
    width: T.width, height: 1150, waterY: 960, spawn: { x: 160, floor: y }, exit: { x: T.exit, floor: y },
    beats: [{
      name: 'A the butler over the rail', x0: 0, x1: T.width, floors: [floor(0, T.gap.x0, y), floor(T.gap.x1, T.width, y)],
      trolleys: [{ x0: T.gap.x0 - 110, x1: T.gap.x1 + 110, floor: y, rail: 'only' }], softWater: [{ ...T.gap, back: { x: T.gap.x0 - 80, floor: y } }],
      butlers2: [{ kind: 'railpour', x: T.butler, floor: y, perch: T.perch, start: at, ...(hot ? { hot: true as const } : {}) }],
    }],
  };
}

export const TEA_TOY = '5-49';
/** HOT TEA on the road, then a butler over a rail with the same hot tea */
export const TEA_ROW = { y: 900, width: 4400, range: { x0: 800, x1: 1250 }, perch: 715, flag: 2060, gap: { x0: 2600, x1: 3320 }, butler: 2960, exit: 4100 } as const;
export function teaToyLayout(_s: Setting): DirectLayout {
  const T = TEA_ROW, y = T.y;
  return {
    width: T.width, height: 1150, waterY: 960, spawn: { x: 160, floor: y }, exit: { x: T.exit, floor: y },
    beats: [
      { name: 'A hot tea on the road', x0: 0, x1: 1900, floors: [floor(0, T.gap.x0, y)], butlers2: [{ kind: 'pour', ...T.range, floor: y, perch: T.perch, hot: true }] },
      {
        name: 'B duck on the tray', x0: 1900, x1: T.width, floors: [floor(T.gap.x1, T.width, y)], flags: [{ x: T.flag, floor: y }],
        trolleys: [{ x0: T.gap.x0 - 110, x1: T.gap.x1 + 110, floor: y, rail: 'only' }], softWater: [{ ...T.gap, back: { x: T.gap.x0 - 80, floor: y } }],
        butlers2: [{ kind: 'railpour', x: T.butler, floor: y, perch: T.perch, hot: true }],
      },
    ],
  };
}

export const TUG_TOY = '5-52';
export const TUG_ROW = { y0: 1100, y1: 885, y2: 690, width: 5400, chest: 960, ledge1: 1155, table: { x0: 2200, x1: 2440 }, ledge2: 2572, no: 3500, gap: { x0: 4150, x1: 4490 }, rail: { x0: 4040, x1: 4640 }, exit: 5150 } as const;
export function tugToyLayout(_s: Setting): DirectLayout {
  const T = TUG_ROW;
  return {
    width: T.width, height: 1500, spawn: { x: 160, floor: T.y0 }, exit: { x: T.exit, floor: T.y2 },
    beats: [
      { name: 'A the drawer', x0: 0, x1: T.ledge1, floors: [floor(0, T.ledge1, T.y0)], tugs: [{ kind: 'drawer', x: T.chest, floor: T.y0, id: 'drawer' }] },
      {
        name: 'B the cloth whipped off', x0: T.ledge1, x1: T.ledge2, floors: [floor(T.ledge1, T.ledge2, T.y1)], flags: [{ x: 1300, floor: T.y1 }],
        cloths: [{ ...T.table, floor: T.y1, id: 'china' }], tugs: [{ kind: 'cloth', cloth: 'china', id: 'whip' }],
      },
      { name: 'C the ribbon she will not pull', x0: T.ledge2, x1: 3650, floors: [floor(T.ledge2, 3650, T.y2)], flags: [{ x: 2760, floor: T.y2 }], tugs: [{ kind: 'drawer', x: T.no, floor: T.y2, refuse: true, id: 'no' }] },
      {
        name: 'D driven over the gap', x0: 3650, x1: T.width, floors: [floor(3650, T.gap.x0, T.y2), floor(T.gap.x1, T.width, T.y2)], flags: [{ x: 3720, floor: T.y2 }],
        trolleys: [{ ...T.rail, floor: T.y2, rail: true, id: 'rail' }],
      },
    ],
  };
}

export const CAMP_TOY = '5-53';
export const CAMP_ROW = { low: 1500, step: 160, y: 700, width: 5000, pot: 620, stairs: 1100, camp: 3000, chairs: [2600, 2790, 3210, 3400], exit: 4750 } as const;
export function campToyLayout(_s: Setting): DirectLayout {
  const T = CAMP_ROW;
  // (five broad steps up to the camp: the bell is 800 px over the first screen's road)
  const n = (T.low - T.y) / T.step;
  const steps = Array.from({ length: n - 1 }, (_, i) => floor(T.stairs + i * 260, T.stairs + (i + 1) * 260, T.low - (i + 1) * T.step));
  const top = T.stairs + (n - 1) * 260;
  return {
    width: T.width, height: 1900, spawn: { x: 160, floor: T.low }, exit: { x: T.exit, floor: T.y },
    beats: [
      { name: 'A the pot with his name', x0: 0, x1: T.stairs, floors: [floor(0, T.stairs, T.low)], tagPots: [{ x: T.pot, floor: T.low, tag: 'Mr. Pokey' }] },
      { name: 'B up the bank', x0: T.stairs, x1: top, floors: steps },
      {
        name: 'C the camp', x0: top, x1: T.width, floors: [floor(top, T.width, T.y)], flags: [{ x: top + 120, floor: T.y }],
        sleepers: [...T.chairs.map((x) => ({ x, floor: T.y, face: (x < T.camp ? 'right' : 'left') as 'left' | 'right' })), { x: T.camp, floor: T.y, face: 'left', note: 'w5_note' }],
      },
    ],
  };
}

export const TREE_TOY = '5-54';
/** two storeys, `rise` apart. On each: a net at the trunk's left, a vine up the trunk, boughs at its right; each ends on that storey's deck, which is the
 *  trunk's. From the net's left side to the first bough's right end is 435 px: all three ways on one UPRIGHT phone's screen (about 440 px across). The first bough
 *  stands under the deck, the second out past it, the third back over the first and up through the deck: a slip lands him on the bough below, never far down
 *  (levelCheck.ts walk-under, ENG-AIRREACH; a small bough made 50 deep instead is painted as a floating stump). The second storey's net hangs over the first deck (never boughs over a net: a hop
 *  there takes the net, a jump being Up too). Its config travels UP */
export const TREE_ROW = {
  width: 2900, height: 1900, ground: 1500, rise: 350, spawn: 160, exit: 1420,
  /** the trunk's left side, and everything out from it */
  at: 1180, decks: [{ x0: 0, x1: 330 }, { x0: 120, x1: 330 }], vines: [165, 205],
  net: { w: 110, over: 70 },
  /** the boughs, lowest first: from the trunk's left side, and how far under the deck */
  boughs: [{ x0: 235, x1: 325, under: 255 }, { x0: 345, x1: 445, under: 165 }, { x0: 235, x1: 325, under: 80 }],
} as const;
export function treeToyLayout(_s: Setting): DirectLayout {
  const T = TREE_ROW;
  const storey = (i: 0 | 1) => {
    const foot = T.ground - i * T.rise, deck = foot - T.rise, d = T.decks[i];
    return {
      deck: { ...floor(T.at + d.x0, T.at + d.x1, deck), thin: 34 },
      boughs: T.boughs.map((q) => ({ ...floor(T.at + q.x0, T.at + q.x1, deck + q.under), thin: 30 })),
      net: { x0: T.at + d.x0 - T.net.w, x1: T.at + d.x0, top: deck - T.net.over, bottom: foot },
      vine: { x: T.at + T.vines[i], top: deck - 40, bottom: foot - 10 },
    };
  };
  const [one, two] = [storey(0), storey(1)];
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.ground }, exit: { x: T.exit, floor: T.ground - 2 * T.rise },
    beats: [
      { name: 'A the foot of the tree', x0: 0, x1: T.width, floors: [floor(0, T.width, T.ground), one.deck, ...one.boughs], nets: [one.net], climbs: [one.vine] },
      { name: 'B storey two', x0: 1000, x1: 2000, floors: [two.deck, ...two.boughs], nets: [two.net], climbs: [two.vine], flags: [{ x: T.at + 290, floor: T.ground - T.rise }] },
    ],
  };
}
/** every toy of this file, for the fixtures, the tests and the toy bar */
export const RUDE_TOYS = {
  cloth: { id: CLOTH_TOY, layout: clothToyLayout }, butlers: { id: BUTLER_TOY, layout: butlerToyLayout }, tugs: { id: TUG_TOY, layout: tugToyLayout },
  tea: { id: TEA_TOY, layout: teaToyLayout }, camp: { id: CAMP_TOY, layout: campToyLayout }, tree: { id: TREE_TOY, layout: treeToyLayout, travel: 'up' as const },
} as const;
