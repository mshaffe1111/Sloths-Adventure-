/**
 * THE KNOCK AT THE FOOT OF A SMALL CLIMB, AND HIS FRIEND ASLEEP AT HIS DOOR (twoWays.ts StoneRow.climb, WaysRow.asleep, ChangeRow.foot; ENG-W78, the lead 12-23), the rule and the real engine (toy 7-43).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { newWays, shutHolds, stepWays, WAYS, waysFaults, waysMoments, type Him, type WaysEvent, type WaysRow } from './twoWays.ts';
import { FOOT, footRow } from './direct/footHarness.ts';
import { breathNow } from './faceStone.ts';
import { cheat, climbs, climber, onFoot } from '../../tools/inspect/footPlay.ts';

const DT = 1 / 30, { x, y } = FOOT, BOTH = [false, true];
function play(easy = false, change: Partial<WaysRow> = {}) {
  const row = { ...footRow(easy ? 'easy' : 'normal'), ...change }, s = newWays(row), log: Array<{ t: number; what: WaysEvent; id: string }> = [], him: Him = { x: x(-60), y: y(0), grounded: true, facing: 1, pushes: false, taps: false, stone: -1, crack: -1 };
  const run = (secs: number, more: Partial<Him> = {}) => { Object.assign(him, { pushes: false, taps: false, stone: -1, sees: undefined }, more); for (let k = 0; k < Math.round(secs / DT); k++) { stepWays(row, s, DT, him, easy, (what, id) => log.push({ t: s.t, what, id })); him.taps = him.pushes = false; } };
  return { row, s, log, run, at: (w: WaysEvent, id?: string) => log.find((q) => q.what === w && (id === undefined || q.id === id))?.t ?? NaN, n: (w: WaysEvent) => log.filter((q) => q.what === w).length };
}
/** his friend is where he pushes from, awake, and nothing else has happened */
function ready(easy = false) { const p = play(easy, { asleep: undefined }); Object.assign(p.s, { at: 'in1', x: x(510), y: y(FOOT.his) }); p.s.treads[0].done = true; p.s.liftY[0] = y(FOOT.his); return p; }
const KNOCK = { x: x(272), y: y(0), facing: 1, pushes: true }, LEDGE = { x: x(50), y: y(150), facing: 1 };

test('he sleeps until he is knocked on, or any wall by him is: a breath, his eyes, a look, and he goes in by himself; his door is shut to Pokey from the start, and shuts behind him', () => {
  for (const easy of BOTH) for (const wall of [false, true]) {
    const p = play(easy); p.run(6, { x: x(180) }); assert.ok(p.s.doing === 'sleeps' && p.s.eyes === 0 && shutHolds(p.s, 0, p.row), 'he sleeps on, however long Pokey stands there');
    p.run(0.1, { x: x(100), taps: true }); p.run(0.1, { x: x(180), facing: -1, taps: true }); assert.equal(p.n('hears'), 0, 'too far off, or his back to him');
    p.run(DT, wall ? KNOCK : { x: x(180), facing: 1, taps: true }); assert.equal(p.n('hears'), 1); p.run(12, { x: x(180), facing: 1 });
    assert.ok(Math.abs(p.at('wakes') - p.at('hears') - breathNow(easy)) < 0.1 && Math.abs(p.at('changes') - p.at('wakes') - WAYS.looks) < 0.12, `${p.log.map((q) => `${q.t.toFixed(1)} ${q.what}`)}`);
    assert.ok(p.s.at === 'in0' && (p.s.doing as string) === 'waits' && p.s.shut[0] === 1 && p.at('shut') >= p.at('there', 'in0'), `in, and it is shut: ${p.s.at} ${p.s.doing} ${p.s.shut[0]}, ${p.log.map((q) => `${q.t.toFixed(1)} ${q.what} ${q.id}`)}`); assert.equal(p.n('hears'), 1);
  }
  // (awake already, thanked in 7-5: he looks at Pokey when he comes, and goes; not while he is far off)
  const w = play(false, { asleep: undefined }); w.run(5, { x: x(-300) }); assert.equal(w.s.at, 'out0'); w.run(4, { x: x(110) }); assert.equal(w.s.at, 'in0'); assert.ok(!waysMoments([w.row]).includes('ways:foot:awake') && waysMoments([play().row]).includes('ways:foot:awake'));
});

test('whatever he is asked for while he sleeps, or before he is there, is kept: the face, and the stone', () => {
  const p = play(); p.run(DT, KNOCK); assert.ok(p.n('kept') === 1 && p.n('hears') === 1, 'one knock for both'); p.run(0.2, { x: x(50) }); assert.equal(p.n('tread'), 1); p.run(14, LEDGE);
  assert.ok(p.at('there', 'in1') > p.at('there', 'in0') && p.at('pushes', 'S') > p.at('there', 'in1') && p.s.stones[0].out === 1, p.log.map((q) => `${q.t.toFixed(1)} ${q.what} ${q.id}`).join(', '));
});

test('THE STONE AT THE END OF HIS CLIMB comes a breath after the knock; as long as he is on the climb it stays, however slow he is; back at the foot its time runs, and a knock brings it again', () => {
  for (const easy of BOTH) {
    const p = ready(easy); p.run(DT, KNOCK); p.run(60, LEDGE); assert.ok(Math.abs(p.at('out', 'S') - p.at('knock', 'S') - breathNow(easy) - WAYS.slide) < 0.12 && p.n('in') === 0 && p.s.stones[0].out === 1, 'a minute on the ledge');
    p.run(WAYS.out - 0.5, { x: x(230), y: y(0) }); assert.equal(p.n('in'), 0); p.run(1.2, { x: x(230), y: y(0) }); assert.equal(p.n('in'), 1); p.run(DT, KNOCK); p.run(4, LEDGE); assert.equal(p.s.stones[0].out, 1);
    // (up on the next floor he is on no climb of its any more)
    p.run(WAYS.out + 1, { x: x(50), y: y(FOOT.stone[2]) - 260 }); assert.equal(p.n('in'), 2);
  }
  // (one that is not at a climb's end goes in as ever)
  const q = play(false, { asleep: undefined, stones: [{ ...footRow('normal').stones[0], climb: undefined, ahead: true }] }); Object.assign(q.s, { at: 'in1', x: x(510), y: y(FOOT.his) }); q.run(DT, KNOCK); q.run(9, LEDGE); assert.equal(q.n('in'), 1);
});

test('it does not come before it is in the picture; but he is never left without it', () => {
  for (const easy of BOTH) {
    const low = { sees: y(FOOT.stone[2]) + 10 }, high = { sees: y(FOOT.stone[2]) - 60 };
    const a = ready(easy); a.run(DT, KNOCK); a.run(breathNow(easy) + 0.8, { x: x(230), y: y(0), ...low }); assert.equal(a.n('pushes'), 0); a.run(0.1, { ...LEDGE, ...high }); assert.equal(a.n('pushes'), 1, 'as soon as he can see it');
    const b = ready(easy); b.run(DT, KNOCK); b.run(9, { x: x(230), y: y(0), ...low }); const t = b.at('pushes', 'S') - b.at('knock', 'S') - breathNow(easy); assert.ok(t > WAYS.unseen - 0.1 && t < WAYS.unseen + 0.1, `${t.toFixed(2)} s`);
    // (a kept knock too)
    const c = play(easy); c.run(DT, KNOCK); c.run(0.2, { x: x(50), ...low }); c.run(20, { x: x(230), y: y(0), ...low }); assert.ok(c.at('pushes', 'S') > 0);
  }
});

test('ON THE ENGINE every hand gets up, both settings, both ways up, whether he climbs at once or watches from the foot; who climbs at once stands under a second for it; his friend is beside the stone he pushes', () => {
  for (const s of ['normal', 'easy'] as const) for (const held of ['upright', 'sideways'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) for (const late of [false, true]) for (const seed of [1, 2, 3]) {
    const r = climbs(who, s, seed, late, held); assert.ok(r.up && r.falls === 0 && r.knocks === 1, `${s} ${held} ${who} ${late} ${seed}: ${JSON.stringify(r)}`); if (!late) assert.ok(r.waited < 1, `${s} ${held} ${who}: ${r.waited.toFixed(1)} s`);
  }
  onFoot('normal', () => { const q = climber(), r = q.k.rows[0], by = r.stands.find((k) => k.id === r.stones[0].by)!; assert.ok(by.floor - r.stones[0].y > 0 && by.floor - r.stones[0].y < 74, 'at the height of his spear'); });
});

test('NOBODY GETS UP WITHOUT IT: any thumb, the stone never out; on Easy neither. And he does not get through the low door', () => {
  for (const s of ['normal', 'easy'] as const) for (let i = 1; i <= 12; i++) { const c = cheat(s, i, 25); assert.ok(c.stood < FOOT.storey - 100 && c.stood > 100, `${s} ${i}: he stood ${c.stood} up`); assert.ok(c.right < 300, `${s} ${i}: he was at ${c.right.toFixed(0)}, in the wall`); }
});

test('rows laid wrong say so', () => {
  const r = footRow('normal'); assert.deepEqual(waysFaults(r), []); assert.match(waysFaults({ ...r, starts: 'in0' }).join(), /his own door at the foot is at 'out0', and he waits at 'in0'/); assert.match(waysFaults({ ...r, stones: r.stones.map((q) => ({ ...q, climb: undefined })) }).join(), /over 151 he does not get up safely/);
});
