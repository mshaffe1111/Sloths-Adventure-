/**
 * The one carry rule (ENG-W2b item 3; the lead's ruling Q2, 11:36 AM ET 11-15): a jump off anything that carries him keeps its sideways speed
 * (ride.ts RIDE.keep), for every carrier and any rider. Before it, a drifting log moved him by position only (engine.ts drift loop) and a hop
 * off it dropped all of the log's speed: he hung in the air while the log slid on under him, and came down behind where he took off, which
 * feels wrong in the hand. In the real engine at 30 fps: a hop straight up off a log running with him (100 px/s) flies on with the log and
 * comes down on it; planted: with RIDE.keep at 0 the same hop lands short of where the log carried him (the old rule). Still ground keeps
 * nothing: the same hop off a bank lands where it took off.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { RIDE } from './ride.ts';
import { driftCycle, driftX, LOG_DROP, LOG_HEIGHT, type DriftInfo } from './river.ts';
import type { Platform } from './types.ts';
import { TROLLEY, type Trolley, type TrolleyState } from './w5Kit.ts';

const BANK = 580;
const bank = (id: number, x: number, w: number): Platform => ({ id, x, y: BANK, width: w, height: 90, type: 'solid', style: 'log' });

/** a hop straight up (no steering) from the middle of a log drifting with him at 100 px/s: how far he travelled, and the log */
function hopOffLog(keep: number): { travelled: number; logMoved: number; onLog: boolean } {
  const was = RIDE.keep.x;
  (RIDE.keep as { x: number }).x = keep;
  try {
    const sim = new RealPlay('1-1', 1);
    const d: DriftInfo = { x0: 1000, x1: 3400, dir: 1, speed: 100, width: 320, offset: 0, baseY: BANK + LOG_DROP };
    // (the log about a third of the way across at the start, wherever the stage's clock stands)
    const T = driftCycle(d);
    for (let k = 0; k < 400 && !(driftX(d, sim.t) > 1500 && driftX(d, sim.t) < 1600); k++) d.offset = (k * T) / 400;
    const log: Platform = { id: 7, x: driftX(d, sim.t), y: d.baseY, width: d.width, height: LOG_HEIGHT, type: 'drift', style: 'log', drift: d };
    sim.bare([bank(1, 0, 1000), log, bank(2, 3400, 1000)]);
    sim.stand(log.x + 160, log.y);
    for (let i = 0; i < 4; i++) sim.frame({});
    assert.equal(sim.standingOn, 7, 'he stands on the log');
    const x0 = sim.p.x, l0 = log.x;
    sim.frame({ press: true, jump: true });
    for (let i = 0; i < 4; i++) sim.frame({ jump: true });
    for (let i = 0; i < 60 && !sim.p.grounded; i++) sim.frame({});
    return { travelled: sim.p.x - x0, logMoved: log.x - l0, onLog: sim.standingOn === 7 };
  } finally {
    (RIDE.keep as { x: number }).x = was;
  }
}

test('a hop straight up off a log running with him flies on with the log and comes down on it (RIDE.keep, every carrier)', () => {
  const r = hopOffLog(1);
  assert.ok(r.onLog, 'he lands back on the log');
  assert.ok(Math.abs(r.travelled - r.logMoved) <= 12, `he flew ${r.travelled.toFixed(0)} px while the log moved ${r.logMoved.toFixed(0)} px`);
});

test('planted: with RIDE.keep at 0 (the old log rule) the same hop lands short, behind where the log carried him', () => {
  const r = hopOffLog(0);
  assert.ok(r.logMoved - r.travelled >= 40, `keep 0: he flew ${r.travelled.toFixed(0)} px, the log ${r.logMoved.toFixed(0)} px`);
});

test('still ground carries nothing: the same hop off a bank lands where it took off', () => {
  const sim = new RealPlay('1-1', 1);
  sim.bare([bank(1, 0, 2000)]);
  sim.stand(900, BANK);
  for (let i = 0; i < 4; i++) sim.frame({});
  const x0 = sim.p.x;
  sim.frame({ press: true, jump: true });
  for (let i = 0; i < 4; i++) sim.frame({ jump: true });
  for (let i = 0; i < 60 && !sim.p.grounded; i++) sim.frame({});
  assert.ok(Math.abs(sim.p.x - x0) <= 2, `moved ${(sim.p.x - x0).toFixed(1)} px`);
});

/** World 5's trolleys, met where the levels lay them (5-1's and 5-7's on the ground, 5-6's on a rail over the water): stood at `at` px of its tray, so many hops straight up; is he on it, and how far from where he stood */
function hopOnTray(id: string, n: number, at: number, hops: number): { on: boolean; off: number; ran: number; speeds: number[] } {
  const sim = new RealPlay(id, 1), v = () => (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> } }).w5.trolleyView[n], tr = v().tr, top = tr.y - TROLLEY.h;
  sim.stand(tr.x0 - 60, tr.y); for (let f = 0; f < 420 && v().st.phase === 'home'; f++) sim.frame({});
  if (tr.rail) { sim.stand(tr.rail.x0 - 40, tr.y); sim.frame({}); }
  sim.stand(v().st.x + at, top); for (let f = 0; f < 300 && (tr.rail ? v().st.x < tr.rail.x0 + 60 : f < 45); f++) sim.frame({});
  const here = () => sim.p.grounded && Math.abs(sim.p.y - top) < 20; assert.ok(here(), `${id}: he stands on it`);
  const from = sim.p.x - v().st.x, x0 = v().st.x, speeds: number[] = []; let on = true;
  for (let h = 0; h < hops && on; h++) {
    for (let f = 0; f < 40; f++) { const x = v().st.x; sim.frame({ press: f === 0, jump: f < 9 }); if (f > 2 && f < 12) speeds.push(Math.round((v().st.x - x) * 30)); if (f > 4 && (sim.p.grounded || sim.p.y > tr.y + 30)) break; }
    on = here(); for (let f = 0; f < 3 && on; f++) sim.frame({});
  }
  return { on, off: sim.p.x - v().st.x - from, ran: v().st.x - x0, speeds };
}
test("5-6's trays on their rails keep the rule too: hop after hop he comes down on the tray, wherever he stands on it; planted: with RIDE.keep at 0 the second hop is in the water", () => {
  for (const n of [0, 1]) {
    for (const at of [10, 45, 85]) for (const hops of [1, 5]) { const r = hopOnTray('5-6', n, at, hops); assert.ok(r.on && Math.abs(r.off) <= 4 * hops, `ride ${n + 1}, from ${at}, ${hops}: ${r.on ? 'on it' : 'off'}, ${r.off.toFixed(0)} px`); assert.ok(r.ran > 40 * hops, `it runs on under him: ${r.ran.toFixed(0)}`); }
    (RIDE.keep as { x: number }).x = 0; try { assert.ok(!hopOnTray('5-6', n, 45, 2).on); } finally { (RIDE.keep as { x: number }).x = 1; }
  }
});
test('a plain trolley waits while he is in the air: he comes down to the pixel where he stood, and takes no speed along', () => {
  for (const [id, m] of [['5-1', 4], ['5-7', 2]] as const) for (let n = 0; n < m; n++) for (const at of [10, 45, 85]) { const r = hopOnTray(id, n, at, 3); assert.ok(r.on && Math.abs(r.off) < 0.01, `${id}, ${n + 1}, from ${at}: ${r.on}, ${r.off}`); assert.ok(r.speeds.every((q) => q === 0), 'it waits'); }
});
