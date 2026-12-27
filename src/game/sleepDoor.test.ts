/** he holds the door for the slow one (sleepwalk.ts DOOR; 8-7's gray toy, "The slow one"; ENG-W6HERD) */
import assert from 'node:assert/strict';
import test from 'node:test';
import { sleepLayout } from './direct/sleepwalkHarness.ts';
import { GroundWalk, SMALL } from './sleepGround.ts';
import { DOOR, Sleepwalk, type Him } from './sleepwalk.ts';

const DT = 1 / 30, row = sleepLayout('door').sleepwalk!, G = row.gaps[0], hang: Him = { x: (G.x0 + G.x1) / 2, y: G.y + 6, vx: 0, vy: 90, grounded: false }, air: Him = { x: hang.x, y: G.y - 30, vx: 0, vy: 0, grounded: false };
const count = (r: Sleepwalk, what: string) => r.log.filter((e) => e.what === what).length, share = (r: Sleepwalk) => (r.walkers[2].x - G.x0) / (G.x1 - G.x0), start = (easy = false) => { const r = new Sleepwalk(row, easy); r.take(0, hang); return r; };
const flick = (r: Sleepwalk) => { r.leave(); for (let t = 0; t < 0.45; t += DT) r.step(DT, air); r.take(0, hang); }, on = (r: Sleepwalk, secs: number, stop: () => boolean = () => false) => { for (let t = 0; t < secs && !stop(); t += DT) r.step(DT, hang); };

test('the quick ones are over and up before the row gets up; it lags from its first step, yawns, and meets the first of the row nearly over him', () => {
  for (const easy of [false, true]) {
    const r = start(easy), [a, b, small, ...four] = r.walkers; let up = -1, lag = 0; for (let t = 0; t < 12 && !r.noses; t += DT) { r.step(DT, hang); if (up < 0 && four.some((w) => w.how === 'walks')) { up = r.t; assert.ok([a, b].every((w) => w.across === w.rung && (w.how === 'climbs' || w.how === 'home'))); } lag = Math.max(lag, b.x - small.x); }
    assert.ok(up > 0); assert.equal(r.noses, 1); assert.equal(count(r, 'yawns'), 1); assert.ok(lag > 80, `${lag}`); assert.ok(share(r) > 0.5 && share(r) < 0.95, `${share(r)}`);
  }
});
test('he only hangs on: noses, back, and again, soon and for ever; nobody falls, and it never gets over by itself', () => {
  const r = start(), at: number[] = []; let n = 0; on(r, 60, () => { if (r.noses > n) { n = r.noses; at.push(r.t); } return false; }); assert.ok(at.length >= 7, `${at.length}`); assert.ok(at.slice(1).every((t, i) => t - at[i] < 8), at.map((t) => t.toFixed(1)).join(' ')); assert.equal(count(r, 'falls'), 0); assert.ok(r.walkers[2].across < r.walkers[2].rung); assert.ok(!r.done);
});
test('the first time over him, noses met or not: from his middle on a flick lets it through, every tenth of a second to the end of him; before the middle never, and nobody falls', () => {
  for (const easy of [false, true]) {
    let through = 0, back = 0; for (let k = 0; k < 90; k++) {
      const r = start(easy), S = r.walkers[2]; on(r, 12, () => S.how === 'walks' && S.x > G.x0); on(r, k * 0.1); if (r.noses > 1 || S.dir < 0) break; const far = share(r), met = r.noses; flick(r); const ok = far >= 0.5;
      assert.equal(r.shuts, ok ? 1 : 0, `${easy ? 'Easy' : 'Normal'}: ${(k * 0.1).toFixed(1)} s on him, ${(far * 100).toFixed(0)} % over, noses ${met}`); assert.equal(count(r, 'falls'), 0); if (ok) { through++; on(r, 16, () => r.done); assert.ok(r.done, 'and all seven are in bed'); } else { back++; assert.ok(S.across < S.rung); on(r, 12, () => r.noses > 0); assert.equal(r.noses, 1, 'and it goes on'); }
    } assert.ok(through >= 15, `${through}`); assert.ok(back >= 5, `${back}`);
  }
});
test('they stand nose to nose, and he lets go, sooner or later: it slips over, the row steps back, nobody falls, and all seven are in bed soon', () => {
  for (const easy of [false, true]) for (const late of [0, 0.5, 1, DOOR.nose[easy ? 1 : 0] - 0.2]) { const r = start(easy); on(r, 14, () => r.noses > 0); on(r, late); r.leave(); assert.equal(r.shuts, 1, `${late}`); assert.ok(r.slipped); for (let t = 0; t < 0.45; t += DT) r.step(DT, air); r.take(0, hang); on(r, 14, () => r.done); assert.ok(r.done, `${easy} ${late}`); assert.equal(count(r, 'falls'), 0); assert.ok(r.t < 22); }
});
/** the level's own tree: both bunches on their pegs under the door's floor, `first` up before the other; he stands by the first of the four, or not; and then he hangs there */
const upstairs = (easy: boolean, first: 0 | 1, aside: boolean) => {
  const up = sleepLayout('level').sleepwalk!.ground!.up!, r = new Sleepwalk(up, easy), y = up.doors![0], k = up.gaps.findIndex((g) => g.y === y), g = up.gaps[k], away: Him = { x: 470, y: 1050, vx: 0, vy: 0, grounded: true }, here: Him = { x: (g.x0 + g.x1) / 2, y: y + 6, vx: 0, vy: 90, grounded: false }; r.met = 1;
  for (const den of [0, 1]) { const goes = den ? -1 : 1, i = up.ladders!.findIndex((l) => l.y1 === y && l.x > here.x === goes < 0), l = up.ladders![i]; r.walkers.filter((w) => w.den === den).forEach((w, n) => Object.assign(w, { how: 'climbs', slot: undefined, ladder: i, rung: 3, across: 3, side: goes, dir: goes, nap: false, t: 0, x: l.x, y: y + 30 + 30 * n + (den === first ? 0 : 90), back: { x: l.x, y, dir: goes } })); }
  for (let t = 0; t < 14; t += DT) r.step(DT, away); const row = r.walkers.filter((w) => w.den >= 0).map((w) => w.how).join(' '); if (aside) { const at: Him = { x: Math.min(...r.walkers.filter((w) => w.den === 1).map((w) => w.x)) - 22, y, vx: 0, vy: 0, grounded: true }; for (let t = 0; t < 3; t += DT) r.step(DT, at); }
  r.take(k, here); return { r, here, row, S: r.walkers.filter((w) => w.den === 0).at(-1)! };
};
test('in the level: whichever bunch is up first, sent away by him or not, both lie down in their rows; and he only has to hang there: they meet on him, and soon he is told (three of the four stood 3 px short of their places, and nobody ever came: SCOUT-W6)', () => {
  for (const easy of [false, true]) for (const first of [0, 1] as const) for (const aside of [false, true]) {
    const { r, here, row } = upstairs(easy, first, aside), who = `${easy ? 'Easy' : 'Normal'}, ${first ? 'the four' : 'the three'} first, ${aside ? 'sent away' : 'left alone'}`; assert.equal(row, 'in in in in in in in', who); let told = -1, t = 0; for (; t < 16 && told < 0; t += DT) { r.step(DT, here); if (r.told) told = t; }
    assert.ok(r.noses >= 1, `${who}: they meet`); assert.ok(told > 0, `${who}: he is told`); assert.equal(count(r, 'falls'), 0);
  }
});
test('and should nobody come at all, he is told when the small one has stood on him for 6 s; one flick, and it is over', () => {
  for (const easy of [false, true]) {
    const { r, here, S } = upstairs(easy, 0, false), four = r.walkers.filter((w) => w.den === 1), hold = () => four.forEach((w) => Object.assign(w, { how: 'waits', t: 0 })); let stands = -1, told = -1; for (let t = 0; t < 24 && told < 0; t += DT) { hold(); const x = S.x; r.step(DT, here); if (stands < 0 && S.how === 'walks' && S.x === x && S.x > here.x) stands = t; if (r.told) told = t; }
    assert.equal(r.noses, 0); assert.ok(stands > 0 && told - stands > DOOR.alone - 0.3 && told - stands < DOOR.alone + 0.3, `${stands} ${told}`); r.leave(); assert.equal(r.shuts, 1); for (let t = 0; t < 1.5; t += DT) { hold(); r.step(DT, { ...here, y: here.y - 30 }); } assert.equal(S.across, S.rung);
  }
});
test('nobody is ever inside anybody', () => {
  const r = start(); let least = 99, who = ''; const look = () => { const on_ = r.walkers.filter((w) => Math.abs(w.y - G.y) < 24 && w.how !== 'home'); on_.forEach((a, i) => on_.slice(i + 1).forEach((b) => { const d = Math.hypot(a.x - b.x, (a.y - b.y) * 1.5); if (d < least) { least = d; who = `${r.t.toFixed(1)} s: ${r.walkers.indexOf(a)} ${a.how} ${a.x.toFixed(0)}, ${r.walkers.indexOf(b)} ${b.how} ${b.x.toFixed(0)}`; } })); return false; };
  on(r, 14, () => { look(); return r.noses > 1; }); on(r, 1, look); r.leave(); for (let t = 0; t < 0.45; t += DT) { r.step(DT, air); look(); } r.take(0, hang); on(r, 14, () => { look(); return r.done; }); assert.ok(r.done); assert.ok(least > 13, `${least.toFixed(1)} px at ${who}`);
});
test('up in the tree: over the second wall, with whomever he has brought; the slow one is the small one, always the last, and the same as over the ground', () => {
  const L = sleepLayout('level').sleepwalk!; assert.equal(L.ground!.up!.doors!.length, 1); assert.deepEqual(L.ground!.up!.meets!.length, 2);
  for (const who of [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 6]]) { const g = new GroundWalk(L); who.forEach((i) => { g.of[i].found = true; }); const { run, ids } = g.upstairs(), first = run.walkers.filter((w) => !w.den); assert.equal(ids[first.length - 1], SMALL); assert.equal(new Set(ids).size, 7); }
});
test('he is told nothing till they have met and gone back; from then on each time the small one comes over him, long before the moment is gone; and nothing any more once it is through', () => {
  for (const easy of [false, true]) {
    const r = start(easy), S = r.walkers[2]; on(r, 14, () => { assert.ok(!r.told); return r.noses > 0; }); const met = r.t; assert.equal(r.noses, 1);
    on(r, 14, () => r.told); assert.ok(r.told); assert.ok(r.t - met >= DOOR.hint && r.t - met < 9, `${r.t - met}`); assert.equal(r.noses, 1, 'before they meet again'); assert.ok(share(r) < 0.3, `${share(r)}`); const from = r.t;
    on(r, 14, () => !r.told); assert.ok(r.t - from > 2.5, `${r.t - from}`); on(r, 14, () => r.told && share(r) > 0.6); flick(r); assert.equal(r.shuts, 1); on(r, 16, () => { assert.ok(!r.told); return r.done; }); assert.ok(r.done); assert.equal(S.how, 'home');
  }
});
