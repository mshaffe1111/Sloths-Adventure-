/**
 * THE PAINTED TROLLEY'S SEAT AND TRAY (ENG-W5B job 7; the lead's 6:14 PM list; w5Kit.ts TROLLEY from w5-props2's rects; toy 5-83), in the
 * REAL engine, both settings:
 *   - the seat (a soft step 28 px up, the cushion's measured top, a block to the bed; he is drawn 3 px into it) is over the lip's 26 px hoist: walking into it he stops against it on the bark,
 *     never lifted onto it; only a hop he chose puts him on it. Planted: the hoist raised to 40 px: walking lifts him onto it (RED).
 *   - on the seat the soft rule is W5A's unchanged (stopped 0.4 s he sits; never a heart); from the seat a hop reaches the tray; from the
 *     tray a hop clears the far side onto the bark.
 *   - a full hop from the bark against the seat: does it clear seat and cart together? Measured and printed (the REPORT carries it).
 *   - the seat folding out never lands on him, wherever he stands on the bark it stops for (reach 120 against the seat's 19.6 out).
 *     Planted: reach 10: the seat folds out onto him (RED).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FORGIVE } from './physics.ts';
import { newTrolley, seatOut, SOFT, stepTrolley, TROLLEY, trolleyHomeX, trolleySeat, type Trolley, type TrolleyState, type W5Extras } from './w5Kit.ts';
import { TROLLEY_TOY, trolleyToyLayout } from './direct/trolleyHarness.ts';
import type { Platform } from './types.ts';

const DT = 1 / 30;
function toy(setting: 'easy' | 'normal'): RealPlay {
  setDifficulty(setting);
  DIRECT_LEVELS[TROLLEY_TOY] = { id: TROLLEY_TOY, layouts: [{ normal: trolleyToyLayout('normal'), easy: trolleyToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(TROLLEY_TOY), () => new RealPlay(TROLLEY_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[TROLLEY_TOY];
  }
}
const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const plats = (sim: RealPlay) => (sim.e as unknown as { platforms: Platform[] }).platforms;
const run = (sim: RealPlay) => (sim.e as unknown as { w5: { held: boolean; trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> } }).w5;

/** the toy with the first trolley's seat out toward him on the bark: him, its seat platform, its body platform */
function seatOutBeforeHim(setting: 'easy' | 'normal') {
  const sim = toy(setting);
  const tr = w5Of(sim).trolleys![0];
  sim.stand(tr.x0 - 40, tr.y);
  const seat = plats(sim).find((q) => q.id === tr.seatId)!, body = plats(sim).find((q) => q.id === tr.body)!;
  for (let i = 0; i < 30 * 30 && seat.broken; i++) sim.frame();
  assert.ok(!seat.broken, 'its seat came out');
  return { sim, tr, seat, body };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-83 (${setting}): walking into the offered seat he stops against it on the bark, never lifted onto it (it is over the 26 px hoist)`, () => {
    const { sim, tr, seat } = seatOutBeforeHim(setting);
    for (let i = 0; i < 45; i++) sim.frame({ right: true });
    assert.ok(Math.abs(sim.p.y - tr.y) < 1 && sim.p.grounded, `on the bark (feet ${sim.p.y.toFixed(1)}, the seat's top ${seat.y.toFixed(1)})`);
    assert.ok(sim.p.x + 19 <= seat.x + 1.5, `stopped against it (his side ${(sim.p.x + 19).toFixed(1)}, the seat ${seat.x.toFixed(1)})`);
    assert.equal(run(sim).held, false, 'not sat: on bark, hard ground');
  });
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-83 (${setting}): he walks up against the offered seat and stands thinking: at 8 s from the offer it is still out; by the 10 s cap it has folded and gone`, () => {
    const { sim, seat } = seatOutBeforeHim(setting);
    for (let i = 0; i < 45; i++) sim.frame({ right: true });
    const since = () => run(sim).trolleyView[0].st.since ?? 0;
    while (since() < 8) sim.frame();
    assert.ok(!seat.broken, `8 s from the offer, he against it: still offered (${run(sim).trolleyView[0].st.phase})`);
    while (since() < TROLLEY.cap + 0.6 && run(sim).trolleyView[0].st.phase !== 'roll') sim.frame();
    assert.ok(seat.broken, `past the ${TROLLEY.cap} s cap: folded (${run(sim).trolleyView[0].st.phase})`);
  });
}

test('planted: the hoist raised to 40 px (over the seat): walking into it lifts him onto it (RED)', () => {
  const { sim, seat } = seatOutBeforeHim('normal');
  const e = sim.e as unknown as { forgive: { mantle: number } };
  e.forgive = { ...e.forgive, mantle: 40 };
  let lifted = false;
  for (let i = 0; i < 45; i++) {
    sim.frame({ right: true });
    lifted ||= sim.p.grounded && Math.abs(sim.p.y - seat.y) < 1;
  }
  assert.ok(lifted, 'planted: walking lifted him onto the seat');
  assert.ok(TROLLEY.seatUp > FORGIVE.normal.mantle, 'the real seat stands over the real hoist');
});

test("5-83: the seat's top is the cushion's painted top (28 over the floor: 44 from the frame's top, measured), and on it, standing or sat, he is DRAWN 3 px into it; off it he is not", () => {
  assert.equal(TROLLEY.seatUp, 28, 'the measured cushion top');
  assert.equal(TROLLEY.seatSink, 3);
  const { sim, tr, seat } = seatOutBeforeHim('normal');
  const w5 = (sim.e as unknown as { w5: { drawSink: number; held: boolean } }).w5;
  assert.equal(w5.drawSink, 0, 'on the bark: drawn where he is');
  sim.stand(seat.x + 10, seat.y);
  sim.frame({ right: true });
  assert.equal(w5.drawSink, TROLLEY.seatSink, 'standing on the seat: drawn into the cushion');
  for (let k = 0; k < 30 && !w5.held; k++) sim.frame();
  assert.ok(w5.held, 'sat');
  assert.equal(w5.drawSink, TROLLEY.seatSink, 'sat in it: drawn into the cushion');
  sim.stand(tr.x0 - 120, tr.y);
  sim.frame();
  assert.equal(w5.drawSink, 0, 'back on the bark: not');
});

/** a full hop: a run of `run` px at the bark, jump held `hold` frames at x `at`, then right held; where he comes down (feet, x) */
function hop(sim: RealPlay, at: number, hold: number, second = false): { x: number; y: number } {
  let jumped = -1, f = 0;
  for (; f < 30 * 4; f++) {
    const go = jumped < 0 && sim.p.x >= at;
    if (go) jumped = f;
    const since = jumped < 0 ? -1 : f - jumped;
    const press = since === 0 || (second && since === 12);
    sim.frame({ right: true, ...(since >= 0 && (since < hold || (second && since >= 12 && since < 12 + hold)) ? { jump: true, press } : {}) });
    if (jumped >= 0 && since > 2 && sim.p.grounded) break;
  }
  return { x: sim.p.x, y: sim.p.y };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-83 (${setting}): on the seat W5A's rule, unchanged: still 0.4 s he sits; wiggled or stood up he is free; never a heart`, () => {
    const { sim, seat } = seatOutBeforeHim(setting);
    const hp = sim.p.hp;
    // (onto the seat (placed: a hop he chose), still: he sits, as W5A's rule says; wiggled or stood up, he is free)
    sim.stand(seat.x + 10, seat.y);
    sim.frame({ right: true });
    let t = 0;
    while (!run(sim).held && t < 2) { sim.frame(); t += DT; }
    assert.ok(run(sim).held && Math.abs(t - SOFT.settle) < 0.15, `sat after ${t.toFixed(2)} s still`);
    for (let k = 0; k < 30 * 4 && run(sim).held; k++) sim.frame(setting === 'normal' ? (Math.floor(k / 4) % 2 ? { right: true } : { left: true }) : {});
    assert.equal(sim.p.hp, hp, 'never a heart');
  });

  test(`5-83 (${setting}): from the seat a hop reaches the tray; from the tray a hop clears the far side`, () => {
    const { sim, tr, seat, body } = seatOutBeforeHim(setting);
    const hp = sim.p.hp;
    // (from the seat, the moment it is offered: a short hop right lands on the tray (a full one clears the whole cart))
    sim.stand(seat.x + 10, seat.y);
    const a = hop(sim, seat.x, 2);
    assert.ok(Math.abs(a.y - (tr.y - TROLLEY.h)) < 1, `from the seat a hop lands on the tray (feet ${a.y.toFixed(1)}, tray ${tr.y - TROLLEY.h})`);
    // (from the tray: a hop right clears the far side onto the bark)
    const b = hop(sim, sim.p.x, 8);
    assert.ok(Math.abs(b.y - tr.y) < 1 && b.x - 19 > body.x + body.width, `from the tray a hop clears the far side (x ${b.x.toFixed(0)} past ${(body.x + body.width).toFixed(0)})`);
    assert.equal(sim.p.hp, hp, 'never a heart');
  });
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-83 (${setting}): a full hop from the bark against the seat and cart, measured (single and double jump)`, (t) => {
    const out: string[] = [];
    for (const second of [false, true]) {
      const { sim, tr, seat, body } = seatOutBeforeHim(setting);
      // (a run-up from 200 px back, leaving the bark as late as he can: his side at the seat's edge)
      sim.stand(seat.x - 220, tr.y);
      const land = hop(sim, seat.x - 19 - 4, 10, second);
      const over = Math.abs(land.y - tr.y) < 1 && land.x - 19 > body.x + body.width;
      const onTray = Math.abs(land.y - (tr.y - TROLLEY.h)) < 1;
      out.push(`${second ? 'double' : 'single'} jump: ${over ? 'CLEARS seat and cart' : onTray ? 'lands ON the tray' : `lands at x ${land.x.toFixed(0)} feet ${land.y.toFixed(0)}`} (seat+cart ${(body.x + body.width - seat.x).toFixed(1)} px wide, tray ${TROLLEY.h} up)`);
      if (second) assert.ok(over, `a double jump clears it: ${out[out.length - 1]}`);
      else assert.ok(over || onTray, `a single full hop clears it or lands on its tray: ${out[out.length - 1]}`);
    }
    t.diagnostic(`${setting}: ${out.join('; ')}`);
  });
}

test('the seat folding out never lands on him, wherever he stands, from any moment of its beat (even right up against it after a turn); planted (no room check): it does (RED)', () => {
  const TR: Trolley = { x0: 1000, x1: 1600, y: 900, home: 1 };
  const sweep = () => {
    let hits = 0;
    for (let him = TR.x0 - TROLLEY.bark; him <= TR.x1 + TROLLEY.bark; him += 17) {
      for (const start of [0, 3, 6, 11]) {
        let st = newTrolley(TR);
        for (let t = 0; t < start; t += DT) st = stepTrolley(TR, st, { mid: -9999, feet: TR.y, onTop: false, onSeat: false }, DT).s;
        if (him > st.x - 19 && him < st.x + TROLLEY.w + 19) continue; // (he cannot be standing inside it to begin with)
        for (let t = 0; t < 20; t += DT) {
          st = stepTrolley(TR, st, { mid: him, feet: TR.y, onTop: false, onSeat: false }, DT).s;
          if (!seatOut(st)) continue;
          const sp = trolleySeat(TR, st);
          if (him + 19 > sp.x0 && him - 19 < sp.x1) hits++;
        }
      }
    }
    return hits;
  };
  assert.equal(sweep(), 0, 'never once');
  const m = TROLLEY as { -readonly [K in keyof typeof TROLLEY]: number };
  const was = m.seatRoom;
  m.seatRoom = -1000;
  try {
    assert.ok(sweep() > 0, 'planted: the seat folds out onto him');
  } finally {
    m.seatRoom = was;
  }
  assert.ok(trolleyHomeX(TR) > 0);
});

test("ENG-W5C: sat in it he is DRAWN back toward its open end, off the teapot, never past the cushion's end; his body does not move, and standing on it he is drawn where he is", () => {
  const { sim, tr, seat } = seatOutBeforeHim('normal');
  const w5 = (sim.e as unknown as { w5: { wobble(t: number): number; held: boolean } }).w5;
  for (const at of [4, 10, 16, 22]) {
    sim.stand(tr.x0 - 40, tr.y);
    for (let i = 0; i < 30 * 40 && seat.broken; i++) sim.frame();
    Object.assign(sim.p, { x: seat.x + at, y: seat.y, vx: 0, vy: 0, grounded: true });
    sim.frame({ right: true });
    assert.equal(w5.wobble(sim.e.gameTime), 0, 'standing: where he is');
    for (let k = 0; k < 40; k++) sim.frame();
    assert.ok(w5.held, 'sat');
    const x = sim.p.x, d = w5.wobble(sim.e.gameTime);
    assert.ok(d <= 0 && d >= -8.01 && x + d >= seat.x + 2.9, `at ${at}: drawn ${d.toFixed(1)}`);
    assert.ok(Math.abs(d + Math.min(8, x - seat.x - 3)) < 0.01, `the whole of it (${d.toFixed(1)} at ${(x - seat.x).toFixed(1)})`);
    sim.frame();
    assert.equal(sim.p.x, x, 'his body stays');
  }
});
