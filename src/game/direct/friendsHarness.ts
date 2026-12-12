/**
 * THE FRIENDS' TOY ROW (ENG-39C; parade.ts, friends.ts, pieces/paradePiece.ts, pieces/friendsPiece.ts): DEV only, in no world's list. A
 * toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. Laid only with the rows a level uses (direct/lay.ts). No words.
 *
 *   3-77 THE OUTFLOW PARADE AND THE FRIENDS' CHIMNEY (`?fixture=friends`):
 *        A  the walk in: beat 1's crowd (beetles, cave frogs, fruit bats) pours past him the wrong way, out of the dark; nothing hurts
 *        B  the fruit bat that wants company (ENG-39A's want, `bat`) in the only gap: hang beside it 2 s, it is calmed and its wall lifts; a flag
 *        C  the chimney: a cliff 200 px over the foot (no jump reaches it alone); the pangolins roll in and curl into a step at its foot;
 *           over the pit beyond, the bats hang a root he creeps across; up in the dark the salamander comes home to its crack on the far
 *           ledge, slips in, and its light makes the top hold. Each piece reads a calmed want, and every want it reads is calmed before the foot (the guard)
 *        D  beat 10: everyone he helped runs out past him on the top floor, each looks back at him once, wearing its bloom; the Prowler's
 *           hall mouth far back with its eye pair; the door
 *
 * Until ENG-39B's pangolin mum and salamander merge, every piece reads the bat's want (the only one calmed before the foot): the rows
 * switch to `want:mum` and `want:sal` with them. Read by friendsRow.test.ts, tools/inspect/friendsBots.ts and the stills
 * (tools/engine/friendsshoot.mjs).
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { FriendsRow } from '../friends.ts';

export const FRIENDS_TOY = '3-77';

/** the toy's numbers (the tests and the stills read them here) */
export const FRIENDS_ROW = {
  floor: 1070, width: 5800, height: 1400, spawn: 160, exit: 5650,
  /** beat 1's crowd: from out of sight ahead back to the start, once he is past `trigger` */
  crowd: { x0: 1450, x1: 40, trigger: 260 },
  /** the bat (ENG-39A's bat toy, moved on): its post, its hook beside it, its wall; the flag past it */
  bat: 2400, hook: [2235, 2310] as const, hookUp: 160, wall: 2480, wallH: 330, flag1: 2700,
  /** the chimney: its foot; the step (the mum's curl with her pup on her back, 54 tall), flush against the cliff, both settings; the cliff
   *  over the foot, 215 px: out of his reach alone by 14.25 (a double flown at 30 fps rises 174.75, protoCheck.ts maxRise, and the lip's
   *  hoist, physics.ts FORGIVE.mantle, adds 26: 200.75) and under what the check credits from the step by 13.75 (54 + 174.75 = 228.75):
   *  the 28 px window a 54 px step gives, split evenly (the lead's ruling 12-12: 15 each way asked, 14 the most it holds). THE BOTS DECIDE
   *  IT, both settings, with each piece's never-comes plant; the gap under the root, soft water that sets him back on the cliff; the root
   *  over it; the far ledge; the dark; the crack and its lit ledge (95 over the far ledge, one jump up from its lip, over a soft-water
   *  well, flush against the top's face, 135 under the top); the top floor, 230 over the far ledge (out of 200.75) */
  foot: 3150, step: { normal: 3279, easy: 3279 }, cliff: { x0: 3300, x1: 3500, y: 855 }, water: 1250,
  root: { x0: 3420, x1: 3960, up: 150 }, far: { x0: 3900, x1: 4100, y: 820 }, well: { x0: 4100, x1: 4180 },
  dark: { x0: 3850, x1: 4300 }, crack: { x: 4040, r: 170 }, ledge: { x: 4140, y: 725, w: 80 },
  top: { x0: 4180, x1: 5800, y: 590 }, flag2: 4300,
  /** beat 10's parade on the top floor, the hall mouth far back and its eyes */
  out: { x0: 5600, x1: 4200, trigger: 4350 }, hall: { x: 5300, w: 210, depth: 0.6 },
} as const;

/** the chimney row: every piece on `want` (the toy's calmed-before-the-foot want) */
export function friendsChimney(setting: Setting, want = 'want:bat'): FriendsRow {
  const T = FRIENDS_ROW;
  return {
    foot: T.foot,
    pieces: [
      { kind: 'steps', on: want, x: T.step[setting], floor: T.floor, from: -1 },
      { kind: 'root', on: want, x0: T.root.x0, x1: T.root.x1, floor: T.cliff.y, up: T.root.up, far: T.far.y },
      { kind: 'light', on: want, x: T.crack.x, floor: T.far.y, r: T.crack.r, ledge: { ...T.ledge } },
    ],
  };
}

export function friendsToyLayout(setting: Setting, chimney: FriendsRow = friendsChimney(setting)): DirectLayout {
  const T = FRIENDS_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.top.y }, waterY: T.water,
    beats: [
      {
        name: 'A the wrong way', x0: 0, x1: 2000, floors: [{ x0: 0, x1: T.cliff.x0, y: T.floor, style: 'moss_stone' }],
        parades: [{
          // (a crowd: 18 at 0.2 s apart, at their own paces, on the ground and in the air: five or more on an upright screen at its peak)
          x0: T.crowd.x0, x1: T.crowd.x1, floor: T.floor, trigger: T.crowd.trigger, speed: 210, gap: 0.2,
          runners: [{ look: 'beetle' }, { look: 'frog', pace: 1.15 }, { look: 'bat', up: 150, pace: 1.3 }, { look: 'beetle', pace: 0.9 }, { look: 'frog' },
            { look: 'bat', up: 210, pace: 1.2 }, { look: 'frog', pace: 1.2 }, { look: 'beetle', pace: 1.05 }, { look: 'bat', up: 120, pace: 1.4 },
            { look: 'frog', pace: 0.95 }, { look: 'beetle' }, { look: 'frog', pace: 1.1 }, { look: 'bat', up: 180, pace: 1.25 }, { look: 'beetle', pace: 0.9 },
            { look: 'frog', pace: 1.15 }, { look: 'bat', up: 140, pace: 1.3 }, { look: 'beetle', pace: 1.05 }, { look: 'frog' }],
        }],
      },
      {
        name: 'B the bat in the gap', x0: 2000, x1: 2900,
        wants: [{ id: 'bat', kind: 'fruitBat', x: T.bat, floor: T.floor, facing: -1, hook: { x0: T.hook[0], x1: T.hook[1], up: T.hookUp }, opens: { x: T.wall, floor: T.floor, h: T.wallH } }],
        flags: [{ x: T.flag1, floor: T.floor }],
      },
      {
        name: 'C the friends\' chimney', x0: 2900, x1: T.top.x0,
        floors: [
          { x0: T.cliff.x0, x1: T.cliff.x1, y: T.cliff.y, style: 'moss_stone' },
          { x0: T.far.x0, x1: T.far.x1, y: T.far.y, style: 'moss_stone' },
        ],
        // (the gap under the root and the well under the lit ledge: soft water, a splash and back on the ledge before it, never a heart;
        //  the lit ledge never hangs over his walk, so he jumps up to it from the far ledge's lip)
        softWater: [{ x0: T.cliff.x1, x1: T.far.x0, back: { x: T.cliff.x1 - 50, floor: T.cliff.y } }, { x0: T.well.x0, x1: T.well.x1, back: { x: T.far.x1 - 50, floor: T.far.y } }],
        dark: [{ x0: T.dark.x0, x1: T.dark.x1, floor: T.far.y }],
        friends: chimney,
      },
      {
        name: 'D against the flow', x0: T.top.x0, x1: T.width,
        floors: [{ x0: T.top.x0, x1: T.top.x1, y: T.top.y, style: 'moss_stone' }],
        flags: [{ x: T.flag2, floor: T.top.y }],
        parades: [{
          x0: T.out.x0, x1: T.out.x1, floor: T.top.y, trigger: T.out.trigger, on: 'want:bat', speed: 170, gap: 0.9, look: true, bloom: true,
          runners: [{ look: 'bat', up: 120 }, { look: 'mum' }, { look: 'pup' }, { look: 'sal' }, { look: 'ball' }, { look: 'cub' }],
        }],
        halls: [{ x: T.hall.x, y: T.top.y, w: T.hall.w, depth: T.hall.depth }],
        eyes: [{ x: T.hall.x, y: T.top.y - 120, w: 40, depth: T.hall.depth, every: 3.2 }],
      },
    ],
  };
}
