/**
 * THE FERRY, its three rounds, each alone, a gray toy (2-10, Crocus Rex; reference/design/v2/bosses-1-2.md; DIRECT-64; ferry.ts, pieces/ferryPiece.ts, direct/lay.ts Beat.ferry): `?fixture=ferry`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. A bank, his tail on it like a ramp, his back, his teeth; and water.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { FERRY, type FerryRound, type FerryRow } from '../ferry.ts';

export const FERRY_TOY = '2-70';
export const FERRY_WORDS = { name: 'The Ferry', description: 'He cannot bite his own back.' } as const;
const GROUND = 1200, X = 1120;
export const FERRY_LAID: FerryRow = { x: X, y: GROUND - 40, bank: GROUND, water: GROUND + 60, round: 1 };
/** rounds two and three are out on the river: no bank, the tail in the water. Over the tail end of round two a liana */
const RIVER = { x: 2600, y: GROUND - 40, bank: GROUND + 22, water: GROUND + 60 }, VINE = { s: -120, up: 225 };
export const FERRY_ROWS: Readonly<Record<FerryRound, FerryRow>> = { 1: FERRY_LAID, 2: { ...RIVER, round: 2, vine: VINE }, 3: { ...RIVER, round: 3 } };
export function ferryLayout(round: FerryRound = 1): DirectLayout {
  const row = FERRY_ROWS[round], width = row.x + 900; return {
    width, height: GROUND + 500, spawn: { x: 380, floor: GROUND }, exit: { x: 200, floor: GROUND }, endsSelf: true, gray: true,
    beats: [{ name: 'his back', x0: 0, x1: width, floors: [{ x0: 0, x1: X + FERRY.bank, y: GROUND, style: 'moss_stone' }], ferry: row, ...(row.vine ? { lianas: [{ x: row.x + row.vine.s, top: row.y - row.vine.up - 330, bottom: row.y - row.vine.up, free: true }] } : {}) }],
  };
}
export const ferryToyLayout = (_s: Setting): DirectLayout => ferryLayout();
