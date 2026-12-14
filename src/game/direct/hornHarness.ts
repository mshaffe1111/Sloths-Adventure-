/**
 * THE HORN FAR ABOVE on one toy row (ENG-41A P4; pieces/hornPiece.ts, direct/lay.ts Beat.horns): `window.__play('4-83')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's). A flat ledge;
 * as he passes the horn's x it sounds far above, once; a flag past it (a respawn there never sounds it again).
 * Read by hornRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const HORN_TOY = '4-83';
export const HORN_ROW = { floor: 700, width: 2400, spawn: 160, horn: 1200, flag: 1600, exit: 2200 } as const;

export function hornToyLayout(_setting: Setting): DirectLayout {
  const T = HORN_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [{
      name: 'A the ledge under the horn', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }],
      horns: [{ x: T.horn }],
      flags: [{ x: T.flag, floor: T.floor }],
    }],
  };
}
