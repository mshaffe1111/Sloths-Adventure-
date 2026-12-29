/** A TUG DOWN (inputEngine.ts TUG, PieceHost.tug; ENG-W89, 12-29): a finger's own short stroke straight down, told at once; never a steering thumb, however it slides or slips. And it is read only where a piece asks */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { InputEngine, TUG } from './inputEngine.ts';
import { TEA, TEA_TOY, teaLayout } from './direct/teaHarness.ts';
import { guardianToy } from './guardianPlay.ts';

const W = 400; (globalThis as unknown as { window: { innerWidth: number } }).window.innerWidth = W;
/** a finger down at x, then to each [ms, dx, dy], then up: how many tugs, and after which of them the first was told */
function stroke(x: number, way: ReadonlyArray<readonly [number, number, number]>, reads = true) {
  const i = new InputEngine(), see = (i as unknown as { countTouches: (e: object) => void }).countTouches; i.readTugs = reads; const at = (type: string, t: number, dx: number, dy: number) => see({ type, timeStamp: 1000 + t, touches: [], changedTouches: [{ identifier: 7, clientX: x + dx, clientY: 500 + dy }] }); at('touchstart', 0, 0, 0); let told = -1;
  way.forEach(([t, dx, dy], n) => { at('touchmove', t, dx, dy); if (i.tugs && told < 0) told = n; }); const [t, dx, dy] = way.at(-1) ?? [30, 0, 0]; at('touchend', t + 10, dx, dy); return { n: i.tugs, told };
}
test('a short stroke down is one tug, told as soon as it is far enough; a slow, a slanted, a small one is none, nor is a tap or a flick up', () => {
  assert.deepEqual(stroke(300, [[30, 0, 15], [60, 2, 34], [90, 2, 80], [120, 2, 120]]), { n: 1, told: 1 }); assert.equal(stroke(300, [[TUG.within + 30, 0, 60]]).n, 0); assert.equal(stroke(300, [[60, 30, 34]]).n, 0); assert.equal(stroke(300, [[60, 0, TUG.far - 4]]).n, 0); assert.equal(stroke(300, []).n, 0); assert.equal(stroke(300, [[60, 0, -60]]).n, 0);
});
test('a thumb that lands to steer and slips, up to 40 px in every direction, in steps of 2, tugs nothing; one that has steered for a while neither, however far it slides', () => {
  for (let d = 0; d < 8; d++) for (let far = 0; far <= 40; far += 2) { const a = (d * Math.PI) / 4; assert.equal(stroke(90, [[40, (Math.cos(a) * far) / 2, (Math.sin(a) * far) / 2], [80, Math.cos(a) * far, Math.sin(a) * far]]).n, 0, `${d * 45} degrees, ${far} px`); }
  for (const x of [90, 300]) assert.equal(stroke(x, [[100, 40, 0], [600, 45, 10], [700, 45, 120]]).n, 0);
});
test('nobody reads them where no piece asks; her three tables ask, and in the engine one tug is one table', () => {
  assert.equal(stroke(300, [[60, 0, 60]], false).n, 0);
  const { sim, q } = guardianToy(TEA_TOY, teaLayout, 'normal'), i = (sim.e as unknown as { input: { tugs: number; readTugs: boolean } }).input; for (let n = 0; n < 400 && q.g.part !== 'plays'; n++) sim.frame({}); assert.equal(i.readTugs, true); i.tugs ??= 0; sim.frame({}); sim.stand(292, TEA.tops[2]); for (let n = 0; n < 10; n++) sim.frame({}); assert.equal(sim.p.y, TEA.tops[2]); i.tugs++; for (let n = 0; n < 40; n++) sim.frame({}); assert.equal(sim.p.y, TEA.tops[1]);
});
