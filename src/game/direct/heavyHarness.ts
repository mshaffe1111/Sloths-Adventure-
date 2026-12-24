/**
 * 7-7 "HEAVY SLEEPER" WHOLE, IN GRAY, `7-57`, `?fixture=heavy` (DIRECT-62; the beat list with the lead's GO: reference/design/v2/w7-7-beats.md). DIRECT-54's six rooms and
 * ENG-W6HERD's slope and arms (rooms77.ts) from door to door in the ruled order, with the rest between the two hard rooms. DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. The rooms are laid by brinkLay.ts; the ground between them is this file's.
 *
 *   0 THE GREAT HAND: he stands on it behind the little one and leans once: off the fingers, straight into its hollow. Nothing in it can go wrong
 *   1 two edges, 2 a floor, 3 on his back, 4 he goes alone, 5 the whole road, THE REST, 6 the other way (the judged place), the slope, and behind it the arms
 *   Not here yet: the hand as a hand (ENG-W7DIG's palm, painted), what the rest holds (the bear, the tree with the face)
 */
import { layRoom, type BrinkRoom } from './brinkLay.ts';
import { ARMS_77, ROOMS_77, type Way77 } from './rooms77.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const HEAVY_TOY = '7-57';
export type HeavyRoom = BrinkRoom & { way?: readonly Way77[] };
/** the great hand, a block 160 high here: from its wrist (the way in) to the tips of its fingers, and the hollow right under them */
export const HAND_77: HeavyRoom = {
  n: 'hand', w: 560, floors: [[0, 400, 160], [400, 560, 0]], stones: [{ id: 'little', mid: 200, up: 160, size: 52, little: true }], hollow: [440, 0], enter: 160, out: 0,
  way: [{ stone: 'little', mid: 200, up: 160, to: 1 }],
};
export const HEAVY_ROOMS: readonly HeavyRoom[] = [HAND_77, ...ROOMS_77, ARMS_77];
/** the ground before a room, from the wall behind him (px): 100 px back out of a room it begins again, so there is more than that */
const WAY = 220;
/** before room 6, THE REST: its ground this long, its flag this far in */
const REST = { before: '6', w: 880, flag: 340 } as const;
const F = 1000, STEP = 80;

/** `from`: the room he starts before (its place in HEAVY_ROOMS) */
export function heavyLayout(_s: Setting, from = 0): DirectLayout {
  const beats: DirectLayout['beats'] = []; let x = 0, up = HEAVY_ROOMS[0].enter, spawn = { x: 0, floor: F };
  HEAVY_ROOMS.forEach((r, i) => {
    const rest = r.n === REST.before, w = rest ? REST.w : WAY + (r.enter > up ? WAY : 0), X = x + w, laid = layRoom(r, X, F);
    // (up to a door that lies higher: steps no higher than one hop, the last of them the door's own ground)
    const rise = r.enter - up, n = Math.ceil(rise / STEP), ground = Array.from({ length: n + 1 }, (_, k) => ({ x0: k ? X - WAY + ((k - 1) * 100) / n : x, x1: k < n ? X - WAY + (k * 100) / n : X, y: F - up - (n && (rise * k) / n), style: 'moss_stone' as const }));
    // (at the top of the slope a flag, and ONE LOOK DOWN IT to the hollow he has to run to: upright he can't see it from there. Once, any press ends it, never after a put-back: the lead, 12-23)
    const top = r.slope ? { x: X - 60, floor: F - r.enter } : null;
    if (i === from) spawn = { x: X - 60, floor: F - r.enter };
    beats.push({ name: `room ${r.n}`, x0: x, x1: laid.x1, floors: [...ground, ...laid.floors], climbs: laid.climbs, rollers: laid.rollers, ...(rest ? { flags: [{ x: x + REST.flag, floor: F - up }] } : {}),
      ...(top ? { flags: [top], lookAlong: [{ at: top.x, floor: top.floor, path: [[X + r.hollow[0], F - r.hollow[1] - 100]], sideways: true as const }] } : {}) });
    x = laid.x1; up = r.out - (r.arms?.down ?? 0);
  });
  beats.push({ name: 'the way out', x0: x, x1: x + 460, floors: [{ x0: x, x1: x + 460, y: F - up, style: 'moss_stone' }] });
  return { width: x + 460, height: 1400, spawn, exit: { x: x + 260, floor: F - up }, gray: true, beats };
}
