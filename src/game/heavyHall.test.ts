/** WHOEVER WAKES COMES ALONG (heavyHall.ts, sentryMan.ts, pieces/sentryPiece.ts; ENG-W7SENTRY), on the real engine at 30 frames and its toy (7-95): SCOUT-W7's plan, w7-toys.md part 2. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALONG, ALONG_TOY, alongToyLayout } from './direct/alongHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { layDirect } from './direct/lay.ts';
import { HEAVY, heavyOver, type HeavyRow } from './heavyHall.ts';
import type { DirectLayout } from './direct/lay.ts';
import { along, goer, onAlong } from '../../tools/inspect/alongPlay.ts';

const BOTH = ['normal', 'easy'] as const, ONE = 0, DUSTY = 1, TWO = 2, C = ALONG.cracks;
const did = (q: ReturnType<typeof goer>, w: string) => q.k.log.filter((e) => e.what === w).length;

test('THE SUM IT ALL STANDS ON: two of them are over a tile before it goes, if he hops it: the first toe to the last heel, by the clock', () => {
  assert.equal(HEAVY.holds, 1.1); assert.ok(heavyOver(110) < 0.95);
  for (const s of BOTH) onAlong(s, () => {
    let spare = 9; const q: ReturnType<typeof goer> = goer(() => q?.k.hall!.tiles.forEach((c) => { if (!c.gone && c.t > 0 && q.k.men.men.some((m) => Math.abs(m.y - c.floor) < 5 && m.x + 14 > c.x0 && m.x - 14 < c.x1 && !(m.x < c.x0 + 2))) spare = Math.min(spare, HEAVY.holds - c.t); }));
    q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.knock(TWO); q.to(1950); q.wait(() => q.k.hall!.count === 2, 8);
    assert.ok(q.k.hall!.count === 2 && did(q, 'sinks') === 0, `${s}: ${did(q, 'sinks')} went down`); assert.equal(did(q, 'cracks'), 3, 'he hopped all three: it was their feet that started them'); const [a, b] = [ONE, TWO].map((i) => q.k.men.men[i].x - ALONG.plate[0]).sort((u, v) => u - v); assert.ok(Math.abs(a - HEAVY.dents[0]) < 2 && Math.abs(b - HEAVY.dents[1]) < 2, `each in his own dent: ${a.toFixed(0)}, ${b.toFixed(0)}`); assert.ok(spare > 0.08, `${s}: ${spare.toFixed(2)} s to spare`); console.log(`    ${s}: the last heel is off a tile ${spare.toFixed(2)} s before it goes`);
  });
});

test('HE RUNS OVER IT, and it goes under his friend: down in the sand, out by the ramp on the left, along again by himself; the tile is whole again; nobody is hurt', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), hp = q.r.p.hp; q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.knock(TWO); const m = [q.k.men.men[ONE], q.k.men.men[TWO]];
    q.to(1520, () => false); q.wait(() => did(q, 'sinks') > 0, 4); assert.ok(did(q, 'sinks') > 0, `${s}: nobody went down`); const low = m.find((z) => z.pit)!; let deep = 0, x = 1e9; q.wait(() => { deep = Math.max(deep, low.y - ALONG.floor); x = Math.min(x, low.x); return !low.pit; }, 5);
    assert.ok(Math.abs(deep - HEAVY.deep) < 2 && low.phase === 'awake' && low.y === ALONG.floor && low.x < C[1][0] - 5, `${s}: ${deep.toFixed(0)} px down, out at x ${low.x.toFixed(0)}`);
    const t0 = q.t; q.wait(() => !q.k.hall!.tiles[1].gone, 5); assert.ok(Math.abs(q.t - t0 - 2.5) < 0.3, `${s}: whole after ${(q.t - t0).toFixed(1)} s`); q.wait(() => low.x > C[1][1] + 14, 5); assert.ok(low.x > C[1][1], 'he comes along'); assert.equal(q.r.p.hp, hp);
  });
});

test('A TILE ALONE: it holds 1.1 s from the first foot, whoever\'s it is; under Pokey too, and out of the sand he hops; it is never whole on top of him', () => {
  onAlong('normal', () => {
    const q = goer(), c = q.k.hall!.tiles[0]; q.wait(() => q.r.p.grounded, 1); q.to(C[0][0] - 30); q.wait(() => false, 0.5); assert.ok(Number.isNaN(c.t), 'beside it is not on it'); Object.assign(q.r.p, { x: C[0][0] - 4, vx: 0 }); q.wait(() => false, 0.2); assert.ok(Number.isNaN(c.t), 'nor is a toe'); q.to(C[0][0] - 30);
    q.to(895, () => false); let t = c.t; while (!c.gone && t < 3) { q.frame(); t += 1 / 30; } assert.ok(Math.abs(t - 1.1) < 0.08, `${t.toFixed(2)} s`); q.wait(() => q.r.p.grounded && q.r.p.y > ALONG.floor + 60, 2); assert.equal(Math.round(q.r.p.y), ALONG.floor + HEAVY.deep); const hp = q.r.p.hp;
    q.wait(() => false, 4); assert.ok(c.gone, 'he is in it: it stays open'); q.to(1050); assert.ok(q.r.p.x > C[0][1] && q.r.p.y === ALONG.floor && q.r.p.hp === hp, `at ${q.r.p.x.toFixed(0)}, ${q.r.p.y}`); q.wait(() => !c.gone, 4); assert.ok(!c.gone && !c.plat.broken);
  });
});

test('THE DOOR WANTS TWO: Pokey alone, both eyes shut; one friend, one eye and no more; both, and a breath later it opens; one alone comes along again if he goes back', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), h = q.k.hall!, n = (): number => h.count; q.wait(() => q.r.p.grounded, 1); q.to(1950); q.wait(() => false, 4); assert.equal(n(), 0); assert.ok(h.eyes[0] === 0 && !h.open && !h.door.broken, 'too light'); q.to(2100, undefined, 3); assert.ok(q.r.p.x < ALONG.door, 'it is shut');
    q.to(440); q.knock(ONE); q.k.men.men[TWO].by = 0; // (this once no friend's foot wakes him)
    q.to(1950); q.wait(() => n() === 1, 9); q.wait(() => false, 4); assert.ok(n() === 1 && h.eyes[0] > 0.95 && h.eyes[1] < 0.05 && !h.open, `${s}: ${h.eyes}`);
    assert.ok(q.k.men.men[ONE].stands && Math.abs(q.k.men.men[ONE].x - ALONG.plate[0] - HEAVY.dents[1]) < 2); q.to(1500); q.wait(() => false, 1); assert.ok(n() === 0 && !q.k.men.men[ONE].stands && q.k.men.men[ONE].x < ALONG.plate[0], `${s}: he comes along again, at ${q.k.men.men[ONE].x.toFixed(0)}`);
    q.knock(TWO); q.to(1950); q.wait(() => n() === 2, 14); let t = 0; while (!h.open && t < 5) { q.frame(); t += 1 / 30; } assert.ok(Math.abs(t - q.k.men.breath) < 0.1 && h.door.broken, `${s}: ${t.toFixed(2)} s`);
  });
});

test('THEY HOLD IT FOR HIM: he is through, stops, looks back; a breath, two mosses, the flower first; and never a goodbye before that', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), h = q.k.hall!; q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.to(1080); q.to(1000); q.frame({ left: true }); q.wait(() => false, 6); assert.equal(did(q, 'goodbye'), 0, 'he only waits for them'); q.knock(TWO); q.to(1950); q.wait(() => h.open, 14); for (let i = 0; i < 40; i++) q.frame({ right: true });
    assert.ok(h.through && q.r.p.facing === -1 && q.r.p.x < ALONG.door + 120, `${s}: at ${q.r.p.x.toFixed(0)}, facing ${q.r.p.facing}`); const up: number[] = []; for (let i = 0; i < 120; i++) { q.frame({ right: true }); for (const k of [ONE, TWO]) if (q.k.men.men[k].moss > 0.3 && did(q, 'goodbye') && !up.includes(k)) up.push(k); }
    assert.equal(did(q, 'goodbye'), 1); assert.deepEqual(up, [ONE, TWO]);
  });
});

test('A FRIEND\'S FOOT wakes a clean sleeper, a breath later, and shivers a dusty one, once, with no present, who sleeps on; the present waits for a knock', () => {
  for (const s of BOTH) onAlong(s, () => {
    const q = goer(), dusty = q.k.men.men[DUSTY], two = q.k.men.men[TWO]; q.wait(() => q.r.p.grounded, 1); q.knock(ONE); q.to(1200); q.wait(() => two.phase !== 'asleep', 6); const n = q.k.log.filter((e) => e.what === 'taps').length; assert.equal(n, 2); assert.ok(!dusty.gift && dusty.phase === 'asleep');
    let t = 0; while (two.phase === 'hears' && t < 5) { q.frame(); t += 1 / 30; } assert.ok(Math.abs(t - q.k.men.breath) < 0.15, `${s}: ${t.toFixed(2)}`); q.wait(() => two.phase === 'awake', 4); assert.equal(two.phase, 'awake');
    q.knock(DUSTY); q.wait(() => !!dusty.gift, 2); assert.ok(dusty.gift); q.wait(() => false, 1.5); assert.equal(Math.round(dusty.gift!.x - dusty.x), 50, 'one step beside him');
  });
});

test('A KNOCK A STEP TOO FAR OFF: he stirs, and sleeps on; from further he does not', () => {
  onAlong('normal', () => {
    const q = goer(), m = q.k.men.men[ONE]; q.wait(() => q.r.p.grounded, 1); q.to(m.x - 260); q.frame({ punch: true }); q.wait(() => false, 0.6); assert.equal(did(q, 'stirs'), 0); q.to(m.x - 150); q.frame({ punch: true }); q.wait(() => false, 0.1); assert.ok(did(q, 'stirs') === 1 && m.stir > 0 && did(q, 'knock') === 0); q.wait(() => false, 4); assert.ok(m.phase === 'asleep' && m.stir === 0);
  });
});

test('WHO IS LEFT BEHIND is not forgotten: out of the picture he shows in a small window at that edge, never one who is in it, nor one who stands on the plate', () => {
  onAlong('normal', () => {
    const q = goer(), m = q.k.men.men[ONE], view = (x: number) => ({ x, y: 300, w: 390, h: 844, zoom: 0.89 }) as Parameters<typeof q.k.behind>[0]; q.wait(() => q.r.p.grounded, 1); assert.equal(q.k.behind(view(900)).length, 0, 'asleep he is nobody\'s friend yet'); q.knock(ONE);
    assert.deepEqual([view(300), view(900), view(20)].map((v) => q.k.behind(v).map((b) => b.side)), [[], [-1], [1]]); assert.equal(q.k.behind(view(900))[0].m, m);
    q.knock(TWO); q.to(1950); q.wait(() => q.k.hall!.count === 2, 9); assert.equal(q.k.behind(view(100)).length, 0);
  });
});

test('EVERYBODY GETS OUT, and nobody is hurt: the sure hand, who runs over every tile, who runs past the third and touches nothing, and twelve children', () => {
  for (const s of BOTH) {
    const L = [along('sure', s), along('runs', s), along('past', s), ...Array.from({ length: 12 }, (_, i) => along('child', s, i + 1))]; for (const [i, q] of L.entries()) assert.ok(q.out && q.hurt === 0 && q.t < 90, `${s} ${i}: ${q.out} in ${q.t.toFixed(0)} s, hurt ${q.hurt}`);
    assert.equal(L[0].sinks, 0); assert.ok(L[1].sinks > 0); console.log(`    ${s}: sure ${L[0].t.toFixed(0)} s, runs ${L[1].t.toFixed(0)}, past the third ${L[2].t.toFixed(0)}, children ${L.slice(3).map((q) => q.t.toFixed(0)).join(' ')}`);
  }
});

test('NEVER STUCK: any thumb for forty seconds, and then he wakes who sleeps, goes to the door, and is out', () => {
  for (let seed = 1; seed <= 16; seed++) onAlong(seed % 2 ? 'normal' : 'easy', () => {
    let z = seed * 6151; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, q = goer(), h = q.k.hall!; let d = 0, j = 0;
    for (let i = 0; i < 1200 && !h.through; i++) { if (i % 12 === 0) d = rnd() < 0.6 ? 1 : rnd() < 0.5 ? -1 : 0; const press = rnd() < 0.04; if (press) j = 9; q.frame({ right: d > 0, left: d < 0, press, jump: j-- > 0, punch: rnd() < 0.05 }); }
    for (let k = 0; k < 8 && !h.open; k++) { for (const i of [ONE, TWO]) if (q.k.men.men[i].phase === 'asleep') q.knock(i); const last = q.k.men.men.filter((m) => m.row.comes && !m.stands).sort((a, b) => a.x - b.x)[0]; if (last) q.to(last.x + 60); q.to(1950); q.wait(() => h.open, 9); }
    q.to(ALONG.door + 80, () => false, 4); q.wait(() => did(q, 'goodbye') > 0, 5); assert.ok(h.through && did(q, 'goodbye') === 1, `seed ${seed}: at ${q.r.p.x.toFixed(0)}, ${q.k.men.men.map((m) => `${m.phase} ${m.x.toFixed(0)}`).join(', ')}`);
  });
});

test('a bad hall throws, in words', () => {
  const bad = (f: (h: HeavyRow, L: DirectLayout) => void, say: RegExp) => { const L = structuredClone(alongToyLayout('normal')); f(L.beats[0].heavy!, L); assert.throws(() => layDirect(threadFixtureLevel(ALONG_TOY), L, 'normal'), say); };
  for (const s of BOTH) assert.doesNotThrow(() => layDirect(threadFixtureLevel(ALONG_TOY), alongToyLayout(s), s));
  bad((h) => { h.cracks[0].x1 += 40; }, /150 px wide: two of them need 1\.11 s over it/); bad((_h, L) => { L.beats[0].floors!.find((f) => f.y > ALONG.floor)!.y += 20; }, /no sand 90 px under it/); bad((h) => { h.cracks[1] = { x0: 1200, x1: 1300, floor: ALONG.floor }; }, /there is a floor in its place/);
  bad((h) => { h.plate.x1 = h.plate.x0 + 60; }, /the plate at x 1850: 60 px/); bad((h) => { h.plate.x0 = 1700; h.plate.x1 = 1815; h.door = 1830; }, /30 px past the last tile/); bad((h) => { h.door += 100; }, /right beside the plate/); bad((_h, L) => { L.beats[0].sentries![2].comes = undefined; }, /wants two who come along, and there are 1/);
});
