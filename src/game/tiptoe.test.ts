import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tiptoeLayout } from './direct/nightTreeHarness.ts';
import { TIP, Tiptoe, tipFaults, type TipEvent } from './tiptoe.ts';

const row = tiptoeLayout().beats[0].tiptoe!, DT = 1 / 60, RUN = 268;
/** a thumb on the way to the nest: `goes` says each step whether it pushes, seeing the bough as it was `late` seconds ago */
function walk(easy: boolean, goes: (s: Tiptoe['sleepers'][number]) => boolean, late = 0, most = 40) {
  const t = new Tiptoe(row, easy), log: Array<TipEvent & { t: number; x: number }> = [], was: boolean[] = []; let x = row.x0 + 28;
  while (t.t < most && t.babe !== 'nest') {
    was.push(t.babe !== 'back' || goes(t.sleepers[0])); const on = was[Math.max(0, was.length - 1 - Math.round(late / DT))], vx = on && !t.held ? RUN : 0; x = Math.min(row.x1 - 19, x + vx * DT);
    for (const e of t.step(DT, { x, y: row.y, vx, vy: 0, grounded: true })) log.push({ ...e, t: t.t, x });
  }
  return { t, log, secs: t.t };
}
for (const easy of [false, true]) test(`grandmother's footsteps, ${easy ? 'Easy' : 'Normal'}: a thumb that never lets go is caught close by her door, never right on top of her, held, and let go again; the little one is home all the same`, () => {
  const { t, log } = walk(easy, () => true), up = log.find((e) => e.what === 'up')!;
  assert.equal(t.babe, 'nest'); assert.ok(up, 'she never sat up'); assert.deepEqual(log.map((e) => e.what).slice(0, 3), ['has', 'eye', 'up']); assert.equal(log.filter((e) => e.what === 'up').length, 1);
  // (Normal: before her, nose to nose; Easy: just past her)
  const by = (row.doors[0].x - up.x) * (easy ? -1 : 1); assert.ok(by > 25 && by < 110, `caught ${by} px from her`);
});
for (const easy of [false, true]) for (const late of [0, 0.2, 0.35]) test(`${easy ? 'Easy' : 'Normal'}: a thumb that lets go when the ear is up, ${late} s late, is never looked at`, () => {
  let go = true; const { t, log, secs } = walk(easy, (s) => (go = s.eye >= 0 || s.ear > 0.5 ? false : s.ear < 0.12 ? true : go), late);
  assert.equal(t.babe, 'nest'); assert.ok(!log.some((e) => e.what === 'up'), JSON.stringify(log)); assert.ok(secs < 14, `${secs} s`);
});
test('without the little one nobody hears him; still, he is never heard; and an eye that finds him still shuts', () => {
  const a = new Tiptoe(row); for (let k = 0; k < 600; k++) a.step(DT, { x: row.doors[0].x + Math.sin(k / 20) * 100, y: row.y, vx: RUN, vy: 0, grounded: true }); assert.equal(a.sleepers[0].times + a.sleepers[0].ear, 0);
  const b = new Tiptoe(row); b.babe = 'back'; const log: string[] = []; let run = true; for (let k = 0; k < 600; k++) for (const e of b.step(DT, { x: row.doors[0].x - 60, y: row.y, vx: run ? RUN : 0, vy: 0, grounded: true })) { log.push(e.what); if (e.what === 'eye') run = false; }
  assert.deepEqual(log, ['eye', 'shut']);
});
test('he is let go before she lies down again, and she sleeps like a stone after it', () => { assert.ok(TIP.held < TIP.sits); assert.ok(TIP.sound > 0.5); });
test('the bough of the trial is laid right, and a door by the nest is refused', () => { assert.deepEqual(tipFaults(row), []); assert.equal(tipFaults({ ...row, nest: row.doors[0].x + 40 }).length, 1); });
