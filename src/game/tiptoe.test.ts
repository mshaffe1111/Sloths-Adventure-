import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tiptoeLayout } from './direct/nightTreeHarness.ts';
import { TIP, Tiptoe, tipDir, tipFaults, tipX, tipY, type Sleeper, type TipEvent } from './tiptoe.ts';

const row = tiptoeLayout().beats[0].tiptoe!, DT = 1 / 60, RUN = 268, N = row.doors.length;
type Log = Array<TipEvent & { t: number; x: number; at: number }>;
/** a thumb on the way to the nest: `goes` says each step whether it pushes, seeing the tree as it was `late` seconds ago */
function walk(easy: boolean, goes: (t: Tiptoe) => boolean, late = 0, most = 120) {
  const t = new Tiptoe(row, easy), log: Log = [], looks: number[] = [], was: boolean[] = []; let x = row.x0 + 26, y = row.y;
  while (t.t < most && t.babe !== 'nest') {
    was.push(t.babe !== 'back' || goes(t)); const push = was[Math.max(0, was.length - 1 - Math.round(late / DT))], d = tipDir(t.at), vx = push && !t.held ? RUN * d : 0; x = Math.max(row.x0 + 19, Math.min(row.x1 - 19, x + vx * DT));
    const at = t.at, had = t.stare?.t, s = t.step(DT, { x, y, vx, vy: 0, grounded: true, push }); for (const e of s.out) log.push({ ...e, t: t.t, x, at }); if (s.to) ({ x, y } = s.to); if (had !== undefined && !t.stare) looks.push(had + DT);
  }
  return { t, log, looks, secs: t.t };
}
const mine = (t: Tiptoe) => t.sleepers.filter((s) => s.door === t.at), heeds = () => { let go = true; return (t: Tiptoe) => { const q = mine(t); return (go = q.some((s: Sleeper) => s.eye >= 0 || s.ear > 0.5) ? false : q.every((s) => s.ear < 0.12) ? true : go); }; };

for (const easy of [false, true]) test(`three doors, ${easy ? 'Easy' : 'Normal'}: a thumb that lets go only when she looks is caught once at each, close by and never on top of her on Normal, and is home`, () => {
  const { t, log, secs } = walk(easy, (q) => !(q.stare && q.stare.t > 0.5)); assert.equal(t.babe, 'nest'); assert.equal(log.filter((e) => e.what === 'through').length, N - 1);
  for (let k = 0; k < N; k++) { const ups = log.filter((e) => e.what === 'up' && e.at === k); assert.equal(ups.length, 1, `door ${k + 1}: ${ups.length}`); const by = (tipX(row, k, row.doors[k].at) - ups[0].x) * tipDir(k); if (!easy) assert.ok(by > 22 && by < 100, `door ${k + 1}: ${by} px before her`); else assert.ok(Math.abs(by) < 130, `door ${k + 1}: ${by}`); }
  assert.ok(secs > 7 && secs < 30, `${secs} s`);
});
test('she looks as long as his thumb pushes, he stands; it lets go, and she yawns and lies down; held on for good he is let go after 8 s, the little one pats his head at 4', () => {
  for (const hold of [0.1, 2, 5, 99]) {
    const { log, looks } = walk(false, (q) => !(q.stare && q.stare.t > hold)), up = log.find((e) => e.what === 'up')!, down = log.find((e) => e.what === 'down')!, looked = looks[0], want = Math.min(TIP.tires, Math.max(TIP.least, hold)); assert.ok(Math.abs(looked - want) < 0.06, `held on ${hold} s: looked at ${looked.toFixed(2)}`); assert.ok(down.t - up.t > looked, 'she yawns first');
    assert.equal(log.some((e) => e.what === 'pat'), hold >= TIP.pats);
  }
  const all = walk(false, () => true); assert.equal(all.t.babe, 'nest'); assert.ok(all.secs > N * TIP.tires, 'greed costs');
});
for (const easy of [false, true]) for (const late of [0, 0.2, 0.35]) test(`${easy ? 'Easy' : 'Normal'}: a thumb that lets go when an ear is up, ${late} s late, is never looked at, and gets something at every door`, () => {
  const { t, log, secs } = walk(easy, heeds(), late); assert.equal(t.babe, 'nest'); assert.ok(!log.some((e) => e.what === 'up'), JSON.stringify(log.filter((e) => e.what === 'up'))); assert.deepEqual(log.filter((e) => e.what === 'gift').map((e) => e.who), [0, 1, 2]); assert.ok(secs > 10 && secs < 32, `${secs.toFixed(0)} s`);
});
test('the second of two friends hears late: he stands, the first one\'s ear sinks and hers still goes up; and caught they are both up', () => {
  const t = new Tiptoe(row); t.babe = 'back'; t.at = 1; const y = tipY(row, 1), X = t.doorX(1) + 150, [a, b] = mine(t); let x = X; const st = (vx: number) => { x += vx * DT; t.step(DT, { x, y, vx, vy: 0, grounded: true, push: !!vx }); };
  for (let k = 0; k < 15; k++) st(-RUN); assert.ok(a.ear > 0.3 && b.ear === 0); const top = a.ear; for (let k = 0; k < 28; k++) st(0); assert.ok(a.ear < top - 0.2 && b.ear > a.ear, `${a.ear} ${b.ear}`);
  let n = 0; while (!t.stare && n++ < 200) st(-RUN / 3); assert.ok(a.up >= 0 && b.up >= 0);
});
test('nobody hears him without the little one, nor on another storey; the way up is shut till he has her', () => {
  const t = new Tiptoe(row); for (let k = 0; k < 400; k++) t.step(DT, { x: row.x1 - 25, y: row.y, vx: RUN, vy: 0, grounded: true, push: true }); assert.equal(t.at, 0); assert.ok(t.sleepers.every((s) => s.ear === 0 && !s.times));
  t.babe = 'back'; for (let k = 0; k < 20; k++) t.step(DT, { x: t.doorX(0) - 60, y: row.y, vx: RUN, vy: 0, grounded: true, push: true }); assert.ok(t.sleepers[0].ear > 0.3 && t.sleepers.slice(1).every((s) => s.ear === 0));
});
test('laid right; and a door too near the little one, or by the nest, is refused', () => { assert.deepEqual(tipFaults(row), []); assert.equal(tipFaults({ ...row, babe: 200 }).length, 1); assert.equal(tipFaults({ ...row, doors: [...row.doors.slice(0, 2), { at: 420, who: ['harpy'] }] }).length, 1); });

test('WHO WAKES NOBODY GETS ALL THREE, however he goes by (the lead, 12-25: on Easy a gentle one had brought her home with a cap only): in short steps without ever standing long, right before a door, one eye open; and each gift has landed before he is a storey higher, or she in her nest', () => {
  let gentle = 0;
  for (const easy of [false, true]) for (const [on, off] of [[0.2, 0.7], [0.3, 1.2], [0.15, 0.45], [0.4, 2.2]] as const) {
    let c = 0; const landed: number[] = [], { t, log } = walk(easy, (q) => { c += DT; q.gifts.forEach((g, k) => { if (g >= TIP.falls && !landed.includes(k)) landed.push(k); }); if (q.babe === 'nest') assert.deepEqual(landed, [0, 1, 2], 'she has all three as she lies down'); return c % (on + off) < on; });
    if (log.some((e) => e.what === 'up')) continue; assert.equal(t.babe, 'nest'); assert.deepEqual(log.filter((e) => e.what === 'gift').map((e) => e.who), [0, 1, 2], `${easy ? 'Easy' : 'Normal'}, ${on} on and ${off} off`); gentle++;
  }
  assert.ok(gentle >= 4, `${gentle} of 8 woke nobody`);
});
test('who has woken them and waits till they sleep again gets it too, right there; who only runs on does not', () => {
  for (const easy of [false, true]) {
    const waits = walk(easy, (t) => (t.stare ? t.stare.t < 0.6 : !mine(t).some((s) => s.lies >= 0))), ups = waits.log.filter((e) => e.what === 'up'), gifts = waits.log.filter((e) => e.what === 'gift');
    assert.deepEqual(gifts.map((e) => e.who), [0, 1, 2], JSON.stringify(waits.log.map((e) => e.what + e.at))); assert.equal(ups.length, 3); gifts.forEach((e, k) => assert.ok(Math.abs(e.x - ups[k].x) < 8 && e.t - ups[k].t < 3));
    const runs = walk(easy, (t) => !(t.stare && t.stare.t > 0.6)); assert.equal(runs.log.filter((e) => e.what === 'gift').length, 0, JSON.stringify(runs.log.map((e) => e.what + e.at)));
  }
});
test('ONE SHORT STEP after he has stood still wakes nobody, whatever eye is open; he runs on, and they are up (READ-2, 12-24, the second door on Normal)', () => {
  for (const easy of [false, true]) for (const [step, up] of [[0.2, false], [0.4, false], [2.5, true]] as const) for (const since of [0.4, 0.7]) {
    const t = new Tiptoe(row, easy); t.babe = 'back'; t.at = 1; const own = t.sleepers.filter((s) => s.door === 1), x0 = t.doorX(1) - tipDir(1) * 60, out: string[] = []; own.forEach((s) => { s.ear = 1; s.eye = 0; });
    const go = (secs: number, vx: number) => { for (let q = 0; q < secs - 1e-9; q += DT) out.push(...t.step(DT, { x: x0, y: tipY(row, 1), vx, vy: 0, grounded: true, push: vx !== 0 }).out.map((e) => e.what)); };
    go(since, 0); assert.ok(own.every((s) => s.eye >= 0), 'both look'); go(step, RUN * tipDir(1)); assert.equal(out.includes('up'), up, `${easy ? 'Easy' : 'Normal'}: ${step} s, ${since} s after the eyes opened`);
  }
});
