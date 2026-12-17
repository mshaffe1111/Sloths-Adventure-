/**
 * A FAR VIEW on one toy row (ENG-48C; 4-8's end in World 4's mix: "Her spire. That's where we're going, isn't it?"): `window.__play('4-66')`,
 * DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 * A short top ledge, the gap past its lip with a mist band in it, and across the gap her spire (pieces/viewPiece.ts, w4-48#spire-far), its
 * foot in the mist. Read by viewRow.test.ts and the stills.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const VIEW_TOY = '4-66';
/** the ledge (its top y and its lip's x), the mist band's top, the world's size, and the view: its foot's middle and its scale */
export const VIEW_ROW = { ledge: 620, lip: 1300, mist: 700, width: 2600, height: 1200, view: { x: 1550, y: 1230, scale: 0.62 } } as const;

export function viewToyLayout(_setting: Setting): DirectLayout {
  const T = VIEW_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: 160, floor: T.ledge }, exit: { x: T.lip - 200, floor: T.ledge },
    beats: [{
      name: 'A the top ledge, the gap, her spire', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.lip, y: T.ledge, style: 'moss_stone' }],
      mist: { x0: T.lip, x1: T.width, top: T.mist },
      views: [{ art: 'w4-48#spire-far', ...T.view }],
    }],
  };
}
