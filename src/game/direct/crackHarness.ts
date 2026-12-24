/**
 * 7-1's TWO HARDEST BEATS IN GRAY on one toy row (ENG-STEPFOOT; DIRECT-62's plan, reference/design/v2/w7-1-plan.md): `window.__play('7-86')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts). World 7's own config, flat gray; no words, no fall, nothing that hurts.
 *
 *   8 'the gate nobody reaches'   a face on the floor, its gate seven ledges up and 500 on. Asked with his own foot he is always late (crackHand.ts fastEight). A cracked tile hangs
 *                                 over the face, off the way up: stepped on and BACK it falls on the face, and the gate stays open
 *   9 'the hard place'            one room, 620 wide and 640 tall, whole in view: four tiles, two rises of 250, two faces, two gates (room.mjs has the states). The way:
 *                                 T1 ON, T2 BACK, over its hole and through A, T4 BACK, back, T3 ON, out through B, on the left. Below, the way leads round to the flag,
 *                                 where every tile is whole again
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { FaceRow } from '../faceStone.ts';
import type { CrackRow } from '../crackTile.ts';

export const CRACK_TOY = '7-86';
/** beat 8: a step is 112 up, so two at once (224) are over what he gets up on either setting (194, Easy 214): at 92 a quick thumb on Easy took them two at a time and
 *  was at the gate 2.2 s before it shut. A plain hop is 98: each ledge is a double jump. The floor, the ledges' step up, the face, the tile over it, the way along and its gate */
export const EIGHT = {
  floor: 1780, spawn: 90, flag: 160, step: 112, w: 128,
  face: 610, tile: { x0: 545, x1: 675, up: 336 },
  /** the seven ledges' left ends, from the floor up: up the left side, the third one's right end by the tile */
  ledges: [336, 190, 417, 336, 110, 336, 390],
  /** the gate's line goes up here, between the ledges, in view all the way: he sees its light go out as he climbs */
  line: 327,
  /** the way along at the seventh's height, and its gate */
  way: { x0: 390, x1: 1250 }, gate: 1018, tall: 200, exit: 1160,
} as const;

/** beat 9, px from the room's left and up from the flag's floor */
export const NINE = {
  x: 1700, w: 620, tall: 640, wall: [282, 300], mid: 250, high: 500,
  T1: [180, 280, 125], T2: [340, 457, 250], T3: [180, 280, 375], T4: [500, 600, 250],
  A: { x: 470, w: 26, tall: 200, face: 398 }, B: { x: 110, w: 26, tall: 140, face: 550 }, faceW: 130, flag: 24, exit: 40,
  /** the way round: down past the room's right end, back under it, and up into the road */
  under: { end: 760, wall: 900, deep: 330, ledges: [[-250, 250], [-130, 170], [-250, 85]], w: 120, left: -290 },
} as const;
const NX = (x: number) => NINE.x + x;

const plain = (x0: number, x1: number, y: number, thin = 24): Floor => ({ x0, x1, y, style: 'moss_stone', thin });

/** the toy from beat 9's flag */
export const crackRoomLayout = (s: Setting): DirectLayout => ({ ...crackToyLayout(s), spawn: { x: NINE.x + NINE.flag + 20, floor: EIGHT.floor - 7 * EIGHT.step } });

export function crackToyLayout(_s: Setting): DirectLayout {
  const E = EIGHT, N = NINE, F = E.floor, up = (k: number) => F - E.step * k, top = up(7), foot = F + 58, Y = (u: number) => top - u;
  const faces8: FaceRow[] = [{
    x: E.face, floor: F, rise: E.tall - 26, id: '8', answer: { x: E.gate, floor: top, gate: E.tall },
    // (back under the floor, up beside the ledges, along under the gate's road, and up to its foot)
    groove: [{ x: E.face - 60, y: foot }, { x: E.line, y: foot }, { x: E.line, y: top + 44 }, { x: E.gate, y: top + 44 }, { x: E.gate, y: top + 4 }],
  }];
  const cracks8: CrackRow[] = [{ x0: E.tile.x0, x1: E.tile.x1, y: F - E.tile.up, lands: F, home: { x: E.flag, y: F } }];
  const face = (g: typeof N.A | typeof N.B, id: string, at: number, groove: Array<[number, number]>): FaceRow => ({
    x: NX(g.face), floor: top, w: N.faceW, rise: g.tall - 26, id, answer: { x: NX(g.x), floor: Y(at), w: g.w, gate: g.tall }, groove: groove.map(([x, u]) => ({ x: NX(x), y: Y(u) })),
  });
  const home = { x: NX(N.flag), y: top };
  const tile = ([x0, x1, u]: readonly [number, number, number], ledge?: 'left' | 'right'): CrackRow => ({ x0: NX(x0), x1: NX(x1), y: Y(u), lands: top, home, ...(ledge ? { ledge } : {}) });
  const slab = (x0: number, x1: number, u: number, thin = 24): Floor => plain(NX(x0), NX(x1), Y(u), thin), U = N.under;
  return {
    width: NX(U.wall + 200), height: F + 160, spawn: { x: E.spawn, floor: F }, exit: { x: NX(N.exit), floor: Y(N.high) }, gray: true,
    beats: [{
      name: '8 the gate nobody reaches', x0: 0, x1: 1380,
      floors: [
        { x0: 0, x1: NX(U.wall + 200), y: F, style: 'moss_stone' },
        ...E.ledges.slice(0, 6).map((x, k) => plain(x, x + E.w, up(k + 1))),
        plain(E.way.x0, NX(0), top),
        // (over the gate, plain stone to the roof: no way over it; flush with it: faceFaults)
        { x0: E.gate - 18, x1: E.gate + 18, y: top - E.tall - 400, style: 'moss_stone', thin: 400 },
      ],
      faces: faces8, cracks: cracks8, flags: [{ x: E.flag, floor: F }],
    }, {
      name: '9 the hard place', x0: 1380, x1: NX(U.wall + 60),
      floors: [
        slab(0, N.wall[1], 0, 100), slab(N.wall[1], U.end, 0, 100),
        slab(N.wall[0], N.wall[1], N.mid, N.mid),
        slab(280, N.T2[0], N.mid), slab(N.T2[1], N.T4[0], N.mid), slab(N.T4[1], N.w, N.mid),
        slab(0, N.T3[0], N.high),
        // (its right side, open at the foot: the way round; the stone over gate A; its roof, stone from below)
        slab(N.w, N.w + 24, N.tall, N.tall - 130), slab(N.A.x - N.A.w / 2, N.A.x + N.A.w / 2, N.tall, N.tall - N.mid - N.A.tall),
        { ...slab(-20, N.w + 24, N.tall + 90, 90), roof: true },
        // (round to the flag)
        slab(U.left, U.wall + 60, -U.deep, 60), slab(U.wall, U.wall + 60, 130, 130 + U.deep), slab(U.left - 30, U.left, -30, U.deep + 30),
        ...U.ledges.map(([x, d]) => slab(x, x + U.w, -d)),
      ],
      faces: [
        face(N.A, 'A', N.mid, [[N.A.x, -58], [N.A.x, N.mid - 4]]),
        face(N.B, 'B', N.high, [[N.B.face + 65, -58], [N.w + 12, -58], [N.w + 12, N.tall - 30], [N.B.x, N.tall - 30], [N.B.x, N.tall - 34]]),
      ],
      cracks: [tile(N.T1), tile(N.T2), tile(N.T3), tile(N.T4)],
      flags: [{ x: NX(N.flag), floor: top }], whole: { x0: NX(0), x1: NX(N.w), y0: Y(N.tall), y1: Y(-30) },
    }],
  } as DirectLayout;
}

/** THE LOOSE ROAD (7-1 beat R; the lead's "the tiles go behind him in a wave, and he hears it"): `window.__play('7-46')`. Ten tiles side by side over a gully, the first one's fall sets off the rest;
 *  the gully leads back to the flag */
export const WAVE_CRACK_TOY = '7-46';
export const WAVE = { floor: 900, flag: 160, road: 480, tile: 120, count: 10, deep: 180, ledge: 95, exit: 2300, width: 2460, /** px/s: how fast it comes */ pace: { normal: 320, easy: 300 } } as const;
export function crackWaveLayout(_s: Setting): DirectLayout {
  const W = WAVE, F = W.floor, on = W.road + W.tile * W.count, late = (k: number, v: number) => Math.round((k * W.tile * 1000) / v) / 1000;
  return {
    width: W.width, height: F + W.deep + 200, spawn: { x: 90, floor: F }, exit: { x: W.exit, floor: F }, gray: true,
    beats: [{
      name: 'the loose road', x0: 0, x1: W.width, flags: [{ x: W.flag, floor: F }],
      floors: [plain(0, W.road, F), plain(0, on, F + W.deep, 40), plain(0, W.road - 250, F + W.ledge), plain(on, W.width, F, W.deep + 40)],
      cracks: Array.from({ length: W.count }, (_, k): CrackRow => ({
        x0: W.road + W.tile * k, x1: W.road + W.tile * (k + 1), y: F, lands: F + W.deep, home: { x: W.flag, y: F }, ...(k ? { wave: { of: W.road, after: { normal: late(k, W.pace.normal), easy: late(k, W.pace.easy) } } } : {}),
      })),
    }],
  };
}
