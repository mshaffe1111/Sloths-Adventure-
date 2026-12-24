/**
 * The road walk says how often its picture jumped and at how many places, and gives no number above three places, or when he is not in the picture (tools/perf/walkjumps.mjs, roadwalk.mjs; the lead, 12-23). The first case is 6-6's old
 * walk along the floor, its real pictures: into the gray, back to the flag, and again.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { jumpsOf, readWalk, MOST, TOGETHER } from '../../tools/perf/walkjumps.mjs';
import { packPad, padOf } from '../../tools/perf/walkpad.mjs';
import { LIST, readList, setOff } from '../../tools/perf/walklist.mjs';
import { RealPlay, type Pad } from './realPlay.ts';

type At = [number, number, number] | null;
/** a walk: from picture to picture 9.5 px a step for a while, then what `then` says */
const run = (from: number, steps: number): At[] => Array.from({ length: steps }, (_, i) => [Math.round(from + i * 9.5), 300, Math.round(from + 220 + i * 9.5)]);
const side = (at: At[], name = 'lv') => ({ name, id: '6-6', at, lost: 0 });

test("6-6 along the floor, as it was read: into the gray and back to the flag, twice a drowning: refused, and it says so", () => {
  const at: At[] = [...run(6200, 70)];
  for (const [flag, on] of [[6452, 7142], [6452, 7408], [6452, 7636], [7982, 8434], [7982, 8700], [7982, 8966]]) at.push([flag, 300, on], ...run(on, 22));
  const j = jumpsOf(at), r = readWalk([side(run(100, 2000), 'base'), side(at)]);
  assert.equal(j.length, 6, 'six drownings, six places: back to the flag and on again is one');
  assert.equal(j.reduce((n: number, q: { n: number }) => n + q.n, 0), 12);
  assert.deepEqual(r.refused, ['lv']);
  assert.ok(r.lines.some((l: string) => l.includes('jumped 12 times at 6 places')) && r.lines.some((l: string) => /REFUSED/.test(l)));
});

test('its count is printed for every side, also when nothing is wrong; three are let through, four are not', () => {
  const n = (k: number): At[] => { const at: At[] = [...run(0, 30)]; for (let i = 1; i <= k; i++) at.push(...run(i * 2000, 30)); return at; };
  for (const k of [0, 1, MOST, MOST + 1]) { const r = readWalk([side(n(k))]); assert.match(r.lines[0], new RegExp(`jumped ${k} times at ${k} places`)); assert.equal(r.refused.length, k > MOST ? 1 : 0, `${k}`); }
  assert.equal(MOST, 3);
});

test('no jump: a run, a glide of 60 px a step, the picture sinking 176 px once (4-3), and a new round; a jump: the smallest put-back, and a fall of the picture', () => {
  assert.equal(jumpsOf(run(0, 500)).length, 0);
  assert.equal(jumpsOf([[0, 0, 0], [60, 0, 60], [120, 20, 120], [130, -156, 130]]).length, 0);
  assert.equal(jumpsOf([...run(0, 500), null, ...run(0, 500)]).length, 0);
  assert.equal(jumpsOf([[6560, 0, 0], [6420, 0, 0]]).length, 1);
  // (4-3 sideways, its real steps at x 7,259 and 13,738: two places, the second a quick camera on three steps)
  assert.deepEqual(jumpsOf([[0, 350, 7249], [10, 0, 7259], [20, 0, 7269], null, [0, 0, 13728], [1085, 0, 13738], [1236, 0, 13747], [1357, 0, 13757], [1454, 0, 13766]]).map((q: { x: number; n: number }) => [q.x, q.n]), [[7259, 1], [13738, 3]]);
  // (half a second apart is one place, longer two)
  for (const [gap, places] of [[TOGETHER - 1, 1], [TOGETHER + 1, 2]]) assert.equal(jumpsOf([...run(0, 10), ...run(3000, gap), ...run(6000, 10)]).length, places, `${gap}`);
});

test('a level that goes round again shows its own jumps every round: they are counted once; a round with too many is still refused', () => {
  const own = (): At[] => [...run(0, 30), ...run(3000, 30), ...run(6000, 30)], bad = (): At[] => [...own(), ...run(9000, 30), ...run(12000, 30)];
  const r = readWalk([side([...own(), null, ...own(), null, ...own()])]);
  assert.deepEqual(r.refused, []);
  assert.match(r.lines[0], /jumped 2 times at 2 places a round \(3 rounds\)/);
  assert.deepEqual(readWalk([side([...own(), null, ...bad()])]).refused, ['lv']);
  assert.match(readFileSync(new URL('../../tools/perf/roadwalk.mjs', import.meta.url), 'utf8'), /const was = window\.__cams; window\.__cams = \[\]; for \(let g = 0/, 'the settling frames of a new round are not in the count');
});

test('he must be in the picture: one that stands still while he goes on never jumps, and gets no number; a scene that looks away for a moment is let through', () => {
  const at: At[] = run(0, 1000);
  assert.deepEqual(readWalk([{ ...side(at), gone: 500 }]).refused, ['lv']);
  assert.match(readWalk([{ ...side(at), gone: 500 }]).lines.join(' '), /not in the picture 50\.0% .*REFUSED: he is not in the picture/);
  assert.deepEqual(readWalk([{ ...side(at), gone: 60 }]).refused, []);
});

test('the walk asks it: the count of the real pictures is what refuses the number, and the recorded roads never step far', () => {
  const s = readFileSync(new URL('../../tools/perf/roadwalk.mjs', import.meta.url), 'utf8');
  assert.match(s, /window\.__cams\.push\(/);
  assert.match(s, /seen\.refused\.includes\(s\.name\)/);
  assert.match(s, /process\.exitCode = 4/);
  const dir = new URL('../../tools/perf/roads/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const road = JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Array<[number, number, number, number]>;
    assert.ok(road.length > 1000 && road.every((q) => q.length === 4), `${f}: every frame with its buttons`);
    assert.ok(road.filter((q, i) => i && Math.abs(q[0] - road[i - 1][0]) > 200).length <= MOST, `${f}: leaps in the road itself`);
  }
});

test('a road recorded before the level changed: he is set back on it again and again, and there is no number', () => {
  const at: At[] = run(0, 1000);
  assert.deepEqual(readWalk([{ ...side(at), played: true, set: 5 }]).refused, []);
  assert.match(readWalk([{ ...side(at), played: true, set: 40 }]).lines.join(' '), /set back on the road 40 times.*REFUSED: he strays from the road/);
});

test('the buttons come back as they were, and pressed again on a fresh engine they take him the same way to the pixel', () => {
  const pads = [{}, { left: true }, { right: true, press: true, jump: true }, { down: true, hold: true }, { up: true, punch: true }, { kick: -1 }, { right: true, kick: 0 }, { kick: 1 }] as Pad[];
  for (const p of pads) assert.deepEqual(padOf(packPad(p)), p);
  const play = (pad: (i: number) => Pad) => { const sim = new RealPlay('1-1', 1), out: number[][] = []; for (let i = 0; i < 600; i++) { sim.frame(pad(i)); out.push([sim.p.x, sim.p.y]); } return out; };
  const hand = (i: number): Pad => ({ ...(i % 170 < 150 ? { right: true } : { left: true }), ...(i % 45 < 9 ? { jump: true, press: i % 45 === 0 } : {}), ...(i % 97 === 0 ? { punch: true } : {}) });
  const once = play(hand);
  assert.ok(once.at(-1)![0] > once[0][0] + 1000, 'he got somewhere');
  assert.deepEqual(play((i) => padOf(packPad(hand(i))) as Pad), once);
});

test('what he set off is named out of the level\'s own list; one missing says so, and a level without a list is no better', () => {
  const list = ['open:first', 'sea:sea:0', 'bell'];
  assert.deepEqual(readList('x', new Set(['bell', 'open:first', 'sea:sea:0', 'found:spoon']), list).missing, []);
  const r = readList('x', new Set(['open:first', 'bell']), list);
  assert.deepEqual(r.missing, ['sea:sea:0']);
  assert.match(r.line, /set off 2 of 3: open:first bell; MISSING: sea:sea:0/);
  assert.equal(readList('9-9', new Set(['bell'])).missing, null);
  for (const [id, names] of Object.entries(LIST) as Array<[string, string[]]>) { assert.ok(names.length >= 2 && new Set(names).size === names.length, id); assert.ok(names.every((n) => /^[a-z]+:[\w:]+$|^bell$/.test(n)), `${id}: ${names.join(' ')}`); }
  const e = { moments: ['bell'], pieces: [{ kind: 'tide', tides: [{ row: { id: 'sea' }, done: 1 }] }], openW: { rows: [{}, { mud: {} }, { lights: [{ id: 'a', r: 100 }, { id: 'b', r: 100 }] }], front: (i: number) => (i === 1 ? 40 : undefined), lit: [[], [], [{ r: 90 }, { r: 10 }]] } };
  assert.deepEqual(setOff(e), ['bell', 'sea:sea:0', 'mud:0', 'lit:a']);
  assert.match(readFileSync(new URL('../../tools/perf/roadwalk.mjs', import.meta.url), 'utf8'), /q\.list\.missing\.length\) \{ seen\.lines\.push/);
});
