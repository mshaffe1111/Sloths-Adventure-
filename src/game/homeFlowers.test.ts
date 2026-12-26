import test from 'node:test';
import assert from 'node:assert/strict';
import { aheadOf, backTo, COLD, breathOf, dirOf, flight, headOf, jarOf, lose, HOME, type Hero, type HomeEvent, type HomeRow, homeFaults, longer, type HomeRun, lasts, lightAt, newHome, roadBack, sitOf, stepHome } from './homeFlowers.ts';
import { startTravel, stepTravel, travelEye, type TravelRow } from './lookAlong.ts';
import { homeFlowersLayout } from './direct/homeFlowersHarness.ts';

const DT = 1 / 30, ROW: HomeRow = { id: 't', door: { x: 0, floor: 0 }, bed: { x: 2000, floor: 0 }, flowers: [{ x: 500, floor: 0, kind: 'low', road: [{ x: 380, floor: -290, under: 0 }, { x: 240, floor: -290, under: 0 }], down: { x: 60, floor: 0 } }, { x: 750, floor: 0, kind: 'high' }, { x: 1200, floor: 0, kind: 'old' }, { x: 1600, floor: 0, kind: 'low', road: [{ x: 1450, floor: -290, under: 0 }], down: { x: 1300, floor: 0 } }] };
const at = (x: number, y = 0): Hero => ({ x, y, grounded: y === 0 });
/** a hop into flower i, where its head hangs */
const into = (r: HomeRow, i: number): Hero => ({ x: r.flowers[i].x, y: r.flowers[i].floor - HOME.head[r.flowers[i].kind] + HOME.chest, grounded: false });
const steps = (r: HomeRow, s: HomeRun, h: Hero, secs: number) => { const ev: HomeEvent[] = []; for (let t = 0; t < secs; t += DT) stepHome(r, s, DT, h, false, (e) => ev.push(e)); return ev; };
const home = (taken: number[], r = ROW) => { const s = newHome(r); steps(r, s, at(80), 0.1); for (const i of taken) steps(r, s, into(r, i), 0.1); if (!r.turns) steps(r, s, at(r.bed.x), HOME.bed + 0.2); return s; };

test('out: the lights nod off one by one, a flower wakes them all, and it is shut from then on', () => {
  const s = newHome(ROW); steps(ROW, s, at(80), HOME.nods * 3 + 0.2);
  assert.equal(s.awake, HOME.lights - 3);
  assert.ok(steps(ROW, s, into(ROW, 0), 0.05).includes('wakes'));
  assert.equal(s.awake, HOME.lights); assert.deepEqual(s.taken, [true, false, false, false]);
  assert.ok(!steps(ROW, s, into(ROW, 0), 0.1).includes('wakes'), 'it gives its light once');
});
test('nobody can take the old one, not even right in its head', () => { const s = newHome(ROW); steps(ROW, s, at(80), 0.1); steps(ROW, s, into(ROW, 2), 0.2); assert.equal(s.taken[2], false); });
test('WHAT HE FETCHED IS NEVER HELD AGAINST HIM: as the way home begins every flower that carries him is awake again, whatever he drank from; what carries nobody stays dark', () => {
  const kept = home([1]); assert.equal(kept.phase, 'home'); assert.ok(steps(ROW, kept, at(500), 0.1).includes('lifts')); assert.equal(kept.lift, 0);
  const all = home([0, 1, 3]); assert.deepEqual(all.taken, [false, true, false, true], 'at once, all but the one he sees the first light fly to'); assert.deepEqual(all.took, [true, true, false, true]);
  assert.ok(steps(ROW, all, at(500), 0.1).includes('lifts')); assert.equal(all.lift, 0);
});
test('the first ride is always there: a light flies back from the tree to the nearest low one, and he sees it wake', () => {
  const s = home([0, 3]); assert.equal(s.taken[3], true); const ev = steps(ROW, s, at(2000), HOME.first1[0] + 0.1);
  assert.ok(ev.includes('first')); assert.deepEqual(s.taken, [false, false, false, false]); assert.ok(steps(ROW, s, at(1600), 0.1).includes('lifts'));
});
test('READ-2`s finds: falling in from above gives light as a hop from below does; and he has still left it, for the find', () => {
  const s = newHome(ROW); steps(ROW, s, at(80), 0.1); steps(ROW, s, { x: 400, y: 75, grounded: true }, 0.1); s.awake = 1; assert.ok(steps(ROW, s, into(ROW, 0), 0.1).includes('wakes')); assert.equal(s.awake, HOME.lights); assert.deepEqual([s.taken[0], s.took[0]], [true, false]);
  const t = newHome(ROW); steps(ROW, t, at(80), 0.1); steps(ROW, t, at(450), 0.1); steps(ROW, t, into(ROW, 0), 0.1); assert.deepEqual([t.taken[0], t.took[0]], [true, true]);
});
test('and: on the first stretch the last light holds till the second one nobody can take, after it the dark is as ever; hanging on the tree he breathes; on the way in a fall costs one step', () => {
  const [, r] = homeFlowersLayout('level').beats[0].homeFlowers!, d = dirOf(r), old = r.flowers.filter((f) => f.kind === 'old')[1].x, s = newHome(r), stand = (x: number): Hero => ({ x, y: r.door.floor, grounded: true });
  steps(r, s, stand(r.door.x + d * 1000), 0.1); const ev = steps(r, s, stand(old - d * 300), 40); assert.ok(!ev.includes('dark')); assert.equal(s.awake, 1); assert.ok(steps(r, s, stand(old + d * 400), 8).includes('dark'));
  assert.equal(lightAt(r, newHome(r), { x: r.foot!.x - d * 60, y: r.foot!.floor - 700, grounded: false }), r.flowers.length);
  const [e] = homeFlowersLayout('level').beats[0].homeFlowers!, w = dirOf(e), t = newHome(e); steps(e, t, { x: e.leads![2].x + w * 20, y: e.leads![2].floor, grounded: true }, 0.1); assert.deepEqual(backTo(e, t), e.leads![2]);
});
test('a double head throws him up and catches him: two flicks; and a fall after a ride puts him back at its end', () => {
  const r: HomeRow = { ...ROW, flowers: ROW.flowers.map((f, i) => (i ? f : { ...f, road: f.road!.map((q, n) => (n ? q : { ...q, twice: true as const })) })) }, s = home([1], r), ev: HomeEvent[] = [];
  for (let t = 0; t < 7 && (s.lift >= 0 || !ev.length); t += DT) stepHome(r, s, DT, at(500), false, (e) => ev.push(e), s.sits);
  assert.equal(ev.filter((e) => e === 'again').length, 1); assert.equal(s.beats, 3); assert.deepEqual(backTo(r, s), { x: 60, floor: 0 });
  // (let down in the dark, he may stand there: nothing shuts on him till he sets off)
  const m = home([1]); m.mark = { x: 900, floor: 0 }; m.last = 3; assert.ok(!steps(ROW, m, at(900), 20).includes('dark')); assert.ok(steps(ROW, m, at(780), 8).includes('dark'));
});
test('home on the beat: a flick on each head throws him on to the next and down at the end; none lets him down on the bough under it', () => {
  const ride = (flicks: boolean) => { const s = home([1]), ev: HomeEvent[] = []; for (let t = 0; t < 6 && (s.lift >= 0 || !ev.length); t += DT) stepHome(ROW, s, DT, at(500), false, (e) => ev.push(e), flicks && s.sits); return { s, ev }; };
  const on = ride(true); assert.equal(on.s.beats, 2); assert.equal(on.s.missed, 0); assert.deepEqual(on.s.to, { x: 60, floor: 0 }); assert.ok(on.ev.includes('down'));
  const off = ride(false); assert.equal(off.s.beats, 0); assert.equal(off.s.missed, 1); assert.deepEqual(off.s.to, { x: 380, floor: 0 }); assert.deepEqual(off.s.lost, [0, 0], 'a storey, never a try');
});
test('home: in the dark his breath goes, in the light it comes back; the dark shut, he is put back, and breathes', () => {
  const s = home([1]); s.last = 3; assert.equal(lightAt(ROW, s, at(935)), -1);
  const ev = steps(ROW, s, at(935), breathOf(false) + HOME.lands + HOME.shuts + 0.2);
  assert.ok(ev.includes('dark') && ev.includes('shut')); assert.equal(s.lost[1], 1); assert.ok(s.breath > 0.9);
});
test('NOBODY IS CAUGHT IN THE AIR: his light all gone in a leap, the dark waits till he stands; landed under a flower that shines, it does not come at all; and hopping on does not keep it off', () => {
  const air = (x: number): Hero => ({ ...at(x), y: -90, grounded: false }), shut = (s: HomeRun) => !Number.isNaN(s.shutT) || s.lost[0] > 0;
  const out = () => { const s = newHome(ROW); s.phase = 'out'; s.taken[0] = true; s.last = 0; s.awake = 0; s.breath = 0.05; return s; };
  let s: HomeRun = out(); steps(ROW, s, air(580), 3); assert.ok(s.breath === 0 && !shut(s)); steps(ROW, s, at(740), 2); assert.ok(!shut(s)); assert.equal(s.breath, 1);
  s = out(); steps(ROW, s, air(580), 3); steps(ROW, s, at(580), HOME.lands + 0.1); assert.ok(shut(s));
  s = out(); for (let i = 0; i < 12 && !shut(s); i++) { steps(ROW, s, air(580), 0.5); steps(ROW, s, at(580), DT); } assert.ok(shut(s));
  // (and it is told: his light has so long left)
  s = out(); s.breath = 0.5; assert.ok(Math.abs(lasts(ROW, s, false) - HOME.out / 2) < 0.01); s.awake = 1; assert.equal(lasts(ROW, s, false), Infinity);
});
test('READ-2, third play: home is anywhere before the gate, in front of its posts too, and not a stride away; and the last picture stands its first seconds, whatever a thumb does', () => {
  for (const [x, done] of [[0, true], [47, true], [90, true], [140, false]] as const) { const s = home([1]); s.last = 0; steps(ROW, s, at(x), 0.2); assert.equal(s.phase === 'done', done, `${x} px`); }
  const row: TravelRow = { path: [[3000, 0]], go: 9, hold: 0.3, back: 0.8, stays: 2 }, l = startTravel(row, { x: 0, y: 0 }, false)!;
  while (l.t < 1.95) stepTravel(l, true, DT); assert.equal(l.cut, null);
  while (l.t < 2.2) stepTravel(l, true, DT); assert.ok(l.cut);
  // (three petals round the bough he is thrown up to)
  const b = homeFlowersLayout('level').beats[0], to = b.homeFlowers!.flatMap((r) => r.flowers).find((q) => q.find)!.find!.to;
  assert.equal(b.petals!.filter((q) => Math.abs(q.x - to.x) < 80 && q.floor <= to.floor && q.floor > to.floor - 130).length, 3);
  // (SCOUT-W6: three petals in the whole level. Never two pictures upright without one, all the way out on both roads)
  for (const r of b.homeFlowers!) { const lo = Math.min(r.door.x, r.bed.x), hi = Math.max(r.door.x, r.bed.x), xs = [lo, ...b.petals!.map((q) => q.x).filter((x) => x > lo && x < hi), hi].sort((p, q) => p - q); for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] <= 2 * 380, `${r.id}: ${xs[i] - xs[i - 1]} px without a petal, from ${xs[i - 1]}`); }
});
test('a dead end is for learning: the dark never shuts on him there, and by its trunk no light falls asleep', () => {
  const r: HomeRow = { ...ROW, turns: true, awake: 4, flowers: ROW.flowers.slice(0, 2) }, s = newHome(r);
  assert.ok(!steps(r, s, at(300), 30).includes('dark')); assert.equal(s.awake, 1);
  const t = newHome(r); steps(r, t, at(80), 0.1); steps(r, t, at(1900), 30); assert.equal(t.awake, 4); assert.deepEqual(t.lost, [0, 0]);
});
test('at a dead end too: he took the one that gives a ride, and as he turns a light goes out of his jar to it', () => {
  const r: HomeRow = { ...ROW, turns: true, awake: 4, flowers: [{ x: 300, floor: 0, kind: 'low' }, { ...ROW.flowers[0], x: 900 }, { x: 1300, floor: 0, kind: 'low' }] }, s = newHome(r), ev: HomeEvent[] = [];
  steps(r, s, at(80), 0.1); steps(r, s, into(r, 1), 0.1); ev.push(...steps(r, s, into(r, 2), 0.05)); assert.ok(ev.includes('flies')); assert.equal(s.awake, 3);
  assert.ok(steps(r, s, at(1300), HOME.first1[1] + 0.1).includes('first')); assert.deepEqual(s.taken, [false, false, true]); assert.ok(steps(r, s, at(900), 0.1).includes('lifts'));
  const kept = home([2], r); assert.equal(kept.firstTo, -1); assert.ok(steps(r, kept, at(900), 0.1).includes('lifts'));
});
test('a dead end: the flower at its end turns him round, his jar still in his hand', () => {
  const r: HomeRow = { ...ROW, turns: true, awake: 4, flowers: ROW.flowers.slice(0, 2).map((f) => ({ ...f, kind: 'low' as const })) }, s = home([0, 1], r);
  assert.equal(s.phase, 'home'); assert.equal(s.awake, 3, 'four, and one of them flew back to the flower that gives a ride'); assert.ok(steps(r, s, at(0), 0.1).includes('home')); assert.equal(s.phase, 'done');
});
test('the dark half begins on the way home, with what he took already taken, and its flights float', () => {
  const r: HomeRow = { ...ROW, dark: { took: [0, 1] } }, s = newHome(r); assert.deepEqual(s.taken, [true, true, false, false]);
  steps(r, s, at(1990), 1); assert.equal(s.phase, 'before', 'the light waits for him'); const ev = steps(r, s, at(1900), 0.1); assert.equal(s.phase, 'home'); assert.ok(!ev.includes('flies'));
  assert.ok(steps(r, s, at(1600), 0.1).includes('lifts')); assert.ok(flight(s) > 1.2 * flight({ ...s, slow: 1 }));
  // (a hand more than half a second late, and as long again as it takes to flick, still holds every head there; in the light the beat stays as it was)
  for (const pad of [0, 1, 2]) assert.ok(sitOf({ pad, calm: s.calm }, false) >= 0.8); assert.equal(sitOf({ pad: 1, calm: newHome(ROW).calm }, false), HOME.sit);
});
test('the toy`s roads are sound, and a road too dark between two sure lights is refused', () => {
  for (const way of ['whole', 'road', 'dark', 'level'] as const) for (const b of homeFlowersLayout(way).beats) for (const r of b.homeFlowers ?? []) assert.deepEqual(homeFaults(r), []);
  assert.ok(homeFaults({ ...ROW, bed: { x: 4000, floor: 0 } }).some((f) => /of dark/.test(f)));
});
test('the level: by the gate`s lamp nothing nods off; a cold flower takes one light, once, and the jar is that much poorer', () => {
  const r: HomeRow = { ...ROW, lamp: 200, flowers: ROW.flowers.map((f, i) => (i === 1 ? { ...f, cold: true as const } : f)) }, s = newHome(r), d = dirOf(r), f = r.flowers[1], go = (x: number, y: number, t: number, grounded = true) => steps(r, s, { x, y, grounded }, t);
  assert.equal(s.taken[1], true, 'it stands shut'); go(r.door.x + d * 190, r.door.floor, 5); assert.equal(s.phase, 'before'); go(r.door.x + d * 210, r.door.floor, 0.1); assert.equal(s.phase, 'out');
  // (the sleepiest: one that has nodded off already, and none of those awake)
  go(f.x - d * (COLD.from + 40), f.floor, HOME.nods * 2.2); go(f.x - d * 300, f.floor, 5); const awake = s.awake; assert.equal(awake, HOME.lights - 2);
  s.stood = f.floor; assert.ok(go(f.x, headOf(f).floor + HOME.chest, 0.04, false).includes('gives')); assert.equal(s.awake, awake); assert.equal(s.taken[1], false); assert.deepEqual(s.given, [1]); assert.equal(jarOf(r, s), HOME.lights - 1);
  assert.ok(!go(f.x, headOf(f).floor + HOME.chest, 0.2, false).some((e) => e === 'gives' || e === 'wakes'), 'what he gave he does not take back');
});
test('the level: past the quiet place the dark half begins, once; set down in the great flower he sinks in; the find is for him who left them himself', () => {
  const [, r] = homeFlowersLayout('level').beats[0].homeFlowers!, d = dirOf(r), q = r.quiet!, s = newHome(r); s.phase = 'home'; s.awake = 0; s.last = r.flowers.length;
  assert.ok(!steps(r, s, { x: q.x, y: q.floor, grounded: true }, 1).includes('deep')); assert.equal(s.slow, 1); assert.deepEqual(backTo(r, s), q);
  assert.equal(steps(r, s, { x: q.x - d * 70, y: q.floor, grounded: true }, 0.5).filter((e) => e === 'deep').length, 1); assert.equal(s.slow, HOME.floats);
  const i = r.flowers.findIndex((f) => f.find), f = r.flowers[i], end = (took: number[]) => aheadOf(r, { lift: i, pad: f.road!.length - 1, taken: s.taken, took: r.flowers.map((_, n) => took.includes(n)) }).to;
  assert.equal(end([]), f.find!.to); assert.equal(end([f.find!.left[1]]), f.down); assert.ok(f.down!.floor - f.find!.to.floor > 280, 'no jump reaches it');
  const beats = (sits: boolean) => r.flowers.filter((p) => p.road && !!p.sits === sits).reduce((a, p) => a + p.road!.length + p.road!.filter((z) => z.twice).length, 0);
  assert.equal(beats(false), 16, 'sixteen beats home over five rides'); assert.equal(beats(true), 12, 'and twelve over the arch, for him who sat with the cold one');
});
test('W8-PITCH-2`s finds: no dark under a flower that shines; the dead end`s trunk itself turns him round; who goes out again is not thrown home', () => {
  const s = newHome(ROW); steps(ROW, s, at(80), 0.1); s.awake = 0;
  assert.ok(!steps(ROW, s, at(ROW.flowers[2].x + 60), 6).includes('dark')); assert.ok(steps(ROW, s, at(935), 6).includes('dark'));
  const [r] = homeFlowersLayout('level').beats[0].homeFlowers!, d = dirOf(r), t = newHome(r), stand = (x: number, vx = 0): Hero => ({ x, y: r.bed.floor, grounded: true, vx });
  steps(r, t, stand(r.door.x + d * (r.lamp! + 20)), 0.1); assert.ok(!steps(r, t, stand(r.bed.x), 0.1).includes('turns')); assert.ok(steps(r, t, stand(r.bed.x + d * 40), 0.1).includes('turns')); assert.equal(t.taken.at(-1), false);
  const i = r.flowers.findIndex((f) => f.road && f.floor === r.bed.floor); assert.ok(!steps(r, t, stand(r.flowers[i].x, d * 200), 0.1).includes('lifts')); assert.ok(steps(r, t, stand(r.flowers[i].x, -d * 200), 0.1).includes('lifts'));
});
test('nobody loses much more than three at one place without help: from the third on the light there lasts half a second longer each time, up to double; at the next light it is as ever', () => {
  const s = newHome(ROW); steps(ROW, s, at(80), 0.1); const got: number[] = [], whole = HOME.lights * HOME.nods + HOME.out;
  for (let k = 0; k < 40; k++) { got.push(longer(s, whole)); lose(ROW, s); }
  assert.deepEqual(got.slice(0, 6), [0, 0, 0, 0.5, 1, 1.5]); assert.equal(got.at(-1), whole); s.last = 1; assert.equal(longer(s, whole), 0);
});
test('the last picture is never empty: at every moment of its way back a flower or a floor stands in it, upright and sideways; and every head of the level waits as long as the next', () => {
  const L = homeFlowersLayout('level'), r = L.beats[0].homeFlowers![1], dir = dirOf(r), row = { path: roadBack(r), go: 9.5, hold: 0.3, back: 0.8 };
  const heads = r.flowers.flatMap((f) => [headOf(f), ...(f.road ?? [])]);
  const seen = (path: TravelRow['path'], w: number, h: number): number => {
    let empty = 0; const l = startTravel({ ...row, path }, { x: r.door.x - dir * 60, y: r.door.floor - 150 }, false)!;
    for (; l.t < row.go + row.hold; l.t += DT) { const e = travelEye(l), x = Math.max(0, Math.min(L.width - w, e.x - w / 2)), y = Math.max(0, Math.min(L.height - h, e.y - h / 2)), on = (px: number, py: number) => px > x + 10 && px < x + w - 10 && py > y + 10 && py < y + h - 10; if (!heads.some((q) => on(q.x, q.floor)) && !L.beats[0].floors!.some((q) => q.x0 < x + w - 30 && q.x1 > x + 30 && q.y > y + 10 && q.y < y + h - 10)) empty++; }
    return empty * DT;
  };
  for (const [w, h] of [[380, 822], [1169, 540]] as const) assert.equal(seen(row.path, w, h), 0, `${w} by ${h}`);
  // (the fault itself: straight from the door to the bed)
  const straight = seen([[r.flowers.at(-1)!.x, r.flowers.at(-1)!.floor - 60]], 380, 822); assert.ok(straight > 1.5, `${straight.toFixed(1)} s with nothing in it`);
  const s = newHome(r); assert.deepEqual([1, 2].map((pad) => sitOf({ pad, calm: s.calm }, false)), [HOME.sit + HOME.patient, HOME.sit + HOME.patient]);
});
test('the dark sheet: every square a light touches gets the picture, its rim too, and no other does', async () => {
  const { DarkSheet } = await import('./homeFlowersArt.ts'), d = new DarkSheet(), on = () => [...d.squares(4, 3, 100).slice(0, 12)].flatMap((q, i) => (q ? [i] : []));
  assert.deepEqual(on(), []);
  d.add(110, 110, 180, 190); assert.deepEqual(on(), [5]);
  // (on the line between two: both; and one that reaches over the picture's edge is cut there)
  d.clear(); d.add(120, 20, 199, 60); assert.deepEqual(on(), [1, 2]);
  d.clear(); d.add(-500, 250, 5000, 900); assert.deepEqual(on(), [8, 9, 10, 11]);
  // (a steep one wins its squares, whichever came first)
  d.add(110, 250, 180, 290, true); d.add(0, 250, 400, 290); assert.deepEqual([...d.squares(4, 3, 100).slice(8, 12)], [1, 2, 1, 1]);
});
