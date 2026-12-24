/** The level check in the golem's halls (hallView.ts): it says yes to every hall as it is laid, no as soon as one hand is taken away or one order locks them in, and every floor it claims is where the engine puts a hand */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { hallDoorsThrough, hallRests, hallView, hallWays } from './hallView.ts';
import { chairToy } from './direct/chairsToy.ts';
import { HALL_TOYS, LEVEL_79_TOY } from './direct/hallHarness.ts';
import { HALL, hisPiece, left, walkRun, type HallRow } from './hall.ts';
import { HALL1, HALL2, HALL3, HALL4, HALL6, HALL7, HALL8, ROW } from './direct/level79.ts';
import type { HallPiece } from './pieces/hallPiece.ts';

const SETTINGS = ['normal', 'easy'] as const;
const NAMED: Array<[string, HallRow]> = [['Hall 1', HALL1], ['Hall 2', HALL2], ['Hall 3', HALL3], ['Hall 4', HALL4], ['Hall 6', HALL6], ['Hall 7', HALL7], ['Hall 8', HALL8]];
const toyOf = (name: string) => HALL_TOYS.find((q) => q.name === name)!;
const ALL = HALL_TOYS.find((q) => q.id === LEVEL_79_TOY)!;
/** the toy's layout with its hall (or, in the whole level, its k-th) written otherwise */
const other = (L: DirectLayout, k: number, r: Partial<HallRow>): DirectLayout => ({ ...L, beats: L.beats.map((b, i) => (i === k ? { ...b, golemHalls: b.golemHalls!.map((h) => ({ ...h, ...r })) } : b)) });
const errors = (id: string, L: DirectLayout, s: (typeof SETTINGS)[number] = 'normal') => validateStage(layDirect(threadFixtureLevel(id), L, s)).errors;
const noExit = (e: string[]) => e.some((q) => /exit platform \d+ is not reachable/.test(q));

test('it says yes to 7-9 whole and to each of its halls alone, both settings', () => {
  for (const t of HALL_TOYS) for (const s of SETTINGS) assert.deepEqual(errors(t.id, t.lay(s), s), [], `${t.name}, ${s}`);
});

test('one hand taken away, each in its turn: no way out, in the hall alone and in the level whole (hall 8 has three to spare: L3, R1, R3)', () => {
  const spare: string[] = [];
  let tried = 0;
  for (const [k, [name, r]] of NAMED.entries()) {
    const less: Array<Partial<HallRow>> = [...(r.hands ?? []).map((_, i) => ({ hands: r.hands!.filter((_h, j) => j !== i) })), ...(r.inner ?? []).map((_, i) => ({ inner: r.inner!.filter((_h, j) => j !== i) }))];
    for (const q of less) {
      const w = hallWays({ ...r, ...q }), locked = w.lost > 0;
      tried++;
      if (!locked) spare.push(`${name} ${r.hands!.find((h) => !q.hands!.includes(h))}`);
      assert.equal(noExit(errors(toyOf(name).id, other(toyOf(name).lay('normal'), 0, q))), locked, `${name} without ${JSON.stringify(q)}: ${w.lost} of ${w.states} locked in`);
      assert.equal(noExit(errors(LEVEL_79_TOY, other(ALL.lay('normal'), k, q))), locked, `the level, ${name} without ${JSON.stringify(q)}`);
      console.log(`  ${name}, hands left ${JSON.stringify(q)}: ${w.lost} of ${w.states} ways locked in`);
    }
  }
  assert.deepEqual([tried, ...spare], [11, 'Hall 8 L3', 'Hall 8 R1', 'Hall 8 R3']);
});

test('a door is shut to him alone: he can fall through the hole of hall 2 and stand before it, and the check no longer walks him out', () => {
  const t = toyOf('Hall 2'), L = other(t.lay('normal'), 0, { inner: [] }), st = layDirect(threadFixtureLevel(t.id), L, 'normal');
  let g: CheckGraph | null = null;
  const e = validateStage(st, { inspect: (q) => { g = q; } }).errors;
  assert.ok(noExit(e), `${e}`);
  const h = st.golemHalls![0], y = h.y + HALL.floor;
  assert.ok((g as unknown as CheckGraph).plats.some((p) => p.y === y && (g as unknown as CheckGraph).seen.has((g as unknown as CheckGraph).key(p))), 'down there he can stand');
});

test('one order that locks them in is enough: hall 4 without its stair, where the first ride is still to be had', () => {
  const w = hallWays({ ...HALL4, stair: undefined });
  assert.ok(w.lost > 0 && w.places.size > 3, `${w.lost} of ${w.states}, ${[...w.places]}`);
  assert.equal(hallWays(HALL4).lost, 0);
  assert.ok(noExit(errors(toyOf('Hall 4').id, other(toyOf('Hall 4').lay('normal'), 0, { stair: undefined }))));
});

test('its floors are the engine\'s: hands that ride whatever they like meet every place the check claims, and no other, to the pixel', () => {
  for (const [name, r] of NAMED) {
    const t = toyOf(name), claimed = new Set<string>(), met = new Set<string>(), rides = new Set<string>(), said = hallWays(r);
    const seen = hallView(layDirect(threadFixtureLevel(t.id), t.lay('normal'), 'normal')), h = seen.golemHalls![0];
    const box = (p: { x: number; y: number; width: number }) => `${Math.round(p.x - h.x)} ${Math.round(p.y - h.y)} ${Math.round(p.width)}`;
    for (const q of said.places) { const [c, g] = q.split(',').map(Number), at = `${left(c)} ${g * HALL.floor} ${HALL.piece}`; claimed.add(at); assert.ok(seen.platforms.some((p) => !p.broken && box(p) === at), `${name}: no floor at ${q}`); }
    for (let seed = 1; seed <= 14 && !(met.size === claimed.size && [...said.rides].every(([a, bs]) => [...bs].every((b) => rides.has(`${a}>${b}`)))); seed++) {
      let v = seed * 7919 + 13;
      const rnd = () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296, sim = chairToy(t.id, t.lay, seed % 2 ? 'normal' : 'easy');
      const piece = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'hall') as unknown as HallPiece, plats = (sim.e as unknown as { currentStage: { platforms: Array<{ id: number; x: number; y: number; width: number }> } }).currentStage.platforms;
      let goal: number | null = null, before: string | null = null;
      while (sim.t < 150 && !(sim.e as unknown as { exitTotemReached: boolean }).exitTotemReached) {
        const s = piece.runs[0], row = piece.rows[0], x = sim.p.x - row.x;
        if (!s) { sim.frame({}); continue; }
        if (s.ride) { before ??= `${s.ride.q.c},${s.ride.q.g}`; goal = null; sim.frame({}); continue; }
        if (before) { const c = +before.split(',')[0], to = `${c},${s.g}`; if (to !== before) rides.add(`${before}>${to}`); before = null; }
        for (const id of h.plats) met.add(box(plats.find((p) => p.id === id)!));
        if (goal === null) {
          const [a, b] = walkRun(row, s.pieces, s.g, x), can = s.pieces.filter((q) => q.g === s.g && q.c >= a && q.c < b).map((q) => q.c), up = !!row.stair && s.g === row.floors - 1 && s.pieces.some((q) => q.g === 0);
          goal = up && b === row.cols.length ? 9999 : can.length ? left(can[Math.floor(rnd() * can.length)]) + 95 + (rnd() - 0.5) * 60 : row.out[0] * 9999;
        }
        const on = hisPiece(row, s, x), d = Math.abs(goal - x) < 14 ? 0 : Math.sign(goal - x);
        // (a hand that has just brought him goes again when he hops on it: he need not wait 6 s)
        const hop = !d && !!on && !on.armed && s.three.every((q) => Math.abs(q.x - x) < 130) && Math.floor(sim.t * 30) % 30 === 0;
        sim.frame({ right: d > 0, left: d < 0, press: hop, jump: hop });
        if (goal === 9999 && s.g === 0) goal = null;
      }
    }
    assert.deepEqual([...met].sort(), [...claimed].sort(), name);
    for (const [a, bs] of said.rides) for (const b of bs) assert.ok(rides.has(`${a}>${b}`), `${name}: the check rides ${a} to ${b}, the engine never did; it rode ${[...rides]}`);
    for (const q of rides) { const [a, b] = q.split('>'); assert.ok(said.rides.get(a)?.has(b), `${name}: the engine rode ${q}, the check does not know it`); }
  }
});

test('a stage without halls is handed back as it is, and one that has been seen already too', () => {
  const s = { platforms: [] };
  assert.equal(hallView(s), s);
  const v = hallView(layDirect(threadFixtureLevel(LEVEL_79_TOY), ALL.lay('normal'), 'normal'));
  assert.equal(hallView(v), v); assert.equal(v.hallDoors!.length, ROW.length);
});

test('where its halls put him back: where the level begins, inside every other hall, before the great face; each on a floor; a stage without halls says it has none', () => {
  for (const s of SETTINGS) {
    const st = layDirect(threadFixtureLevel(LEVEL_79_TOY), ALL.lay(s), s), at = hallRests(st)!;
    assert.equal(at.length, ROW.length + 1);
    assert.deepEqual(at[0], { x: st.spawnX, y: st.spawnY });
    for (const [i, q] of at.entries()) assert.ok(st.platforms.some((p) => !p.broken && Math.abs(p.y - q.y) < 2 && q.x > p.x + 8 && q.x < p.x + p.width - 8), `${s}, place ${i + 1}: no floor at ${q.x}, ${q.y}`);
  }
  assert.equal(hallRests({ spawnX: 0, spawnY: 0 }), null);
});

test('the doors he goes through: one out of each hall, on to where he is put back in the next; on the engine he is never between the two', () => {
  const st = layDirect(threadFixtureLevel(LEVEL_79_TOY), ALL.lay('normal'), 'normal'), doors = hallDoorsThrough(st), at = hallRests(st)!;
  assert.deepEqual(doors.map((q) => q.to), at.slice(1).map((q) => q.x));
  assert.ok(doors.every((q) => q.to - q.from > 1400), `${doors.map((q) => q.to - q.from)}`);
  const sim = chairToy(LEVEL_79_TOY, ALL.lay, 'normal'), piece = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'hall') as unknown as HallPiece;
  // (hall 1 to hall 2: on to the hand, down, out)
  let most = 0, x = sim.p.x;
  while (piece.now === 0 && sim.t < 30) { const s = piece.runs[0], stay = s && !s.rides.length && sim.p.x > doors[0].from - 340; sim.frame(stay ? {} : { right: true }); if (piece.now === 0) { most = Math.max(most, sim.p.x); x = sim.p.x; } }
  assert.equal(piece.now, 1);
  assert.ok(most < doors[0].from + 40 && Math.abs(sim.p.x - doors[0].to) < 12, `out at ${x}, in at ${sim.p.x}, the door ${doors[0].from} to ${doors[0].to}`);
  assert.deepEqual(hallDoorsThrough({}), []);
});
