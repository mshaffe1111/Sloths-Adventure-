/**
 * NO ROOM HAS A STATE WITHOUT A WAY ON OR BACK (9-2; the lead, 12-27, after READ-2 was shut in for good in the mirror with no middle). Every room of the whole level, in the real engine: every set of holes its
 * low floors can have, one a floor or none, its line hot or spent, from every place he can stand. (More than any order of a hand's can make: so all of them.) His hand does the least there is: he stands; if there is
 * a hole in his floor he walks into it. He must be down on the room's own floor, or out over its roof; and with no hole in the floor under him one opens within 6 s. From the room's floor every thin place over
 * him breaks, whatever else is open: so he can begin again, any way he likes.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { RISE_TOY, riseLayout } from './direct/riseHarness.ts';
import { RISE, noMiddle, sectionOf, solidFloor } from './riseHeat.ts';
import type { RisePiece } from './pieces/risePiece.ts';

const OPENS = 6, WALKS = 9;
type Inside = { base: number; short: number; tries: number; hops: number; alone: number; tread: number; hung: number; net: unknown; under: number; signed: boolean };
const open = (set: 'normal' | 'easy') => { const r = chairToy(RISE_TOY, (s) => riseLayout('level', s), set), R = (r.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'rise') as unknown as RisePiece; R.ys.forEach((_, f) => (R as unknown as { looked: Set<number> }).looked.add(f)); return { r, R }; };
/** the room as it is with these holes, and nothing tried in it yet: help is not what lets him out */
function lay(r: RealPlay, R: RisePiece, base: number, holes: readonly number[], cold: number, at: number, c: number) {
  const k = R as unknown as Inside, q = R.run; q.holes.fill(-1); q.weak.fill(-1); q.age.fill(0); q.shuts = []; q.above = 0; q.free = false; q.let = 0; q.since = 9; q.last = -1; q.grace = 0; holes.forEach((h, i) => (q.holes[base + 1 + i] = h)); q.cold = cold;
  Object.assign(k, { base, short: 0, tries: 0, hops: 0, alone: 0, tread: 0, hung: 0, net: null, under: -1, signed: false, lets: null }); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; R.ask = null; R.copies = null; (R as unknown as { seated: boolean; kept: boolean }).seated = (R as unknown as { kept: boolean }).kept = false; R.thrown = false; R.flare = null; R.end = null; R.at = R.best = at; R.heat.heat = 0; R.heat.sits = 0; R.log.length = 0;
  for (const b of (R as unknown as { breath: Array<{ falls?: number }> }).breath) b.falls = 0;
  // (whoever sits in this room, where he sits as it begins)
  const row = R.laid.row, roof = sectionOf(row, base).roof, his = row.friend && row.friend.f === roof - 1; Object.assign(R.cat, { phase: 'none', t: 0, over: false, home: undefined }); (R as unknown as { nth: number }).nth = his ? row.cats?.length ?? 0 : (row.cats ?? []).findIndex((k) => k === roof - 1); if (his) (R as unknown as { befriend(): void }).befriend();
  if (row.chick) Object.assign(R.chick!, { phase: 'sits', t: 0, x: row.x + (row.chick.c + 0.5) * RISE.w, y: R.ys[row.chick.f] });
  r.stand(R.laid.row.x + (c + 0.5) * RISE.w, R.ys[at]); R.at = at;
}
const rooms = (R: RisePiece) => { const out: Array<{ base: number; roof: number }> = [], top = R.laid.row.floors.length; for (let f = 0; f < top; ) { const s = sectionOf(R.laid.row, f); out.push(s); f = s.roof; } return out; };
/** every set of holes: a thin column, or none, on each low floor */
const sets = (R: RisePiece, base: number, roof: number): number[][] => { let all: number[][] = [[]]; for (let f = base + 1; f < roof; f++) { const t = [-1, ...[...R.laid.row.floors[f - 1].cells].flatMap((k, c) => (k === 't' ? [c] : []))]; all = all.flatMap((a) => t.map((c) => [...a, c])); } return all; };

for (const set of ['normal', 'easy'] as const) test(`${set}: EVERY ROOM, every set of holes, from every place he can stand: down to its floor, or out; nobody stands on a whole floor longer than ${OPENS} s`, () => {
  const { r, R } = open(set), bad: string[] = []; let n = 0, slow = 0;
  for (const { base, roof } of rooms(R)) for (const holes of sets(R, base, roof)) {
    const line = holes.findIndex((h, i) => i > 0 && h >= 0 && h === holes[i - 1]);
    for (const cold of line > 0 ? [-1, holes[line]] : [-1]) for (let f = base + 1; f < roof; f++) for (let c = 0; c < R.laid.row.floors[0].cells.length; c++) {
      if (/[o]/.test(R.laid.row.floors[f - 1].cells[c]) || holes[f - base - 1] === c) continue;
      lay(r, R, base, holes, cold, f, c); n++; let t = 0, whole = 0, worst = 0; const cap = OPENS + WALKS * (f - base);
      for (; t < cap && !(r.p.grounded && (Math.abs(r.p.y - R.ys[base]) < 3 || r.p.y <= R.ys[roof] + 3)); t += DT) {
        const at = R.at, ps = r.p.grounded && at > base && at < roof ? [...R.laid.row.floors[at - 1].cells].flatMap((k, i) => (k === 'o' || R.run.holes[at] === i ? [i] : [])) : [], x = r.p.x - R.laid.row.x, to = ps.length ? ps.map((i) => (i + 0.5) * RISE.w).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] : NaN;
        whole = r.p.grounded && !ps.length && at > base && at < roof ? whole + DT : 0; worst = Math.max(worst, whole);
        r.frame({ left: to < x - 6, right: to > x + 6 });
      }
      slow = Math.max(slow, t); if (t >= cap || worst > OPENS) bad.push(`floors ${base}-${roof}, holes ${holes}${cold >= 0 ? ' spent' : ''}, from floor ${f} at ${c}: ${t >= cap ? `still on ${R.at} after ${cap} s` : `${worst.toFixed(1)} s on a whole floor`}`);
    }
  }
  assert.ok(n > 900, `${n} looked at`); assert.deepEqual(bad.slice(0, 8), [], `${bad.length} of ${n}`); console.log(`${set}: ${n} states, slowest ${slow.toFixed(1)} s`);
});
test('and from a room\'s floor every thin place over him breaks, whatever holes there are: he can begin again', () => {
  const { r, R } = open('normal'), bad: string[] = [];
  for (const { base, roof } of rooms(R)) if (!solidFloor(R.laid.row, roof)) for (const holes of sets(R, base, roof)) [...R.laid.row.floors[base].cells].forEach((k, c) => {
    if (k !== 't' || holes[0] === c || R.laid.row.walls?.some((w) => w.f === base + 1 && c >= w.c)) return;
    lay(r, R, base, holes, -1, base, c); for (let i = 0; i < 8; i++) r.frame({}); r.frame({ press: true, jump: true }); for (let i = 0; i < 30 && R.run.holes[base + 1] !== c; i++) r.frame({ jump: i < 5 });
    if (R.run.holes[base + 1] !== c) bad.push(`floors ${base}-${roof}, holes ${holes}: at ${c}`);
  });
  assert.deepEqual(bad.slice(0, 8), [], `${bad.length}`);
});
/**
 * NOBODY WAITS FOR HIM (the lead, 12-27, after he and the ocelot had waited for each other 227 s). In every room with somebody else in it (the ocelot, cross or glad; the little one; whoever copies him or answers him from
 * above) his line is made, in every column it can stand in, by his own knocks; and he stands still, on every floor, every 14 px. Whoever has begun something goes on with it: nothing of theirs lasts longer than 4 s.
 */
const WAITS = 4;
for (const set of ['normal', 'easy'] as const) test(`${set}: NOBODY WAITS FOR HIM: he stands still at every place of every room with somebody in it, and whoever has begun goes on within ${WAITS} s`, () => {
  const { r, R } = open(set), row = R.laid.row, bad = new Map<string, string>(), met = new Map<string, number>(), host = (r.e as unknown as { pieceHost: unknown }).pieceHost, knock = R as unknown as { open(h: unknown, f: number, c: number): void }; let n = 0, most = 0;
  for (const { base, roof } of rooms(R)) {
    const cells = row.floors[roof - 1].cells, who = row.cats?.includes(roof - 1) || row.friend?.f === roof - 1 || row.chick?.f === roof - 1 || /[mhq]/.test(cells); if (!who) continue;
    for (const c of [0, 1, 2].filter((k) => row.floors[roof - 2].cells[k] === 't' && row.floors[roof - 3].cells[k] === 't')) for (let f = base; f < roof; f++) for (let x = 22; x <= 398; x += 14) {
      if (row.walls?.some((w) => w.f === f + 1 && x > w.c * RISE.w - 24)) continue;
      lay(r, R, base, [], -1, f, 0); r.stand(row.x + x, R.ys[f]); R.at = f; r.frame({}); R.run.since = 9; knock.open(host, roof - 2, c); knock.open(host, roof - 1, c); n++;
      const been = new Map<string, number>(), so = (what: string, on: boolean) => { const t = on ? (been.get(what) ?? 0) + DT : 0; been.set(what, t); if (on) met.set(what, Math.max(met.get(what) ?? 0, t)); most = Math.max(most, t); if (t > WAITS && !bad.has(what)) bad.set(what, `floors ${base}-${roof}, line at ${c}, he on ${f} at ${x} px`); };
      for (let t = 0, busy = 0; t < 9 && t - busy < 1.2; t += DT) {
        r.frame({}); const line = (g: number, k: number) => R.run.holes[g] === k && R.run.holes[g - 1] === k && R.run.cold !== k;
        for (const p of ['comes', 'stuck', 'lid', 'flies'] as const) so(`the ocelot ${p}`, R.cat.phase === p && !(p === 'lid' && roof === row.seat && !line(roof - 1, R.cat.c))); /* (in the hole somebody made him he may sit as long as he likes: he waits for nobody, till a line stands under him) */ so('he gets up', roof === row.seat && R.cat.phase === 'waits');
        so('the ocelot over his line', R.cat.phase === 'friend' && line(row.friend!.f, row.friend!.c)); so('the little one over its line', R.chick?.phase === 'sits' && line(row.chick!.f, row.chick!.c)); so('the little one in it', R.chick?.phase === 'in' || R.chick?.phase === 'flies');
        so('he who copies', !!R.copies); so('the answer on its way', !!R.ask && !R.log.some((q) => q.what === 'shows')); so('the ring on its way', R.end?.phase === 'crack' || R.end?.phase === 'lies'); if ([...been.values()].some((q) => q > 0)) busy = t;
      }
    }
  }
  assert.ok(n > 1200, `${n} places`); assert.deepEqual([...bad].map((q) => q.join(': ')), []);
  // (and it has seen them all at it)
  for (const w of ['the ocelot comes', 'the ocelot stuck', 'the ocelot flies', 'the ocelot lid', 'the little one in it', 'he who copies', 'the answer on its way']) assert.ok(met.has(w), `never met: ${w}`);
  console.log(`${set}: ${n} places, the longest ${most.toFixed(1)} s: ${[...met].map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}`);
});
/**
 * ONE FLICK IN AN OPEN SHAFT ALWAYS LIFTS HIM (the lead, 12-28, after READ-1 stood 16 and 25 s in two of them: once the roof was open too, the heat was counted from the upper two of its three holes, so it began a
 * floor over his head; one flick took him 97 px up and he came down again). Every shaft of the level: every room, every column a line can stand in, its roof whole or open, the steam young and old, from the floor
 * it begins on and from every floor in it that bears him, over the whole width of the steam: he stands, flicks ONCE, and does nothing more.
 */
for (const set of ['normal', 'easy'] as const) test(`${set}: ONE FLICK, every open shaft, from every spot in its steam, at any age of it: up he goes`, () => {
  const { r, R } = open(set), bad: string[] = [], row = R.laid.row; let n = 0;
  for (const { base, roof } of rooms(R)) if (!solidFloor(row, roof) && roof - base > 2) for (let c = 0; c < row.floors[0].cells.length; c++) {
    const thin = (f: number) => row.floors[f - 1].cells[c] === 't'; if (!thin(roof - 1) || !thin(roof - 2)) continue;
    let low = roof - 2; while (low - 1 > base && thin(low - 1)) low--;
    for (const roofOpen of [false, true]) for (let from = low; from <= roof - 2; from++) for (const age of [0.1, 3, 20]) for (const dx of [-48, -30, 0, 30, 48]) {
      const holes = Array.from({ length: roof - base - 1 }, (_, i) => (base + 1 + i >= from ? c : -1));
      lay(r, R, base, holes, -1, from - 1, c); if (roofOpen) R.run.holes[roof] = c; r.p.x += dx; Object.assign(R.cat, { phase: 'none' }); R.run.since = age + 2;
      // (nobody else's doing, and no crust growing shut under the question)
      const k = R as unknown as { nth: number; run: { grace: number } }; k.nth = 99; k.run.grace = 99;
      const y0 = r.p.y; let top = y0; for (let i = 0; i < 4; i++) { r.frame({}); top = Math.min(top, r.p.y); } r.frame({ press: true, jump: true }); for (let i = 0; i < 45; i++) { r.frame({ jump: i < 3 }); top = Math.min(top, r.p.y); }
      n++; if (top > R.ys[roof - 1] - 40) bad.push(`floors ${base}-${roof} at ${c}, holes from ${from}${roofOpen ? ', the roof open' : ''}, ${age} s old, ${dx} px off its middle: ${Math.round(y0 - top)} px up of ${y0 - R.ys[roof - 1]}`);
    }
  }
  assert.ok(n > 500, `${n} asked`); assert.deepEqual(bad.slice(0, 12), [], `${bad.length} of ${n}`); console.log(`${set}: ${n} flicks`);
});
/**
 * THE LID IS GONE, AND THERE IS ONLY UP (the lead's play, 12-28: he fell back to floor 40, under black rock, and stood there 40 s: the last lift began a floor higher and no other heat blew). From every floor and column of
 * the last room, with the lid cracking and with it gone, floor 41 open or shut, a thumb that sees nothing, only runs to and fro and hops, is out within 15 s; and whoever is over the lowest floor never falls to it again.
 */
for (const set of ['normal', 'easy'] as const) test(`${set}: THE LID IS GONE: from every floor and column a thumb that only walks and hops is out within 15 s, and nobody falls to the lowest floor again`, () => {
  const { r, R } = open(set), top = R.ys.length - 1, base = sectionOf(R.laid.row, top - 1).base, bad: string[] = []; let n = 0, slow = 0; assert.equal(top - base, 4, 'four floors, the lift from the second');
  for (const phase of ['crack', 'lifts'] as const) for (const low of [-1, 2]) for (let f = base; f < top; f++) for (let c = 0; c < 3; c++) for (const first of [-1, 1]) for (const pace of [0.9, 1.5]) for (const beat of [0, 2.5]) for (const seed of [1, 2]) {
    if (f === base + 1 && low === c) continue;
    lay(r, R, base, [low, 0, 0], -1, f, c); if (phase === 'lifts') R.run.holes[top] = 0; R.end = { c: 0, t: phase === 'lifts' ? 40 : 0, phase }; R.beat = beat; n++;
    // (each way takes it 0.6 to 1.4 of its pace: one that swung to the same px each time turned 20 px short of the steam for ever, and no thumb does that)
    let t = 0, fell = false, k = first, turn = 0, z = seed * 7919 + n; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, over = f > base; turn = pace * (0.6 + 0.8 * rnd());
    for (; t < 20 && R.end?.phase !== 'gone' && !(r.p.grounded && r.p.y <= R.ys[top] + 3); t += DT) { if (t >= turn) { k = k < 0 ? 1 : -1; turn = t + pace * (0.6 + 0.8 * rnd()); } const h = Math.round(t / DT) % 24; r.frame({ left: k < 0, right: k > 0, press: h === 0, jump: h < 5 }); if (over && t > 0.2 && r.p.grounded && R.at === base) fell = true; }
    // (while the lid cracks nobody can be out: 2.7 s of it)
    const took = t - (phase === 'crack' ? RISE.ring + RISE.lies : 0); slow = Math.max(slow, took); if (took > 15 || fell) bad.push(`${phase}, floor ${f} at ${c}, ${low < 0 ? 'shut' : 'open'} under, first ${first < 0 ? 'left' : 'right'}, ${pace} s a way: ${fell ? 'fell to the lowest floor' : `${took.toFixed(1)} s, on ${R.at}`}`);
  }
  assert.ok(n > 600, `${n}`); assert.deepEqual(bad.slice(0, 10), [], `${bad.length} of ${n}`); console.log(`${set}: ${n} ways out, slowest ${slow.toFixed(1)} s`);
});
/**
 * A ROOF THAT OPENS OVER A SPENT LINE WARMS IT (12-28: help built the line at the left, up he went and bumped, and only then the one up there opened the roof over it. The line was cold, the ocelot sat down in the hole, and
 * the child stood under both till its time was up). In both mirrors with no middle, where a spent line stays cold while he stands on the floor: in every column, asked and unasked, he stands under it and does nothing.
 */
for (const set of ['normal', 'easy'] as const) test(`${set}: A ROOF THAT OPENS OVER A SPENT LINE WARMS IT: he stands there and is out within 8 s`, () => {
  const { r, R } = open(set), row = R.laid.row; let n = 0;
  for (const { base, roof } of rooms(R)) if (noMiddle(row, roof)) for (let c = 0; c < row.floors[0].cells.length; c++) for (const dx of [-30, 0, 30]) for (const helps of [true, undefined]) {
    lay(r, R, base, Array.from({ length: roof - base - 1 }, () => c), c, base, c); r.p.x += dx; R.copies = { t: 0, c, roof, ...(helps ? { helps } : {}) }; assert.equal(R.run.cold, c); let t = 0; for (; t < 12 && R.at < roof; t += DT) r.frame({});
    n++; assert.ok(t <= 8, `floors ${base}-${roof}, column ${c}, ${dx} px off: ${t.toFixed(1)} s, on ${R.at}, cold ${R.run.cold}, the ocelot ${R.cat.phase}`);
  }
  assert.equal(n, 36);
});
/**
 * THE BALCONY IS NO TRAP FOR WHO HAS ONLY SINGLE HOPS (the sloppy thumb, 12-29: its second flick came too late, one hop is 38 px short of the ledge, and it stood there 20 s and more). From inside the room: out, and up
 * over the sill. One who goes out and back and hops as he goes, and one who knows nothing and goes to and fro.
 */
for (const set of ['normal', 'easy'] as const) test(`${set}: THE BALCONY, single hops only: out and back, or to and fro, everybody is over the sill within 15 s`, () => {
  const { r, R } = open(set), row = R.laid.row, f = row.rest!, X = row.x;
  const secs = (knows: boolean) => Array.from({ length: 60 }, (_, i) => {
    let z = (i + 1) * 7919, dir = -1, t = 0, h = 0; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, far = () => -120 - rnd() * 160; let to = far(), turn = 0.5 + rnd(), hop = 0.4 + rnd();
    r.stand(X + 90, R.ys[f]); R.at = f; Object.assign((R as unknown as { hopped: object }).hopped, { short: 0, t: 0 });
    for (; t < 60 && !(r.p.grounded && Math.abs(r.p.y - R.ys[f + 1]) < 4); t += DT) {
      const x = r.p.x - X; if (knows) { if (dir < 0 && x < to) dir = 1; else if (dir > 0 && x > 60) { dir = -1; to = far(); } } else if (t >= turn) { dir = -dir; turn = t + 0.5 + rnd() * 1.6; }
      const press = t >= hop && r.p.grounded; if (press) { h = 5; hop = t + (knows ? 0.65 : 0.8) + rnd() * 0.8; } r.frame({ left: dir < 0, right: dir > 0, press, jump: h-- > 0 });
    }
    return t;
  }).sort((a, b) => a - b), one = secs(true), other = secs(false);
  // (and who only hops, on the spot, leaning one way or the other now and then, wherever in the room or outside he stands: the draft takes him out of the door and over)
  for (const x of [-300, -180, -90, -20, 20, 60, 130, 210, 300, 400]) for (const lean of [0, 1, -1]) {
    r.stand(X + x, R.ys[f]); R.at = f; Object.assign((R as unknown as { hopped: object }).hopped, { short: 0, t: 0 }); let t = 0, h = 0, i = 0; for (; t < 40 && !(r.p.grounded && Math.abs(r.p.y - R.ys[f + 1]) < 4); t += DT, i++) { const press = r.p.grounded && i % 24 === 0; if (press) h = 5; const on = lean && i % 60 < 20; r.frame({ press, jump: h-- > 0, right: !!on && lean > 0, left: !!on && lean < 0 }); }
    assert.ok(t <= 20, `hops from ${x}, leaning ${lean}: ${t.toFixed(1)} s, at ${Math.round(r.p.x - X)}`);
  }
  assert.ok(one[59] <= 15, `out and back: ${one[59].toFixed(1)} s`); assert.ok(other[59] <= 15, `to and fro: ${other.slice(-5).map((k) => k.toFixed(1)).join(' ')} s`); console.log(`${set}: out and back ${one[30].toFixed(1)} to ${one[59].toFixed(1)} s, to and fro ${other[30].toFixed(1)} to ${other[59].toFixed(1)}`);
});
/**
 * WHO HOPS ON THE SPOT IS TAKEN AS SOON AS WHO STANDS (12-29: single hops only, floor 19: everything was open, but the one hole over him had grown tired of him, which ended only when he stood still or went away. He did
 * neither: he hopped there till his time was up). Under every lone hole with solid rock over it, tired of him already: up on its floor within 5 s.
 */
for (const set of ['normal', 'easy'] as const) test(`${set}: HOPPING ON THE SPOT under a lone hole that is tired of him: up within 5 s`, () => {
  const { r, R } = open(set), row = R.laid.row, bad: string[] = []; let n = 0;
  for (const { base, roof } of rooms(R)) for (let f = base + 1; f < roof; f++) for (let c = 0; c < row.floors[0].cells.length; c++) {
    if (row.floors[f - 1].cells[c] !== 't' || row.floors[f - 1].up !== RISE.low || row.floors[f].cells[c] !== 'p' || (f > 1 && row.floors[f - 2].cells[c] === 'o') /* (nothing to stand on there) */) continue;
    lay(r, R, base, Array.from({ length: roof - base - 1 }, (_, i) => (base + 1 + i === f ? c : -1)), -1, f - 1, c); Object.assign(R.cat, { phase: 'none' }); Object.assign(R as unknown as object, { nth: 99, hung: 1 }); n++;
    let t = 0, hop = 0, h = 0; for (; t < 9 && !(r.p.grounded && R.at >= f) && R.ys[f] - r.p.y < 4; t += DT) { const press = r.p.grounded && t >= hop; if (press) { h = 5; hop = t + 0.7; } r.frame({ press, jump: h-- > 0 }); }
    if (t > 5) bad.push(`floor ${f - 1}, column ${c}: ${t.toFixed(1)} s, ${Math.round(R.ys[f - 1] - r.p.y)} px up`);
  }
  assert.ok(n >= 6, `${n}`); assert.deepEqual(bad, [], `${bad.length} of ${n}`);
});
/**
 * THE RING COMES INTO THE ROOM WHOSE CRUST BREATHES, TOO (READ-2, 12-29: 40 s in there, one flick lost and the crust shut again, and nothing told him where; help counts tries, and he had none). After 20 s without a new floor, for
 * the next step from where he stands; whoever does no more than go there and hop is out. And never while he makes height: a new floor sets the 20 s back, and he has to stand.
 */
for (const set of ['normal', 'easy'] as const) test(`${set}: THE RING AFTER 20 s in the room whose crust breathes, never before, and who only goes there and hops gets out`, () => {
  const { r, R } = open(set), row = R.laid.row; let n = 0;
  for (const { base, roof } of rooms(R)) if (/^[tp]+$/.test(row.floors[roof - 1].cells) && row.floors.slice(base, roof).some((q) => q.cells.includes('b'))) for (let c = 0; c < 3; c++) {
    if (base && row.floors[base - 1].cells[c] === 'o') continue; n++;
    lay(r, R, base, Array.from({ length: roof - base - 1 }, () => -1), -1, base, c); Object.assign((R as unknown as { jaws: object }).jaws, { roof: -1, hi: 0, t: 0 }); let t = 0, first = 0, hi = base, since = 0, h = 0, there = -1; const signs: number[] = [];
    for (; t < 90 && R.at < roof; t += DT) {
      const had = !!R.ask, stood = r.p.grounded, x = r.p.x - row.x, at = R.ask && R.ask.t > 1.5 ? (R.ask.c + 0.5) * RISE.w : null, to = at ?? (r.p.grounded && Math.floor(t / 1.7) % 2 ? 60 : 360), hops = at !== null && Math.abs(to - x) < 24 && r.p.grounded && Math.round(t / DT) % 27 === 0; if (at !== null) there = to; if (hops) h = 5; const go = !r.p.grounded && there >= 0 ? (there < 210 ? 1 : -1) * (r.p.y < R.ys[Math.min(R.at + 1, roof)] + 4 ? 1 : 0) : Math.abs(to - x) < 10 ? 0 : Math.sign(to - x); r.frame({ left: go < 0, right: go > 0, press: hops, jump: h-- > 0 }); since += DT; if (R.at > hi) { hi = R.at; since = 0; }
      if (!had && R.ask) { signs.push(+since.toFixed(1)); if (!first) first = t; assert.ok(stood, 'he stands as it comes'); }
    }
    assert.ok(first >= 19.9 && first <= 24, `${base}, column ${c}: the first ring after ${first.toFixed(1)} s`); assert.ok(signs[0] >= 19.9, `${signs}`); assert.ok(R.at >= roof, `${base}, column ${c}: still on ${R.at} after ${t.toFixed(0)} s, rings ${signs}`); assert.ok(t <= 80, `${t.toFixed(0)}`);
  }
  assert.ok(n >= 3, `${n}`);
});
