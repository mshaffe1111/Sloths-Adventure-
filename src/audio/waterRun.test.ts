/** WATER RUNNING DOWN BESIDE HIM (waterRun.ts, wallWater.ts `loudest`, pieces/wallWaterPiece.ts; ENG-W5T). What it sounds like is for ears; what is asked here is how much, when, and that it lets go. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { WATER_RUN, waterAt, WaterRun } from './waterRun.ts';
import type { AudioCore } from './core.ts';

/** a page's audio, written down */
function books() {
  const running = new Set<object>(), params: Record<string, Array<[number, number]>> = { gain: [], frequency: [], pan: [] };
  const param = (k: string) => ({ value: 0, cancelScheduledValues() {}, setTargetAtTime(v: number, t: number) { params[k].push([t, v]); } });
  const node = (more: object = {}) => ({ connect() {}, disconnect() {}, ...more });
  const ctx = { currentTime: 0, createBufferSource: () => { const s = node({ start() { running.add(s); }, stop() { running.delete(s); } }); return s; }, createBiquadFilter: () => node({ frequency: param('frequency') }), createGain: () => node({ gain: param('gain') }), createStereoPanner: () => node({ pan: param('pan') }) };
  return { core: { ctx, amb: node() } as unknown as AudioCore, ctx, running, params };
}
const later = (ms = 0) => new Promise((r) => setTimeout(r, ms));

test('the wider the water the louder and the fuller, all the way; nothing when it is out of hearing', () => {
  let was = waterAt(WATER_RUN.wide[0], 1);
  for (const w of [72, 96, 130, 176, 264, 300]) { const q = waterAt(w, 1); assert.ok(q.gain > was.gain && q.low < was.low, `${w} px`); was = q; }
  const db = (w: number) => 20 * Math.log10(waterAt(w, 1).gain);
  assert.ok(Math.abs(db(50) - WATER_RUN.db[0]) < 1e-9 && Math.abs(db(300) - WATER_RUN.db[1]) < 1e-9 && db(900) === db(300), 'no louder than its most');
  assert.equal(waterAt(300, 0).gain, 0);
});

test('one recording, fetched when it is first near and not before; each word follows, and says when it ends if no more come', async () => {
  const b = books(); let asked = 0;
  const r = new WaterRun(b.core, async (_c, world) => { asked++; assert.equal(world, WATER_RUN.bed); return { duration: 20 } as AudioBuffer; });
  r.at(100, 0, 0); assert.equal(asked, 0, 'out of hearing');
  r.at(100, 1, 0); r.at(100, 1, 0); await later();
  assert.deepEqual([asked, b.running.size, r.on], [1, 1, true]);
  b.ctx.currentTime = 5; r.at(100, 1, 0.9);
  const [up, down] = b.params.gain.slice(-2);
  assert.deepEqual(up, [5, waterAt(100, 1).gain]);
  assert.deepEqual(down, [5 + WATER_RUN.lost, 0], 'a pause, another level: silent by itself');
  assert.ok(Math.abs(b.params.pan.at(-1)![1]) <= 0.4, 'never all on one ear');
  r.stop(); assert.deepEqual([b.running.size, r.on], [0, false]);
});

test('nobody asks any more: it lets go of its recording by itself; and one that cannot be fetched is silence, asked for again later', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const b = books(), r = new WaterRun(b.core, async () => ({ duration: 20 }) as AudioBuffer);
  r.at(100, 1, 0); await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  assert.equal(r.on, true);
  r.at(100, 1, 0); t.mock.timers.tick(WATER_RUN.gone * 1000 - 10); assert.equal(r.on, true);
  t.mock.timers.tick(20); assert.deepEqual([r.on, b.running.size], [false, 0]);
  let n = 0; const none = new WaterRun(b.core, async () => { n++; return null; });
  none.at(100, 1, 0); for (let i = 0; i < 5; i++) await Promise.resolve();
  none.at(100, 1, 0); assert.deepEqual([n, none.on], [2, false]);
});
