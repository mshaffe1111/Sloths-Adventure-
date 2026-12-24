/**
 * 5-5'S PIECES ON TOY ROWS (ENG-W5F; rules w5Dare.ts, run by pieces/darePiece.ts, laid by lay.ts Beat.posts, Beat.steam, Beat.basketRows),
 * DEV only, in no world's list. Toy HARNESSES (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's own config.
 *
 * 5-75 (`window.__play('5-75')` or `?fixture=posts`): two golden orchid posts, a pit that costs a life after each, a plain flag, the exit
 * 5-76 (`?fixture=steam`): a STEADY teapot in a hollow: only its steam reaches the high ledge
 * 5-77 (`?fixture=breath`): two BREATHING pots, out of step, each on its own bark in a pit that costs a life; past the first a high road only
 *       the early, high steam reaches
 * 5-78 (`?fixture=baskets`): the basket row over a pit, three heights, petals on the leaf's arc
 * 5-79 (`?fixture=dare`): all of it, 5-5 in small: a golden post, a breathing pot, a flag, a golden post, the baskets, a WILTED post, the last pot
 *
 * Read by the dare tests, the toy bar and the stills.
 */
import { roomsToyLayout } from './roomsHarness.ts';
import type { DirectLayout, Setting } from './lay.ts';
import { LEAF_TEACH } from './leafHarness.ts';

export const POSTS_TOY = '5-75', STEAM_TOY = '5-76', BREATH_TOY = '5-77', BASKET_TOY = '5-78', DARE_TOY = '5-79';
const G = 900;
const bank = (x0: number, x1: number, y: number = G) => ({ x0, x1, y, style: 'moss_stone' as const });

export const POSTS_ROW = { a: 620, b: 1640, pits: [[1040, 1200], [2060, 2220]], flag: 2420, exit: 2900, width: 3100 } as const;
export function postsToyLayout(_s: Setting): DirectLayout {
  const T = POSTS_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: 160, floor: G }, exit: { x: T.exit, floor: G },
    beats: [
      { name: 'A the first post', x0: 0, x1: T.pits[0][1], floors: [bank(0, T.pits[0][0])], posts: [{ x: T.a, floor: G }] },
      { name: 'B the second post', x0: T.pits[0][1], x1: T.pits[1][1], floors: [bank(T.pits[0][1], T.pits[1][0])], posts: [{ x: T.b, floor: G }] },
      { name: 'C home', x0: T.pits[1][1], x1: T.width, floors: [bank(T.pits[1][1], T.width)], flags: [{ x: T.flag, floor: G }] },
    ],
  };
}

export const STEAM_ROW = { lip: 1000, far: 1420, hollow: 1080, high: 620, x: 1250, top: 470, exit: 2100, width: 2400 } as const;
export function steamToyLayout(_s: Setting): DirectLayout {
  const T = STEAM_ROW;
  return {
    width: T.width, height: 1400, spawn: { x: 160, floor: G }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the bank', x0: 0, x1: T.lip, floors: [bank(0, T.lip)] },
      { name: 'B the teapot', x0: T.lip, x1: T.far, floors: [bank(T.lip, T.far, T.hollow)], steam: [{ x: T.x, floor: T.hollow, top: T.top }] },
      { name: 'C the high ledge', x0: T.far, x1: T.width, floors: [bank(T.far, T.width, T.high)], flags: [{ x: T.far + 160, floor: T.high }] },
    ],
  };
}

/** a pit with a breathing pot on its own bark in the middle: `x0`..`x1` the pit; the numbers from its floor `y` */
export const PIT = { w: 480, bark: 145, down: 170, top: 170, high: 330 } as const;
const potPit = (x0: number, offset: number, high: boolean) => ({
  floors: [bank(x0 + PIT.w / 2 - PIT.bark, x0 + PIT.w / 2 + PIT.bark, G + PIT.down)],
  steam: [{ x: x0 + PIT.w / 2, floor: G + PIT.down, top: G - PIT.top, ...(high ? { high: G - PIT.high } : {}), breath: { rest: 1.6, offset } }],
});
export const BREATH_ROW = { pits: [900, 2000], shelf: [1375, 1660], shelfY: G - 210, exit: 3000, width: 3300 } as const;
export function breathToyLayout(_s: Setting): DirectLayout {
  const T = BREATH_ROW, [p, q] = T.pits;
  return {
    width: T.width, height: 1400, spawn: { x: 160, floor: G }, exit: { x: T.exit, floor: G },
    beats: [
      { name: 'A the bank', x0: 0, x1: p, floors: [bank(0, p)], flags: [{ x: 420, floor: G }] },
      { name: 'B the first breath', x0: p, x1: p + PIT.w, ...potPit(p, 0, true) },
      {
        name: 'C between', x0: p + PIT.w, x1: q, floors: [bank(p + PIT.w, q), { ...bank(T.shelf[0], T.shelf[1], T.shelfY), thin: 24, style: 'log' }],
        flags: [{ x: 1640, floor: G }], petals: [{ x: 1440, floor: T.shelfY, n: 2, apart: 160 }],
      },
      { name: 'D the second breath', x0: q, x1: q + PIT.w, ...potPit(q, 5, false) },
      { name: 'E home', x0: q + PIT.w, x1: T.width, floors: [bank(q + PIT.w, T.width)], flags: [{ x: q + PIT.w + 160, floor: G }] },
    ],
  };
}

export const BASKET_ROW = { lip: 1000, baskets: [{ x: 1200, y: 880 }, { x: 1560, y: 960 }, { x: 1800, y: 930 }], far: 2080, farY: 1010, exit: 2700, width: 2950 } as const;
const row = (dx: number) => ({ from: { x: BASKET_ROW.lip + dx, floor: G }, baskets: BASKET_ROW.baskets.map((b) => ({ x: b.x + dx, y: b.y })), to: { x: BASKET_ROW.far + dx, floor: BASKET_ROW.farY } });
export function basketToyLayout(_s: Setting): DirectLayout {
  const T = BASKET_ROW;
  return {
    width: T.width, height: 1400, spawn: { x: 160, floor: G }, exit: { x: T.exit, floor: T.farY },
    beats: [
      // (the leaf's own line: a first-timer bot opens the leaf only once a stage has told it to; in 5-5 the steam's line has, before the row)
      { name: 'A the bank', x0: 0, x1: T.lip, floors: [bank(0, T.lip)], flags: [{ x: 620, floor: G }], says: [{ x: 300, text: LEAF_TEACH, teach: true }] },
      { name: 'B the baskets', x0: T.lip, x1: T.far, basketRows: [row(0)] },
      { name: 'C home', x0: T.far, x1: T.width, floors: [bank(T.far, T.width, T.farY)], flags: [{ x: T.far + 200, floor: T.farY }] },
    ],
  };
}

export const DARE_ROW = { a: 520, pit1: 1000, flag: 1700, b: 2300, baskets: 1700, farY: 1010, wilted: 4760, pit2: 5060, exit: 6060, width: 6360 } as const;
export function dareToyLayout(_s: Setting): DirectLayout {
  const T = DARE_ROW, lip = BASKET_ROW.lip + T.baskets, far = BASKET_ROW.far + T.baskets, y2 = T.farY;
  const last = { x: T.pit2 + PIT.w / 2, floor: y2 + PIT.down, top: y2 - PIT.top, breath: { rest: 1.6, offset: 3 } };
  return {
    width: T.width, height: 1500, spawn: { x: 160, floor: G }, exit: { x: T.exit, floor: y2 },
    beats: [
      { name: 'A the first post', x0: 0, x1: T.pit1, floors: [bank(0, T.pit1)], posts: [{ x: T.a, floor: G }] },
      { name: 'B the breath', x0: T.pit1, x1: T.pit1 + PIT.w, ...potPit(T.pit1, 0, false) },
      { name: 'C the second post', x0: T.pit1 + PIT.w, x1: lip, floors: [bank(T.pit1 + PIT.w, lip)], flags: [{ x: T.flag, floor: G }], posts: [{ x: T.b, floor: G }] },
      { name: 'D the baskets', x0: lip, x1: far, basketRows: [row(T.baskets)] },
      { name: 'E the wilted post', x0: far, x1: T.pit2, floors: [bank(far, T.pit2, y2)], flags: [{ x: far + 120, floor: y2 }], posts: [{ x: T.wilted, floor: y2, wilted: true }] },
      { name: 'F the last pot', x0: T.pit2, x1: T.pit2 + PIT.w, floors: [bank(last.x - PIT.bark, last.x + PIT.bark, last.floor)], steam: [last] },
      { name: 'G home', x0: T.pit2 + PIT.w, x1: T.width, floors: [bank(T.pit2 + PIT.w, T.width, y2)] },
    ],
  };
}
/** the five, by id */
export const DARE_TOYS: Record<string, (s: Setting) => DirectLayout> = { [POSTS_TOY]: postsToyLayout, [STEAM_TOY]: steamToyLayout, [BREATH_TOY]: breathToyLayout, [BASKET_TOY]: basketToyLayout, [DARE_TOY]: dareToyLayout };

/** THE SHARED DOOR (5-9's rooms 10 to 12): the rooms' own toy with a golden post where its flag stood; picked, its first three rooms have
 *  one door. Laid on the rooms' toy id by dareRooms.test.ts */
export function sharedDoorLayout(s: Setting): DirectLayout {
  const L = roomsToyLayout(s, true);
  const [A, ...rest] = L.beats;
  const { flags: _f, ...a } = A;
  return { ...L, beats: [{ ...a, posts: [{ x: 420, floor: 900 }], sharedDoor: { post: { x: 420, floor: 900 }, rooms: ['soft', 'crumble', 'moon'] } }, ...rest] };
}
