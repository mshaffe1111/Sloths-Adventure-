/**
 * ONE SLOW LOOK ALONG IT (lookAlong.ts, pieces/lookAlongPiece.ts, engine.ts stepTravel; ENG-W6TIDE), on the real engine and the toy 6-73:
 *   it goes and comes back   as he stands at its flag: along its points, home to the very picture it left
 *   all is held              not a pixel of him, not a tick of the stage's time, nothing that runs
 *   a press ends it          a tap or a step, at once; a thumb held since before is none; what ended it is spent, a thumb still held walks him on
 *   his jump is kept         pressed after the press that ended it, on the picture's way home: he stands till it is home, then takes off (6-2 upright, 12-23: it was thrown away, and he walked off the lip)
 *   once                     never twice, never on a put-back
 *   who needs it             upright; sideways only where the row says so; nobody for whom it fits in the picture already
 *   the rows                 alongFaults throws on each bad one, in words
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MARKS, MARKS_TOY, marksToyLayout } from './direct/tideHarness.ts';
import { sayLook, ALONG, alongRow, startTravel, stepTravel, TRAVEL, travelEye, travelTime, type LookAlongRow, type Travel } from './lookAlong.ts';
import { LookAlongPiece } from './pieces/lookAlongPiece.ts';
import { setDifficulty } from './difficulty.ts';
import type { PieceHost } from './stagePiece.types.ts';

const FLAG = MARKS.pit[1] + 200;
type E = { camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; travelLook: Travel | null; gameTime: number; pieces: Array<{ kind: string }>; canvas: { width: number; height: number } };
const E = (r: RealPlay) => r.e as unknown as E;
function onToy<T>(fn: () => T, layout: (s: 'normal' | 'easy') => DirectLayout = marksToyLayout): T {
  setDifficulty('normal');
  DIRECT_LEVELS[MARKS_TOY] = { id: MARKS_TOY, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(MARKS_TOY), fn); } finally { delete DIRECT_LEVELS[MARKS_TOY]; }
}
const run = (r: RealPlay, n: number, pad: Pad, each?: () => void) => { for (let i = 0; i < n; i++) { r.frame(pad); each?.(); } };
/** him set down beside the flag, the picture come to rest; the row's `sideways` on, so it runs on any test's screen */
const both = (s: 'normal' | 'easy'): DirectLayout => { const L = marksToyLayout(s); for (const b of L.beats) for (const q of b.lookAlong ?? []) q.sideways = true; return L; };
/** (the harness runs no camera: the picture is set on him, as it would have come to rest) */
function at(x: number): RealPlay { const r = new RealPlay(MARKS_TOY, 1), c = E(r).camera; r.stand(x, MARKS.land); c.x = x - c.viewportWidth / 2; c.y = MARKS.land - c.viewportHeight * 0.6; return r; }
const until = (r: RealPlay, pad: Pad = {}, most = 120): boolean => { for (let i = 0; i < most && !E(r).travelLook; i++) r.frame(pad); return !!E(r).travelLook; };

test('he stands at the flag: the picture goes along the stretch and comes home to where it was, and all is held meanwhile', () => {
  onToy(() => {
    const r = at(FLAG - 20), e = E(r);
    assert.ok(until(r), 'it sets off');
    const l = e.travelLook!, home = { x: e.camera.x, y: e.camera.y }, him = { x: r.p.x, y: r.p.y, hp: r.p.hp }, time = e.gameTime, moving = JSON.stringify(r.stage.platforms.map((p) => [p.x, p.y]));
    let far = -Infinity, n = 0, step = 0, was = e.camera.x;
    while (e.travelLook && n++ < 400) { r.frame({}); far = Math.max(far, e.camera.x + e.camera.viewportWidth / 2); if (e.travelLook) step = Math.max(step, Math.abs(e.camera.x - was)); was = e.camera.x; assert.ok(!e.travelLook || (r.p.x === him.x && r.p.y === him.y && r.p.hp === him.hp), 'he is held'); assert.ok(!e.travelLook || e.gameTime === time, 'the stage\'s time is held'); }
    assert.ok(Math.abs(far - (MARKS.pool[0] + MARKS.pool[1]) / 2) < 3, `to the end of the stretch: ${Math.round(far)}`);
    assert.ok(Math.abs(e.camera.x - home.x) < 1 && Math.abs(e.camera.y - home.y) < 1, `home: ${e.camera.x}, ${e.camera.y} of ${home.x}, ${home.y}`);
    assert.ok(Math.abs(n / 30 - travelTime(l)) < 0.15 && travelTime(l) <= ALONG.longest, `${n / 30} s of ${travelTime(l)}`);
    assert.equal(JSON.stringify(r.stage.platforms.map((p) => [p.x, p.y])), moving, 'nothing moved');
    assert.ok(step < 95, `never a jump of the picture: ${Math.round(step)} px a frame at the most`);
  }, both);
});

test('a tap or a step ends it at once; a thumb held since before does not; the press is spent, a thumb still held walks him on', () => {
  onToy(() => {
    for (const [what, pad] of [['a step', { right: true }], ['a flick', { press: true, jump: true }], ['a tap', { punch: true }]] as Array<[string, Pad]>) {
      const r = at(FLAG - 20), e = E(r);
      assert.ok(until(r));
      run(r, 20, {});
      let n = 0;
      r.frame(pad);
      while (e.travelLook && n++ < 60) r.frame(what === 'a step' ? pad : {});
      assert.ok(n / 30 <= TRAVEL.quick + 0.04, `${what}: home in ${n / 30} s`);
      const y = r.p.y;
      let up = 0;
      run(r, 6, what === 'a step' ? pad : {}, () => { up = Math.max(up, y - r.p.y); });
      if (what === 'a step') assert.ok(r.p.vx > 100, 'he walks on');
      else assert.ok(up === 0 && !r.p.punching, `${what} was the look's, not his`);
    }
    // (a flick in its last moment, too late to cut it short: no jump off the flag as it ends)
    const f = at(FLAG - 20);
    assert.ok(until(f));
    while (E(f).travelLook!.t < travelTime(E(f).travelLook!) - 0.04) f.frame({});
    f.frame({ press: true, jump: true });
    const y0 = f.p.y;
    let hop = 0;
    run(f, 8, {}, () => { hop = Math.max(hop, y0 - f.p.y); });
    assert.ok(!E(f).travelLook && hop === 0 && f.p.grounded, 'a flick as it ends is spent too');
    const r = at(FLAG - 20), e = E(r);
    assert.ok(until(r));
    // (a thumb already down as it began: written in as held)
    (e.travelLook as unknown as { held: number }).held = 2;
    run(r, 20, { right: true });
    assert.ok(e.travelLook && !e.travelLook.cut, 'held since before: it goes on');
  }, both);
});

test('a step ends it and a jump comes on its way home: he stands till the picture is home, then jumps; and a jump that ended it, alone, is still spent', () => {
  onToy(() => {
    for (const late of [1, 3, 6, 8]) {
      const r = at(FLAG - 20), e = E(r);
      assert.ok(until(r));
      run(r, 12, {});
      const x = r.p.x, y = r.p.y;
      run(r, late, { right: true });
      assert.ok(e.travelLook, `${late} frames after the step the picture is still on its way`);
      r.frame({ right: true, press: true, jump: true });
      for (let n = 0; e.travelLook && n < 30; n++) { r.frame({ right: true, jump: true }); if (e.travelLook) assert.ok(r.p.x === x && r.p.y === y, 'he stands while it comes home'); }
      let up = 0, went = 0;
      run(r, 8, { right: true, jump: true }, () => { up = Math.max(up, y - r.p.y); if (!went && up > 0) went = r.p.x - x; });
      assert.ok(up > 60, `a jump ${late} frames after the step: he rises ${Math.round(up)} px`);
      assert.ok(went < 40, `off the ground where he stood, not after a walk: ${Math.round(went)} px on`);
    }
    // (a flick that ended it, its thumb still down as the picture comes home)
    const r = at(FLAG - 20), e = E(r);
    assert.ok(until(r));
    run(r, 12, {});
    const y = r.p.y;
    let up = 0;
    r.frame({ press: true, jump: true });
    while (e.travelLook) r.frame({ jump: true });
    run(r, 6, { jump: true }, () => { up = Math.max(up, y - r.p.y); });
    assert.equal(up, 0, 'the look\'s press, not his');
  }, both);
});

test('once for each flag: never twice, and never as he is put back at it', () => {
  onToy(() => {
    const r = at(FLAG - 20), e = E(r);
    assert.ok(until(r));
    while (e.travelLook) r.frame({});
    run(r, 30, { right: true }); run(r, 60, { left: true });
    r.stand(FLAG, MARKS.land);
    assert.ok(!until(r), 'never twice');
    // (put back at the flag before he ever stood there: none, however long he stands; he walks off and comes again: there it is)
    const q = at(FLAG - 400), piece = E(q).pieces.find((w) => w.kind === 'lookAlong') as unknown as LookAlongPiece;
    piece.respawn();
    q.stand(FLAG - 20, MARKS.land);
    assert.ok(!until(q), 'not on a put-back');
    q.stand(FLAG - 300, MARKS.land); run(q, 5, {});
    q.stand(FLAG - 20, MARKS.land);
    assert.ok(until(q), 'come again on his own feet');
  }, both);
});

test('who needs it: upright; sideways only where the row says so; nobody for whom the stretch is in the picture', () => {
  const row = (o: Partial<LookAlongRow> = {}): LookAlongRow => ({ at: 500, floor: 700, path: [[1200, 650], [1700, 650]], ...o });
  const asks = (r: LookAlongRow, w: number, h: number): number => {
    let n = 0;
    const host = { player: { x: 500, y: 700, vx: 0, grounded: true }, view: { x: 300, y: 200, w, h, zoom: 1 }, travel: () => { n++; } } as unknown as PieceHost, p = new LookAlongPiece([r]);
    for (let i = 0; i < 30; i++) p.step(1 / 30, host);
    return n;
  };
  assert.equal(asks(row(), 620, 1340), 1, 'upright');
  assert.equal(asks(row(), 1340, 620), 0, 'sideways, by default');
  assert.equal(asks(row({ sideways: true }), 1340, 620), 1, 'sideways, asked for and not fitting');
  assert.equal(asks(row({ sideways: true }), 1500, 620), 0, 'sideways, asked for, and all of it in the picture');
  assert.equal(asks(row({ path: [[700, 650]] }), 620, 1340), 0, 'upright, and all of it in the picture');
  assert.equal(asks(row({ at: 900 }), 620, 1340), 0, 'not at its flag');
});

test('with less motion asked for it cuts there and back; its corners are rounded', () => {
  const l = startTravel(alongRow({ at: 0, floor: 0, path: [[400, 0], [400, 400]] }, { x: 0, y: 0 }), { x: 0, y: 0 }, true)!;
  const seen = new Set<string>();
  for (let on = true; on; ) { const e = travelEye(l); seen.add(`${e.x},${e.y}`); on = stepTravel(l, false, 1 / 30); }
  assert.deepEqual([...seen], ['400,400', '0,0']);
  const m = startTravel(alongRow({ at: 0, floor: 0, path: [[400, 0], [400, 400]] }, { x: 0, y: 0 }), { x: 0, y: 0 }, false)!;
  let turn = 0, a: { x: number; y: number } | null = null, b: { x: number; y: number } | null = null;
  while (m.t < m.go) { const e = travelEye(m); if (a && b) turn = Math.max(turn, Math.hypot(e.x - 2 * b.x + a.x, e.y - 2 * b.y + a.y)); a = b; b = e; stepTravel(m, false, 1 / 30); }
  assert.ok(turn < 9, `no sharp corner: ${turn.toFixed(1)} px a frame a frame`);
});

test('the rows: each bad one throws as the level is laid, in words', () => {
  const lay = (o: Partial<LookAlongRow>, twice = false) => () => {
    const L = marksToyLayout('normal'), b = L.beats.find((q) => q.lookAlong)!;
    b.lookAlong = [{ ...b.lookAlong![0], ...o }, ...(twice ? [b.lookAlong![0]] : [])];
    return layDirect(threadFixtureLevel(MARKS_TOY), L, 'normal');
  };
  assert.doesNotThrow(lay({}));
  assert.doesNotThrow(lay({ at: 150, floor: MARKS.low, path: [[600, 1100]] }), 'the start is a place too');
  assert.throws(lay({}, true), /is laid twice/);
  assert.throws(lay({ at: FLAG + 40 }), /no flag stands there/);
  assert.throws(lay({ path: [] }), /goes nowhere/);
  assert.throws(lay({ path: [[90000, 100]] }), /leaves the world/);
  assert.throws(lay({ speed: 1900 }), /1900 px\/s/);
  assert.throws(lay({ speed: 100 }), /100 px\/s/);
  assert.throws(lay({ path: [[4000, 600]] }), /over 2\.6/);
});

test('a line that looks at what it speaks of: over to it with him still in the picture, his card up all the while; nothing moves if it is there to see already (ENG-W7DIG)', () => {
  const up = { x: 7719, y: 2016, w: 440, h: 952 }, him = { x: 7851, y: 2540 }, at = [7660, 2405] as const, l = sayLook(at, up, him)!;
  assert.ok(l.said); const [x, y] = l.path[0], v = { x: x - up.w / 2, y: y - up.h / 2 };
  assert.ok(him.x < v.x + up.w - 80 && him.y < v.y + up.h - 80, 'he is in it'); assert.ok(at[0] > v.x + 100 && at[1] > v.y + 100, 'and it is');
  assert.equal(sayLook(at, { x: 7415, y: 2242, w: 1168, h: 540 }, him), null);
});
