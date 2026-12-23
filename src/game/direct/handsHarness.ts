/**
 * HIS TWO HANDS on a gray wall (ENG-W6LEAF; hands.ts): `?fixture=hands` (the thumbs lie where they rest) and `?fixture=handstouch` (a thumb goes on the hold
 * itself), in a DEV build and in the toy's page. In no world's list.
 *   twelve holds and the lip of the ledge on top; a ledge on the way; three thunders, the count shorter each time
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { HandsWallRow } from '../hands.ts';

export const HANDS_TOY = '10-81', HANDS_TOUCH_TOY = '10-82';
export const HANDS_WORDS = { name: 'Holding On', description: 'This thumb is this hand.' } as const;
const LAND = 1300, X = 1100, up = (h: number) => LAND - h;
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
export function handsToyLayout(_s: Setting, way: 'rest' | 'touch' = 'rest'): DirectLayout {
  return {
    width: 2300, height: 1560, spawn: { x: 760, floor: LAND }, exit: { x: 1800, floor: up(952) },
    beats: [{
      name: 'A his two hands', x0: 0, x1: 2300,
      floors: [{ x0: 0, x1: X + 170, y: LAND }, { x0: X - 170, x1: X + 170, y: up(952), thin: 22, style: 'moss_stone' }, { x0: X + 170, x1: 2300, y: up(952) }],
      hands: { ...handsRow(), way },
    }],
  };
}
