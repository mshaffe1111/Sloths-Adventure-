/** LIFT YOUR THUMB, AND PUSH AGAIN (liftAgain.ts): on the engine, in every level of every world, and in Dot's own queue. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, levelConfig } from './realPlay.ts';
import { generateAllLevels } from './worldsData.ts';
import { GuideQueue, wordCount } from './dotGuide.ts';
import { LIFT, LIFT_LINE, liftGuideLine } from './liftAgain.ts';
import type { PieceHost } from './stagePiece.types.ts';
import type { Platform } from './types.ts';

type Inside = { entrance: unknown; pieceHost: PieceHost; checkpoint: { x: number; y: number }; respawnAtCheckpoint(why: string, take: boolean, note: boolean, as: 'loss' | 'way'): void; callbacks: { onGuide?: (text: string, s: number, gone?: boolean) => void } };
/** what she is asked to say, and when it is taken down again */
function hears(r: RealPlay) {
  const e = r.e as unknown as Inside, was = e.callbacks.onGuide, log: Array<{ t: number; gone: boolean }> = [];
  e.callbacks.onGuide = (text, s, gone) => { if (text === LIFT_LINE) log.push({ t: r.t, gone: !!gone }); was?.(text, s, gone); };
  return log;
}
function bare(id = '1-1') {
  const r = new RealPlay(id, 1), e = r.e as unknown as Inside;
  r.bare([{ id: 1, x: 0, y: 800, width: 9000, height: 40, type: 'solid' } as Platform]);
  r.stand(400, 800);
  const run = (s: number, pad: object) => { for (let i = 0; i < Math.round(s * 30); i++) r.frame(pad); };
  return { r, e, log: hears(r), run, back: (as: 'loss' | 'way' = 'loss') => e.pieceHost.setBack(900, 800, as) };
}
test('held on after a loss: said once, within 1.2 s, and up for as long as he stands; a lift alone does not take it down; the frame he moves it goes', () => {
  const { r, log, run, back } = bare();
  run(0.5, { right: true });
  back();
  const t0 = r.t;
  run(30, { right: true });
  assert.equal(log.length, 1);
  assert.ok(!log[0].gone && log[0].t - t0 <= 1.2, `${log[0].t - t0} s`);
  run(1, {});
  assert.equal(log.length, 1, 'he has lifted, and not yet moved');
  const x = r.p.x;
  while (Math.abs(r.p.x - x) <= LIFT.moved) r.frame({ right: true });
  r.frame({ right: true });
  assert.deepEqual(log.map((q) => q.gone), [false, true], 'he has moved: gone by the next frame');
  run(5, { right: true });
  assert.equal(log.length, 2);
});
test('never for who lifts in time, nor again on that visit: he knows; never with no thumb down; never through a door', () => {
  const a = bare();
  a.run(0.5, { right: true }); a.back(); a.run(0.5, { right: true }); a.run(0.1, {}); a.run(1, { right: true });
  assert.equal(a.log.length, 0);
  a.back(); a.run(10, { right: true });
  assert.equal(a.log.length, 0, 'he has lifted by himself once');
  const b = bare(); b.back(); b.run(5, {}); assert.equal(b.log.length, 0);
  const c = bare(); c.run(0.5, { right: true }); c.back('way'); c.run(5, { right: true }); assert.equal(c.log.length, 0);
});
test('told, and put back and holding once more: told once more, the first taken down', () => {
  const { log, run, back } = bare();
  run(0.5, { right: true }); back(); run(2, { right: true }); back(); run(2, { right: true });
  assert.deepEqual(log.map((q) => q.gone), [false, true, false]);
});
test('thrown up where he stands, his old push still held, he has not moved: her words stay; the same push lifted, a hop of his own takes them down', () => {
  const { r, e, log, run, back } = bare();
  run(0.5, { right: true }); back(); run(1, { right: true });
  assert.equal(log.length, 1);
  const y = r.p.y;
  let up = 0;
  for (let n = 0; n < 3; n++) { e.pieceHost.toss!(280); for (let i = 0; i < 30; i++) { r.frame({ right: true }); up = Math.max(up, y - r.p.y); } }
  assert.ok(up > LIFT.moved * 2, `thrown ${up} px`);
  assert.deepEqual(log.map((q) => q.gone), [false], 'he stands where he stood');
  run(0.2, {});
  e.pieceHost.toss!(280); run(0.2, {});
  assert.deepEqual(log.map((q) => q.gone), [false, true]);
});
test('EVERY LEVEL OF EVERY WORLD: put back at a flag with the thumb held the way he travels, it is said within 1.2 s and stands while he does', () => {
  const bad: string[] = [];
  let n = 0;
  for (const c of generateAllLevels().filter((q) => !q.secret && q.id !== '4-D')) { // (4-D is Dot's own flight: he is not in it)
    let r: RealPlay;
    try { r = new RealPlay(c.id, 1, levelConfig(c.id)); } catch { bad.push(`${c.id}: no play`); continue; }
    const e = r.e as unknown as Inside, log = hears(r), flag = r.stage.checkpoints?.find((q) => !q.swim && !q.closed) ?? { x: r.stage.spawnX, y: r.stage.spawnY };
    // (a guardian comes in first, once, and the engine holds him till that is over: nobody is put back before)
    for (let i = 0; i < 30 * 40 && (i < 30 || e.entrance); i++) r.frame({});
    r.stand(flag.x, flag.y);
    e.checkpoint = { x: flag.x, y: flag.y };
    for (let i = 0; i < 3; i++) r.frame({ right: true });
    e.respawnAtCheckpoint('pit', true, true, 'loss');
    const t0 = r.t, x0 = r.p.x;
    for (let i = 0; i < 90; i++) r.frame({ right: true });
    n++;
    const moved = Math.abs(r.p.x - x0) > LIFT.moved;
    if (!log.length || log[0].gone || log[0].t - t0 > 1.2) bad.push(`${c.id}: ${log.length ? `after ${(log[0].t - t0).toFixed(2)} s` : 'not said'}, he moved ${Math.round(r.p.x - x0)} px`);
    else if (!moved && log.length !== 1) bad.push(`${c.id}: taken down while he stands`);
  }
  assert.ok(n > 90, `${n} levels`);
  assert.deepEqual(bad, []);
});
test('in her queue: eight words at the most, in at once over a card that is up and while he blinks, up for a minute and more, down at once', () => {
  assert.ok(wordCount(LIFT_LINE) <= 8);
  const q = new GuideQueue(true), env = { danger: true, hold: false, moveCount: () => 0, stale: () => false } as never;
  q.fadeK = 3;
  q.push({ key: 'x', text: 'A flag! Fall, and you start again here.', kind: 'info', who: 'Dot', source: 'engine' }, 0);
  q.tick(100, { danger: false, hold: false, moveCount: () => 0, stale: () => false } as never);
  q.push(liftGuideLine('Dot'), 500);
  q.tick(500, env);
  assert.equal(q.cur?.line.text, LIFT_LINE);
  for (let t = 600; t < 90_000; t += 100) q.tick(t, env);
  assert.equal(q.cur?.line.text, LIFT_LINE);
  q.clear((l) => l.text === LIFT_LINE, 90_000, true);
  assert.notEqual(q.cur?.line.text, LIFT_LINE);
});
