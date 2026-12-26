/**
 * YOU GO ONE WAY, HE GOES THE OTHER (twoWays.ts, pieces/waysPiece.ts, direct/waysHarness.ts; ENG-W6MUD), the rule alone and on the real engine.
 *   two sentences   a knock: a breath later the stone; a face: a breath later his floor goes up
 *   kept            a knock or a tread before he is there is answered as soon as he is
 *   never stranded  a stone stays out for good once he has gone up from it; after any nonsense the way up is open
 *   the window      shuts only with each on his new side
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { newWays, stepWays, stoneHolds, WAYS, waysFaults, floorGoes, inWind, showNow, slotLit, windOf, windOn, type Him, type WaysEvent, type WaysRow } from './twoWays.ts';
import { TOWER, WAYS_ROW as ROW, WAYS_TOY, waysRow, waysToyLayout } from './direct/waysHarness.ts';
import { breathNow } from './faceStone.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { climbTower, onTower, pieceOf } from '../../tools/difficulty/waysHand.ts';

const DT = 1 / 30, { x, y } = TOWER;
/** the rule by itself, Pokey put where a test wants him */
function play(row: WaysRow = ROW, easy = false) {
  const s = newWays(row), log: Array<{ t: number; what: WaysEvent; id: string }> = [], him: Him = { x: x(100), y: y(0), grounded: true, facing: 1, pushes: false, taps: false, stone: -1, crack: -1 };
  const run = (secs: number, more: Partial<Him> = {}) => { Object.assign(him, { pushes: false, taps: false, stone: -1, crack: -1 }, more); for (let k = 0; k < Math.round(secs / DT); k++) { stepWays(row, s, DT, him, easy, (what, id) => log.push({ t: s.t, what, id })); him.taps = false; } };
  const at = (what: WaysEvent, id: string) => log.find((q) => q.what === what && q.id === id)?.t ?? NaN, n = (what: WaysEvent, id?: string) => log.filter((q) => q.what === what && (id === undefined || q.id === id)).length;
  const knock = (i: number) => { const q = row.stones[i].spot; run(DT, { x: q.x, y: q.floor, facing: q.looks, pushes: true }); }, tread = (i: number, secs = DT) => { const q = row.treads[i]; run(secs, { x: (q.x0 + q.x1) / 2, y: q.floor }); };
  return { s, log, run, at, n, knock, tread };
}

test('a knock, and a breath later the stone comes, both settings; it stays out for its time, never goes under Pokey, and comes again', () => {
  for (const easy of [false, true]) {
    const p = play(ROW, easy);
    p.knock(0);
    p.run(breathNow(easy) + 1, { x: x(150), y: y(0) });
    assert.ok(Math.abs(p.at('out', 'A') - p.at('knock', 'A') - breathNow(easy) - WAYS.slide) < 0.12, `${(p.at('out', 'A') - p.at('knock', 'A')).toFixed(2)} s`);
    p.run(20, { x: x(250), y: y(125), stone: 0 });
    assert.ok(stoneHolds(p.s, 0) && p.n('in') === 0, 'he stands on it: it stays');
    p.run(WAYS.out + 1, { x: x(100), y: y(0) });
    assert.ok(!stoneHolds(p.s, 0) && p.n('in', 'A') === 1);
    p.knock(0);
    p.run(breathNow(easy) + 1, { x: x(150), y: y(0) });
    assert.ok(stoneHolds(p.s, 0), 'and again');
  }
});

test('leaning on the spot for long is one knock; a knock too many costs nothing', () => {
  const p = play(), q = ROW.stones[0].spot;
  p.run(1.5, { x: q.x, y: q.floor, facing: 1, pushes: true });
  assert.equal(p.n('knock'), 1);
  { const l = play(); l.run(20, { x: q.x, y: q.floor, facing: 1, pushes: true }); assert.deepEqual([l.n('knock'), l.n('in')], [1, 1], 'he leans on through the whole of it: the stone comes and goes once'); }
  for (let k = 0; k < 4; k++) p.run(DT, { x: q.x, y: q.floor, facing: 1, taps: true });
  p.run(3, { x: x(150), y: y(0) });
  assert.ok(Math.abs(p.at('out', 'A') - p.at('knock', 'A') - breathNow(false) - WAYS.slide) < 0.12);
});

test('he shows at once that he has heard: on his feet, his face to the wall, and he does not take a step before he has to', () => {
  const p = play();
  p.run(5);
  assert.ok(p.s.idle > WAYS.sits, 'he sat');
  p.s.face = 1;
  p.knock(0);
  p.run(DT, { x: x(150), y: y(0) });
  assert.deepEqual([p.s.face, p.s.idle, p.s.doing], [-1, 0, 'waits']);
});

test('NO KNOCK IS LOST: a stone on its way back in has not heard yet; a knock then, or a tap, brings it again a breath later, at whatever moment (ENG-BOTS2, 12-23)', () => {
  for (const easy of [false, true]) for (const tap of [false, true]) for (let k = 0; k <= 14; k++) {
    const p = play(ROW, easy), away = { x: x(100), y: y(0) }; p.knock(0); p.run(breathNow(easy) + 0.5, away); let n = 0; while (p.n('in', 'A') === 0 && n++ < 200) p.run(DT, away); const out = () => p.log.filter((q) => q.what === 'out' && q.id === 'A').length;
    p.run(k * DT, away); const was = out(); if (tap) p.run(DT, { x: ROW.stones[0].spot.x, y: y(0), facing: 1, taps: true }); else p.knock(0); p.run(breathNow(easy) + WAYS.slide * 2 + 0.3, away); assert.ok(out() === was + 1 && stoneHolds(p.s, 0), `${easy} ${tap}: knocked ${(k * DT).toFixed(2)} s after it turned back`);
  }
});

test('a face, and a breath later his floor goes up; its stone below him comes out then and stays: whoever falls back finds the way open', () => {
  const p = play();
  p.tread(0);
  p.run(6, { x: x(100), y: y(0) });
  assert.ok(Math.abs(p.at('lifts', 'one') - p.at('tread', 'one') - breathNow(false)) < 0.1);
  assert.equal(p.s.at, 'in1');
  p.run(30, { x: x(100), y: y(0) });
  assert.ok(stoneHolds(p.s, 0) && p.n('in') === 0);
});

test('the face in the wind counts only if he stays on it for the whole breath; the wind carries off whoever stands, not further than its end, and nobody in the air', () => {
  const p = play();
  p.tread(0); p.run(6, { x: x(100), y: y(0) });
  p.tread(1, 1.2); p.run(4, { x: x(20), y: y(480) });
  assert.deepEqual([p.n('left it', 'two'), p.s.at], [1, 'in1']);
  p.tread(1, breathNow(false) + 0.2); p.run(3, { x: x(20), y: y(480) });
  assert.equal(p.s.at, 'in2');
  assert.ok(windOn(ROW, x(90), y(480), true) < 0);
  assert.deepEqual([windOn(ROW, x(90), y(480), false), windOn(ROW, x(10), y(480), true), windOn(ROW, x(90), y(240), true)], [0, 0, 0]);
});

/** both of them up at the window, Pokey still outside */
const atWindow = () => { const p = play(); p.tread(0); p.run(6, { x: x(100), y: y(0) }); p.tread(1, 2.2); p.run(3, { x: x(100), y: y(480) }); assert.equal(p.s.at, 'in2'); return p; };
test('they change sides: he waits till Pokey is in, walks out, and the window shuts; never while Pokey is in it or outside', () => {
  const p = atWindow();
  p.run(5, { x: x(262), y: y(480) });
  assert.equal(p.s.at, 'in2', 'he lets him go first');
  p.run(3, { x: x(356), y: y(480) });
  assert.equal(p.s.at, 'out2');
  assert.equal(p.n('shut'), 0, 'Pokey still stands in it');
  p.run(3, { x: x(250), y: y(480) });
  assert.equal(p.n('shut'), 0, 'Pokey is outside again');
  p.run(1, { x: x(450), y: y(480) });
  assert.ok(p.n('shut') === 1 && p.s.shut[0] === 1);
});

test('a knock while he is still on his way up is kept: he answers as soon as he is there, and a tread before he is there too', () => {
  const p = atWindow();
  p.run(3, { x: x(450), y: y(480) });
  p.tread(2); p.run(breathNow(false) + 0.2, { x: x(520), y: y(720) });
  assert.equal(p.s.doing, 'rides');
  p.knock(3); p.tread(3);
  assert.equal(p.n('kept', 'D'), 1);
  p.run(8, { x: x(500), y: y(960) });
  assert.ok(p.at('out', 'D') - p.at('there', 'out3') < 1.1, `${(p.at('out', 'D') - p.at('there', 'out3')).toFixed(2)} s after he came`);
  assert.equal(p.s.at, 'out4', 'and up again, for the face that was trodden on meanwhile');
});

test('the spot over the tile: a knock from it counts though the tile goes; it is whole again in time to knock again, and never comes back into Pokey', () => {
  const p = play(), q = ROW.stones[1].spot, c = ROW.cracks[0];
  assert.ok(q.x > c.x0 && q.x < c.x1 && q.floor === c.y, 'the spot is on the tile');
  p.tread(0); p.run(6, { x: x(100), y: y(0) });
  p.run(WAYS.crack + 0.1, { x: q.x, y: q.floor, facing: 1, pushes: true, crack: 0 });
  assert.deepEqual([p.n('knock', 'B'), p.n('gone')], [1, 1]);
  p.run(WAYS.whole + 1, { x: q.x, y: c.y + 40, grounded: false });
  assert.equal(p.n('whole'), 0, 'he is in the place of it');
  p.run(0.2, { x: x(100), y: y(240), grounded: true });
  assert.deepEqual([p.n('whole'), stoneHolds(p.s, 1)], [1, true]);
});

test('he is up at most 2.7 s after a tread, both settings; off the face in the wind only when it was held for the whole breath', () => {
  let seen = 0;
  for (const easy of [false, true]) {
    const p = play(ROW, easy);
    p.tread(0); p.run(5, { x: x(100), y: y(0) });
    const up = p.at('there', 'in1') - p.at('tread', 'one');
    // (what he sees and what happens end together: the face's eyes are open as his floor goes)
    { const l = play(ROW, easy); l.tread(0); while (l.s.doing === 'waits') { l.run(DT, { x: x(100), y: y(0) }); if (l.s.doing === 'waits') seen = l.s.treads[0].eyes; } assert.ok(seen > 0.9 && seen <= 1, `${seen}`); }
    assert.ok(up > breathNow(false) && up < WAYS.up + 0.1, `${easy ? 'Easy' : 'Normal'}: ${up.toFixed(2)} s`);
    assert.equal(floorGoes(ROW, 1, easy), breathNow(easy));
  }
  assert.equal(floorGoes(ROW, 0, false), breathNow(false), 'on Normal his floor goes a breath later, not sooner');
});

test('NOBODY WAITS LONG: the child who only watches never has his thumb still for 4 s, both settings', () => {
  for (const easy of [false, true]) for (const stops of [false, true]) for (const seed of [1, 2, 3, 4]) { const q = climbTower('child', seed, easy, 0, 240, stops); assert.ok(q.still <= 4, `${q.still} s at ${q.stillAt}`); }
});

test('the wind: a third stronger on Normal; it bends him as soon as he is in it, in the air too, and lets him go outside it', () => {
  const [n, e] = (['normal', 'easy'] as const).map((k) => waysRow(k).winds![0].speed);
  assert.ok(Math.abs(n / e - 4 / 3) < 0.01, `${n} and ${e}`);
  assert.ok(inWind(ROW, x(90), y(480)) && inWind(ROW, x(90), y(540)) && !inWind(ROW, x(90), y(240)) && !inWind(ROW, x(90), y(620)) && !inWind(ROW, x(250), y(480)));
  onTower(false, () => {
    const sim = new RealPlay(WAYS_TOY, 1), w = pieceOf(sim);
    sim.stand(x(100), y(480)); for (let k = 0; k < 9; k++) sim.frame({});
    assert.ok(w.bent < -0.9, `${w.bent}`);
    sim.stand(x(100), y(240)); for (let k = 0; k < 9; k++) sim.frame({});
    assert.equal(w.bent, 0);
  });
  for (const easy of [false, true]) onTower(easy, () => assert.equal(pieceOf(new RealPlay(WAYS_TOY, 1)).rows[0].winds![0].speed, easy ? e : n, 'the stage has its own setting\'s wind'));
});

test('on Easy the sill at the second spot is plain stone: he may stand there as long as he likes and then knock; on Normal it is the tile, and goes', () => {
  for (const easy of [false, true]) onTower(easy, () => {
    const sim = new RealPlay(WAYS_TOY, 1), w = pieceOf(sim);
    sim.frame({});
    Object.assign(w.runs[0], { at: 'in1', x: x(510), y: y(240) }); w.runs[0].liftY[0] = y(240); w.runs[0].treads[0].done = true;
    sim.stand(x(262), y(240)); for (let k = 0; k < 150; k++) sim.frame({});
    assert.equal(Math.abs(sim.p.y - y(240)) < 3, easy, `${easy ? 'Easy' : 'Normal'}: he is at h ${Math.round(TOWER.foot - sim.p.y)} after 5 s`);
    if (!easy) return;
    for (let k = 0; k < 15; k++) sim.frame({ right: true });
    for (let k = 0; k < 90; k++) sim.frame({});
    assert.ok(stoneHolds(w.runs[0], 1), 'he knocked from it, and the stone is out');
  });
});

test('blown off the face, his friend shows him: he leans into the wind and stands firm, then waves; not before, not while Pokey is on it, never again once it is done', () => {
  const p = play(), q = ROW.treads[1], off = { x: x(20), y: y(480) };
  p.tread(0); p.run(6, { x: x(100), y: y(0) });
  p.run(4, off);
  assert.ok(Number.isNaN(p.s.shows), 'he has not tried it yet: nothing to show');
  p.tread(1, 0.4); p.run(0.8, off);
  assert.deepEqual([p.n('left it', 'two'), windOf(ROW, q)], [1, 1]);
  assert.ok(showNow(p.s).leans > 0.95 && showNow(p.s).waves === 0 && p.s.face === 1, 'into the wind, that comes from the right');
  p.run(1.3, off);
  assert.ok(showNow(p.s).waves > 0.95 && showNow(p.s).leans === 0 && (p.s.face as number) === -1, 'and to Pokey');
  p.run(6, off);
  assert.ok(p.s.idle < WAYS.sits && !Number.isNaN(p.s.shows), 'over and over: he does not sit down');
  p.run(1, { x: x(100), y: y(240) });
  assert.ok(Number.isNaN(p.s.shows), 'Pokey is a storey down');
  p.tread(1, 0.5);
  assert.ok(Number.isNaN(p.s.shows), 'he is on it: he watches');
  p.run(1, off); assert.ok(p.s.shows > 0.5, 'and off again');
  p.tread(1, breathNow(false) + 0.2); p.run(4, off);
  assert.ok(p.s.at === 'in2' && p.s.slid === -1 && Number.isNaN(p.s.shows));
});

test('the slot a stone will come out of is lit from the knock till the stone moves; a kept knock lights it half, at once', () => {
  for (const easy of [false, true]) {
    const p = play(ROW, easy);
    assert.equal(slotLit(p.s, 0, easy), 0);
    p.knock(0);
    assert.ok(slotLit(p.s, 0, easy) >= 0.5, 'at once');
    p.run(breathNow(easy) - 0.3, { x: x(150), y: y(0) });
    assert.ok(slotLit(p.s, 0, easy) > 0.9 && p.s.stones[0].out === 0);
    p.run(0.8);
    assert.ok(p.s.stones[0].out > 0 && slotLit(p.s, 0, easy) === 0, 'the stone is coming');
  }
  const p = play(); p.knock(1);
  assert.equal(p.n('kept', 'B'), 1);
  p.run(3, { x: x(100), y: y(240) });
  assert.equal(slotLit(p.s, 1, false), 0.5);
});

/** the tower with a second window, on the third storey: they change sides again, and he goes on up inside */
const TWICE: WaysRow = {
  ...ROW, ends: { stand: 'in4', near: 90 },
  stands: [...ROW.stands.filter((q) => q.id !== 'out4'), { id: 'in3', x: x(590), floor: y(720), wall: x(340) }, { id: 'in4', x: x(590), floor: y(960), wall: x(340) }],
  lifts: [ROW.lifts[0], { ...ROW.lifts[1], through: ['out2', 'out3'] }, { id: 'again', x0: x(550), x1: x(636), through: ['in3', 'in4'] }],
  stones: ROW.stones.slice(0, 3),
  treads: [...ROW.treads.slice(0, 3).map((q) => (q.id === 'three' ? { ...q, x0: x(480), x1: x(540) } : q)), { id: 'four', x0: x(110), x1: x(170), floor: y(720), by: 'in3' }],
  changes: [ROW.changes[0], { from: 'out3', to: 'in3', past: x(280), side: -1, floor: y(720), shut: { x0: x(300), x1: x(340), y: y(850) } }],
};
test('they may change sides more than once: the second time as the first, and every window shuts only behind both of them', () => {
  assert.deepEqual(waysFaults(TWICE), []);
  const p = play(TWICE);
  p.tread(0); p.run(6, { x: x(100), y: y(0) }); p.tread(1, 2.2); p.run(3, { x: x(100), y: y(480) });
  p.run(3, { x: x(450), y: y(480) });
  assert.deepEqual([p.s.at, p.s.shut], ['out2', [1, 0]]);
  p.tread(2); p.run(4, { x: x(520), y: y(720) });
  assert.equal(p.s.at, 'out3');
  p.run(4, { x: x(320), y: y(720) });
  assert.deepEqual([p.s.at, p.s.shut[1]], ['out3', 0], 'Pokey stands in the window: nobody goes, nothing shuts');
  p.run(4, { x: x(200), y: y(720) });
  assert.deepEqual([p.s.at, p.s.shut], ['in3', [1, 1]]);
  p.tread(3); p.run(4, { x: x(200), y: y(720) });
  assert.equal(p.s.at, 'in4', 'and his next floor, inside, takes him up');
});

test('on the engine: the second change of sides, he walks through his window, it shuts, and his third floor goes up', () => {
  const had = DIRECT_LEVELS[WAYS_TOY], L = waysToyLayout('normal'), [b] = L.beats, cut = b.floors!.filter((q) => !(q.x0 === x(300) && q.y === y(960)));
  const layout = { ...L, beats: [{ ...b, floors: [...cut, { x0: x(300), x1: x(340), y: y(720), style: 'moss_stone' as const, thin: 110 }, { x0: x(300), x1: x(340), y: y(960), style: 'moss_stone' as const, thin: 110 }, { x0: x(0), x1: x(225), y: y(720), style: 'moss_stone' as const, thin: 24 }], twoWays: [TWICE] }] };
  DIRECT_LEVELS[WAYS_TOY] = { id: WAYS_TOY, layouts: [{ normal: layout, easy: layout }] };
  try {
    withFixtureConfig(threadFixtureLevel(WAYS_TOY), () => {
      const sim = new RealPlay(WAYS_TOY, 1), w = pieceOf(sim), s = w.runs[0];
      sim.frame({});
      Object.assign(s, { at: 'out3', x: x(258), y: y(720), doing: 'waits' }); s.liftY[1] = y(720); s.shut[0] = 1; s.treads.forEach((q, i) => { q.done = i < 3; });
      sim.stand(x(200), y(720)); for (let k = 0; k < 120; k++) sim.frame({});
      assert.deepEqual([s.at, s.shut[1]], ['in3', 1]);
      sim.stand(x(140), y(720)); for (let k = 0; k < 120; k++) sim.frame({});
      assert.ok(s.at === 'in4' && Math.abs(s.y - y(960)) < 1, `${s.at} ${s.doing}`);
    });
  } finally { if (had) DIRECT_LEVELS[WAYS_TOY] = had; else delete DIRECT_LEVELS[WAYS_TOY]; }
});

test('both up: only the two of them side by side, for a breath', () => {
  const p = atWindow();
  p.run(3, { x: x(450), y: y(480) });
  for (const k of [2, 3]) { p.tread(k); p.run(5, { x: x(600), y: y(960) }); }
  assert.ok(p.s.at === 'out4' && !p.s.ended);
  p.run(1, { x: x(280), y: y(960) }); p.run(1, { x: x(600), y: y(960) }); p.run(1.5, { x: x(280), y: y(960) });
  assert.ok(!p.s.ended, 'he went away again');
  p.run(1, { x: x(280), y: y(960) });
  assert.ok(p.s.ended);
});

test('on the engine: every hand goes up it, both settings, and nobody loses a heart', () => {
  const sure = [false, true].map((easy) => climbTower('sure', 1, easy).time);
  assert.ok(sure[1] > sure[0] + 1.5, `Easy is played on Easy, its breath half a second longer: ${sure}`);
  for (const easy of [false, true]) for (const who of ['sure', 'ordinary', 'child'] as const) { const q = climbTower(who, 1, easy); assert.ok(q.done, `${who}${easy ? ', Easy' : ''}: ${q.ends}`); if (who === 'sure') assert.ok(q.kept >= 1 && q.time < 60, `${q.time} s, ${q.kept} kept`); }
});

test('NEVER STRANDED: after nonsense of any length a sure hand goes on from wherever it has left things', () => {
  for (const [seed, secs] of [[201, 20], [202, 45], [203, 90], [204, 30]] as const) { const q = climbTower('sure', seed, false, secs); assert.ok(q.done, `after ${secs} s: ${q.ends} | ${q.log.slice(-4).join(' | ')}`); }
});

test('on the engine: he stands on the sill that goes up, and goes up with it; the sentry is no wall and no floor', () => {
  onTower(false, () => {
    const sim = new RealPlay(WAYS_TOY, 1), w = pieceOf(sim);
    sim.frame({}); // (its floors are found)
    Object.assign(w.runs[0], { at: 'out2', x: x(258), y: y(480), doing: 'rides' }); w.runs[0].shut[0] = 1;
    sim.stand(x(262), y(480));
    for (let k = 0; k < 90; k++) sim.frame({});
    assert.ok(Math.abs(sim.p.y - y(720)) < 3 && sim.p.grounded, `he is at h ${Math.round(TOWER.foot - sim.p.y)}`);
  });
});

test('its rows: every bad one says so, in words', () => {
  assert.deepEqual(waysFaults(ROW), []);
  const bad = (f: (r: { -readonly [K in keyof WaysRow]: WaysRow[K] }) => void): string => { const r = structuredClone(ROW) as { -readonly [K in keyof WaysRow]: WaysRow[K] }; f(r); return waysFaults(r).join('; '); };
  assert.match(bad((r) => { r.treads = r.treads.slice(1); }), /he would stay at 'in0' for good/);
  assert.match(bad((r) => { r.changes = []; }), /he would stay at 'in2' for good/);
  assert.match(bad((r) => { r.stones = r.stones.map((q) => ({ ...q, y: q.y - 60 })); }), /over 151 he does not get up safely/);
  // (a stone called from further down says so: `ahead`; its other rules stay)
  assert.equal(bad((r) => { r.stones = r.stones.map((q, i) => (i ? q : { ...q, y: q.y - 104, ahead: true })); }), '');
  assert.match(bad((r) => { r.stones = r.stones.map((q) => ({ ...q, y: q.y + 30, ahead: true })); }), /it would hit his head/);
  assert.match(bad((r) => { r.stones = r.stones.map((q) => ({ ...q, y: q.y + 30 })); }), /it would hit his head/);
  assert.match(bad((r) => { r.lifts = r.lifts.map((l) => ({ ...l, x0: l.x0 + 60 })); }), /he does not stand on it/);
  assert.match(bad((r) => { r.stands = r.stands.map((q) => (q.id === 'in0' ? { ...q, x: q.x + 300 } : q)); }), /longer than a breath/);
  assert.match(bad((r) => { r.starts = 'nowhere'; }), /he has no stand 'nowhere'/);
});
