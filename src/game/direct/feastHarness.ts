/**
 * THE FEAST AT BUG SIZE on five toy rows (ENG-W5D; 5-3's pieces, w5Feast.ts, laid by lay.ts Beat's FeastBeat rows), DEV only, in no
 * world's list. Toy HARNESSES (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's own config (5-1's look).
 *
 * 5-65 (`?fixture=jelly`)    a bridge of 2 over a low gap (the lesson), then one of 4, a hidden petal over its second
 * 5-66 (`?fixture=hill`)     sugar cubes up a cake hill, a sleeping beetle with cream both sides of it, a second beetle, down the far side
 * 5-67 (`?fixture=cookies`)  one cookie over a low drop, then four in a row over a long low floor
 * 5-68 (`?fixture=sniff`)    three cakes he sniffs, far apart, then a ledge and a hanging ribbon down
 * 5-96 (`?fixture=cookierun`)  a run of three over a REAL DROP, dropped onto from a ledge he can't hop back to (Easy: a low floor under it)
 * 5-69 (`?fixture=feast`)    the big table: tablecloth and the far table, LET IT BREAK, an icing slope down, home
 *
 * Read by feastRow.test.ts, feastPlay.test.ts and tools/engine/w5dtoybar.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { COOKIE, CUBE, DROP, JELLY } from '../w5Feast.ts';

export const JELLY_TOY = '5-65', HILL_TOY = '5-66', COOKIE_TOY = '5-67', SNIFF_TOY = '5-68', FEAST_TOY = '5-69', RUN_TOY = '5-96';

const bridgeW = (n: number) => n * JELLY.w + (n - 1) * JELLY.gap;
/** the air between a bank and an end jelly (px) */
const AIR = 14;

export const JELLY_ROW = {
  width: 3400, height: 1300, spawn: 160, exit: 3150, floor: 900, top: 908,
  first: { x0: 800 + AIR, n: 2 as const }, second: { x0: 1700 + AIR, n: 4 as const, petalOver: 1 },
} as const;
export function jellyToyLayout(_s: Setting): DirectLayout {
  const T = JELLY_ROW, low = T.top + JELLY.h;
  const a = T.first.x0 + bridgeW(T.first.n) + AIR, b = T.second.x0 + bridgeW(T.second.n) + AIR;
  const stone = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: 'moss_stone' as const });
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the bank', x0: 0, x1: 800, floors: [stone(0, 800, T.floor)] },
      { name: 'B two jellies', x0: 800, x1: a, floors: [stone(800, a, low)], jellies: [{ x0: T.first.x0, y: T.top, n: T.first.n }] },
      { name: 'C the middle bank', x0: a, x1: 1700, floors: [stone(a, 1700, T.floor)], flags: [{ x: a + 200, floor: T.floor }] },
      { name: 'D four jellies', x0: 1700, x1: b, floors: [stone(1700, b, low)], jellies: [{ x0: T.second.x0, y: T.top, n: T.second.n, petalOver: T.second.petalOver }] },
      { name: 'E home', x0: b, x1: T.width, floors: [stone(b, T.width, T.floor)], flags: [{ x: b + 420, floor: T.floor }] },
    ],
  };
}

export const HILL_ROW = {
  width: 3400, height: 1300, spawn: 160, exit: 3150, floor: 1000, hill: { x0: 850, x1: 2350 },
  beetle: 1500, cream: [{ x0: 1200, x1: 1390 }, { x0: 1610, x1: 1830 }], second: 2060,
} as const;
export function hillToyLayout(_s: Setting): DirectLayout {
  const T = HILL_ROW, top = T.floor - 4 * CUBE.h, w = CUBE.w;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      {
        name: 'A up the sugar', x0: 0, x1: T.hill.x0, cloths: [{ x0: 0, x1: T.hill.x0, y: T.floor }],
cubes: ([1, 2, 3] as const).map((n) => ({ x: T.hill.x0 - w * (3.5 - n), floor: T.floor, n })),
      },
      {
        name: 'B shells and cream', x0: T.hill.x0, x1: T.hill.x1, cloths: [{ ...T.hill, y: top, cake: true }], flags: [{ x: T.hill.x0 + 180, floor: top }],
        beetles: [{ x: T.beetle, floor: top }, { x: T.second, floor: top, flip: true }], cream: T.cream.map((c) => ({ ...c, floor: top })),
      },
      { name: 'C down and home', x0: T.hill.x1, x1: T.width, cloths: [{ x0: T.hill.x1, x1: T.width, y: T.floor }], flags: [{ x: T.hill.x1 + 300, floor: T.floor }] },
    ],
  };
}

export const COOKIE_ROW = {
  width: 3400, height: 1300, spawn: 160, exit: 3150, floor: 860, low: 940, one: 760, four: 1700, apart: 60, side: 50,
} as const;
export function cookieToyLayout(_s: Setting): DirectLayout {
  const T = COOKIE_ROW, a = T.one + T.side * 2 + COOKIE.w, b = T.four + T.side * 2 + 4 * COOKIE.w + 3 * T.apart;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the ledge', x0: 0, x1: T.one, cloths: [{ x0: 0, x1: T.one, y: T.floor, cake: true }] },
      { name: 'B one cookie', x0: T.one, x1: a, cloths: [{ x0: T.one, x1: a, y: T.low }], cookies: [{ x0: T.one + T.side, y: T.floor }] },
      { name: 'C between', x0: a, x1: T.four, cloths: [{ x0: a, x1: T.four, y: T.floor, cake: true }], flags: [{ x: a + 200, floor: T.floor }] },
      { name: 'D four cookies', x0: T.four, x1: b, cloths: [{ x0: T.four, x1: b, y: T.low }], cookies: [{ x0: T.four + T.side, y: T.floor, n: 4, apart: T.apart }] },
      { name: 'E home', x0: b, x1: T.width, cloths: [{ x0: b, x1: T.width, y: T.floor, cake: true }], flags: [{ x: b + 200, floor: T.floor }] },
    ],
  };
}

/** the cookie run over a real drop (the lead, 12-22): the near ledge `up` over the cookies, three of them, the far ledge level with them */
export const RUN_ROW = {
  width: 3000, height: 1400, spawn: 160, exit: 2750, near: 640, up: 240, edge: 1200, flag: 850, side: 50, n: 3, apart: 60, low: 80,
} as const;
export function runToyLayout(s: Setting, o: Partial<{ up: number; side: number; n: number; flag: number; floors: Array<{ x0: number; x1: number; y: number }>; drop: false }> = {}): DirectLayout {
  const T = { ...RUN_ROW, ...o }, y = T.near + T.up, x0 = T.edge + T.side, b = x0 + T.n * COOKIE.w + (T.n - 1) * T.apart + T.side;
  const under = o.floors ?? (s === 'easy' ? [{ x0: T.edge, x1: b, y: y + T.low }] : []);
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.near }, exit: { x: T.exit, floor: y },
    beats: [
      {
        name: 'A the high ledge', x0: 0, x1: T.edge, cloths: [{ x0: 0, x1: T.edge, y: T.near, cake: true }],
        // (things far off, seen over the drop)
        farTable: [{ kind: 'fork', x: T.edge + 120, floor: T.near, h: 420 }, { kind: 'teapot', x: b - 100, floor: T.near, h: 340 }], flags: [{ x: T.flag, floor: T.near }],
      },
      { name: 'B the run', x0: T.edge, x1: b, cloths: under, cookies: [{ x0, y, n: T.n, apart: T.apart, ...(o.drop === false ? {} : { drop: true as const }) }] },
      { name: 'C home', x0: b, x1: T.width, cloths: [{ x0: b, x1: T.width, y, cake: true }], flags: [{ x: b + 300, floor: y }] },
    ],
  };
}

export const SNIFF_ROW = {
  width: 4000, height: 1700, spawn: 160, exit: 3700, floor: 800, cakes: [600, 1300, 2000], ledge: 2700, ribbon: 24, low: 1240,
} as const;
export function sniffToyLayout(_s: Setting): DirectLayout {
  const T = SNIFF_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.low },
    beats: [
      { name: 'A three cakes', x0: 0, x1: T.ledge, cloths: [{ x0: 0, x1: T.ledge, y: T.floor }], sniffs: T.cakes.map((x, i) => ({ x, floor: T.floor, take: i as 0 | 1 | 2 })), flags: [{ x: 2350, floor: T.floor }] },
      { name: 'B the ribbon', x0: T.ledge, x1: T.width, cloths: [{ x0: T.ledge, x1: T.width, y: T.low }], ribbons: [{ x: T.ledge + T.ribbon, top: T.floor, bottom: T.low }], flags: [{ x: T.ledge + 300, floor: T.low }] },
    ],
  };
}

export const FEAST_ROW = {
  width: 5000, height: 1700, spawn: 160, exit: 4700, floor: 1000,
  /** LET IT BREAK: the near ledge's end, the cliff's face and its height over the ledge */
  drop: { x0: 1500, x1: 1720, cliff: 250 },
  /** the icing slope: from the cliff's top down to the last floor */
  slope: { x0: 2500, x1: 3500, foot: 3700, down: 480 },
  hint: 'Wait. What if you let it break?', fly: 'Do that again! No, don\'t! Do it!',
} as const;
export function feastToyLayout(_s: Setting): DirectLayout {
  const T = FEAST_ROW, D = T.drop, cliff = T.floor - D.cliff, low = T.floor + DROP.fall + DROP.h, foot = cliff + T.slope.down;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: foot },
    beats: [
      {
        name: 'A the big table', x0: 0, x1: D.x0, cloths: [{ x0: 0, x1: D.x0, y: T.floor }], flags: [{ x: 900, floor: T.floor }],
        farTable: [{ kind: 'teapot', x: 500, floor: T.floor, h: 340 }, { kind: 'fork', x: 1500, floor: T.floor, h: 420 }, { kind: 'spoon', x: 2100, floor: T.floor, h: 400 }, { kind: 'cakes', x: 3100, floor: T.floor, h: 320 }],
      },
      {
        name: 'B let it break', x0: D.x0, x1: D.x1, cloths: [{ x0: D.x0, x1: D.x1, y: low }],
        cookieDrops: [{ x0: D.x0, x1: D.x1, y: T.floor, cliff, hint: T.hint, fly: T.fly }],
      },
      { name: 'C the cake cliff', x0: D.x1, x1: T.slope.x0, cloths: [{ x0: D.x1, x1: T.slope.x0, y: cliff, cake: true }], flags: [{ x: D.x1 + 330, floor: cliff }] },
      { name: 'D the icing slope', x0: T.slope.x0, x1: T.slope.foot, icing: [{ pts: [{ x: T.slope.x0, y: cliff }, { x: T.slope.x1, y: foot }, { x: T.slope.foot, y: foot }] }] },
      { name: 'E home', x0: T.slope.foot, x1: T.width, cloths: [{ x0: T.slope.foot, x1: T.width, y: foot }], flags: [{ x: T.slope.foot + 250, floor: foot }] },
    ],
  };
}

export const FEAST_TOYS: Record<string, (s: Setting) => DirectLayout> = {
  [JELLY_TOY]: jellyToyLayout, [HILL_TOY]: hillToyLayout, [COOKIE_TOY]: cookieToyLayout, [SNIFF_TOY]: sniffToyLayout, [FEAST_TOY]: feastToyLayout, [RUN_TOY]: (s) => runToyLayout(s),
};
