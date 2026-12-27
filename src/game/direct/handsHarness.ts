/**
 * HIS TWO HANDS on a gray wall (ENG-W6LEAF; hands.ts): `?fixture=hands` (the thumbs lie where they rest) and `?fixture=handstouch` (a thumb goes on the hold
 * itself), `?fixture=handschoose` (the second wall), in a DEV build and in the toy's page. In no world's list.
 *   twelve holds and the lip of the ledge on top; a ledge on the way; three thunders, the count shorter each time
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { HandsWallRow } from '../hands.ts';

export const HANDS_TOY = '10-81', HANDS_TOUCH_TOY = '10-82';
export const HANDS_WORDS = { name: 'Holding On', description: 'This thumb is this hand.' } as const;
const LAND = 2500, X = 1100, up = (h: number) => LAND - h;
export const handsRow = (): HandsWallRow => ({
  x: X, foot: LAND, top: up(952),
  holds: [
    // one hand, the other hand, both
    { x: X - 50, y: up(152) }, { x: X + 50, y: up(152) },
    { x: X - 60, y: up(250) }, { x: X + 54, y: up(300) }, { x: X - 34, y: up(384) }, { x: X + 62, y: up(436) },
    { x: X - 64, y: up(496) }, { x: X + 34, y: up(566) }, { x: X - 52, y: up(640) }, { x: X + 60, y: up(700) },
    { x: X - 58, y: up(772) }, { x: X + 46, y: up(842) },
    { x: X - 42, y: up(934), lip: true }, { x: X + 42, y: up(934), lip: true },
  ],
  ledges: [up(420)],
  strikes: [{ over: up(430), after: 1.5 }, { over: up(690), after: 1.2 }, { over: up(835), after: 1 }],
});
/**
 * THE SECOND WALL: going left, right, left, right does not get him up it. Each thing alone first, in the colour of the hand it is for, then all of them:
 *   PULL        a hold too far, till he slides the thumb that holds down and pulls himself up
 *   WET         good for one breath: on, and on again
 *   WHICH HAND  no arm goes across the other: a hold only the one hand can use to get on
 *   then a fork (straight up is wet and short, round by the left is dry), and one more that is a pull, or a wet one if he is quick
 */
export const chooseRow = (): HandsWallRow => ({
  x: X, foot: LAND, top: up(2150),
  holds: [
    { x: X - 50, y: up(152) }, { x: X + 50, y: up(152) }, { x: X - 60, y: up(250) }, { x: X + 54, y: up(310) }, { x: X - 50, y: up(400) },
    // the pull
    { x: X + 30, y: up(612), show: 1 }, { x: X - 55, y: up(640) }, { x: X + 56, y: up(740) },
    // the wet one
    { x: X - 40, y: up(830), wet: 1.4, show: 0 }, { x: X + 44, y: up(985) }, { x: X - 50, y: up(1035) },
    // which hand
    { x: X + 40, y: up(1110), show: 0 }, { x: X + 112, y: up(1200) }, { x: X + 10, y: up(1350) },
    { x: X + 90, y: up(1430) },
    // the fork: wet, straight up
    { x: X + 95, y: up(1530), wet: 1.4 }, { x: X + 98, y: up(1650), wet: 1.4 },
    // and dry, round by the left
    { x: X - 70, y: up(1460) }, { x: X - 6, y: up(1580) }, { x: X - 80, y: up(1670) },
    { x: X - 30, y: up(1760) }, { x: X + 104, y: up(1830) },
    { x: X + 108, y: up(1940), wet: 1.4 }, { x: X - 4, y: up(2026) },
    { x: X - 42, y: up(2132), lip: true }, { x: X + 42, y: up(2132), lip: true },
  ],
  ledges: [up(300), up(590), up(1240), up(1660)],
  strikes: [{ over: up(715), after: 1.5 }, { over: up(1420), after: 1.3 }, { over: up(1750), after: 1.1 }],
});
export const CHOOSE_TOY = '10-83';
export function handsToyLayout(_s: Setting, way: 'rest' | 'touch' = 'rest', row: HandsWallRow = handsRow()): DirectLayout {
  const top = row.top;
  return {
    width: 2300, height: LAND + 260, spawn: { x: 760, floor: LAND }, exit: { x: 1800, floor: top },
    beats: [{
      name: 'A his two hands', x0: 0, x1: 2300,
      floors: [{ x0: 0, x1: X + 170, y: LAND }, { x0: X - 170, x1: X + 170, y: top, thin: 22, style: 'moss_stone' }, { x0: X + 170, x1: 2300, y: top }],
      hands: { ...row, way },
    }],
  };
}
