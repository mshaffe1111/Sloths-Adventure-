/**
 * DOORS THROUGH TO THE FAR FACE (4-9's piece 3, ENG-49B; spire/spireDoor.ts): `?fixture=spireDoors` / `window.__play('4-98')`, DEV only;
 * in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config.
 *
 * The spire as 4-96's. He starts on ring 1. Along it: first a DEAD END (its mouth blocked by a rock fall: in, the alcove, back out),
 * then a DOOR, and past the door two buttresses (rock standing from the foot to well over his double jump) bar the walk round the near
 * face: the way on is through the door, half a turn round to its far mouth on the same ring, then on to the exit. Ring 0, the foot,
 * all the way round under it (a miss lands there; a climbing vine takes him back up to ring 1). The FAR FACE is where the door comes
 * out (spire.ts far): there the falls pour past behind the spire and its own light comes in.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { circ, type SpireSpec } from '../spire/spire.ts';
import { LEDGE_FACE } from '../spire/spireArt.ts';
import type { SpireDoor } from '../spire/spireDoor.ts';

export const SPIRE_DOOR_TOY = '4-98';
/** the toy's numbers (world px): the spire, ring 1's start, the dead end and the door from it, the buttresses (from the door: where they
 *  stand, how wide, how far over ring 1 their tops are), the exit past the far mouth */
export const DOOR_ROW = { r: 160, ringH: 270, foot: 1500, x0: 200, turns: 5, depth: 35, height: 1700, start: 1, dead: 300, door: 620,
  buttress: { near: 110, far: 110, w: 50, over: 260 }, exit: 420 } as const;

const ring1 = (): number => DOOR_ROW.foot - DOOR_ROW.ringH;
export function spireDoorSpec(): SpireSpec {
  const T = DOOR_ROW, c = 2 * Math.PI * T.r, s1 = T.x0 + T.start * c;
  const doors: SpireDoor[] = [{ x: Math.round(s1 + T.dead), y: ring1(), to: null }, { x: Math.round(s1 + T.door), y: ring1(), to: Math.round(s1 + T.door + c / 2) }];
  // (the far face: where the door comes out, half a turn round from it)
  const far = { at: (((doors[1].to! - T.x0) % c) + c) % c };
  return { r: T.r, ringH: T.ringH, ringY: T.foot, x0: T.x0, turns: T.turns, depth: T.depth, top: -4000, foot: T.foot + LEDGE_FACE.h, doors, far };
}

export function spireDoorLayout(_setting: Setting): DirectLayout {
  const T = DOOR_ROW, s = spireDoorSpec(), c = circ(s), d = s.doors![1], b = T.buttress;
  const near1 = d.x + b.near, far0 = d.to! - b.far;
  const shelf = (x0: number, x1: number, y: number): Floor => ({ x0: Math.round(x0), x1: Math.round(x1), y, style: 'moss_stone', thin: LEDGE_FACE.h });
  const width = Math.round(d.to! + T.exit + 300);
  const s1 = T.x0 + T.start * c;
  return {
    width, height: T.height, spire: s,
    spawn: { x: Math.round(s1 + 60), floor: ring1() },
    exit: { x: Math.round(d.to! + T.exit), floor: ring1() },
    beats: [
      { name: 'ring 0, the foot', x0: 0, x1: width, floors: [shelf(0, width, T.foot)], climbs: [{ x: Math.round(s1 - 40), top: ring1(), bottom: T.foot }] },
      {
        name: 'ring 1, the doors', x0: s1, x1: width,
        // (the near face up to the first buttress, and the far face from the second: the buttresses stand from the foot, blocks)
        floors: [shelf(s1, near1 + b.w, ring1()), shelf(far0 - b.w, width, ring1()),
          { x0: Math.round(near1), x1: Math.round(near1 + b.w), y: ring1() - b.over, style: 'moss_stone' },
          { x0: Math.round(far0 - b.w), x1: Math.round(far0), y: ring1() - b.over, style: 'moss_stone' }],
        flags: [{ x: Math.round(d.to! + 120), floor: ring1() }],
      },
    ],
  };
}
