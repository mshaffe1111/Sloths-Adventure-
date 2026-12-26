/** NOTHING OF THE BACKDROP IS DRAWN UNDER SOLID WATER (protoArt.ts coverLow, openWaterPiece.ts covers; ENG-LIGHT 12-23): only where soil and water hide all of the view, side to side. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coverLow, type WaterCover } from './protoArt.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { Setting } from './direct/lay.ts';
import { SWIM_TOYS, TWO_WATERS_TOY } from './direct/swimHarness.ts';
import type { OpenWaterRow } from './openWater.ts';
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { bodyPast } from './openWaterArt.ts';
import { setSkyHour } from './skyHours.ts';

const lay = (id: string) => SWIM_TOYS.find(([t]) => t === id)![1];
function onToy<T>(id: string, fn: () => T, layout: (s: Setting) => DirectLayout = lay(id)): T {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), fn); } finally { delete DIRECT_LEVELS[id]; }
}
const none = () => false;
const water = (o: Partial<WaterCover> = {}): WaterCover => ({ x0: 330, x1: 870, top: 602, foot: Infinity, ...o });
/** two banks, 0..400 and 800..1200, their soil solid from y 540; the water between them runs on under both */
const banks = [0, 400, 540, 800, 1200, 540];

test('between two banks their soil and the water hide all: down to the lower of the two tops', () => {
  assert.equal(coverLow(banks, 2, none, [water()], 200, 1000, 1400), 602);
  assert.equal(coverLow(banks, 2, none, [water({ top: 500 })], 200, 1000, 1400), 540, 'the banks\' soil is the lower');
  assert.equal(coverLow(banks, 2, none, [], 200, 1000, 1400), Infinity, 'no water: the gap is open');
});

test('nothing is left out where a place in the view is open: a water that ends short of a bank, a broken bank, a view past the last one', () => {
  assert.equal(coverLow(banks, 2, none, [water({ x1: 780 })], 200, 1000, 1400), Infinity);
  assert.equal(coverLow(banks, 2, (i) => i === 1, [water()], 200, 1000, 1400), Infinity);
  assert.equal(coverLow(banks, 2, none, [water()], 200, 1300, 1400), Infinity);
});

test('a water whose picture ends over the view\'s foot counts only with a bed of soil under it', () => {
  assert.equal(coverLow(banks, 2, none, [water({ foot: 900 })], 200, 1000, 1400), Infinity);
  assert.equal(coverLow([...banks, 330, 870, 880], 3, none, [water({ foot: 900 })], 200, 1000, 1400), 602, 'soil from 880: no gap between the two');
  assert.equal(coverLow([...banks, 330, 870, 920], 3, none, [water({ foot: 900 })], 200, 1000, 1400), 920, 'a gap of 20 px: hidden only from the bed down');
});

test('in play each solid water says so, from bank to bank: clear, gray, and gray that lights open, whose gray, lit water and murk are solid together', () => {
  onToy(TWO_WATERS_TOY, () => {
  const e = new RealPlay(TWO_WATERS_TOY, 1).e as unknown as { openW: OpenWaterPiece; pieceHost: PieceHost; camera: { x: number; y: number } }, w = e.openW as unknown as { rows: OpenWaterRow[]; swims: boolean[]; covers(h: PieceHost, out: WaterCover[]): void }, seen: WaterCover[] = [];
  assert.ok(w.rows.length > 1);
  w.rows.forEach((r, i) => {
    e.camera.x = r.x0 - 60; e.camera.y = r.y - 200;
    const out: WaterCover[] = [];
    w.covers(e.pieceHost, out);
    const mine = out.find((q) => q.top === r.y + 2 && q.x0 <= r.x0 && q.x1 >= r.x1);
    assert.ok(mine, `${r.kind} at ${r.x0}${w.swims[i] ? ', lit' : ''}`);
    seen.push(mine);
  });
  assert.ok(seen.length > 0);
  });
});

test('in an hour of its own the water runs on under its bank to past the deepest face (no slit, or all of the backdrop is drawn for it); every other stage as ever', () => {
  assert.equal(bodyPast({}), 70);
  setSkyHour('w6copper');
  try { assert.equal(bodyPast({}), 84); assert.equal(bodyPast({ trough: true }), 14); } finally { setSkyHour(null); }
});
