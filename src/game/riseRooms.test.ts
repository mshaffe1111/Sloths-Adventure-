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
import { RISE, sectionOf, solidFloor } from './riseHeat.ts';
import type { RisePiece } from './pieces/risePiece.ts';

const OPENS = 6, WALKS = 9;
type Inside = { base: number; short: number; tries: number; hops: number; alone: number; tread: number; hung: number; net: unknown; under: number; signed: boolean };
const open = (set: 'normal' | 'easy') => { const r = chairToy(RISE_TOY, (s) => riseLayout('level', s), set), R = (r.e.pieces as unknown as Array<{ kind: string }>).find((q) => q.kind === 'rise') as unknown as RisePiece; R.ys.forEach((_, f) => (R as unknown as { looked: Set<number> }).looked.add(f)); return { r, R }; };
/** the room as it is with these holes, and nothing tried in it yet: help is not what lets him out */
function lay(r: RealPlay, R: RisePiece, base: number, holes: readonly number[], cold: number, at: number, c: number) {
  const k = R as unknown as Inside, q = R.run; q.holes.fill(-1); q.weak.fill(-1); q.age.fill(0); q.shuts = []; q.above = 0; q.free = false; q.let = 0; q.since = 9; q.last = -1; q.grace = 0; holes.forEach((h, i) => (q.holes[base + 1 + i] = h)); q.cold = cold;
  Object.assign(k, { base, short: 0, tries: 0, hops: 0, alone: 0, tread: 0, hung: 0, net: null, under: -1, signed: false }); R.first = { t: 99, x: 0, y: 0, at: 0, floor: 0, cut: true }; R.ask = null; R.copies = null; R.thrown = false; R.flare = null; R.end = null; R.at = R.best = at; R.heat.heat = 0; R.heat.sits = 0; R.log.length = 0;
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
