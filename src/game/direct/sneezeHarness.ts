/**
 * THE NOSE THAT SNEEZES, three of them one over another (ENG-W6LEAF; sneeze.ts, pieces/sneezePiece.ts, direct/lay.ts Beat.noses): `window.__play('7-90')` or
 * `?fixture=sneeze`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Drawn gray. DIRECT-52's three storeys
 * (DIRECT-72/water/index.html), in one shaft 420 wide: the storey's height, how far over its floor the sneeze takes him, the nose's middle; the nose 70 over
 * each floor. The two that stand off the middle have a smaller face. In the third a plain ledge at 430 catches him, over a storey of 677.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { NoseRow } from '../sneeze.ts';

export const SNEEZE_TOY = '7-90';
export const SNEEZE_ROW = { left: 240, wide: 420, over: 70, storeys: [{ h: 420, up: 490, x: 210 }, { h: 600, up: 670, x: 290, small: 0.72 }, { h: 677, up: 530, x: 260, small: 0.72, ledges: [[300, 430], [170, 512], [300, 595]] }] } as const;
/** the floors, lowest first (the last is the top), and the noses */
export function sneezePlaces(): { floors: number[]; noses: NoseRow[]; ledges: Array<{ x: number; y: number }> } {
  const T = SNEEZE_ROW, floors: number[] = [T.storeys.reduce((a, s) => a + s.h, 0) + 420], noses: NoseRow[] = [], ledges: Array<{ x: number; y: number }> = [];
  for (const s of T.storeys) {
    const y = floors[floors.length - 1];
    noses.push({ x: T.left + s.x, y: y - T.over, rise: s.up - T.over, ...('small' in s ? { small: s.small } : {}) });
    if ('ledges' in s) for (const [x, h] of s.ledges) ledges.push({ x: T.left + x, y: y - h });
    floors.push(y - s.h);
  }
  return { floors, noses, ledges };
}
export function sneezeToyLayout(_s: Setting): DirectLayout {
  const T = SNEEZE_ROW, P = sneezePlaces(), right = T.left + T.wide, base = P.floors[0], top = P.floors[P.floors.length - 1], width = right + 460;
  return {
    width, height: base + 200, spawn: { x: T.left + 60, floor: base }, exit: { x: right + 300, floor: top }, gray: true,
    beats: [{
      name: 'three noses', x0: 0, x1: width,
      floors: [
        { x0: 0, x1: T.left, y: top - 300, style: 'moss_stone' }, { x0: T.left, x1: right, y: base, style: 'moss_stone' }, { x0: right, x1: width, y: top, style: 'moss_stone' },
        ...P.floors.slice(1).map((y): Floor => ({ x0: T.left, x1: right, y, style: 'moss_stone', thin: 30 })), ...P.ledges.map((q): Floor => ({ x0: q.x - 42, x1: q.x + 42, y: q.y, style: 'moss_stone', thin: 22 })),
      ],
      noses: P.noses,
    }],
  };
}
