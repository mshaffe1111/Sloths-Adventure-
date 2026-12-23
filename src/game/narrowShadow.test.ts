/**
 * HIS SHADOW ON A NARROW TOP (the lead, 12-22, from DIRECT-51's close-ups: on a rocking cup it was a grey disc twice the cup's width, hanging in
 * the air). In World 5 the shadow on anything narrower than itself keeps to that top; on the ground it is drawn whole, as ever; every other
 * world's drawing is untouched. Held on every narrow stand of World 5's hand-made levels.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { drawGroundShadow, rigFor, topRun } from './polish.ts';
import { drawFootDisc } from './heroSprite.ts';
import { lookFor } from './scenery.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { RealPlay } from './realPlay.ts';
import type { Platform } from './types.ts';

type Disc = { x0: number; x1: number };
/** the discs a shadow draws, each its widest extent in the world */
function discs(platforms: readonly Platform[], x: number, y: number, fit: boolean): Disc[] {
  const out: Disc[] = [];
  let tx = 0;
  const grad = { addColorStop() {} };
  const ctx = { save() {}, restore() {}, translate(q: number) { tx = q; }, scale() {}, createRadialGradient: () => grad, beginPath() {}, fill() {}, fillStyle: '', arc(_x: number, _y: number, r: number) { out.push({ x0: tx - r, x1: tx + r }); } };
  drawGroundShadow(ctx as unknown as CanvasRenderingContext2D, rigFor(lookFor(5), 5, 1), platforms, x, y, 31.5, 1, fit);
  return out;
}
/** the flat disc the shipped page draws (heroSprite.ts), in the world */
function foot(platforms: readonly Platform[], x: number, y: number, fit = true): Disc[] {
  const out: Disc[] = [];
  const ctx = { beginPath() {}, fill() {}, fillStyle: '', ellipse(cx: number, _y: number, rx: number) { out.push({ x0: x + cx - rx, x1: x + cx + rx }); } };
  drawFootDisc(ctx as unknown as CanvasRenderingContext2D, { x, grounded: true, shadowRun: fit ? topRun(platforms, x, y) : undefined }, 27);
  return out;
}
const block = (x: number, width: number, y = 500) => ({ id: x, x, y, width, height: 60, type: 'solid' }) as unknown as Platform;

test('on a cup it keeps to the cup; on the ground, and on blocks laid flush, it is whole; off the edge of a cup it is gone', () => {
  const cup = [block(100, 40)];
  for (const x of [98, 105, 120, 135, 142]) for (const d of discs(cup, x, 500, true)) assert.ok(d.x0 >= 100 && d.x1 <= 140, `at ${x}: ${d.x0}..${d.x1}`);
  for (const x of [98, 105, 120, 135, 142]) for (const d of foot(cup, x, 500)) assert.ok(d.x0 >= 100 && d.x1 <= 140, `the disc at ${x}: ${d.x0}..${d.x1}`);
  assert.equal(discs(cup, 120, 500, true).length, 1);
  assert.deepEqual([foot(cup, 120, 500), foot([block(0, 900)], 400, 500)], [[{ x0: 104, x1: 136 }], [{ x0: 373, x1: 427 }]]);
  assert.equal(discs([block(0, 900)], 400, 500, true).length, 2, 'the cast shadow and the contact');
  assert.deepEqual(discs([block(0, 900)], 400, 500, true), discs([block(0, 900)], 400, 500, false));
  assert.deepEqual(discs([block(380, 40), block(420, 40), block(340, 40), block(200, 140), block(460, 200)], 400, 500, true), discs([block(0, 900)], 400, 500, false), 'flush blocks are one ground');
  assert.deepEqual(foot(cup, 120, 500, false), [{ x0: 93, x1: 147 }], 'planted: the disc not told of the cup hangs over both sides: RED');
  // (planted: the shadow as every other world draws it hangs over both sides of the cup: RED)
  assert.ok(discs(cup, 120, 500, false).some((d) => d.x0 < 100 && d.x1 > 140));
});

test('every narrow stand of World 5\'s hand-made levels: the shadow never reaches past its top', () => {
  let looked = 0;
  for (const id of Object.keys(DIRECT_LEVELS).filter((q) => /^5-[1-9]$/.test(q))) {
    const ps = new RealPlay(id, 1).platforms;
    for (const p of ps) {
      const x = p.x + p.width / 2, run = !p.broken && topRun(ps, x, p.y);
      if (!run || run.x1 - run.x0 > 80) continue; // (from three times the disc's half width it is drawn whole)
      looked++;
      for (const at of [run.x0 + 2, x, run.x1 - 2]) for (const d of [...discs(ps.filter((q) => q.y >= p.y - 2), at, p.y, true), ...foot(ps, at, p.y)]) assert.ok(d.x0 >= run.x0 - 0.01 && d.x1 <= run.x1 + 0.01, `${id} at ${Math.round(at)}: ${d.x0}..${d.x1} on ${run.x0}..${run.x1}`);
    }
  }
  assert.ok(looked > 60, `${looked} narrow stands`);
});

test('the engine asks for it in World 5 alone, for Pokey', () => {
  const src = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  const calls = [...src.matchAll(/drawGroundShadow\(ctx[^;]*;/g)].map((m) => m[0]);
  assert.match(src, /this\.player\.shadowRun = this\.w5 && this\.player\.grounded \? topRun\(/);
  assert.equal(calls.length, 2);
  assert.equal(calls.filter((c) => /hp\.x.*, 1, !!this\.w5\)/.test(c)).length, 1, calls.join('\n'));
});
