/**
 * The glowworm SKY's lay (glowSky.ts, gen2/dark.ts skyLip; 3-1.md beat 9): a brick names its lip with skyLip(piece) and its glow dark
 * carries the sky over that lip, whichever socket fills first, and still after a later brick's dark is laid over the union (R-165.603).
 * A dark with no lip named has no sky. No stage, seed or x: a toy sink.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DARK_EMIT, DARK_SKY_PROP, DARK_SKY_PROPS, skyLip } from './dark.ts';
import { SKY } from '../glowSky.ts';
import type { Platform } from '../types.ts';
import type { Zone } from '../zones.ts';
import type { StageSink } from './types.ts';

const plat = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 40 }) as Platform;
const sink = (platforms: Platform[]) => ({ platforms, zones: [] as Zone[], extras: {}, enemies: [], collectibles: [], proto: {} }) as unknown as StageSink;
const at = (x: number, y: number) => ({ x, y }) as never;
const stairs = () => [plat(1000, 1000, 160), plat(1180, 1200, 180), plat(1380, 1150, 150), plat(1550, 1420, 210)];

test('the sky\'s socket: the lip prop, kept on Easy, on the named piece', () => {
  const s = skyLip('c');
  assert.equal(s.on, 'c');
  assert.deepEqual(s.allow, [DARK_SKY_PROP]);
  assert.equal(s.easy, 'keep');
  assert.equal(DARK_SKY_PROPS[0].id, DARK_SKY_PROP);
});

for (const order of ['ends first', 'lip first'] as const) {
  test(`a lip named in a glow dark gives that dark its sky over the lip (${order})`, () => {
    const out = sink(stairs());
    const lip = () => DARK_EMIT[DARK_SKY_PROP](at(1455, 1150), undefined as never, out);
    if (order === 'lip first') lip();
    DARK_EMIT.darkFrom(at(1000, 1000), undefined as never, out);
    DARK_EMIT.darkToGlow(at(1760, 1420), undefined as never, out);
    if (order === 'ends first') lip();
    const z = out.zones.find((q) => q.kind === 'dark')!;
    assert.ok(z.sky, 'the dark has a sky');
    assert.deepEqual(z.sky!.lip, { x0: 1380, x1: 1530, y: 1150 }, 'its lip is the named piece, his feet on its top');
    assert.deepEqual([z.sky!.x0, z.sky!.x1, z.sky!.top, z.sky!.bottom], [z.x0, z.x1, 1150 - SKY.above, 1150 + SKY.below], 'its box: the dark\'s width, the roof over the lip down to the floor');
  });
}

test('a later brick laid over the union keeps the sky (one dark, one sky); a dark with no lip named has none', () => {
  const ps = [...stairs(), plat(1800, 1500, 200), plat(2050, 1700, 200)];
  const out = sink(ps);
  DARK_EMIT.darkFrom(at(1000, 1000), undefined as never, out);
  DARK_EMIT.darkToGlow(at(1760, 1420), undefined as never, out);
  DARK_EMIT[DARK_SKY_PROP](at(1455, 1150), undefined as never, out);
  DARK_EMIT.darkFrom(at(1760, 1420), undefined as never, out);
  DARK_EMIT.darkToGlow(at(2250, 1700), undefined as never, out);
  const darks = out.zones.filter((q) => q.kind === 'dark');
  assert.equal(darks.length, 1, 'one dark over the union');
  assert.ok(darks[0].sky, 'still has its sky');
  assert.equal(darks[0].sky!.x1, darks[0].x1, 'over the whole union');
  const bare = sink(stairs());
  DARK_EMIT.darkFrom(at(1000, 1000), undefined as never, bare);
  DARK_EMIT.darkToGlow(at(1760, 1420), undefined as never, bare);
  assert.equal(bare.zones[0].sky, undefined, 'no lip, no sky');
});
