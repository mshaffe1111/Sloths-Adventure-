/**
 * THE LIFT ROOM on one toy row (ENG-W4 job 1d): `window.__play('4-80')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts
 * exempts *Harness.ts): it names its id. On World 4's own config (4-1's). It holds the old 4-1 builder's knot pulley lift (protoStage.ts
 * liftRoom, reached only by plan '4-1''s cliff path, which the direct 4-1 replaces), so the first-timer bot's rule about a lift room
 * (firstTimerBot.test.ts: a room starts again only when he has fallen back down into it, never while he stands on its top) keeps a
 * room to be proven on once no played stage has one:
 *
 *   A 'the branch'  the floor he comes in on: the room's floor, its stone stash, Dot's basket over the well
 *   B 'the well'    a notch 60 px down, the lift in it (it rises RISE with him when the basket holds two stones' weight)
 *   C 'the top'     the ledge RISE up past the well: the room's top, inside its box, where the lift leaves him
 *   D 'over the top' as on 4-1 after its lift (traced: KID seed 1): a vine up from the top's near end to a ledge high over it, and
 *                   from that ledge a long hop on over the top to the exit. A miss falls back onto the room's top, inside its box,
 *                   where 4-1's old bot rule started the room again once 12 s had passed since it last started
 *
 * The room is liftRoom's, piece for piece and number for number (FLOOR 340, WELL 100, HIGH 320, RISE 260; the stone weighs two, the
 * basket needs two, its mouth 100 and drop 60; the knot pulley's tips). Its kit room is laid on the toy's own floors by liftToyRooms.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { Anchor, RoomSpec } from '../puzzleKit.ts';
import type { Platform } from '../types.ts';
import { KNOT_PULLEY_TIPS } from '../protoStage.ts';

export const LIFT_TOY = '4-80';
/** where everything stands (x, and the floors' y): the tests read them here. liftRoom's sizes: FLOOR, WELL, HIGH, RISE */
export const LIFT_ROW = {
  floor: 900, spawn: 160, width: 1700, height: 1400,
  /** the room: its floor's near end (he comes in from the branch before it), the well 60 down, the top RISE up */
  room: 600, FLOOR: 340, WELL: 100, HIGH: 320, RISE: 260, wellDrop: 60,
  /** the vine up from the top's near end (x), to the high ledge `high` over the top; the exit ledge past a long hop (`gap` px across,
   *  `outUp` over the high ledge), the hop's gap over the room's top so a miss lands on it */
  vine: 1060, high: { x0: 1040, x1: 1180, up: 340 }, gap: 170, outUp: 60, outW: 300, exit: 1450,
} as const;

export function liftToyLayout(_setting: Setting): DirectLayout {
  const T = LIFT_ROW;
  const wellX = T.room + T.FLOOR, upX = wellX + T.WELL, top = T.floor - T.RISE;
  const high = top - T.high.up, out = high - T.outUp, outX = T.high.x1 + T.gap;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: out },
    beats: [
      { name: 'A the branch', x0: 0, x1: wellX, floors: [{ x0: 0, x1: wellX, y: T.floor, style: 'moss_stone' }] },
      { name: 'B the well', x0: wellX, x1: upX, floors: [{ x0: wellX, x1: upX, y: T.floor + T.wellDrop, style: 'moss_stone' }] },
      {
        name: 'C the top', x0: upX, x1: upX + T.HIGH, floors: [{ x0: upX, x1: upX + T.HIGH, y: top, style: 'moss_stone' }],
        climbs: [{ x: T.vine, top: high, bottom: top }],
      },
      {
        name: 'D over the top', x0: upX + T.HIGH, x1: T.width,
        floors: [{ x0: T.high.x0, x1: T.high.x1, y: high, style: 'moss_stone' }, { x0: outX, x1: outX + T.outW, y: out, style: 'moss_stone' }],
      },
    ],
  };
}

/** the toy's kit room on its laid floors: liftRoom's knot pulley, going right (as liftRoom always builds it) */
export function liftToyRooms(platforms: readonly Platform[]): RoomSpec[] {
  const T = LIFT_ROW;
  const wellX = T.room + T.FLOOR, upX = wellX + T.WELL, top = T.floor - T.RISE;
  const find = (x: number, y: number) => {
    const p = platforms.find((q) => q.x <= x && q.x + q.width >= x && Math.abs(q.y - y) < 1);
    if (!p) throw new Error(`lift toy: no floor at x ${x}, y ${y}`);
    return p;
  };
  const floor = find(T.room + 10, T.floor), well = find(wellX + T.WELL / 2, T.floor + T.wellDrop), up = find(upX + 10, top);
  const onL = (p: Platform, ax: number): Anchor => ({ on: p.id, at: (ax - p.x) / p.width });
  const near = (u: number) => T.room + u;
  return [{
    id: 'knot-pulley-0',
    left: onL(floor, near(10)), right: { on: up.id, at: 1 }, above: 420, below: 90,
    pieces: [
      { kind: 'reset', id: 'post0', at: onL(floor, near(30)) },
      { kind: 'source', id: 'stash0', variant: 'stone', at: onL(floor, near(90)), look: 'pile' },
      { kind: 'item', id: 'stone0', variant: 'stone', source: 'stash0', for: 'basket0' },
      { kind: 'basket', id: 'basket0', at: onL(floor, wellX - 40), mouth: 100, need: 2, drop: 60 },
      { kind: 'lift', id: 'lift0', at: { on: well.id, at: 0.5, dy: -60 }, w: T.WELL, rise: T.RISE, by: 'basket0' },
    ],
    exit: 'lift0', beyond: { on: up.id, at: 0.5 }, ground: [floor.id, well.id], tips: KNOT_PULLEY_TIPS,
  }];
}
