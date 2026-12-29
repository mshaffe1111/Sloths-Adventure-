/** THE ONE BEHIND HIM (behindHim.ts; World 9; ENG-W5D): it goes where he went, so much later, and nothing else. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Behind, BEHIND, behindFaults, type BehindEvent, type BehindHim, type BehindRow, type Was } from './behindHim.ts';

const DT = 1 / 30, F = 1000;
const ROW: BehindRow = { knots: [{ x: 100, floor: F }, { x: 900, floor: F }], lanterns: [{ x: 400, y: F - 40 }], gates: [{ x: 60, top: F - 200, floor: F, by: [0] }] };
const him = (x: number, y = F, o: Partial<BehindHim> = {}): BehindHim => ({ x, y, facing: 1, grounded: y === F, climbing: false, ...o });
const play = (row = ROW, late: number = BEHIND.late) => {
  const b = new Behind(row, late, BEHIND.burns), all: Array<BehindEvent & { t: number }> = [], ways: BehindHim[] = [];
  const go = (h: BehindHim) => { ways.push(h); for (const e of b.step(DT, h)) all.push({ ...e, t: b.t }); };
  return { b, all, ways, go, stand: (x: number, s: number) => { for (let k = 0; k < Math.round(s / DT); k++) go(him(x)); }, walk: (a: number, z: number, v = 280) => { const n = Math.round(Math.abs(z - a) / v / DT); for (let k = 1; k <= n; k++) go(him(a + ((z - a) * k) / n)); } };
};
const saw = (all: BehindEvent[], what: BehindEvent['what']) => all.filter((e) => e.what === what).length;

test('at the knot nothing comes, however long he stands; he goes, and a breath later it is where he was, step for step', () => {
  const p = play(), spark = (): Was | null => (p.b as { it: Was | null }).it;
  p.stand(100, 6);
  assert.ok(!spark());
  assert.equal(p.b.thread.length, 0);
  const n0 = p.ways.length;
  p.walk(100, 700);
  p.walk(700, 420);
  const late = Math.round(BEHIND.late / DT);
  assert.ok(spark(), 'it is on its way');
  assert.equal(spark()?.x, p.ways[p.ways.length - 1 - late].x, 'it is where he was a breath ago');
  assert.equal(saw(p.all, 'comes'), 1);
  assert.ok(p.ways.length - n0 > late);
  // (what lies between them is his own way, from it to him)
  assert.equal(p.b.thread[0].x, spark()?.x);
  assert.equal(p.b.thread.at(-1)!.x, 420);
});

test('he stands still anywhere but at a knot, and it has him; burnt back, nothing is out; and what it has lit burns on (the lead, 12-28: a catch costs him no more than about six seconds of work done again)', () => {
  const p = play();
  p.stand(100, 0.2); p.walk(100, 400); p.stand(400, 1);
  assert.equal(saw(p.all, 'zing'), 0, 'not before a breath is over');
  p.stand(400, 0.6);
  assert.ok(saw(p.all, 'zing') >= 1);
  p.b.back();
  assert.ok(!p.b.it);
  assert.equal(p.b.open(0), true);
  const n = saw(p.all, 'zing');
  p.stand(100, 4); assert.equal(p.b.open(0), true);
  assert.equal(saw(p.all, 'zing'), n);
});

test('A LANTERN: he passes, nothing; it passes, light. The gate stands open as long as it burns, and he is a breath of way off by then', () => {
  const p = play();
  p.stand(100, 0.2); p.walk(100, 410);
  assert.equal(saw(p.all, 'passes'), 1);
  assert.equal(p.b.open(0), false, 'it does nothing for him');
  const t = p.b.t;
  // (back again, over it where they meet: he is in the air there)
  const n = Math.round(345 / 280 / DT);
  for (let k = 1; k <= n; k++) { const x = 410 - (345 * k) / n, s = Math.min(1, Math.max(0, (k * DT - 0.35) / 0.8)); p.go(him(x, F - Math.sin(Math.PI * s) * 97, { facing: -1, grounded: s <= 0 || s >= 1 })); }
  assert.equal(saw(p.all, 'zing'), 0, 'a hop clears it');
  for (let k = 0; k < 14 && !p.b.open(0); k++) p.go(him(65, F, { facing: -1 }));
  const lit = p.all.find((e) => e.what === 'lights');
  assert.ok(lit && lit.t - t > BEHIND.late - 0.3 && lit.t - t < BEHIND.late + 0.1, `lit ${lit && (lit.t - t).toFixed(2)} s after he was there`);
  assert.equal(p.b.open(0), true);
});

test('the next knot lets go what is behind it: it goes out, and he may stand', () => {
  const p = play();
  p.stand(100, 0.2); p.walk(100, 900); p.stand(900, 5);
  assert.equal(saw(p.all, 'ties'), 2);
  assert.equal(saw(p.all, 'zing'), 0);
  assert.ok(!p.b.it);
});

test('HE RESTS on a knot, an old one too: nothing has him, however long; it goes his way to its end and lies down before him (the lead, 12-28: it lay where it was, for good); he goes, and it is a breath behind him again, no more', () => {
  const p = play({ ...ROW, knots: [{ x: 100, floor: F }, { x: 500, floor: F }] });
  p.stand(100, 0.2); p.walk(100, 500); p.stand(500, 0.3); p.walk(500, 105);
  p.stand(105, 20);
  assert.equal(saw(p.all, 'zing'), 0);
  const by = (p.b.it as Was | null)!.x - 105; assert.ok(by > 34 && by < 70, `it lies before him: ${by.toFixed(0)}`);
  p.walk(105, 60, 90);
  const n = saw(p.all, 'zing');
  assert.equal(n, 0);
  p.stand(60, 1.6);
  assert.ok(saw(p.all, 'zing') > 0, 'off the knot it is a breath behind him, and has him');
});

test('NO MORE THAN THREE WITHOUT HELP, at any knot (the lead, 12-28): from the third catch on it takes up less than half its room, and it keeps its time and its pace; what he has lit stays lit through every catch, from the first on, till he ties the next knot; never the cord that lets a gate fall', () => {
  const p = play({ knots: [{ x: 100, floor: F }, { x: 900, floor: F }], lanterns: [{ x: 250, y: F - 40 }, { x: 330, y: F - 18, cord: 20 }], gates: [{ x: 60, top: F - 200, floor: F, by: [], falls: [1] }] });
  const caught = () => { const n = saw(p.all, 'zing'); p.stand(100, 0.2); const t = p.b.t; p.walk(100, 400); while (saw(p.all, 'zing') === n) p.go(him(400)); const lit = p.b.lit.map((l) => l > 0); p.b.back(); return { s: p.b.t - t, lit, after: p.b.lit.map((l) => l > 0) }; };
  const c = [caught(), caught(), caught()];
  assert.ok(c.every((q) => q.lit[0] && q.lit[1]), 'it lit both on its way to him, each time');
  assert.deepEqual(c.map((q) => q.after), [[true, false], [true, false], [true, false]], 'the lamp stays from the first on, the cord does not');
  assert.equal(p.b.helped, true);
  const more = [caught(), caught()];
  for (const q of more) assert.ok(Math.abs(q.s - c[1].s) < 0.12, `as soon as ever: ${q.s.toFixed(2)} s, ${c[1].s.toFixed(2)}`);
  assert.ok(more.every((q) => q.after[0]) && p.b.helped, 'and it stays so');
  // (how near it may come to him; it goes on by 9 px in the step in which it is asked)
  const near = (helped: boolean, dx: number) => { const n = play({ knots: [{ x: 100, floor: F }, { x: 1900, floor: F }], lanterns: [], gates: [] }); n.stand(100, 0.2); if (helped) { n.b.misses = 4; n.b.helped = true; } n.walk(100, 700); n.stand(700, 0.4); for (let k = 0; k < 40 && !saw(n.all, 'zing'); k++) n.go(him(n.b.it!.x + dx)); return saw(n.all, 'zing') > 0; };
  assert.deepEqual([near(false, 23), near(true, 23), near(true, 10)], [true, false, true], 'fourteen px off it has him, but not when he is helped; right on him it does');
  p.stand(100, 30);
  assert.ok(p.b.lit[0] > 0, 'nor does it burn down');
  p.walk(100, 900); p.stand(900, 0.2);
  assert.ok(p.b.knot === 1 && !p.b.helped && p.b.lit.every((l) => l === 0), 'the next knot, and all is as ever');
});

test('IT LOOKS INTO THE LAMP: once it has had him on this storey, it stays by the lamp that opens his gate, so the way is his for longer; never on his first try, nor by a lamp that opens nothing', () => {
  // (from the lamp to the gate is a short way: he stands before it, and what lit it is soon there)
  const near: BehindRow = { knots: [{ x: 500, floor: F }, { x: 1900, floor: F }], lanterns: [{ x: 300, y: F - 40 }, { x: 420, y: F - 40 }], gates: [{ x: 160, top: F - 200, floor: F, by: [0] }] };
  const p = play(near), once = (): number => { const n = p.all.length; p.stand(500, 0.3); p.walk(500, 190); for (let k = 0; k < 200 && !p.all.slice(n).some((q) => q.what === 'zing'); k++) p.go(him(190)); const e = p.all.slice(n), open = e.find((q) => q.what === 'lights' && q.lantern === 0)!, has = e.find((q) => q.what === 'zing')!; p.b.back(); return has.t - open.t; };
  // (what he has lit burns on after a catch; who is caught before he lit it comes to a dark one again)
  const dark = () => { p.b.lit[0] = 0; }, first = once(); assert.ok(p.b.open(0), 'the lamp stays lit after the first catch, and his gate open'); dark(); const second = once(); dark(); const third = once();
  assert.ok(first < 0.6, `at first ${first.toFixed(2)} s`);
  assert.ok(Math.abs(second - first - BEHIND.looks) < 0.07 && Math.abs(third - first - 2 * BEHIND.looks) < 0.07, `then ${second.toFixed(2)} s, then ${third.toFixed(2)} s`);
  p.stand(500, 20); assert.ok(p.b.open(0), 'and it burns on, however long he stands');
  // (the next storey begins anew)
  p.stand(1900, 0.2); assert.equal(p.b.misses, 0);
});

test('A SHY KNOT: what comes out of it sits down there, however long he takes; he goes over it, and it goes on; caught there, it is shy again; gone over once, never again from that knot', () => {
  // (no lantern on his way: one he had been by, it would come along to light)
  const shy: BehindRow = { ...ROW, knots: [{ x: 600, floor: F, shy: true }, { x: 1900, floor: F }], lanterns: [{ x: 1200, y: F - 40 }], gates: [] };
  const p = play(shy), left = () => { for (let x = 600; x > 330; x -= 9.3) p.go(him(x, F, { facing: -1 })); }, over = (from: number, to: number) => { const n = Math.round(0.7 / DT); for (let k = 1; k <= n; k++) p.go(him(from + ((to - from) * k) / n, F - Math.sin((Math.PI * k) / n) * 110, { grounded: k === n, facing: 1 })); };
  const go = () => { p.stand(600, 0.2); left(); p.stand(330, 0.3); for (let k = 0; k < 60 && p.b.shyT < 0; k++) p.go(him(330)); };
  go(); assert.equal(saw(p.all, 'waits'), 1); const at = p.b.it!.x;
  p.stand(330, 9); assert.ok(p.b.it!.x === at && Math.abs(at - 600) < 45, 'it sits there, beside its knot');
  assert.ok(saw(p.all, 'stirs') >= 3, 'and stirs now and then');
  // (he runs into it: caught, and next time it sits there again)
  p.walk(330, at + 2); assert.ok(saw(p.all, 'zing') > 0); p.b.back();
  go(); assert.equal(saw(p.all, 'waits'), 2); const z = saw(p.all, 'zing');
  over(at - 90, at + 90); assert.equal(saw(p.all, 'zing'), z, 'over it'); assert.ok(p.b.shyT < 0, 'and it goes on');
  p.b.back(); p.stand(600, 0.2); left(); p.stand(330, 0.4); assert.equal(saw(p.all, 'waits'), 2, 'never again');
});

test('A SHY KNOT he has passed again before anything comes out of it: he is not in its way, so it does not sit, it goes', () => {
  const p = play({ ...ROW, knots: [{ x: 600, floor: F, shy: true }, { x: 1900, floor: F }], gates: [] });
  p.stand(600, 0.2); p.walk(600, 700); p.walk(700, 420); p.stand(420, 4);
  assert.equal(saw(p.all, 'comes'), 1); assert.equal(saw(p.all, 'waits'), 0);
});

test('A SHY KNOT lets nothing out in his face: he comes running back at it just then, and it waits inside till he is by, or has room', () => {
  const row: BehindRow = { ...ROW, knots: [{ x: 600, floor: F, shy: true }, { x: 1900, floor: F }], gates: [] }, p = play(row);
  p.stand(600, 0.2); p.walk(600, 760); p.stand(760, 0.7); p.walk(760, 420); p.stand(420, 0.6);
  assert.equal(saw(p.all, 'zing'), 0); assert.equal(saw(p.all, 'comes'), 1);
  // (he runs about near it: it is out within three seconds all the same (the lead's law, 12-28), sits before him, and does not have him.
  const n = play(row); n.stand(600, 0.2); n.walk(600, 730); for (let k = 0; k < 9; k++) { n.walk(730, 670); n.walk(670, 730); } assert.equal(saw(n.all, 'comes'), 1); assert.equal(saw(n.all, 'waits'), 1); assert.equal(saw(n.all, 'zing'), 0);
  // He stands there, near as he is: it is out in two seconds, and sits before him. It kept him waiting for as long as he liked till 12-28)
  const q = play(row); q.stand(600, 0.2); q.walk(600, 700);
  q.stand(700, 2); assert.equal(saw(q.all, 'comes'), 1); assert.equal(saw(q.all, 'waits'), 1); q.stand(700, 6); assert.equal(saw(q.all, 'zing'), 0);
});

test('WHILE IT STANDS IN THE LANTERN IT HAS LIT it does nothing to him: he may run through there; as it goes on, it is what it was', () => {
  const row: BehindRow = { knots: [{ x: 100, floor: F }, { x: 1900, floor: F }], lanterns: [{ x: 500, y: F - 40, looks: 1.2 }], gates: [] }, p = play(row);
  p.stand(100, 0.2); p.walk(100, 760);
  for (let k = 0; k < 90 && !saw(p.all, 'lights'); k++) p.go(him(760)); assert.equal(saw(p.all, 'lights'), 1);
  p.go(him(p.b.it!.x)); p.go(him(p.b.it!.x)); assert.equal(saw(p.all, 'zing'), 0, 'it looks at its lantern');
  p.stand(760, 1.3); p.go(him(p.b.it!.x)); assert.equal(saw(p.all, 'zing'), 1, 'and on it goes');
});

test('CLOSER from a knot that says so: it comes so much sooner, every time from there, and from the next one as ever', () => {
  const comes = (nearer?: number) => { const p = play({ ...ROW, knots: [{ x: 100, floor: F, nearer }, { x: 1900, floor: F }], gates: [] }), out: number[] = []; for (let n = 0; n < 2; n++) { p.stand(100, 0.2); const t = p.b.t, had = saw(p.all, 'comes'); p.walk(100, 900); p.stand(900, 0.5); assert.equal(saw(p.all, 'comes'), had + 1); out.push(p.all.filter((e) => e.what === 'comes').at(-1)!.t - t); p.b.back(); } return out; };
  const [a, b] = comes(), [c, d] = comes(0.3);
  assert.ok(Math.abs(a - c - 0.3) < 0.05 && Math.abs(b - d - 0.3) < 0.05, `${a.toFixed(2)} ${c.toFixed(2)}, ${b.toFixed(2)} ${d.toFixed(2)}`);
});

// (a knot, and on its storey the last ring: 9-8's last room)
const LAST_ROOM: BehindRow = { knots: [{ x: 100, floor: F }, { x: 900, floor: F - 600 }], lanterns: [], gates: [{ x: 460, top: F - 200, floor: F, by: [], out: true }], rings: [{ x: 420, floor: F, side: 1, last: true }] };
const holds = (x = 420) => him(x, F, { steer: 1 });

test('THE LAST ROOM: it wants to come to him. It sits down before him while he does not hold, however long; he runs into it, and nothing happens to him', () => {
  const p = play(LAST_ROOM); p.stand(100, 0.2); p.walk(100, 420); p.stand(420, 12);
  assert.equal(saw(p.all, 'zing'), 0); assert.equal(p.b.stays, false);
  const d = 420 - p.b.it!.x; assert.ok(d > 80 && d < 100, `it sits ${d.toFixed(0)} px before him`); assert.ok(p.b.sits, 'low, and waits');
  p.walk(420, 200); p.stand(p.b.it!.x, 1); p.walk(p.b.it!.x, 420); p.stand(420, 2);
  assert.equal(saw(p.all, 'zing'), 0); assert.ok(p.b.it!.x < 420 - 70);
});

test('... he holds, and at once something grows, and it comes, slower the nearer it is; he lets go, and what grew goes back; he holds on, and in less than four seconds it is beside him, however long he ran about before', () => {
  const p = play(LAST_ROOM); p.stand(100, 0.2); p.walk(100, 420); for (let n = 0; n < 4; n++) { p.stand(420, 1.5); p.walk(420, 150); p.walk(150, 420); }
  const g: number[] = [], v: number[] = []; let x = p.b.it!.x;
  for (let k = 0; k < 18; k++) { p.go(holds()); g.push(p.b.grows); v.push(p.b.it!.x - x); x = p.b.it!.x; }
  assert.ok(g[2] > 0.03 && g.every((q, i) => !i || q > g[i - 1]), 'it grows from the first moment'); assert.ok(v[2] > v[17] && v[17] > 0, 'it slows as it comes near');
  p.stand(420, 1.2); assert.ok(p.b.grows < 0.05); assert.ok(p.b.it!.x < 420 - 70, 'and it goes back to where it sat');
  let n = 0; for (; n < 200 && !p.b.stays; n++) p.go(holds()); assert.ok(p.b.stays && n / 30 > 1.2 && n / 30 < 4, `${(n / 30).toFixed(1)} s`);
});

test('... twice let go, and he is told, once; twenty seconds later again; and a small light goes to the ring and stays there till he holds', () => {
  const p = play(LAST_ROOM); p.stand(100, 0.2); p.walk(100, 420); p.stand(420, 1.6);
  const tries = () => { for (let k = 0; k < 12; k++) p.go(holds()); p.stand(400, 0.5); };
  tries(); assert.equal(saw(p.all, 'tells'), 0); assert.equal(p.b.guide, null);
  tries(); assert.equal(saw(p.all, 'tells'), 1); p.stand(400, 2); const G = p.b.guide!; assert.ok(G && Math.abs(G.x - 450) < 8, 'the light is at the ring');
  p.stand(400, 6); assert.ok(p.b.guide); assert.equal(saw(p.all, 'tells'), 1); p.stand(400, 13); assert.equal(saw(p.all, 'tells'), 2);
  p.go(holds()); p.go(holds()); assert.equal(p.b.guide, null);
});

test('A RING on the way that he does not find: after the second catch a small light goes to it and stays there till he holds it', () => {
  const p = play({ ...ROW, gates: [], rings: [{ x: 500, floor: F, side: 1 }] });
  for (let n = 0; n < 2; n++) { p.stand(100, 0.2); p.walk(100, 440); assert.equal(p.b.guide, null); for (let k = 0; k < 90 && saw(p.all, 'zing') <= n; k++) p.go(him(440)); p.b.back(); }
  p.stand(100, 0.2); p.walk(100, 440); p.stand(440, 1.1); assert.ok(p.b.guide && Math.abs(p.b.guide.x - 530) < 8);
  p.go(him(500, F, { steer: 1 })); p.go(him(500, F, { steer: 1 })); assert.equal(p.b.guide, null);
});

test('TOO SOON IS SAID: a lantern he touches before he has the thread clinks and does nothing, and the light goes at once to the knot; two passes under the wicks in one breath are one, a loop each, and the second clinks', () => {
  const b = new Behind({ knots: [{ x: 100, floor: F }, { x: 900, floor: F - 400 }], lanterns: [{ x: 600, y: F - 440 }], gates: [] }, BEHIND.late, BEHIND.burns), all: BehindEvent[] = [], go = (x: number, y: number) => all.push(...b.step(DT, { ...him(x, y), grounded: true }));
  go(100, F); for (let x = 500; x <= 600; x += 9) go(x, F - 400);
  assert.ok(b.afar && all.some((e) => e.what === 'dull') && !all.some((e) => e.what === 'passes'));
  go(605, F - 400); assert.ok(b.guide, 'the light sets off');
  const p = play({ knots: [{ x: 100, floor: F }, { x: 1900, floor: F }], lanterns: [{ x: 500, y: F - 40, wicks: 3 }], gates: [] });
  p.stand(100, 0.2); p.walk(100, 560); assert.equal(p.b.loops[0].length, 1);
  p.walk(560, 430); assert.equal(p.b.loops[0].length, 1); assert.equal(saw(p.all, 'dull'), 1);
  p.walk(430, 200); p.walk(200, 560, 500); assert.equal(p.b.loops[0].length, 2);
  p.b.back(); assert.equal(p.b.loops[0].length, 0);
});

test('A LAMP IT LOOKS INTO: it stays by it, on his first try too, and the way to the gate is his for so much longer', () => {
  const time = (looks?: number) => { const p = play({ knots: [{ x: 500, floor: F }, { x: 1900, floor: F }], lanterns: [{ x: 300, y: F - 40, looks }], gates: [{ x: 160, top: F - 200, floor: F, by: [0] }] }); p.stand(500, 0.3); p.walk(500, 190); for (let k = 0; k < 200 && !saw(p.all, 'zing'); k++) p.go(him(190)); return p.all.find((e) => e.what === 'zing')!.t - p.all.find((e) => e.what === 'lights')!.t; };
  assert.ok(Math.abs(time(0.9) - time() - 0.9) < 0.07);
});

test('A LAMP THAT RIDES rides home and stays there once it has had him on its storey (the lead, 12-29: the second try is quieter; it was the third catch): no jump in its ride, and a hop under it lights it', () => {
  const ride: BehindRow = { knots: [{ x: 700, floor: F }, { x: 1900, floor: F }], lanterns: [{ x: 300, y: F - 40, rides: { x1: 480 } }, { x: 300, y: F - 900, rides: { x1: 480 } }], gates: [{ x: 160, top: F - 200, floor: F, by: [0] }] };
  const p = play(ride), at: Array<{ t: number; x: number }> = [], far = (k: number) => Math.max(...[0, 0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8].map((s) => p.b.where(k, s)));
  const caught = () => { const n = saw(p.all, 'zing'); p.stand(700, 0.2); p.walk(700, 560); for (let k = 0; k < 300 && saw(p.all, 'zing') === n; k++) { p.go(him(560)); at.push({ t: p.b.t, x: p.b.where(0) }); } p.b.back(); };
  assert.ok(far(0) > 470, 'before that it rides');
  caught(); for (let k = 0; k < 120; k++) { p.go(him(700)); at.push({ t: p.b.t, x: p.b.where(0) }); }
  assert.ok(far(0) === 300 && p.b.where(0) === 300, 'home, for good');
  assert.ok(far(1) > 470, 'the one on another storey rides on');
  p.walk(700, 200); let w = 0; const n = saw(p.all, 'zing'); while (w < 150 && !p.b.open(0)) { p.go(him(200)); w++; } assert.ok(p.b.open(0) && saw(p.all, 'zing') === n, 'and the plain way under it lights it, before it has him');
  let jump = 0; for (let k = 1; k < at.length; k++) if (at[k].t - at[k - 1].t < DT * 1.5) jump = Math.max(jump, Math.abs(at[k].x - at[k - 1].x)); assert.ok(jump < 16, `${jump}`);
});

test('A GLINT runs from a cold lantern as he first comes near it, once', () => {
  const p = play();
  p.stand(100, 1);
  assert.equal(saw(p.all, 'glints'), 0);
  p.walk(100, 300); p.walk(300, 150); p.walk(150, 300);
  assert.equal(saw(p.all, 'glints'), 1);
});

test('where he hopped it hops, and he walks under', () => {
  const p = play();
  p.stand(100, 0.2); p.walk(100, 300);
  // (up on the spot, 0.8 s, and off back; a breath after the hop began it is in the air there)
  const up = (k: number) => F - Math.sin((Math.PI * k) / 24) * 97;
  for (let k = 1; k <= 24; k++) p.go(him(300, k === 24 ? F : up(k)));
  p.walk(300, 380, 160);
  for (let k = 0; k < 18; k++) p.go(him(380));
  const hop = p.all.filter((e) => e.what === 'hops').length;
  assert.equal(hop, 1, 'it is in the air');
  const top = p.b.it as Was | null;
  assert.ok(top?.air && F - top.y > 60, `it is ${top && F - top.y} up`);
  p.go(him(300));
  assert.equal(saw(p.all, 'zing'), 0, 'he stands under it, and it does not have him');
});

test('A SEESAW: he comes down on one end and goes to the other; a breath later it comes down where he did, and he is thrown. Off it, nothing', () => {
  const row: BehindRow = { ...ROW, boards: [{ x: 400, floor: F, half: 90, throws: 380 }] };
  const over = (stays: boolean) => {
    const p = play(row), s = p.b.boards[0], up = (x: number, secs: number) => { for (let k = 0; k < Math.round(secs / DT); k++) p.go(him(x, F - 90, { grounded: false })); };
    p.stand(100, 0.2); p.walk(100, 260); up(300, 0.3);
    for (let k = 0; k < 6; k++) p.go(him(310, s.seat(-1).y, { grounded: true }));
    assert.ok(s.seat(-1).y > s.seat(1).y, 'it tips under him');
    p.walk(350, 440); up(480, 0.2);
    for (let k = 0; k < 60 && !saw(p.all, 'throws') && !saw(p.all, 'thuds'); k++) p.go(stays ? him(490, s.seat(1).y, { grounded: true }) : him(700));
    return p;
  };
  const on = over(true), off = over(false);
  assert.equal(saw(on.all, 'throws'), 1);
  for (let k = 0; k < 4; k++) on.go(him(490, F - 200, { grounded: false }));
  assert.equal(on.b.boards[0].tilt, -1, 'and it lies down on its end');
  assert.equal(saw(off.all, 'throws'), 0);
  assert.equal(saw(off.all, 'thuds'), 1);
  assert.ok(behindFaults({ ...row, boards: [{ x: 400, floor: F, half: 40, throws: 100 }] }).length === 2);
});

test('THREE WICKS: it goes by three times, a wick each time, and then it burns; who stands under it and trembles gets one', () => {
  const row: BehindRow = { ...ROW, knots: [{ x: 100, floor: F }], lanterns: [{ x: 400, y: F - 40, wicks: 3 }] };
  const p = play(row);
  p.stand(100, 0.2); p.walk(100, 700);
  const lap = () => { for (let k = 0; k < 45; k++) p.go(him(700 - k * 13, F - 200, { grounded: false })); p.walk(120, 700); };
  let n = 0;
  for (; n < 5 && !p.b.lit[0]; n++) { const k = saw(p.all, 'wick'); lap(); assert.ok(saw(p.all, 'wick') <= k + 1); }
  assert.equal(saw(p.all, 'wick'), 3);
  assert.equal(p.b.open(0), true);
  const q = play(row);
  q.stand(100, 0.2); q.walk(100, 400);
  for (let k = 0; k < 40; k++) q.go(him(k % 2 ? 360 : 440, F - 40, { grounded: false }));
  for (let k = 0; k < 40; k++) q.go(him(700));
  assert.ok(saw(q.all, 'wick') <= 2, `${saw(q.all, 'wick')}`);
});

test('HIS WHOLE WAY is kept, knot by knot; what was burnt back is not in it', () => {
  const p = play();
  p.stand(100, 0.2); p.walk(100, 500); p.b.back(); p.walk(100, 900);
  assert.equal(p.b.whole.filter((w) => Math.abs(w.x - 300) < 8).length, 1);
});
