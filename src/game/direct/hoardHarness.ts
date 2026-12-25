/**
 * 9-9's BASE IN GRAY: A THING IN EACH HAND (World 9; w9-picks.md; ENG-W5D): `window.__play('9-89')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 * Two rooms, one over the other, and three things. Above: the lid, the stick, and the way out, which wants the lid and the sock. Below: the sock, behind a door that wants the stick and the lid.
 * So two go down, and one of them has to come out of its shape again. Every order can be undone.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const HOARD_TOY = '9-89';
const style = 'moss_stone' as const, X0 = 400, X1 = 900, F = 700, LOW = 980;
export const H99 = { up: F, low: LOW, vine: 846, start: 700 } as const;
/** where the vine, the two floors and the way out are, for the hands (tools/testlink/w99hand.mjs) */
export const HOARD_WAY = { vine: H99.vine, up: F, low: LOW, out: 420 } as const;
export function hoardLayout(_s: Setting): DirectLayout {
  const top = F - 220, solid = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0, x1, y, style, thin });
  return {
    width: 1300, height: LOW + 220, spawn: { x: H99.start, floor: F }, exit: { x: 438, floor: F }, gray: true, room: { x0: X0, x1: X1 },
    beats: [{
      name: 'two hands', x0: 0, x1: 1300,
      climbs: [{ x: H99.vine, top: F, bottom: LOW }],
      floors: [
        { x0: 0, x1: 1300, y: LOW, style }, solid(0, X0, top, LOW - top), solid(X1, 1300, top, LOW - top), solid(0, 1300, top - 40, 40),
        // (loose boards over the shaft: they hold him, and nothing he puts down)
        { x0: X0, x1: 800, y: F, style, thin: 24, roof: true }, solid(800, X1, F, 12),
        solid(X0, 500, top, 90),
      ],
      hoard: {
        things: [{ kind: 'lid', x: 630, floor: F }, { kind: 'stick', x: 762, floor: F }, { kind: 'sock', x: 440, floor: LOW }],
        shapes: [{ kind: 'sock', x: 530, floor: F }, { kind: 'lid', x: 590, floor: F }, { kind: 'stick', x: 580, floor: LOW }, { kind: 'lid', x: 640, floor: LOW }],
        doors: [{ x: 484, top: top + 90, floor: F, by: [0, 1] }, { x: 520, top: F + 24, floor: LOW, by: [2, 3] }],
        sees: { x0: X0 - 10, y0: F - 150, x1: X1 + 10, y1: LOW + 30 },
        cracks: [{ x0: 720, x1: 748, floor: LOW }],
      },
    }],
  };
}
