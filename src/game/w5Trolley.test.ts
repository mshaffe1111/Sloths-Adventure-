/**
 * THE POLITE TEA TROLLEY (ENG-W5B; w5-plan piece 3; w5Kit.ts Trolley/stepTrolley, run by w5Play.ts, laid by lay.ts Beat.trolleys +
 * trolleyFaults; toy direct/trolleyHarness.ts, 5-83). The lead's design and rulings (12-21):
 *   - kit: slow (under a fifth of his run), solid, hoppable; rolling toward him it stops within reach and offers its seat on his side,
 *     waits, folds, goes home; it holds still while he is over it; it stays while he is on its seat; it carries a rider and never goes home
 *     with one; it never comes out of home while he is within reach of the mouth; it never moves into him, from any spot he stands on.
 *   - in the REAL engine on 5-83, both settings: Dot's line verbatim; the seat is soft ground (he sits; Normal holds him till he wiggles,
 *     Easy stands him up at 2 s) and the trolley stays while he sits; the pop sets him down on the bark, never inside its body; riding its
 *     top to a stretch end never drops him into a gap or onto soft; waiting at the bark, it goes home and he walks past its mouth.
 *   - the maker refuses each fault (soft, gap, short, no bark, shared stretch, something over its top, a flag in its way, home on the
 *     spawn's side, home outside the world).
 * Planted: TROLLEY.reach set to nothing (not polite): it rolls into him (RED); and it comes out of home onto him (RED); the far-end offer
 * out: a child waiting just past its far end is never offered (RED); the hold out: it folds away under a child standing against its seat
 * (RED).
 *   - (ENG-W5T, DIRECT-51's ask 12-22) the first time he has a PARKED trolley ahead of him in view it sets out at once, whatever its clock
 *     says, so he sees it and hears its lesson within 3 s whenever he arrives; after that it keeps its round (parked TROLLEY.park s again).
 *     Planted: never told he sees it: some arrivals pass it with no lesson (RED).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { trolleyFaults } from './direct/lay.ts';
import { withFixtureConfig, RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FORGIVE, JUMP_RISE, PHYS, WALL_H } from './physics.ts';
import { STEP_UP } from './engine.ts';
import { mouthBusy, newTrolley, SOFT, stepTrolley, TROLLEY, trolleyGap, trolleyHomeX, W5_TEACH, type Trolley, type TrolleyState, type W5Extras } from './w5Kit.ts';
import { TROLLEY_ROW as R, TROLLEY_TOY, trolleyToyLayout } from './direct/trolleyHarness.ts';
import type { Platform } from './types.ts';

const DT = 1 / 30;
const mutable = TROLLEY as { -readonly [K in keyof typeof TROLLEY]: number };
const planted = <X>(k: keyof typeof TROLLEY, v: number, fn: () => X): X => {
  const was = mutable[k];
  mutable[k] = v;
  try {
    return fn();
  } finally {
    mutable[k] = was;
  }
};

test("the lead's words, verbatim", () => {
  assert.equal(W5_TEACH.trolley, 'How polite. Flick up and hop over it.');
});

test('its numbers against Pokey and the physics (the art sets them): slow, solid from the sides, never hoisted onto, one plain hop lands on its tray; the seat a step', () => {
  assert.ok(TROLLEY.speed < PHYS.maxRun / 5, `speed ${TROLLEY.speed} under a fifth of his run ${PHYS.maxRun}`);
  assert.ok(TROLLEY.h >= WALL_H, 'a wall from the sides');
  assert.ok(TROLLEY.h > FORGIVE.normal.mantle && TROLLEY.h > FORGIVE.easy.mantle, 'never hoisted onto by the lip');
  assert.ok(TROLLEY.h < JUMP_RISE && TROLLEY.h <= STEP_UP.max, 'one plain hop lands on its top');
  // (the painted seat, ART-W5PROPS: a cushion on its footplate, a soft step: over the lip's hoist (he hops onto it, never walks into it,
  //  never hoisted onto it by accident), under a plain hop)
  assert.ok(TROLLEY.seatUp > FORGIVE.normal.mantle && TROLLEY.seatUp < JUMP_RISE, `its seat is a step he hops onto (${TROLLEY.seatUp.toFixed(1)} up)`);
  assert.ok(TROLLEY.reach > TROLLEY.seatOut + 60, 'its seat folds out short of him, with bark to stand on');
  assert.deepEqual([TROLLEY.w, TROLLEY.drawH, TROLLEY.seatW, TROLLEY.seatOut], [91.2, 72, 42.2, 19.6], "the art's sizes (w5-props2 rects)");
});

// ───────────────────────────── the kit (pure) ─────────────────────────────

const TR: Trolley = { x0: 1000, x1: 1600, y: 900, home: 1 };
/** run a trolley with him standing still at `mid` on its floor (or as `inp` says) for `secs`; its states, frame by frame */
function run(tr: Trolley, st: TrolleyState, secs: number, him: (s: TrolleyState, t: number) => { mid: number; feet?: number; onTop?: boolean; onSeat?: boolean }) {
  const out: TrolleyState[] = [];
  let t = 0;
  for (; t < secs; t += DT) {
    const h = him(st, t);
    st = stepTrolley(tr, st, { mid: h.mid, feet: h.feet ?? tr.y, onTop: !!h.onTop, onSeat: !!h.onSeat }, DT).s;
    out.push(st);
  }
  return out;
}
/** his body and its body overlap on its floor (it would be pushing or squeezing him) */
const touches = (st: TrolleyState, mid: number) => st.phase !== 'home' && trolleyGap(st.x, mid, 1) < -1 && trolleyGap(st.x, mid, -1) < -1;

test('rolling toward him it stops within reach, offers its seat on his side, waits, folds and goes home; out again only once he is clear', () => {
  const st0: TrolleyState = { ...newTrolley(TR), phase: 'roll', x: trolleyHomeX(TR), dir: -1, t: 0 };
  // (he stands on the bark just short of its stretch: it comes right up to him there)
  const him = TR.x0 - 60;
  const s = run(TR, st0, 30, () => ({ mid: him }));
  const offerAt = s.findIndex((q) => q.phase === 'offer');
  assert.ok(offerAt > 0, 'it offered');
  const gap = trolleyGap(s[offerAt].x, him, -1);
  assert.ok(gap <= TROLLEY.reach && gap > TROLLEY.reach - TROLLEY.speed * DT - 1, `stopped at ${gap.toFixed(1)} px from him (reach ${TROLLEY.reach})`);
  assert.equal(s[offerAt].seat, -1, 'the seat is out on his side');
  const waited = s.filter((q) => q.phase === 'wait').length * DT;
  assert.ok(Math.abs(waited - TROLLEY.wait) < 0.1, `waited ${waited.toFixed(2)} s`);
  const homeAt = s.findIndex((q, i) => i > offerAt && q.phase === 'home');
  assert.ok(homeAt > offerAt, 'then it went home');
  assert.equal(s[homeAt].x, trolleyHomeX(TR));
  assert.ok(s.every((q) => !touches(q, him)), 'never touched him');
});

test('it never moves into him, wherever he stands on its floor or its bark, from any moment of its beat (polite)', () => {
  const sweep = () => {
    let worst = 0;
    for (let him = TR.x0 - TROLLEY.bark; him <= TR.x1 + TROLLEY.bark; him += 23) {
      for (const start of [0, 2.5, 5, 9, 14]) {
        // (he stands still from a moment of its free beat on: wherever it is, it must never come onto him)
        let st = newTrolley(TR);
        for (let t = 0; t < start; t += DT) st = stepTrolley(TR, st, { mid: -9999, feet: TR.y, onTop: false, onSeat: false }, DT).s;
        if (touches(st, him)) continue; // (he cannot be standing inside it to begin with)
        const s = run(TR, st, 25, () => ({ mid: him }));
        worst = Math.max(worst, s.filter((q) => touches(q, him)).length);
      }
    }
    return worst;
  };
  assert.equal(sweep(), 0, 'never once onto him');
  // planted: not polite (no reach): it rolls straight into him (RED)
  assert.ok(planted('reach', -999, sweep) > 0, 'planted: a trolley with no reach rolls into him');
});

/** he waits on the bark `gap` px past its stretch's FAR end; its first trip out from home: did it offer, did it then go home, and did it
 *  ever touch him */
function firstTrip(gap: number): { offered: boolean; home: boolean; touched: boolean; turnedBare: boolean } {
  const st0: TrolleyState = { ...newTrolley(TR), phase: 'roll', x: trolleyHomeX(TR), dir: -1, t: 0 };
  const mid = TR.x0 - TROLLEY.half - gap;
  const s = run(TR, st0, 40, () => ({ mid }));
  const back = s.findIndex((q, i) => i > 0 && q.phase === 'home');
  const trip = back > 0 ? s.slice(0, back) : s;
  // (turned bare: it paused at the far end and rolled back without offering)
  const turnedBare = trip.some((q, i) => i > 0 && trip[i - 1].phase === 'turn' && q.phase === 'roll') && !trip.some((q) => q.phase === 'offer');
  return { offered: trip.some((q) => q.phase === 'offer' && q.seat === -1), home: back > 0, touched: s.some((q) => touches(q, mid)), turnedBare };
}

test('a patient child waiting PAST its far end (the lead, 12-21: 40 px outside its reach, it turned and left): within farOffer it offers on its first arrival and goes home; at 400 px it turns as before; planted (no far offer): RED at 150 and 280', () => {
  for (const gap of [50, 150, 280]) {
    const r = firstTrip(gap);
    assert.ok(r.offered, `he waits ${gap} px past its far end: offered on its first arrival`);
    assert.ok(r.home, `${gap} px: then it goes home, the lane clear`);
    assert.ok(!r.touched, `${gap} px: never onto him`);
  }
  const far = firstTrip(400);
  assert.ok(!far.offered && far.turnedBare && far.home, 'at 400 px it turns at its far end and goes home, as before');
  // planted: the far-end rule out: at 150 and 280 (outside its reach) it turns and leaves him waiting (RED)
  for (const gap of [150, 280]) assert.ok(planted('farOffer', -999, () => !firstTrip(gap).offered), `planted: ${gap} px, never offered`);
  // (walking up while it pauses at the far end: it offers then)
  const pausing: TrolleyState = { x: TR.x0, dir: -1, phase: 'turn', t: 0.1, seat: 0 };
  const late = run(TR, pausing, 1, (_s, t) => ({ mid: t < 0.2 ? TR.x0 - 700 : TR.x0 - TROLLEY.half - 200 }));
  assert.ok(late.some((q) => q.phase === 'offer'), 'he walks up while it pauses at the far end: it offers');
});

/** offered toward him (seat on its left), he walks up against the seat's open side; `plan(t)` says where his body's right side stands
 *  (px short of the seat's outer end) at t s from the offer. When (s from the offer) did its seat start folding, if it did within `secs` */
function foldsAt(plan: (t: number) => number, secs = 14): number {
  let st: TrolleyState = { x: 1300, dir: -1, phase: 'offer', t: 0, seat: -1, since: 0 };
  const seatX0 = 1300 - TROLLEY.seatOut;
  for (let t = 0; t < secs; t += DT) {
    const mid = seatX0 - plan(t) - TROLLEY.half;
    st = stepTrolley(TR, st, { mid, feet: TR.y, onTop: false, onSeat: false }, DT).s;
    if (st.phase === 'fold') return t;
  }
  return Infinity;
}

test("offered, it HOLDS while he stands at its seat's open side (within 60 px), up to 10 s from the offer; stepping back, its 3.0 s counts again; planted (no hold): RED (the lead, 12-21: it folded away under a thinking child's nose)", () => {
  // (he walks up and stands against it, thinking: 8 s on it is still offered; at the 10 s cap it folds and goes)
  const against = foldsAt(() => 1);
  assert.ok(against > 8 && against >= TROLLEY.cap - 0.1 && against < TROLLEY.cap + 0.2, `he stands against it: it folds at ${against.toFixed(2)} s (the cap ${TROLLEY.cap})`);
  // (anywhere within 60 px of the seat's side the same; at 100 px it does not hold: the 3.0 s runs)
  assert.ok(foldsAt(() => 55) >= TROLLEY.cap - 0.1, 'he stands 55 px short of it: it holds');
  const away = foldsAt(() => 100);
  assert.ok(Math.abs(away - (TROLLEY.out + TROLLEY.wait)) < 0.15, `100 px off: it folds after its 3.0 s (${away.toFixed(2)} s)`);
  // (against it 4 s, then he steps back 100 px: it folds 3.0 s of counted waiting later)
  const back = foldsAt((t) => (t < 4 ? 1 : 100));
  assert.ok(Math.abs(back - (4 + TROLLEY.wait)) < 0.15, `he steps back at 4 s: it folds at ${back.toFixed(2)} s (4 + its 3.0)`);
  // planted: no hold: at 8 s against it, it is long gone (RED)
  assert.ok(planted('hold', -999, () => foldsAt(() => 1)) < 8, 'planted: it folds away from under his nose');
});

test('home: it never comes out while he is within reach of its mouth; clear of it, out it comes', () => {
  const st0 = { ...newTrolley(TR), t: TROLLEY.park + 1 };
  const mouth = trolleyHomeX(TR) + TROLLEY.w / 2;
  for (const off of [-TROLLEY.reach - 40, -60, 0, 60, TROLLEY.reach + 40]) {
    const s = run(TR, st0, 8, () => ({ mid: mouth + off }));
    assert.ok(s.every((q) => q.phase === 'home'), `he ${off} px off the mouth: it stays home`);
    assert.ok(mouthBusy(TR, { mid: mouth + off, feet: TR.y }));
  }
  const s = run(TR, st0, 2, () => ({ mid: mouth - TROLLEY.reach - TROLLEY.w }));
  assert.ok(s.some((q) => q.phase === 'roll'), 'clear of the mouth, it comes out');
  // planted: no reach: it comes out onto him at the mouth (RED)
  const bad = planted('reach', -999, () => run(TR, st0, 3, () => ({ mid: mouth })));
  assert.ok(bad.some((q) => touches(q, mouth)), 'planted: out it comes onto him');
});

/** parked, he comes into view at `mid`: when (s) did it set out */
function setsOutAt(st: TrolleyState, mid: number, seen: boolean, tr = TR): number {
  for (let t = 0; t < 12; t += DT) {
    st = stepTrolley(tr, st, { mid, feet: tr.y, onTop: false, onSeat: false, seen }, DT).s;
    if (st.phase !== 'home') return t;
  }
  return Infinity;
}

test('parked, it sets out the first time he sees it, whatever its clock says; never onto him at its mouth; after that it keeps its round (ENG-W5T)', () => {
  const mid = trolleyHomeX(TR) + TROLLEY.w / 2 - 540;
  for (const t of [0, 0.5, 2, 3.9]) {
    const st: TrolleyState = { ...newTrolley(TR), t };
    assert.equal(setsOutAt(st, mid, true), 0, `parked ${t} s, he sees it: out it comes`);
    const plain = setsOutAt(st, mid, false);
    assert.ok(Math.abs(plain - (TROLLEY.park - t)) < 0.1, `parked ${t} s, not seen: its clock runs as before (${plain.toFixed(2)} s)`);
    // (dropped in at its mouth: it stays, and comes out once he is clear)
    assert.equal(setsOutAt(st, trolleyHomeX(TR) + TROLLEY.w / 2, true), Infinity, 'never out onto him');
  }
  // (a rail trolley waits for its guest, ENG-W5G, the lead's ruling 12-22: this rule is the walking one's. Seen or not, it does the very same thing,
  //  frame by frame, and it never leaves his bank without him; trolleyRail.test.ts holds its own rule. ENG-W5JOIN: it had its own clock before)
  const RAIL_TR = { ...TR, rail: { x0: 1200, x1: 1400, plank: 1 } } as Trolley;
  for (const him of [RAIL_TR.rail!.x0 - 300, RAIL_TR.rail!.x1 + 300]) {
    const run = (seen: boolean) => {
      const at: string[] = [];
      let q: TrolleyState = { ...newTrolley(RAIL_TR), t: 0 };
      for (let t = 0; t < TROLLEY.park * 4; t += DT) {
        q = stepTrolley(RAIL_TR, q, { mid: him, feet: TR.y, onTop: false, onSeat: false, seen }, DT).s;
        at.push(`${q.x.toFixed(3)} ${q.phase}`);
      }
      return at;
    };
    const seen = run(true);
    assert.deepEqual(seen, run(false), 'on a rail: being seen changes nothing');
    assert.equal(new Set(seen.slice(1)).size, 1, 'on a rail: it stands at his bank and never sets out without him');
  }
  // (it has come out for him, or been out near him: home again, it parks its whole time, seen or not)
  let st: TrolleyState = { ...newTrolley(TR), t: 0 };
  let homeAt = -1, outAgain = -1;
  for (let t = 0; t < 60 && outAgain < 0; t += DT) {
    const was = st.phase;
    st = stepTrolley(TR, st, { mid, feet: TR.y, onTop: false, onSeat: false, seen: true }, DT).s;
    if (was !== 'home' && st.phase === 'home') homeAt = t;
    if (homeAt >= 0 && was === 'home' && st.phase === 'roll') outAgain = t;
  }
  assert.ok(Math.abs(outAgain - homeAt - TROLLEY.park) < 0.1, `after that first time it parks ${(outAgain - homeAt).toFixed(2)} s (${TROLLEY.park})`);
  // (rolling home as he first sees it, far off: that is not a meeting, it comes out again for him; near him it is)
  const goingHome = (gap: number): TrolleyState => stepTrolley(TR, { x: 1300, dir: 1, phase: 'roll', t: 0, seat: 0 }, { mid: 1300 - TROLLEY.half - gap, feet: TR.y, onTop: false, onSeat: false, seen: true }, DT).s;
  assert.ok(!goingHome(TROLLEY.farOffer + 40).met, 'far off, rolling away: not met yet');
  assert.ok(goingHome(TROLLEY.farOffer - 40).met, 'near him: met');
});

test('while he is on its seat (or held in it) it stays; over it in the air it holds still; a rider is carried and never taken home', () => {
  // (on the seat: it waits for as long as he is there)
  const offering: TrolleyState = { x: 1300, dir: -1, phase: 'wait', t: 0, seat: -1 };
  const s1 = run(TR, offering, 12, () => ({ mid: 1300 - 26, onSeat: true }));
  assert.ok(s1.every((q) => q.phase === 'wait' && q.x === 1300), 'it stays while he sits');
  // (over it, in the air: still)
  const rolling: TrolleyState = { x: 1300, dir: -1, phase: 'roll', t: 0, seat: 0 };
  const s2 = run(TR, rolling, 1, () => ({ mid: 1348, feet: TR.y - TROLLEY.h - 60 }));
  assert.ok(s2.every((q) => q.x === 1300 && q.phase === 'roll'), 'it holds still under him in the air, seat folded');
  // (on its top: it rolls on, carrying him, past where it would have stopped for him on the floor, and waits at its home's mouth)
  let st: TrolleyState = { x: 1300, dir: 1, phase: 'roll', t: 0, seat: 0 };
  let mid = 1348, moved = 0;
  for (let t = 0; t < 20; t += DT) {
    const r = stepTrolley(TR, st, { mid, feet: TR.y - TROLLEY.h, onTop: true, onSeat: false }, DT);
    st = r.s;
    mid += r.dx;
    moved += Math.abs(r.dx);
  }
  assert.ok(moved > 200, `carried him ${moved.toFixed(0)} px`);
  assert.notEqual(st.phase, 'home', 'never home with a rider');
  assert.equal(st.x, trolleyHomeX(TR), 'it waits at its mouth');
});

// ───────────────────────────── the maker ─────────────────────────────

test('the maker refuses each fault; the toy is laid', () => {
  const floor = (x0: number, x1: number, y = 900, soft = false): Platform => ({ id: x0, x: x0, y, width: x1 - x0, height: 300, type: 'solid', ...(soft ? { soft: true } : {}) } as Platform);
  const L = { spawn: { x: 100 }, width: 4000 };
  const ok = [floor(0, 3000)];
  assert.deepEqual(trolleyFaults([TR], ok, L, []), []);
  const f = (trs: Trolley[], plats: Platform[], flags: Array<{ x: number; y: number }> = [], l = L) => trolleyFaults(trs, plats, l, flags).join(' | ');
  assert.match(f([TR], [floor(0, 3000, 900, true)]), /soft/);
  assert.match(f([TR], [floor(0, 1200), floor(1300, 3000)]), /gap/);
  assert.match(f([{ ...TR, x1: TR.x0 + 200 }], ok), /shorter/);
  assert.match(f([TR], [floor(TR.x0 - 50, TR.x1 + 50)]), /bark to wait on/);
  assert.match(f([TR, { ...TR, x0: 1400, x1: 2000 }], ok), /shares its stretch/);
  assert.match(f([TR], [...ok, { id: 9, x: 1200, y: 900 - TROLLEY.h - 60, width: 200, height: 20, type: 'solid' } as Platform]), /over its top/);
  assert.match(f([TR], ok, [{ x: 1300, y: 900 }]), /flag/);
  assert.match(f([{ ...TR, home: -1 }], ok), /spawn's side/);
  assert.match(f([{ ...TR, x1: 4050 }], [floor(0, 5000)], [], { spawn: { x: 100 }, width: 4000 }), /outside the world/);
  // (and through the level maker itself: a soft floor under a trolley throws)
  const L2 = trolleyToyLayout('normal');
  const bad = structuredClone(L2);
  bad.beats[1].floors![0].soft = true;
  assert.throws(() => layDirect(threadFixtureLevel(TROLLEY_TOY), bad, 'normal'), /trolleys: .*soft/);
  assert.doesNotThrow(() => layDirect(threadFixtureLevel(TROLLEY_TOY), L2, 'normal'));
});

// ───────────────────────────── the real engine, 5-83 ─────────────────────────────

function toy(setting: 'easy' | 'normal'): RealPlay {
  setDifficulty(setting);
  DIRECT_LEVELS[TROLLEY_TOY] = { id: TROLLEY_TOY, layouts: [{ normal: trolleyToyLayout('normal'), easy: trolleyToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(TROLLEY_TOY), () => new RealPlay(TROLLEY_TOY, 1));
  } finally {
    delete DIRECT_LEVELS[TROLLEY_TOY];
  }
}
type W5Run = { held: boolean; softNow: { phase: string }; trolleyView: ReadonlyArray<{ tr: Trolley; st: TrolleyState }> };
const w5Run = (sim: RealPlay) => (sim.e as unknown as { w5: W5Run }).w5;
const w5Of = (sim: RealPlay) => (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
const plats = (sim: RealPlay) => (sim.e as unknown as { platforms: Platform[] }).platforms;
/** his middle inside a trolley's body under its top (it squeezed or pushed him; his outline may lap its side a few px as he steps down
 *  off its end, as off any block: STAND_SIDE) */
const insideAny = (sim: RealPlay) => w5Run(sim).trolleyView.some(({ tr }) => {
  // (its solid body as the engine has it now: narrowed over the seat's inner end while the seat is out)
  const q = plats(sim).find((r) => r.id === tr.body)!;
  return !q.broken && sim.p.y > tr.y - TROLLEY.h + 4 && sim.p.y <= tr.y + 2 && sim.p.x > q.x + 2 && sim.p.x < q.x + q.width - 2;
});

for (const setting of ['normal', 'easy'] as const) {
  test(`5-83 (${setting}): Dot's line; waiting on the bark, it comes, offers its seat (soft), folds, goes home, and he walks past its mouth`, () => {
    const sim = toy(setting);
    const tr = w5Of(sim).trolleys![0];
    assert.equal(w5Of(sim).trolleys!.length, 3);
    sim.stand(tr.x0 - 400, tr.y);
    for (let i = 0; i < 30 * 5 && sim.p.x < tr.x0 - 60; i++) sim.frame({ right: true });
    let seatSeen = false, line = false;
    for (let i = 0; i < 30 * 25; i++) {
      sim.frame();
      const v = w5Run(sim).trolleyView[0].st;
      const seat = plats(sim).find((q) => q.id === tr.seatId)!;
      if (!seat.broken) {
        seatSeen = true;
        assert.ok(seat.soft, 'its seat is soft ground');
        assert.ok(seat.x >= sim.p.x + 19 - 2 || seat.x + seat.width <= sim.p.x - 19 + 2, 'the seat is short of him');
      }
      assert.ok(!insideAny(sim), 'never pushed into him');
      if (v.phase === 'home' && seatSeen) break;
    }
    line = sim.said.some((l) => l.text === W5_TEACH.trolley);
    assert.ok(line, 'Dot said the trolley line');
    assert.ok(seatSeen, 'it offered its seat');
    assert.equal(w5Run(sim).trolleyView[0].st.phase, 'home', 'it went home');
    // (now past its mouth: the home body is no wall)
    for (let i = 0; i < 30 * 5 && sim.p.x < tr.x1 + 200; i++) sim.frame({ right: true });
    assert.ok(sim.p.x > tr.x1 + 150, `walked past its mouth (x ${sim.p.x.toFixed(0)})`);
    assert.equal(w5Run(sim).trolleyView[0].st.phase, 'home', 'and it stayed home while he passed');
  });

  test(`5-83 (${setting}): stopped on its seat he sits; it stays while he sits; ${setting === 'easy' ? 'Easy stands him up' : 'the wiggle frees him'}, set down on the bark, never inside it`, () => {
    const sim = toy(setting);
    const tr = w5Of(sim).trolleys![0];
    sim.stand(tr.x0 - 40, tr.y);
    // (wait for the seat)
    let i = 0;
    for (; i < 30 * 30 && plats(sim).find((q) => q.id === tr.seatId)!.broken; i++) sim.frame();
    const seat = plats(sim).find((q) => q.id === tr.seatId)!;
    assert.ok(!seat.broken, 'its seat came out');
    // (onto it (a hop up onto the cushion: placed there, then a step), and stop)
    sim.stand(seat.x + 12, seat.y);
    sim.frame({ right: true });
    let sat = false;
    for (let k = 0; k < 30 && !sat; k++) {
      sim.frame();
      sat = w5Run(sim).held;
    }
    assert.ok(sat, 'stopped on its seat, he sat');
    const x = w5Run(sim).trolleyView[0].st.x;
    let held = 0;
    for (let k = 0; k < 30 * 6; k++) {
      const pad = setting === 'normal' && k > 30 * 4 ? (Math.floor(k / 4) % 2 ? { right: true } : { left: true }) : {};
      sim.frame(pad);
      if (w5Run(sim).held) {
        held += DT;
        assert.equal(w5Run(sim).trolleyView[0].st.x, x, 'it stays while he sits');
      }
      if (!w5Run(sim).held && held > 0) break;
    }
    if (setting === 'easy') assert.ok(held < SOFT.easyUp + SOFT.pop + 0.2, `Easy stood him up (${held.toFixed(2)} s)`);
    else assert.ok(held > 4, `held till he wiggled (${held.toFixed(2)} s)`);
    for (let k = 0; k < 10; k++) sim.frame();
    assert.ok(sim.p.grounded && Math.abs(sim.p.y - tr.y) < 1, 'set down on the bark');
    assert.ok(sim.p.x < seat.x, 'on the bark side, the way he came');
    assert.ok(!insideAny(sim), 'never inside it');
  });

  test(`5-83 (${setting}): on its top it carries him; riding it to each end never drops him into a gap or onto soft`, () => {
    const sim = toy(setting);
    for (const [k, tr] of w5Of(sim).trolleys!.entries()) {
      // (put him on its top wherever it is, out of home)
      let st = w5Run(sim).trolleyView[k].st;
      for (let i = 0; i < 30 * 20 && st.phase === 'home'; i++) {
        sim.stand(tr.x0 - TROLLEY.bark - 200, tr.y);
        sim.frame();
        st = w5Run(sim).trolleyView[k].st;
      }
      sim.stand(st.x + TROLLEY.w / 2, tr.y - TROLLEY.h);
      let carried = 0, last = sim.p.x;
      for (let i = 0; i < 30 * 30; i++) {
        sim.frame();
        carried += Math.abs(sim.p.x - last);
        last = sim.p.x;
        assert.ok(sim.p.grounded, `trolley ${k}: never dropped (t ${(i * DT).toFixed(1)})`);
        assert.ok(Math.abs(sim.p.y - (tr.y - TROLLEY.h)) < 1, `trolley ${k}: still on its top`);
        assert.ok(!w5Run(sim).held, 'never sat');
      }
      assert.ok(carried > 150, `trolley ${k}: carried ${carried.toFixed(0)} px`);
      assert.notEqual(w5Run(sim).trolleyView[k].st.phase, 'home', 'never home with him on it');
      // (step off either end: bark, never soft or a gap)
      for (const dir of [-1, 1] as const) {
        const v = w5Run(sim).trolleyView[k].st;
        const x = dir < 0 ? v.x - 30 : v.x + TROLLEY.w + 30;
        const under = plats(sim).filter((q) => !q.broken && x >= q.x && x <= q.x + q.width && Math.abs(q.y - tr.y) < 1 && q.id !== tr.seatId);
        assert.ok(under.length && under.every((q) => !q.soft), `trolley ${k}: bark beside it at ${x}`);
      }
    }
  });
}

/** he waits `wait` s at the start, then runs right for the first trolley: how long (s) after it first came into view (560 px) did Dot say
 *  its lesson, how far off was it then, and was it out of its ferns */
function arrives(setting: 'normal' | 'easy', wait: number): { after: number; out: boolean; passed: boolean } {
  const sim = toy(setting);
  const tr = w5Of(sim).trolleys![0];
  for (let t = 0; t < wait; t += DT) sim.frame();
  let seenAt = -1, i = 0;
  for (; i < 30 * 12 && sim.p.x < tr.x1; i++) {
    sim.frame({ right: true });
    const st = w5Run(sim).trolleyView[0].st;
    if (seenAt < 0 && st.x + TROLLEY.w / 2 - sim.p.x < 560) seenAt = i;
    if (sim.said.some((l) => l.text === W5_TEACH.trolley)) return { after: seenAt < 0 ? 0 : (i - seenAt) * DT, out: st.phase !== 'home', passed: false };
  }
  return { after: Infinity, out: false, passed: true };
}

test("5-83: whenever he arrives (26 arrivals over its whole round, both settings), the first trolley is out and Dot has said its lesson within 3 s of its coming into view (ENG-W5T); planted (never told he sees it): some arrivals late or without it (RED)", (tc) => {
  const waits = Array.from({ length: 26 }, (_, k) => k * 1.1);
  const late = (s: 'normal' | 'easy') => waits.map((w) => ({ w, ...arrives(s, w) })).filter((r) => !(r.after <= 3 && r.out));
  for (const s of ['normal', 'easy'] as const) {
    const bad = late(s);
    tc.diagnostic(`${s}: ${waits.length - bad.length}/${waits.length} arrivals in time`);
    assert.deepEqual(bad, [], `${s}: late or no lesson`);
  }
  assert.ok(planted('meet', -999, () => late('normal').length) > 0, 'planted: some arrivals pass it with no lesson in time');
  setDifficulty('normal');
});

test('5-83: seen from a bough over or under it (a tree, 5-7) he has not met it yet: its round goes on; the moment he is on its floor, parked, out it comes (ENG-W5T)', () => {
  const sim = toy('normal');
  // (the second one: its stretch is short enough that he stands before it with its home in view)
  const tr = w5Of(sim).trolleys![1], st = () => w5Run(sim).trolleyView[1].st, x = tr.x0 - 90;
  assert.ok(trolleyHomeX(tr) + TROLLEY.w / 2 - x < TROLLEY.meet);
  // (held 220 px over its floor (under it the toy is solid ground), in view, over its whole round and till it has just parked again)
  let homeAgain = false;
  for (let i = 0; i < 30 * 40 && !homeAgain; i++) {
    const was = st().phase;
    Object.assign(sim.p, { x, y: tr.y - 220, vx: 0, vy: 0, grounded: false });
    sim.frame();
    homeAgain = was === 'roll' && st().phase === 'home';
  }
  assert.ok(homeAgain, 'it went its round and parked');
  assert.ok(!st().met, 'he has not met it from there');
  sim.stand(x, tr.y);
  let i = 0;
  for (; i < 60 && st().phase === 'home'; i++) sim.frame();
  assert.ok(i <= 2, `on its floor, out it comes at once (${(i / 30).toFixed(2)} s)`);
  assert.ok(st().met);
});

test('5-83: the toy row is where the harness says', () => {
  const sim = toy('normal');
  const trs = w5Of(sim).trolleys!;
  assert.deepEqual(trs.map((t) => [t.x0, t.x1, t.y, t.home]), R.stretches.map((s, i) => [s.x0, s.x1, R.y[i], 1]));
  setDifficulty('normal');
});

/** sat in its seat facing AWAY from its body (he came off its top onto the seat): the pop that would go "the way he came" goes to the bark */
function popFacingAway(plant: boolean): { x: number; inside: boolean; seatX0: number } {
  const sim = toy('normal');
  const tr = w5Of(sim).trolleys![0];
  sim.stand(tr.x0 - 40, tr.y);
  for (let i = 0; i < 30 * 30 && plats(sim).find((q) => q.id === tr.seatId)!.broken; i++) sim.frame();
  const seat = plats(sim).find((q) => q.id === tr.seatId)!;
  // (on the seat's middle, facing left (away from the body on its right), having moved: then still. The plant goes in before he sits:
  //  where the pop will set him down is chosen as he sits)
  const was = mutable.half;
  let inside = false;
  const seatX0 = seat.x;
  try {
    sim.stand(seat.x + seat.width / 2 + 4, seat.y);
    sim.frame({ left: true });
    for (let k = 0; k < 30 && !w5Run(sim).held; k++) {
      sim.p.facing = -1;
      if (plant) mutable.half = -500;
      sim.frame();
      mutable.half = was;
    }
    assert.ok(w5Run(sim).held, 'he sat');
    for (let k = 0; k < 30 * 4 && w5Run(sim).held; k++) {
      sim.frame(Math.floor(k / 4) % 2 ? { right: true } : { left: true });
      inside ||= insideAny(sim) || (sim.p.x > seat.x + seat.width + 4 && sim.p.y > tr.y - TROLLEY.h);
    }
    for (let k = 0; k < 10; k++) sim.frame();
  } finally {
    mutable.half = was;
  }
  return { x: sim.p.x, inside: inside || insideAny(sim), seatX0 };
}

test('5-83: sat facing away from its body, the pop sets him down on the bark, never through it; planted (no check): onto or into the cart (RED)', () => {
  const ok = popFacingAway(false);
  assert.ok(!ok.inside && ok.x < ok.seatX0, `on the bark short of the seat (x ${ok.x.toFixed(0)}, seat at ${ok.seatX0.toFixed(0)})`);
  const bad = popFacingAway(true);
  assert.ok(bad.inside || bad.x > bad.seatX0, `planted: not set down on the bark short of the seat: onto or into the cart (x ${bad.x.toFixed(0)})`);
  setDifficulty('normal');
});

/** sat in a trolley's seat and wiggled free: is the wiggle card still up the frame he stands? `plant` drops the host's clearTipIf */
function wiggleCardAfter(setting: 'normal' | 'easy', plant: boolean): { up: boolean; said: boolean } {
  const sim = toy(setting);
  const tr = w5Of(sim).trolleys![0];
  sim.stand(tr.x0 - 40, tr.y);
  for (let i = 0; i < 30 * 30 && plats(sim).find((q) => q.id === tr.seatId)!.broken; i++) sim.frame();
  const seat = plats(sim).find((q) => q.id === tr.seatId)!;
  if (plant) {
    const w = (sim.e as unknown as { w5: { step: (dt: number, h: Record<string, unknown>) => unknown } }).w5;
    const step = w.step.bind(w);
    w.step = (dt, h) => step(dt, { ...h, clearTipIf: undefined });
  }
  sim.stand(seat.x + 12, seat.y);
  sim.frame({ right: true });
  for (let k = 0; k < 30 && !w5Run(sim).held; k++) sim.frame();
  for (let k = 0; k < 30 * 4 && w5Run(sim).held; k++) sim.frame(setting === 'normal' ? (Math.floor(k / 4) % 2 ? { right: true } : { left: true }) : {});
  const hint = () => (sim.e as unknown as { stageHint: { text: string } | null }).stageHint?.text;
  return { up: hint() === W5_TEACH.sat, said: sim.said.some((l) => l.text === W5_TEACH.sat) };
}

for (const setting of ['normal', 'easy'] as const) {
  test(`5-83 (${setting}): the wiggle card comes down the frame he stands free; planted (no clear): it outlives the sit (RED)`, () => {
    const ok = wiggleCardAfter(setting, false);
    assert.ok(ok.said, 'Dot said the wiggle line');
    assert.equal(ok.up, false, 'down the frame he stands');
    assert.equal(wiggleCardAfter(setting, true).up, true, 'planted: still up after he is free');
  });
}
