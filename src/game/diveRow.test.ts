/**
 * THE DIVE PASS (ENG-46A; 4-6 Mid-Dive; pieces/divePiece.ts, dive.ts, direct/lay.ts Beat.dives, on the toys direct/diveHarness.ts 4-90..4-94),
 * flown in the REAL engine on the game's InputEngine, both settings:
 *   1 her line: told first (the mist parts DIVE.tellMin s or more before she comes); her dive meets him in her line, never a step out of it
 *     and never tucked under the rock lip that juts into it;
 *   2 the wake: an open leaf jumped into it while it blows rides it up to the high ledge; the same jump before it blows drops into the basin;
 *     it lifts only while it blows; the builder's check refuses a wake too short to ride, a tell under 1 s, no quiet spell, a solid in it;
 *     Easy's tell is longer and its wake wider and longer, one rule for every dive;
 *   3 let go early: letting go of Jump level with the middle ledge drops him out of the rising wake onto it, clear of her second dive; held
 *     on, the wake carries him into her second line. A re-press inside a live wake opens the leaf again and it lifts him (the lead's Q1:
 *     release only), and Down does nothing to the leaf;
 *   4 crosswind: a gust over the wake leans it with the wind, and jumped in on the upwind side it carries him up to the far high shelf;
 *   5 her great dive: armed as he reaches its mark, once; its wake lands him above the mist; then she is gone for good. Before he has
 *     stood above the mist, a respawn makes it whole again and it dives again when he comes back.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { diveFaults, diveEasy, layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { DIVE, DIVE_EASY, bodyMeets, diveBody, divePhase, wakeRide, type DiveRow } from './dive.ts';
import { DIVE_PIECE, type DivePiece } from './pieces/divePiece.ts';
import { fallsArtReady } from './w4FallsArt.ts';
import { PIECE_KINDS } from './pieces/index.ts';
import {
  CROSS_ROW, DIVE_CROSS_TOY, DIVE_GREAT_TOY, DIVE_LETGO_TOY, DIVE_LINE_TOY, DIVE_TOYS, DIVE_WAKE_TOY, GREAT_ROW, LETGO_ROW, LINE_ROW, WAKE_ROW,
} from './direct/diveHarness.ts';
import type { Pad } from './realPlay.ts';
import { readFileSync } from 'node:fs';
import { DIVE_ART, DIVE_INV, diveArtUrls, type DivePic } from './diveArt.ts';
import { loadInventory } from './art/catalogFiles.ts';
import { builtStageKeys, type BuiltStage } from './stageManifest.ts';
import { plainUrls } from './plainSheets.ts';

/** each painting's file name (diveArt.ts) */
const DIVE_FILES = { wakeTile: 'wake-tile', wakeCrown: 'wake-crown', laneTile: 'lane-tile', tallfall: 'tallfall', tuck: 'dive-tuck', plunge: 'dive-plunge', pullup: 'dive-pullup', flap: 'dive-flap' } as const;
/** a WebP's size from its header (VP8X: canvas; VP8L: lossless; VP8: lossy) */
function imageSize(u: URL): { w: number; h: number } {
  const b = readFileSync(u), kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 }; }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

type Setting = 'normal' | 'easy';
const SETTINGS = ['normal', 'easy'] as const;
const layOf = (id: string) => DIVE_TOYS.find(([t]) => t === id)![1];

/** play a toy in the real engine on its setting (its layouts registered while it runs) */
function play<T>(id: string, s: Setting, fn: (r: RealPlay, piece: DivePiece) => T): T {
  setDifficulty(s);
  const lay = layOf(id);
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => {
      const r = new RealPlay(id, 1);
      r.useRealInput();
      const piece = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dive') as unknown as DivePiece;
      assert.ok(piece, 'the stage runs a dive piece');
      return fn(r, piece);
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

/** frames until dive i is in this phase (at most `max` s); false if it never came */
function until(r: RealPlay, piece: DivePiece, i: number, phase: string, max = 30, pad: Pad = {}): boolean {
  for (let k = 0; k < max * 30; k++) {
    if (piece.phase(i).phase === phase) return true;
    r.frame(pad);
  }
  return false;
}

/**
 * a ride: from a stand at `from` on its floor, as dive i's wake starts, he presses Jump and keeps it held, steers `inDir` for `steerIn`
 * frames to get over the column, rides with the stick alone, and once `steerOut(r)` says so steers right to land; `release(r)` lets go of
 * Jump (the early drop). Up to 14 s. Returns where he landed, his highest feet and the frame the leaf opened
 */
function ride(r: RealPlay, piece: DivePiece, i: number, from: { x: number; floor: number }, o: { steerIn: number; inDir?: 1 | -1; steerOut: (r: RealPlay) => boolean; release?: (r: RealPlay) => boolean; land: (r: RealPlay) => boolean; early?: boolean; /** he leaves the stick alone while he rides (no keeping to the column's middle) */ hands?: false }) {
  r.stand(from.x, from.floor);
  if (!o.early) assert.ok(until(r, piece, i, 'wake'), 'the wake came');
  let top = Infinity, landed: { x: number; y: number } | null = null, leafAt = -1, let_ = false, out = false;
  for (let k = 0; k < 420 && !landed; k++) {
    if (!let_ && o.release?.(r)) let_ = true;
    const pad: Pad = k === 0 ? { press: true, jump: true } : let_ ? {} : { jump: true };
    if (k < o.steerIn) (o.inDir ?? 1) > 0 ? (pad.right = true) : (pad.left = true);
    // (once he heads for the ledge, he keeps on to it)
    else if (out || (out = o.steerOut(r))) pad.right = true;
    else if (!r.p.grounded && !let_ && o.hands !== false) {
      // (riding: he keeps himself over the middle of the column, as a player's thumb does)
      const mid = piece.wakeMiddle(i, r.p.y - 32);
      if (r.p.x < mid - 15) pad.right = true;
      else if (r.p.x > mid + 15) pad.left = true;
    }
    r.frame(pad);
    if (!r.p.grounded) top = Math.min(top, r.p.y);
    if ((r.e as unknown as { glide: { on: boolean } }).glide.on && leafAt < 0) leafAt = k;
    if (k > 5 && r.p.grounded && o.land(r)) landed = { x: r.p.x, y: r.p.y };
  }
  return { landed, top, leafAt, at: { x: r.p.x, y: r.p.y } };
}

test('the dive kind is registered, and a stage with no dives runs no dive piece', () => {
  assert.ok(PIECE_KINDS.some((k) => k.id === 'dive'));
  const k = PIECE_KINDS.find((q) => q.id === 'dive')!;
  assert.equal(k.start({ platforms: [] } as never, {} as never), null);
});

// ── 1 her line ──

for (const s of SETTINGS) {
  test(`${s}: her line is told first; her dive meets him in it, never a step out of it, never under the rock lip`, (t) => {
    const T = LINE_ROW;
    const res = (x: number) => play(DIVE_LINE_TOY, s, (r, piece) => {
      r.stand(x, T.floor);
      // (the tell first: the mist parts at least DIVE.tellMin s, Easy's longer, before her dive)
      assert.ok(until(r, piece, 0, 'tell'), 'the tell came');
      const t0 = r.t;
      assert.ok(until(r, piece, 0, 'dive'), 'her dive came');
      const told = r.t - t0;
      // (a full cycle more, standing there: one dive meets him or none does)
      r.wait(piece.rows[0].period);
      return { hits: piece.hits, told, stood: r.p.x };
    });
    const inLine = res(T.inLane), out = res(T.outLane), lip = res(T.underLip);
    t.diagnostic(`${s}: in her line ${inLine.hits} hits, out of it ${out.hits}, under the lip at x ${lip.stood} ${lip.hits}; told ${inLine.told.toFixed(2)} s`);
    assert.ok(inLine.told >= DIVE.tellMin * (s === 'easy' ? DIVE_EASY.tell : 1) - 0.05, `told ${inLine.told} s first`);
    assert.ok(inLine.hits >= 1, 'in her line, her dive meets him');
    assert.equal(out.hits, 0, 'a step out of her line, it never does');
    const d = layDirect(threadFixtureLevel(DIVE_LINE_TOY), layOf(DIVE_LINE_TOY)(s), s).dives![0];
    assert.ok(Array.from({ length: 21 }, (_, k) => diveBody(d, k / 20)).some((b) => bodyMeets(d, b, lip.stood, T.floor, 48)), 'the lip test stands him inside her reach');
    assert.equal(lip.hits, 0, 'tucked under the rock lip, it never does');
  });
}

// ── 2 the wake ──

for (const s of SETTINGS) {
  test(`${s}: jumped into as it blows, the wake lifts his open leaf to the high ledge; jumped before it blows, he drops into the basin`, (t) => {
    const T = WAKE_ROW;
    const go = (early: boolean) => play(DIVE_WAKE_TOY, s, (r, piece) => {
      if (early) assert.ok(until(r, piece, 0, 'quiet'));
      return ride(r, piece, 0, { x: T.basin0 - 20, floor: T.low }, {
        early, steerIn: 10,
        steerOut: (q) => q.p.y < T.high - 40 && q.p.vy >= -20,
        land: (q) => Math.abs(q.p.y - T.high) < 1 || Math.abs(q.p.y - T.basin) < 1,
      });
    });
    const f = go(false), miss = go(true);
    t.diagnostic(`${s}: ride: leaf at frame ${f.leafAt}, feet rose to ${Math.round(f.top)} (${Math.round(T.high - f.top)} px over the ledge), landed ${JSON.stringify(f.landed)}; early: landed ${JSON.stringify(miss.landed)}`);
    assert.ok(f.leafAt >= 0, 'the leaf opened');
    assert.ok(f.landed && Math.abs(f.landed.y - T.high) < 1 && f.landed.x > T.basin1, 'he landed on the high ledge');
    assert.ok(T.high - f.top >= 60, `with margin: ${Math.round(T.high - f.top)} px over the ledge`);
    assert.ok(miss.landed && Math.abs(miss.landed.y - T.basin) < 1, 'before the wake blows, he drops into the basin');
  });
}

test('the wake lifts only while it blows, inside its column', () => {
  play(DIVE_WAKE_TOY, 'normal', (r, piece) => {
    const T = WAKE_ROW, mid = (T.wake0 + T.wake1) / 2, y = (T.wakeTop + T.basin) / 2;
    assert.ok(until(r, piece, 0, 'tell'));
    assert.equal(piece.lifts(mid, y), false, 'not in the tell');
    assert.ok(until(r, piece, 0, 'wake'));
    assert.equal(piece.lifts(mid, y), true, 'in the wake');
    assert.equal(piece.lifts(T.wake1 + 5, y), false, 'not beside it');
    assert.equal(piece.lifts(mid, T.wakeTop - 5), false, 'not over its top');
    assert.ok(until(r, piece, 0, 'quiet'));
    assert.equal(piece.lifts(mid, y), false, 'not once it stops');
  });
});

test('the wake is shown first: a feather rides it up, and the stage check rides it to the high ledge (without it, out of reach)', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(DIVE_WAKE_TOY), layOf(DIVE_WAKE_TOY)(s), s);
    assert.equal(st.dives![0].feather, true);
    assert.deepEqual(validateStage(st).errors, []);
    const none = validateStage({ ...st, updrafts: [] });
    assert.ok(none.errors.some((e) => /exit platform .* not reachable/.test(e)), JSON.stringify(none.errors));
    // (the engine's own warm air never holds a wake: it lifts only while it blows, through the piece)
    assert.equal((st as unknown as { proto: { w4?: { updrafts?: unknown[] } } }).proto.w4?.updrafts, undefined);
  }
  setDifficulty('normal');
});

test('Easy softens every dive in one place: the tell x1.5, the wake 60 px wider and x1.5 longer, the cycle x1.5 from the same start', () => {
  const n = layDirect(threadFixtureLevel(DIVE_WAKE_TOY), layOf(DIVE_WAKE_TOY)('normal'), 'normal').dives![0];
  const e = layDirect(threadFixtureLevel(DIVE_WAKE_TOY), layOf(DIVE_WAKE_TOY)('easy'), 'easy').dives![0];
  assert.deepEqual(e, diveEasy(n));
  assert.equal(e.tell, n.tell * 1.5);
  assert.equal(e.wake.x1 - e.wake.x0, n.wake.x1 - n.wake.x0 + 60);
  assert.equal(e.wake.time, n.wake.time * 1.5);
  assert.equal(e.period, n.period * 1.5);
  assert.equal(e.offset, n.offset);
});

test('the builder\'s check: a tell under 1 s, no quiet spell, a wake too short to ride, a solid in the wake, a line going up: none lays', () => {
  const st = layDirect(threadFixtureLevel(DIVE_WAKE_TOY), layOf(DIVE_WAKE_TOY)('normal'), 'normal');
  const d = st.dives![0], world = { width: WAKE_ROW.width, height: 1300 };
  const f = (x: Partial<DiveRow>) => diveFaults([{ ...d, ...x }], st.platforms, world).join('; ');
  assert.equal(f({}), '');
  assert.match(f({ tell: 0.6 }), /tell 0.6 s is under 1 s/);
  assert.match(f({ period: d.tell + d.dive + d.wake.time + 0.5 }), /no quiet spell/);
  assert.match(f({ wake: { ...d.wake, time: wakeRide(d.wake) - 0.3 } }), /under the .* s it takes to ride/);
  assert.match(f({ wake: { ...d.wake, x0: WAKE_ROW.basin0 - 40 } }), /stands in its wake/);
  assert.match(f({ from: { x: d.from.x, y: d.to.y + 10 } }), /does not come down/);
  const bad = layOf(DIVE_WAKE_TOY)('normal');
  bad.beats[1].dives = [{ ...bad.beats[1].dives![0], tell: 0.5 }];
  assert.throws(() => layDirect(threadFixtureLevel(DIVE_WAKE_TOY), bad, 'normal'), /tell 0.5 s is under 1 s/);
});

test('her clock: tell, dive, wake, quiet, then again; a great dive waits, then goes once and is gone', () => {
  const d: DiveRow = { from: { x: 0, y: 0 }, to: { x: 0, y: 500 }, width: 100, period: 10, offset: 2, tell: 1.5, dive: 1, wake: { x0: 0, x1: 100, top: 0, bottom: 500, time: 3 } };
  assert.equal(divePhase(d, 1).phase, 'quiet');
  assert.equal(divePhase(d, 2.1).phase, 'tell');
  assert.equal(divePhase(d, 3.6).phase, 'dive');
  assert.equal(divePhase(d, 4.6).phase, 'wake');
  assert.equal(divePhase(d, 7.6).phase, 'quiet');
  assert.equal(divePhase(d, 12.1).phase, 'tell');
  const g = { ...d, once: { at: 0, above: 0, spire: { x: 0, y: 0 } } };
  assert.equal(divePhase(g, 50).phase, 'wait');
  assert.equal(divePhase(g, 50.1, 50).phase, 'tell');
  assert.equal(divePhase(g, 55.6, 50).phase, 'gone');
  assert.equal(divePhase(g, 500, 50).phase, 'gone');
});

// ── 3 let go early ──

for (const s of SETTINGS) {
  test(`${s}: her first wake would carry him through her second line: let go as it is told, drop out, and her second wake takes him up`, (t) => {
    const T = LETGO_ROW;
    const go = (letGo: boolean) => play(DIVE_LETGO_TOY, s, (r, piece) => {
      let told = NaN;
      const f = ride(r, piece, 0, { x: T.basin0 - 20, floor: T.low }, {
        steerIn: 10,
        // (he lets go once he is up the wake and her second line is told, the mist parting over him)
        release: letGo ? (q) => { const told2 = piece.phase(1).phase === 'tell' && q.p.y < T.basin - 200; if (told2 && Number.isNaN(told)) told = q.p.y; return told2; } : undefined,
        steerOut: () => false,
        land: (q) => Math.abs(q.p.y - T.basin) < 1 || Math.abs(q.p.y - T.high) < 1,
      });
      const dropped = { ...f, told, hits: piece.hits };
      if (!letGo) return { dropped, up: null };
      // (down in the basin, in her column: he waits out her second dive, and as its wake blows he jumps and rides it up to the ledge)
      const up = ride(r, piece, 1, { x: r.p.x, floor: T.basin }, {
        steerIn: 0,
        steerOut: (q) => q.p.y < T.high - 40 && q.p.vy >= -20,
        land: (q) => Math.abs(q.p.y - T.high) < 1 || Math.abs(q.p.y - T.basin) < 1,
      });
      return { dropped, up: { ...up, hits: piece.hits } };
    });
    const early = go(true), held = go(false);
    t.diagnostic(`${s}: let go at feet ${Math.round(early.dropped.told)}: landed ${JSON.stringify(early.dropped.landed)}; second wake landed ${JSON.stringify(early.up?.landed)}, ${early.up?.hits} hits; held on: feet rose to ${Math.round(held.dropped.top)}, ${held.dropped.hits} hits`);
    assert.ok(early.dropped.told < T.basin - 100, 'he was well up the wake when he let go');
    assert.ok(early.dropped.landed && Math.abs(early.dropped.landed.y - T.basin) < 1, 'let go, he drops out of the wake into the basin');
    assert.ok(early.up?.landed && Math.abs(early.up.landed.y - T.high) < 1 && early.up.landed.x > T.basin1, 'her second wake takes him up to the high ledge');
    assert.equal(early.up?.hits, 0, 'and neither dive ever meets him');
    assert.ok(held.dropped.hits >= 1, 'held on, the first wake carries him into her second line');
  });
}

test('the lead\'s Q1: Down does nothing to the leaf in a wake; letting go drops him; a re-press inside the live wake opens it and lifts him again', () => {
  const T = WAKE_ROW;
  play(DIVE_WAKE_TOY, 'normal', (r, piece) => {
    assert.ok(until(r, piece, 0, 'wake'));
    const mid = (T.wake0 + T.wake1) / 2;
    r.fly(mid, T.basin - 120, 0, 60, 0);
    r.frame({ press: true, jump: true });
    for (let k = 0; k < 20; k++) r.frame({ jump: true, down: true });
    assert.ok(r.p.vy < -100, `Jump and Down held, he still rises: vy ${Math.round(r.p.vy)}`);
    for (let k = 0; k < 12; k++) r.frame({});
    assert.ok(r.p.vy > 0, `let go, he drops: vy ${Math.round(r.p.vy)}`);
    assert.equal(piece.phase(0).phase, 'wake', 'still inside the live wake');
    r.frame({ press: true, jump: true });
    for (let k = 0; k < 15; k++) r.frame({ jump: true });
    assert.ok(r.p.vy < -100, `pressed again inside the wake, the leaf opens and lifts him: vy ${Math.round(r.p.vy)}`);
  });
});

// ── 4 crosswind ──

for (const s of SETTINGS) {
  test(`${s}: a gust over the wake leans it with the wind; jumped in upwind, it carries him up to the far high shelf`, (t) => {
    const T = CROSS_ROW;
    const f = play(DIVE_CROSS_TOY, s, (r, piece) => {
      // (he jumps in on the upwind side and keeps to the column's middle as it leans with the gust: the lean is where the lift is,
      //  'the lean' below; a rider's steer can hold against this gust either way, so the flight proves the ride, not the lean)
      const out = ride(r, piece, 0, { x: T.basin0 - 20, floor: T.low }, {
        steerIn: 8,
        steerOut: (q) => q.p.y < T.high - 40 && q.p.vy >= -20,
        land: (q) => Math.abs(q.p.y - T.high) < 1 || Math.abs(q.p.y - T.basin) < 1,
      });
      return out;
    });
    t.diagnostic(`${s}: feet rose to ${Math.round(f.top)}, landed ${JSON.stringify(f.landed)}`);
    assert.ok(f.landed && Math.abs(f.landed.y - T.high) < 1 && f.landed.x >= T.high0, 'he landed on the far high shelf');
  });
}

test('the lean: while the gust blows, the column stands over with the wind, more the higher it goes; upright when it is still', () => {
  const T = CROSS_ROW;
  play(DIVE_CROSS_TOY, 'normal', (r, piece) => {
    const y = T.wakeTop + 20;
    assert.ok(until(r, piece, 0, 'wake'));
    r.wait(0.6);
    const lowX = T.wake1 + 10, topX = T.wake1 + Math.round(T.lean * (T.basin - y) * 0.6);
    assert.equal(piece.lifts(T.wake0 + 5, T.basin - 5), true, 'its foot stays put');
    assert.equal(piece.lifts(topX, y), true, `its top leans with the wind (x ${topX})`);
    assert.equal(piece.lifts(lowX, T.basin - 5), false, 'not at its foot');
  });
});

// ── 5 her great dive ──

for (const s of SETTINGS) {
  test(`${s}: her great dive: armed at its mark, its wake lands him above the mist, then she is gone for good`, (t) => {
    const T = GREAT_ROW;
    const f = play(DIVE_GREAT_TOY, s, (r, piece) => {
      r.stand(T.at - 200, T.low);
      r.wait(4);
      assert.equal(piece.phase(0).phase, 'wait', 'she waits for him');
      r.stand(T.at + 20, T.low);
      r.frame();
      assert.equal(piece.phase(0).phase, 'tell', 'armed as he reaches its mark');
      const out = ride(r, piece, 0, { x: T.basin0 - 20, floor: T.low }, {
        steerIn: 10,
        steerOut: (q) => q.p.y < T.high - 40 && q.p.vy >= -20,
        land: (q) => Math.abs(q.p.y - T.high) < 1 || Math.abs(q.p.y - T.basin) < 1,
      });
      r.wait(8);
      const after = piece.phase(0).phase;
      // (back down by the falls: she never dives again)
      r.stand(T.lineX, T.basin);
      r.wait(20);
      return { ...out, done: piece.done[0], after, end: piece.phase(0).phase, hits: piece.hits };
    });
    t.diagnostic(`${s}: landed ${JSON.stringify(f.landed)}, done ${f.done}, then ${f.after} and ${f.end}, ${f.hits} hits`);
    assert.ok(f.landed && Math.abs(f.landed.y - T.high) < 1 && f.landed.x > T.basin1, 'he landed above the mist');
    assert.equal(f.done, true);
    assert.equal(f.after, 'gone');
    assert.equal(f.end, 'gone', 'she never dives again');
    assert.equal(f.hits, 0);
  });
}

test('her great dive, missed (its wake blown out with him still below): she comes again a little after, while he is at its mark', () => {
  const T = GREAT_ROW;
  play(DIVE_GREAT_TOY, 'normal', (r, piece) => {
    r.stand(T.at + 20, T.low);
    r.frame();
    assert.ok(until(r, piece, 0, 'gone'), 'gone once it has dived and blown');
    const t0 = r.t;
    assert.ok(until(r, piece, 0, 'tell', 10), 'she comes again');
    assert.ok(r.t - t0 >= DIVE.again - 0.05, `after ${(r.t - t0).toFixed(2)} s`);
    assert.equal(piece.done[0], false);
  });
});

test('her great dive is whole again on a respawn until he has stood above the mist', () => {
  const T = GREAT_ROW;
  play(DIVE_GREAT_TOY, 'normal', (r, piece) => {
    r.stand(T.at + 20, T.low);
    r.frame();
    assert.ok(Number.isFinite(piece.armed[0]));
    assert.ok(until(r, piece, 0, 'gone'), 'gone once it has dived and blown');
    (r.e as unknown as { respawnAtCheckpoint(w: string): void }).respawnAtCheckpoint('pit');
    assert.equal(piece.phase(0).phase, 'wait', 'whole again: she waits for him');
    r.stand(T.at + 20, T.low);
    r.frame();
    assert.equal(piece.phase(0).phase, 'tell', 'and dives again when he comes');
  });
});

test('her paintings (diveArt.ts): each file in the game at 2x its world size, each with its catalog row; the piece draws no other bird', () => {
  const csv = readFileSync(new URL('../../reference/art/CATALOG-MASTER.csv', import.meta.url), 'utf8');
  for (const [k, file] of Object.entries(DIVE_FILES)) {
    const size = imageSize(new URL(`../assets/w4-46/${file}.webp`, import.meta.url));
    assert.deepEqual(size, { w: DIVE_ART[k as keyof typeof DIVE_ART].w * 2, h: DIVE_ART[k as keyof typeof DIVE_ART].h * 2 }, `${file}.webp is 2x its world size`);
    assert.ok(csv.includes(`\nw4-46#${file},`) && csv.includes(`src/assets/w4-46/${file}.webp`), `catalog row w4-46#${file}`);
  }
  const src = readFileSync(new URL('./pieces/divePiece.ts', import.meta.url), 'utf8');
  assert.ok(!/sovereignSprite|SOVEREIGN_FRAMES|sovereignAtlas/.test(src), 'her stand-in frames are gone (new replaces old)');
});

test('her paintings are in the art inventory (inventory.ts): each row names the very file diveArt loads, at its size, in game', async () => {
  const w4 = await loadInventory(4), cast = await loadInventory('cast');
  for (const [k, id] of Object.entries(DIVE_INV) as Array<[DivePic, string]>) {
    const r = w4.byId(id) ?? cast.byId(id);
    assert.ok(r, `${id} is in the inventory`);
    assert.equal(r!.file, `src/assets/w4-46/${DIVE_FILES[k]}.webp`, id);
    assert.deepEqual([r!.w, r!.h], [DIVE_ART[k].w * 2, DIVE_ART[k].h * 2], `${id}: its pixels are 2x its world size`);
    assert.equal(r!.status, 'in game', id);
  }
});

test('a stage that lays dives loads her paintings before its first frame (stageReady: dive-art, plain pictures); one without, never', () => {
  const st = layDirect(threadFixtureLevel(DIVE_WAKE_TOY), layOf(DIVE_WAKE_TOY)('normal'), 'normal');
  const keys = builtStageKeys(st as unknown as BuiltStage);
  assert.ok(keys.includes('dive-art'));
  const urls = plainUrls(keys);
  for (const u of diveArtUrls()) assert.ok(urls.includes(u), u);
  assert.equal(diveArtUrls().length, 8);
  const plain = builtStageKeys({ ...st, dives: undefined } as unknown as BuiltStage);
  assert.ok(!plain.includes('dive-art'));
});

test('every dive toy lays on both settings and passes the stage check', () => {
  for (const [id, lay] of DIVE_TOYS) for (const s of SETTINGS) {
    setDifficulty(s);
    const st = layDirect(threadFixtureLevel(id), lay(s), s);
    assert.ok(st.dives?.length, `${id} ${s} lays its dives`);
    assert.deepEqual(validateStage(st).errors, [], `${id} ${s}`);
  }
  setDifficulty('normal');
});

test('her great dive\'s spray stamps no picture over the view (one soft veil there: stamped mist puffs read as rows of ovals); its painted plumes rise only off her water', async () => {
  // (the falls set "loads" here, so its pictures are drawn and can be counted: a stand-in Image that loads at once)
  const made: object[] = [];
  const g = globalThis as { Image?: unknown };
  const had = g.Image;
  g.Image = class { onload: (() => void) | null = null; onerror: (() => void) | null = null; width = 2048; height = 2048; naturalWidth = 2048; naturalHeight = 2048; complete = true; private s = '';
    constructor() { made.push(this); }
    get src() { return this.s; }
    set src(v: string) { this.s = v; setTimeout(() => this.onload?.(), 0); } };
  try {
    fallsArtReady();
    await new Promise((r) => setTimeout(r, 20));
    assert.ok(fallsArtReady(), 'the falls set is in');
    const T = GREAT_ROW;
    const st = layDirect(threadFixtureLevel(DIVE_GREAT_TOY), layOf(DIVE_GREAT_TOY)('normal'), 'normal');
    const piece = DIVE_PIECE.start(st as never, undefined as never) as unknown as DivePiece & { step(dt: number, h: unknown): void; draw(c: unknown, l: string, h: unknown): void };
    const d = st.dives![0];
    const host = { t: 0, easy: false, player: { x: T.at + 20, y: T.low, height: 60, grounded: true }, platforms: [], say() {}, focus() {}, frame() {},
      view: { x: d.to.x - 422, y: d.wake.bottom - 300, w: 844, h: 390, zoom: 1 } };
    piece.step(1 / 30, host);
    assert.ok(Number.isFinite(piece.armed[0]), 'armed at its mark');
    for (const [phase, at] of [['dive', d.tell + d.dive * 0.8], ['wake', d.tell + d.dive + d.wake.time * 0.2]] as const) {
      host.t = piece.armed[0] + at;
      piece.step(1 / 30, host);
      assert.equal(piece.phase(0).phase, phase);
      const drawn = (layer: string) => {
        // (each call kept with where it lands: the translate and flip in force, kept through save/restore)
        const calls: Array<{ k: string; a: unknown[]; at: { x: number; y: number; sx: number } }> = [];
        let at = { x: 0, y: 0, sx: 1 };
        const kept: Array<typeof at> = [];
        const ctx = new Proxy({ globalAlpha: 1 } as Record<string | symbol, unknown>, {
          get(o, k) {
            if (k in o) return o[k];
            if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
            if (k === 'save') return () => { kept.push(at); };
            if (k === 'restore') return () => { at = kept.pop() ?? at; };
            if (k === 'translate') return (x: number, y: number) => { at = { ...at, x: at.x + x * at.sx, y: at.y + y }; };
            if (k === 'scale') return (x: number) => { at = { ...at, sx: at.sx * Math.sign(x) }; };
            return (...a: unknown[]) => { calls.push({ k: String(k), a, at }); };
          },
          set(o, k, v) { o[k] = v; return true; },
        });
        piece.draw(ctx, layer, host);
        return calls;
      };
      const falls = (c: Array<{ k: string; a: unknown[]; at: { x: number; y: number; sx: number } }>) => c.filter((q) => q.k === 'drawImage' && made.includes(q.a[0] as object));
      const screen = drawn('screen');
      assert.equal(screen.filter((q) => q.k === 'drawImage').length, 0, `${phase}: nothing stamped over the view`);
      assert.equal(screen.filter((q) => q.k === 'fillRect').length, 1, `${phase}: one veil`);
      const rise = falls(drawn('world'));
      assert.ok(rise.length >= 5, `${phase}: the spray rises off her water (${rise.length} plumes)`);
      for (const q of rise) {
        const [, , , , , x, y, w, h] = q.a as number[];
        const mid = q.at.x + (x + w / 2) * q.at.sx, foot = q.at.y + y + h;
        assert.ok(mid > d.wake.x0 - 150 && mid < d.wake.x1 + 150, `${phase}: a plume over her water (x ${Math.round(mid)})`);
        assert.ok(Math.abs(foot - (d.wake.bottom + 20)) < 1, `${phase}: standing on her water (foot ${Math.round(foot)})`);
      }
    }
  } finally {
    g.Image = had;
  }
});
