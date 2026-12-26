/**
 * hungSilk.ts (the lead, 2026-12-23): a thread ends at the first floor over it, and with none it runs on up out of the picture; none ends in open air. On 5-9,
 * whose rooms stand over one another, a butler's swing hung from two threads that faded out over his head.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { drawHungSilk, drawSilkThreads, setSilkCeiling, silkEnd } from './hungSilk.ts';
import { setDifficulty } from './difficulty.ts';
import { boughSpan, type Pourer } from './w5Rude.ts';

/** a canvas that only writes down where each line starts and ends */
const pen = () => {
  const lines: Array<[number, number, number, number]> = [];
  let at: [number, number] = [0, 0];
  const c = { save() {}, restore() {}, beginPath() {}, stroke() {}, moveTo(x: number, y: number) { at = [x, y]; }, lineTo(x: number, y: number) { lines.push([...at, x, y]); at = [x, y]; } };
  return { ctx: c as unknown as CanvasRenderingContext2D, lines };
};

test('a thread ends at the first floor over it, each for itself; with none over it, it runs on up as far as it is asked', () => {
  setSilkCeiling((x) => (x < 100 ? 40 : -Infinity));
  const a = pen(), b = pen();
  drawSilkThreads(a.ctx, [50, 150], 500, -900);
  assert.deepEqual(a.lines.slice(0, 2), [[50, 40, 50, 500], [150, -900, 150, 500]]);
  drawHungSilk(b.ctx, { x: 40, y: 500, width: 120, height: 20 }, -900);
  assert.deepEqual(b.lines.filter((l) => l[3] - l[1] > 100).slice(0, 2), [[53, 40, 53, 502], [147, -900, 147, 502]]);
  setSilkCeiling(null);
  assert.equal(silkEnd(50, 500, -900), -900);
});

test('5-9, both settings: every swing hangs from a floor of the level or from out of the picture (1,400 px up)', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const sim = new RealPlay('5-9', 1), pourers = (sim.e as unknown as { w5: { rude: { w: { pourers: Pourer[] } } } }).w5.rude.w.pourers;
    let free = 0;
    for (const b of pourers) for (const x of [boughSpan(b).x0 + 45, boughSpan(b).x1 - 45]) {
      const end = silkEnd(x, b.perch, b.perch - 1400);
      if (end === b.perch - 1400) free++;
      else assert.ok(sim.platforms.some((q) => x > q.x && x < q.x + q.width && Math.abs(q.y + q.height - 6 - end) < 1), `${s} ${x}: ends in the air at ${end}`);
    }
    assert.ok(pourers.length === 4 && free >= 2, `${s}: ${free} threads with no floor over them`);
  }
  setDifficulty('normal');
  setSilkCeiling(null);
});

test('5-7, both settings: a leaf\'s thread ends at the first bough over it, never on through the storeys above; and 5-4, whose data asks for none, keeps its own', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const sim = new RealPlay('5-7', 1), leaves = (sim.e as unknown as { w5: { web: { groups: Array<{ pads: Array<{ x: number; y: number }> }> } } }).w5.web.groups.flatMap((g) => g.pads);
    const boughs = sim.platforms.filter((q) => q.type === 'solid' && !(q as { pad?: unknown }).pad && !q.soft && q.width > 60);
    let held = 0;
    for (const p of leaves) {
      const end = silkEnd(p.x, p.y, p.y - 1400), over = boughs.filter((q) => p.x > q.x && p.x < q.x + q.width && q.y + q.height < p.y - 46 && q.y > p.y - 1400);
      assert.ok(over.every((q) => q.y + q.height - 6 <= end + 1), `${s} leaf ${p.x}, ${p.y}: its thread runs on through the bough at ${over.map((q) => q.y)}`);
      if (over.length) held++;
      else assert.equal(end, p.y - 1400, `${s} leaf ${p.x}, ${p.y}: ends in the air at ${end}`);
    }
    assert.ok(leaves.length >= 8 && held >= 3, `${s}: ${held} of ${leaves.length} leaves under a bough`);
  }
  setDifficulty('normal');
  new RealPlay('5-4', 1);
  assert.equal(silkEnd(3690, 731, -669), -669);
  setSilkCeiling(null);
});
