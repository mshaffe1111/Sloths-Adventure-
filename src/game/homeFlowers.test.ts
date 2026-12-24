import test from 'node:test';
import assert from 'node:assert/strict';
import { breathOf, HOME, type Hero, type HomeEvent, type HomeRow, homeFaults, type HomeRun, lightAt, newHome, stepHome } from './homeFlowers.ts';
import { homeFlowersLayout } from './direct/homeFlowersHarness.ts';

const DT = 1 / 30, ROW: HomeRow = { id: 't', door: { x: 0, floor: 0 }, bed: { x: 2000, floor: 0 }, flowers: [{ x: 500, floor: 0, kind: 'low', road: [{ x: 380, floor: -290, under: 0 }, { x: 240, floor: -290, under: 0 }], down: { x: 60, floor: 0 } }, { x: 750, floor: 0, kind: 'high' }, { x: 1200, floor: 0, kind: 'old' }] };
const at = (x: number, y = 0): Hero => ({ x, y, grounded: y === 0 });
/** a hop into flower i, where its head hangs */
const into = (r: HomeRow, i: number): Hero => ({ x: r.flowers[i].x, y: r.flowers[i].floor - HOME.head[r.flowers[i].kind] + HOME.chest, grounded: false });
const steps = (r: HomeRow, s: HomeRun, h: Hero, secs: number) => { const ev: HomeEvent[] = []; for (let t = 0; t < secs; t += DT) stepHome(r, s, DT, h, false, (e) => ev.push(e)); return ev; };
const home = (taken: number[], r = ROW) => { const s = newHome(r); steps(r, s, at(80), 0.1); for (const i of taken) steps(r, s, into(r, i), 0.1); if (!r.turns) steps(r, s, at(r.bed.x), HOME.bed + 0.2); return s; };

test('out: the lights nod off one by one, a flower wakes them all, and it is shut from then on', () => {
  const s = newHome(ROW); steps(ROW, s, at(80), HOME.nods * 3 + 0.2);
  assert.equal(s.awake, HOME.lights - 3);
  assert.ok(steps(ROW, s, into(ROW, 0), 0.05).includes('wakes'));
  assert.equal(s.awake, HOME.lights); assert.deepEqual(s.taken, [true, false, false]);
  assert.ok(!steps(ROW, s, into(ROW, 0), 0.1).includes('wakes'), 'it gives its light once');
});
test('nobody can take the old one, not even right in its head', () => { const s = newHome(ROW); steps(ROW, s, at(80), 0.1); steps(ROW, s, into(ROW, 2), 0.2); assert.equal(s.taken[2], false); });
test('home: a flower he left lifts him, one he took does not', () => {
  const kept = home([1]); assert.equal(kept.phase, 'home'); assert.ok(steps(ROW, kept, at(500), 0.1).includes('lifts')); assert.equal(kept.lift, 0);
  const greedy = home([0]); assert.ok(!steps(ROW, greedy, at(500), 0.3).includes('lifts')); assert.equal(greedy.lift, -1);
});
test('home on the beat: a flick on each head throws him on to the next and down at the end; none lets him down on the bough under it', () => {
  const ride = (flicks: boolean) => { const s = home([1]), ev: HomeEvent[] = []; for (let t = 0; t < 6 && (s.lift >= 0 || !ev.length); t += DT) stepHome(ROW, s, DT, at(500), false, (e) => ev.push(e), flicks && s.sits); return { s, ev }; };
  const on = ride(true); assert.equal(on.s.beats, 2); assert.equal(on.s.missed, 0); assert.deepEqual(on.s.to, { x: 60, floor: 0 }); assert.ok(on.ev.includes('down'));
  const off = ride(false); assert.equal(off.s.beats, 0); assert.equal(off.s.missed, 1); assert.deepEqual(off.s.to, { x: 380, floor: 0 }); assert.deepEqual(off.s.lost, [0, 0], 'a storey, never a try');
});
test('home: in the dark his breath goes, in the light it comes back; the dark shut, he is put back and one light comes down, twice at the most', () => {
  const s = home([0]); assert.equal(lightAt(ROW, s, at(500)), -1);
  const ev = steps(ROW, s, at(400), breathOf(false) + HOME.shuts + 0.2);
  assert.ok(ev.includes('dark') && ev.includes('heals') && ev.includes('shut')); assert.equal(s.lost[1], 1); assert.equal(s.taken[0], false, 'the flower he took is awake again');
  s.taken = [true, true, false]; s.healed = [0, 0];
  assert.ok(!steps(ROW, s, at(400), breathOf(false) + HOME.shuts + 0.2).includes('heals'), 'no third');
  assert.ok(s.breath > 0.9, 'and he breathes again whatever comes');
});
test('a dead end is for learning: the dark never shuts on him there, and by its trunk no light falls asleep', () => {
  const r: HomeRow = { ...ROW, turns: true, awake: 4, flowers: ROW.flowers.slice(0, 2) }, s = newHome(r);
  assert.ok(!steps(r, s, at(300), 30).includes('dark')); assert.equal(s.awake, 1);
  const t = newHome(r); steps(r, t, at(80), 0.1); steps(r, t, at(1900), 30); assert.equal(t.awake, 4); assert.deepEqual(t.lost, [0, 0]);
});
test('a dead end: the flower at its end turns him round, his jar still in his hand', () => {
  const r: HomeRow = { ...ROW, turns: true, awake: 4, flowers: ROW.flowers.slice(0, 2).map((f) => ({ ...f, kind: 'low' as const })) }, s = home([0, 1], r);
  assert.equal(s.phase, 'home'); assert.equal(s.awake, 4); assert.ok(steps(r, s, at(0), 0.1).includes('home')); assert.equal(s.phase, 'done');
});
test('the toy`s roads are sound, and a road too dark between two sure lights is refused', () => {
  for (const way of ['whole', 'road'] as const) for (const b of homeFlowersLayout(way).beats) for (const r of b.homeFlowers ?? []) assert.deepEqual(homeFaults(r), []);
  assert.ok(homeFaults({ ...ROW, bed: { x: 4000, floor: 0 } }).some((f) => /of dark/.test(f)));
});
