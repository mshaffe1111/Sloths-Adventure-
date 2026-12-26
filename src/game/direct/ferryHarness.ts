/**
 * THE FERRY, round one alone, a gray toy (2-10, Crocus Rex; reference/design/v2/bosses-1-2.md; DIRECT-64; ferry.ts, pieces/ferryPiece.ts, direct/lay.ts Beat.ferry): `?fixture=ferry`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. A bank, his tail on it like a ramp, his back, his teeth; and water.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { FERRY, type FerryRow } from '../ferry.ts';

export const FERRY_TOY = '2-70';
export const FERRY_WORDS = { name: 'The Ferry', description: 'He cannot bite his own back.' } as const;
const GROUND = 1200, X = 1120;
export const FERRY_LAID: FerryRow = { x: X, y: GROUND - 40, bank: GROUND, water: GROUND + 60 };
export const ferryLayout = (): DirectLayout => ({
  width: 2000, height: GROUND + 500, spawn: { x: 380, floor: GROUND }, exit: { x: 200, floor: GROUND }, endsSelf: true, gray: true,
  beats: [{ name: 'his back', x0: 0, x1: 2000, floors: [{ x0: 0, x1: X + FERRY.bank, y: GROUND, style: 'moss_stone' }], ferry: FERRY_LAID }],
});
export const ferryToyLayout = (_s: Setting): DirectLayout => ferryLayout();
