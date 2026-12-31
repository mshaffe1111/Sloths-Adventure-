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

/** 5-6, ride `n`: a leap off the tray's front once it has rolled `rolled` px out over the water: `run` frames of run-up, the second jump `k` frames on, the leaf held or not; unshielded. Is he on the far bank? `live`: with none of the tray's speed kept, as the game stood before 0.10.32 */
function leapOff(n: number, rolled: number, run: number, k: number, leaf: boolean, live: boolean, hold = false): boolean {
  const was = RIDE.keep.x; (RIDE.keep as { x: number }).x = live ? 0 : was;
  try {
    const sim = new RealPlay('5-6', 1), v = () => (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> } }).w5.trolleyView[n], tr = v().tr, g = tr.rail!; sim.safe = false;
    sim.stand(g.x0 - 40, tr.y); sim.frame({}); sim.stand(v().st.x + 12, tr.y - TROLLEY.h); const from = v().st.x;
    for (let f = 0; f < 400 && v().st.x - from < rolled; f++) sim.frame({}); if (!sim.p.grounded) return false;
    for (let f = 0; f < run; f++) sim.frame({ right: true });
    // (`hold`: he runs to the very edge first)
    for (let f = 0; hold && f < 12 && sim.p.x < v().st.x + TROLLEY.w - 6; f++) sim.frame({ right: true });
    for (let f = 0; f < 130; f++) { sim.frame({ right: true, press: f === 0 || f === k, jump: f < k - 2 || (f >= k && (leaf || f < k + 12)) }); if (f > 4 && (sim.p.grounded || sim.p.y > tr.y + 60)) break; }
    return sim.p.grounded && sim.p.x > g.x1 - 20 && Math.abs(sim.p.y - tr.y) < 6;
  } finally { (RIDE.keep as { x: number }).x = was; }
}
test("the ride cannot be skipped with the tray's speed (the lead, 12-30): no running leap off its front reaches the far bank that would not have done so in the game before, both rides, with the leaf and without; so the earliest moment is the same", () => {
  for (const n of [0, 1]) for (const leaf of [false, true]) {
    const first = { now: Infinity, live: Infinity }; let now = 0;
    for (const rolled of [0, 30, 60, 90, 120, 150, 200, 250, 300, 350]) for (const run of [4, 8]) for (const k of [10, 16, 22, 28, 34]) {
      const a = leapOff(n, rolled, run, k, leaf, false, run === 8), b = leapOff(n, rolled, run, k, leaf, true, run === 8); if (a) { now++; first.now = Math.min(first.now, rolled); } if (b) first.live = Math.min(first.live, rolled);
      assert.ok(!a || b, `ride ${n + 1}, the tray ${rolled} px out, ${run} frames of run, second jump ${k}, ${leaf ? 'the leaf' : 'no leaf'}: over now, and not before`);
    }
    assert.equal(first.now, first.live, `ride ${n + 1}, ${leaf ? 'the leaf' : 'no leaf'}`); assert.ok(!leaf || now > 0, 'some leap does it, or this asks nothing');
  }
});
test('who hops from the first moment sets out too, about half a second after he is on it, wherever he stands on it, hop on hop without a pause; and comes over', () => {
  for (const n of [0, 1]) for (const at of [10, 45, 80]) for (const gap of [0, 3]) {
    const sim = new RealPlay('5-6', 1), v = () => (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> } }).w5.trolleyView[n], tr = v().tr, g = tr.rail!, top = tr.y - TROLLEY.h;
    sim.stand(g.x0 - 40, tr.y); sim.frame({}); sim.stand(v().st.x + at, top); const x0 = v().st.x; let out = -1, stood = 0, hops = 0, f = 0;
    for (let up = 99; f < 600 && sim.p.y < tr.y + 20 && v().st.x < tr.x1 - TROLLEY.w - 1; f++, up++) { stood = sim.p.grounded ? stood + 1 : 0; const go = stood > gap; if (go) { up = 0; hops++; } sim.frame({ press: go, jump: up < 9 }); if (out < 0 && v().st.x > x0 + 0.5) out = f / 30; }
    assert.ok(out >= 0 && out <= 0.7, `ride ${n + 1}, from ${at}, ${gap} frames between: it set out after ${out.toFixed(2)} s`); assert.ok(f < 600 && sim.p.y < tr.y && hops > 6, `ride ${n + 1}, from ${at}, ${gap}: he fell off it at ${Math.round(sim.p.x - g.x0)} of ${g.x1 - g.x0}, ${hops} hops`);
  }
});
test("hot tea that catches him in a hop over the tray: one heart, and he comes down on the tray, from its back half as from its front", () => {
  let hits = 0;
  for (const at of [12, 25, 45, 65, 82]) for (let wait = 0; wait < 60; wait += 4) {
    const sim = new RealPlay('5-6', 1), v = () => (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> } }).w5.trolleyView[1], tr = v().tr, g = tr.rail!, mid = (g.x0 + g.x1) / 2, top = tr.y - TROLLEY.h; sim.safe = false;
    sim.stand(g.x0 - 40, tr.y); for (let f = 0; f <= wait; f++) sim.frame({}); sim.stand(v().st.x + at, top); const hp = sim.p.hp; let up = 99, air = false;
    for (let f = 0; f < 420 && v().st.x < tr.x1 - TROLLEY.w - 1; f++, up++) { const near = Math.abs(sim.p.x - mid) < 150, go = near && sim.p.grounded && sim.p.hp === hp && up > 12; if (go) up = 0; sim.frame({ press: go, jump: up < 9 }); if (sim.p.hp < hp && !air && !sim.p.grounded) { air = true; hits++; } if (sim.p.y > tr.y + 20) break; }
    if (air) { assert.equal(hp - sim.p.hp, 1, `from ${at}, ${wait}: one heart`); assert.ok(sim.p.y < tr.y, `from ${at}, ${wait}: thrown off the tray at ${Math.round(sim.p.x - v().st.x)}`); }
  }
  assert.ok(hits > 20, `${hits} hits in the air`);
});
