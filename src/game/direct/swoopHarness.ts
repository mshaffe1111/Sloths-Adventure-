/**
 * LET GO TO FALL, HOLD TO FLY, a gray toy (World 8's own night behind it) (8-6; ENG-SWIM; swoop.ts, pieces/swoopPiece.ts, direct/lay.ts Beat.swoop): `window.__play('8-60')` or `?fixture=swoop`; in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. THE FLYING ALONE: three waves of empty treetops, nothing to collect, nobody to wake.
 *   'three'  three waves: one a little lower, one level, one higher        'on'  the same three over and over, 8-61
 */
import type { DirectLayout, Setting } from './lay.ts';
import { crestsOf, type SwoopRow } from '../swoop.ts';

export const SWOOP_TOY = '8-60', SWOOP_ON_TOY = '8-61';
export const SWOOP_WORDS = { name: 'Glide by Moonlight', description: 'Let go to fall. Hold to fly.' } as const;
const Y = 900, X = 420;
/** no two alike: on three the same one steady beat fits them all, and nobody has to look */
const THREE = [{ w: 640, deep: 560, up: -40 }, { w: 560, deep: 500, up: 10 }, { w: 680, deep: 620, up: 30 }] as const;
export const swoopRow = (what: 'three' | 'on' = 'three'): SwoopRow => ({ x: X, y: Y, waves: what === 'three' ? THREE : Array.from({ length: 7 }, () => THREE).flat() });
export function swoopToyLayout(_s: Setting, what: 'three' | 'on' = 'three'): DirectLayout {
  const row = swoopRow(what), c = crestsOf(row), end = c[c.length - 1], width = end.x + 900;
  return {
    width, height: Y + 1500, spawn: { x: X - 30, floor: Y }, exit: { x: end.x + 420, floor: end.y },
    beats: [{ name: 'the flying alone', x0: 0, x1: width, floors: [{ x0: 0, x1: X + 20, y: Y, style: 'moss_stone' }, { x0: end.x - 40, x1: width, y: end.y, style: 'moss_stone' }], swoop: row }],
  };
}
