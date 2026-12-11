/**
 * THE LOOP, 3-7's pieces P1, P2 and P5 on one toy row (ENG-37A): `?fixture=loop` or `window.__play('3-86')`, DEV only; in no world's list.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. A small 3-7, laid only with the rows a level uses (direct/lay.ts),
 * every piece in the dark under Dot's light:
 *
 *   A 'the hub'          he starts on the wide floor beside the great root knot (painted, the landmark); east, the hall ends at a chasm (soft water). Over it hang dark threads, their tails far
 *                        out of reach (scenery, glinting); across it the far ledge, high: the way on is NOT from here
 *   B 'the west shaft'   west, a DARK THREAD up to a dark ledge (a flag), a second up to the roof: straight up always climbs (P1)
 *   C 'the roof, west'   a dark ledge at the roof (a flag)
 *   D 'the root'         a roof root east over the hub (each end over a roof, the west ~200 in); its KNOT, just past the west
 *                        roof's lip, lets the ROLLED ROOT down at that lip (as he catches or creeps past it), a climb from the hub
 *                        floor to the roof from then on, kept after a respawn and on a flag (P2)
 *   E 'the roof, east'   a dark ledge over the hall (a flag); at its end a dark thread he climbs DOWN to the far ledge (P1)
 *   F 'the far ledge'    across the chasm from where he turned back (a flag), and the exit: the start's far side (P5)
 *
 * Laid as a LOOP (DirectLayout.flagsMet): the flags in the order he meets them, west and roof included (P5). The rolled and hanging root
 * and the hub's root knot are the lead's painted pieces (rootArt.ts).
 * Read by loopToy.test.ts, tools/inspect/castBots.ts (--stage 3-86), tools/engine/loopshoot.mjs (the stills) and drawcheck.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const LOOP_TOY = '3-86';
/** the toy's heights (y, his feet) and where each piece stands (x): the tests and the stills read them here */
export const LOOP = {
  hub: 1600, mid: 1150, roof: 700, far: 1300, height: 1900, water: 1660,
  width: 4800, spawn: 1500, exit: 4500,
  /** the hub's floor runs to the chasm; the chasm's soft water; the far ledge (a cliff to the world's foot) from its west face */
  hall: 3000, chasm: [3000, 3350] as const, farX: 3350,
  /** the shaft: thread A from the hub floor to the mid ledge; the mid ledge; thread B from it to the west roof */
  threadA: 452, midLedge: [476, 980] as const, threadB: 900,
  /** the roofs: west, and east over the hall to the chasm */
  roofW: [924, 1400] as const, roofE: [2600, 3376] as const,
  /** the root over the hub, its ends over the two roofs (levelCheck 3b: each end at least ROPE_OVERLAP - 8 over its ledge): its west end
   *  ~200 px in over the west roof, an easy catch (ENG-37C: at a 44 px end castBots' child walked off the lip and fell the 900 px to the
   *  hub, Easy seed 7), its east end 44 over the east roof; its height over them; the let-down's line 24 px off the WEST roof's lip (the
   *  roll lies there) and the knot at roll + 16, so the root is down before any catch over the hub: a missed catch costs a climb back up
   *  the let-down root, never the whole shaft */
  root: [1200, 2644] as const, rootUp: 150, knot: 1440, letDown: 1424,
  /** the thread he climbs down, at the east roof's end, its foot on the far ledge */
  threadC: 3400,
  /** the hub's root knot (the painted landmark, backdrop.ts 'rootKnot'): its middle, under the roof root */
  knotAt: 1950,
  /** the chasm's dark threads, hung from under the east roof: scenery, their tails out of reach from the hall floor */
  hangs: [3080, 3200] as const, hangTail: 1180,
  /** the flags, in the order he meets them */
  flags: { mid: 700, roofW: 1200, roofE: 2900, far: 3600 },
} as const;

const dark = (x0: number, x1: number, floor: number, glows: Array<{ x: number; y: number; awake?: boolean }> = []) => ({ x0, x1, floor, glows });

export function loopToyLayout(_setting: Setting): DirectLayout {
  const T = LOOP;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.hub }, exit: { x: T.exit, floor: T.far }, waterY: T.water, flagsMet: true,
    beats: [
      {
        name: 'A the hub', x0: 1000, x1: T.chasm[1],
        floors: [{ x0: 0, x1: T.hall, y: T.hub, style: 'moss_stone' }],
        softWater: [{ x0: T.chasm[0], x1: T.chasm[1], back: { x: T.hall - 100, floor: T.hub } }],
        // (the hub's landmark: the painted root knot on the floor, seen from below and from the roof root over it)
        backdrops: [{ kind: 'rootKnot', x: T.knotAt, floor: T.hub }],
        threads: T.hangs.map((x) => ({ x, top: T.roof + 40, bottom: T.hangTail, look: 'dark' as const, glints: true as const })),
        lamp: { x0: 0 },
        dark: [dark(0, T.width, T.hub, [{ x: T.spawn, y: T.hub - 150, awake: true }]), dark(0, T.width, T.mid), dark(0, T.width, T.roof), dark(T.farX, T.width, T.far)],
      },
      {
        name: 'B the west shaft', x0: 0, x1: 1000,
        floors: [{ x0: T.midLedge[0], x1: T.midLedge[1], y: T.mid, thin: 40, style: 'moss_stone', glints: true }],
        threads: [
          { x: T.threadA, top: T.mid, bottom: T.hub, look: 'dark', climb: true, glints: true },
          { x: T.threadB, top: T.roof, bottom: T.mid, look: 'dark', climb: true, glints: true },
        ],
        flags: [{ x: T.flags.mid, floor: T.mid }],
      },
      {
        name: 'C the roof, west', x0: T.roofW[0], x1: T.roofW[1],
        floors: [{ x0: T.roofW[0], x1: T.roofW[1], y: T.roof, thin: 40, style: 'moss_stone', glints: true }],
        flags: [{ x: T.flags.roofW, floor: T.roof }],
      },
      {
        name: 'D the root', x0: T.roofW[1], x1: T.roofE[0],
        roots: [{ x0: T.root[0], x1: T.root[1], floor: T.roof, up: T.rootUp }],
        letDowns: [{ x: T.letDown, top: T.roof, bottom: T.hub, knot: T.knot }],
      },
      {
        name: 'E the roof, east', x0: T.roofE[0], x1: T.roofE[1],
        floors: [{ x0: T.roofE[0], x1: T.roofE[1], y: T.roof, thin: 40, style: 'moss_stone', glints: true }],
        threads: [{ x: T.threadC, top: T.roof, bottom: T.far, look: 'dark', climb: true, glints: true }],
        flags: [{ x: T.flags.roofE, floor: T.roof }],
      },
      {
        name: 'F the far ledge', x0: T.farX, x1: T.width,
        floors: [{ x0: T.farX, x1: T.width, y: T.far, style: 'moss_stone' }],
        flags: [{ x: T.flags.far, floor: T.far }],
      },
    ],
  };
}
