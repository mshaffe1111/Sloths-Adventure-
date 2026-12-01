/**
 * R-165.648 (KIT-W3a-ag 11-30): the dark judge shares the tower's wall line. darkRims read a rim at every standable end in the dark box
 * with no read of the stage's sides or of wood he walks into: an end the engine's walls hold him at (within offEnd's hang of the
 * [20, W - 20] line, tower.ts offEnd: he stands at the wall, no end) and an end under an overhanging ledge whose body fills his
 * (tower.ts walledEnd: he walks into its side and stands there) were each judged a rim, landing over a thousand px down under a
 * sleeping light no stop wakes (dark.ts darkGaps), and 3-1's R1 lost Easy 2. SHAPE toys each way: the wall end and the walled end are no
 * rims on the laid stage (its config's levelWidth read); the real open end beside each is still a rim, with its landing and its light.
 * Planted: the same toy judged WITHOUT the stage's walls (the lay's own pass, no config) still reads the wall end as a rim, so the read
 * is the walls' and nothing else's.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Platform } from '../types.ts';
import type { Zone } from '../zones.ts';
import { darkGaps, darkLandings, darkRims, runOffRims } from './dark.ts';

const W = 1280;
const piece = (id: number, x0: number, x1: number, y: number, height = 40): Platform => ({ id, x: x0, y, width: x1 - x0, height, type: 'solid' });
/** a glowworm dark over the whole tower: one sleeping light over the floor under the right wall, one under the left */
const zone = (): Zone => ({ kind: 'dark', x0: 0, x1: W, top: 0, bottom: 2600, baseY: 2600, dir: 1, period: 0, warn: 0, active: 0, offset: 0, force: 0,
  lights: [{ x: 1151, y: 2310, r: 190, sleep: true, id: 1 }, { x: 161, y: 2310, r: 190, sleep: true, id: 2 }] } as Zone);
/** the toy: a storey 914-1256 (its right end 4 px in from the right wall line), a ledge 24-196 (4 px in from the left one) 77 px over a
 *  storey 196-383 whose left end lies under it, and the floor 1205 px down */
function toy() {
  const storey = piece(1, 914, 1256, 1000), ledge = piece(2, 24, 196, 1193), under = piece(3, 196, 383, 1270), floor = piece(4, 0, W, 2400);
  return { platforms: [storey, ledge, under, floor], storey, ledge, under, floor };
}
const has = (rims: ReturnType<typeof darkRims>, p: Platform, dir: -1 | 1) => rims.find((r) => r.piece === p && r.dir === dir);

test('R-165.648: an end the walls hold him at is no rim on the laid stage (right storey end 4 px in, left ledge end 4 px in); the open end beside it is still a rim, with its landing', () => {
  const t = toy();
  const rims = darkRims({ platforms: t.platforms, zones: [zone()], config: { levelWidth: W } });
  assert.equal(has(rims, t.storey, 1), undefined, 'the storey end by the right wall is no rim');
  assert.equal(has(rims, t.ledge, -1), undefined, 'the ledge end by the left wall is no rim');
  const open = has(rims, t.storey, -1);
  assert.ok(open, 'the storey\'s open end (x 914) is still a rim');
  assert.equal(open.onto, t.floor, 'its landing is the floor under it');
  assert.ok(open.land.y === 2400 && open.drop, 'a drop to the floor');
});

test('R-165.648: an end under an overhanging ledge whose body fills his walks into its side: no rim; the far end of the same piece is still a rim', () => {
  const t = toy();
  const rims = darkRims({ platforms: t.platforms, zones: [zone()], config: { levelWidth: W } });
  assert.equal(has(rims, t.under, -1), undefined, 'the end 77 px under the ledge is no rim');
  assert.ok(has(rims, t.under, 1), 'its open right end (x 383) is still a rim');
});

test('R-165.648 planted: judged without the stage\'s walls (the lay\'s own pass), the same toy reads both ends as rims; with them, darkGaps no longer names the wall end or the walled end', () => {
  const t = toy();
  const bare = darkRims({ platforms: t.platforms, zones: [zone()] });
  assert.ok(has(bare, t.storey, 1) && has(bare, t.under, -1), 'the lay\'s own pass is unchanged: both ends still rims there');
  const named = darkGaps({ platforms: t.platforms, zones: [zone()], config: { levelWidth: W } }, 'easy');
  assert.ok(!named.some((m) => /rim at x 1256, y 1000/.test(m)), `the wall end is not named: ${named.join(' | ')}`);
  assert.ok(!named.some((m) => /rim at x 196, y 1270/.test(m)), `the walled end is not named: ${named.join(' | ')}`);
});

test('R-165.648: an end the walls hold is no step-off either: darkLandings judges no step off a walled end (it was named "the rim he left outside the dark", 3-1 x16 on the darkRims-only read)', () => {
  // (U's left end lies under a ledge 100 px over it whose body fills his: he walks into its side; a step off there would land 12 px
  //  from N's dark rim, its light asleep far under it)
  const U = piece(11, 1047, 1239, 1000), lid = piece(12, 900, 1047, 900, 80), N = piece(13, 826, 1035, 1200), floor = piece(14, 0, W, 2400);
  const z = { ...zone(), lights: [{ x: 1089, y: 2310, r: 190, sleep: true, id: 7 }] } as Zone;
  const platforms = [U, lid, N, floor];
  const named = darkLandings({ platforms, zones: [z], config: { levelWidth: W } }, 'normal');
  assert.ok(!named.some((m) => /left end of 1047-1239/.test(m)), `no step off the walled end is judged: ${named.join(' | ')}`);
  const runs = runOffRims({ platforms, zones: [z], config: { levelWidth: W } }, 'normal');
  assert.ok(!runs.some((r) => r.piece === U && r.dir === -1), 'nor a run off it');
});
