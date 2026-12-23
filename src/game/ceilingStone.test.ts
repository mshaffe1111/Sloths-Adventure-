/** THE CEILING THAT STOPS HIS HEAD (ceilingStone.ts, pieces/ceilingPiece.ts; ENG-W6LIGHTS): plain ones hold from everywhere, a face opens a breath after a knock or a tread and stays open, a hole lets him up */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DT, type RealPlay } from './realPlay.ts';
import { chairToy } from './direct/chairsToy.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { CEILING_TOY, CEILING_WALL as W, ceilingLayout, petalAt } from './direct/ceilingHarness.ts';
import { CEIL, ceilingFaults, newPaws, newStone, pawsOn, type CeilingKind, type CeilingRow } from './ceilingStone.ts';
import type { CeilingPiece } from './pieces/ceilingPiece.ts';
import { breathNow } from './faceStone.ts';

const F = W.floor, on = (rows: string[], set: 'normal' | 'easy' = 'normal', storeys?: number[]) => { const r = chairToy(CEILING_TOY, () => ceilingLayout(rows, storeys), set), C = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'ceiling') as unknown as CeilingPiece; return { r, C, stones: C.rows[1].stones }; };
const wait = (r: RealPlay, n: number) => { for (let i = 0; i < n; i++) r.frame({}); };
const mid = (i: number) => W.x + (i + 0.5) * CEIL.w;
/** two hops from where he stands, the second at step `k`, leaning `dir` from step `from` on; the highest he was, and whether he stands `up` px over the floor */
const hops = (r: RealPlay, k: number, dir = 0, from = 0, up = 135) => { let top = r.p.y; r.frame({ press: true, jump: true, right: dir > 0 && from <= 0, left: dir < 0 && from <= 0 }); for (let i = 1; i < 45; i++) { r.frame({ press: i === k, jump: true, right: dir > 0 && i > from, left: dir < 0 && i > from }); top = Math.min(top, r.p.y); if (r.p.grounded && r.p.y < F - up + 3) return { top, up: true }; if (r.p.grounded && i > 8) break; } return { top, up: false }; };

test('plain stone holds: from under any of it, the second hop at any time, still or on the move, his head stops at it and no more of him rises; both settings; and by the phone\'s own touch', () => {
  for (const set of ['normal', 'easy'] as const) for (const touch of [false, true]) {
    const { r, C } = on(['ppp', 'ppp'], set); if (touch) r.useRealInput();
    for (let x = W.x + 21; x < W.x + W.w - 20; x += touch ? 57 : 13) for (let k = 3; k < 14; k += touch ? 3 : 1) for (const dir of [0, 1, -1]) {
      r.stand(x, F); wait(r, 8);
      const h = hops(r, k, dir);
      assert.ok(!h.up && F - h.top <= CEIL.storey - CEIL.thick - CEIL.tall + 0.5 && F - h.top > 8, `${set}, ${x - W.x} in, ${k}, ${dir}: he rose ${Math.round(F - h.top)}`);
    }
    assert.ok(C.log.length > 50 && C.log.every((e) => e.what === 'bump'));
    assert.ok(C.rows.every((q) => q.mids.every((m) => !m.broken)));
  }
});
test('a face: one knock, its breath, and it opens; not sooner, not asked twice; and it stays open, a lost life and all; both settings', () => {
  for (const set of ['normal', 'easy'] as const) {
    const { r, C, stones } = on(['Fpp', 'ppp'], set), e = r.e as unknown as { loseLife?: (why: string) => void };
    r.stand(mid(1), F); wait(r, 8); r.frame({ press: true, jump: true }); wait(r, 20);
    assert.equal(stones[0].phase, 'shut', 'a knock on the stone beside it is no knock on it');
    r.stand(mid(0), F); wait(r, 8); r.frame({ press: true, jump: true }); wait(r, 25);
    assert.equal(stones[0].phase, 'breath');
    r.frame({ press: true, jump: true }); wait(r, 12);
    for (let i = 0; i < 150 && stones[0].phase === 'breath'; i++) r.frame({});
    const t = (what: string) => C.log.find((q) => q.stone === 0 && q.what === what)!.t;
    assert.ok(Math.abs(t('open') - t('heard') - breathNow(set === 'easy')) < 0.05, `${set}: ${(t('open') - t('heard')).toFixed(2)} s`);
    assert.equal(C.log.filter((q) => q.what === 'heard').length, 1);
    assert.equal(C.log.filter((q) => q.what === 'blink').length, 1, 'asked again it blinks, and does not start over');
    wait(r, 300); assert.equal(stones[0].phase, 'open');
    r.safe = false; delete e.loseLife; e.loseLife!('hurt'); wait(r, 120);
    assert.equal(stones[0].phase, 'open');
    assert.ok(C.rows[1].mids[0].broken && !C.rows[1].mids[1].broken);
  }
});
test('trodden on from above it opens too, a breath later, and he goes down through it; its neighbours hold him', () => {
  const { r, C, stones } = on(['pFp', 'ppp']);
  r.stand(mid(0), F - 135); wait(r, 60);
  assert.equal(stones[1].phase, 'shut');
  for (let i = 0; i < 40 && r.p.x < mid(1); i++) r.frame({ right: true });
  assert.equal(stones[1].phase, 'breath');
  let f = 0; for (; f < 150 && r.p.y < F - 3; f++) r.frame({});
  assert.ok(f < 100 && r.p.grounded, 'down on the floor under it');
  assert.deepEqual(C.rows[1].stones.map((s) => s.phase), ['shut', 'open', 'shut']);
});
test('up through a hole, as measured for 7-2: two hops, 135 up, from the middle and both edges; 210 never, on either setting; and he walks over stones and their joints as over any floor', () => {
  for (const set of ['normal', 'easy'] as const) {
    for (const [storey, least, most] of [[135, 0.93, 1], [210, 0, 0]] as const) {
      const { r } = on(['pop'], set, [storey]); let n = 0, ok = 0;
      for (const off of [-36, 0, 36]) for (let k = 4; k <= 13; k++) for (const lean of [0.1, 0.2, 0.33]) { r.stand(mid(1) + off, F); wait(r, 14); n++; if (hops(r, k, 1, k + lean / DT, storey).up) ok++; }
      assert.ok(ok / n >= least && ok / n <= most, `${set}, ${storey}: ${ok} of ${n}`);
    }
    // (a rim he only grazes going up lets him by; one he is well under stops him)
    { const { r } = on(['pop', 'ppp'], set); for (const off of [-52, -46, 46, 52]) { r.stand(mid(1) + off, F); wait(r, 14); assert.ok(hops(r, 9, off > 0 ? -1 : 1, 40).top < F - 60, `${set}: ${off} off the middle he goes by the rim`); } for (const off of [-64, 64]) { r.stand(mid(1) + off, F); wait(r, 14); assert.ok(hops(r, 9).top > F - 20, `${set}: ${off}: he bumps`); } }
    const { r } = on(['opp', 'ppF'], set);
    r.stand(mid(1) - 40, F - 135); for (let i = 0; i < 25; i++) { const x = r.p.x; r.frame({ right: true }); assert.ok(Math.abs(r.p.y - (F - 135)) < 1 && r.p.x - x < 14, `step ${i}: ${r.p.x}, ${r.p.y}`); }
  }
});
test('the paws on the edge: whichever hole of three and however late his thumb says a side with floor, he is up, and never bumps the ceiling over it; no side said, or a wall there, he hangs, his feet 16 under, half a second, and drops', () => {
  for (const set of ['normal', 'easy'] as const) for (const [rows, i, dirs] of [[['pop', 'ppp'], 1, [1, -1]], [['opp', 'ppp'], 0, [1]], [['ppo', 'ppp'], 2, [-1]]] as const) {
    const { r, C } = on([...rows], set);
    for (const dir of dirs) for (const late of [0, 0.33, 0.45]) for (const off of [-38, 0, 38]) for (let k = 3; k <= 14; k += 2) {
      r.stand(mid(i) + off, F); wait(r, 10); const said = C.log.length, h = hops(r, k, dir, k + late / DT);
      assert.ok(h.up, `${set} ${rows[0]}, ${off} off, second hop at ${k}, a side ${late} s after: not up`);
      assert.equal(C.log.length, said, 'his head on the next ceiling');
      wait(r, 12); assert.ok(r.p.grounded && r.p.y === F - 135, `and there he stays: ${r.p.y - F}`);
    }
  }
  for (const [rows, i, dir] of [[['pop', 'ppp'], 1, 0], [['opp', 'ppp'], 0, -1]] as const) {
    const { r } = on([...rows]); r.stand(mid(i), F); wait(r, 10);
    let hung = 0; for (let f = 0; f < 80; f++) { r.frame({ press: f === 0 || f === 8, jump: true, left: dir < 0 && f > 20 }); if (Math.abs(r.p.y - (F - 135) - CEIL.hangs) < 1) hung++; if (r.p.grounded && f > 12) break; }
    assert.ok(hung / 30 > 0.25 && hung / 30 < 0.55, `${rows[0]}: hung ${(hung / 30).toFixed(2)} s`);
    wait(r, 60); assert.ok(r.p.grounded && r.p.y === F, 'and is down again');
  }
  // (never up onto a stone that is open itself)
  for (const stones of ['op', 'oo']) { const q = pawsOn({ x: 0, y: 0, stones }, [...stones].map((k) => newStone(k as CeilingKind)), { x: 70, y: 10, vx: 0, vy: 0 }, { x: 70, y: 10 }, newPaws(), 0.1, { steer: 1, low: false, ends: [false, false] })!; assert.ok(stones === 'op' ? q.x > 70 && q.y === 0 : q.x === 70 && q.y > 0, `${stones}: ${JSON.stringify(q)}`); }
  // (from its own floor a hole is a hole: he runs at it and falls)
  { const { r } = on(['pop', 'ppp']); r.stand(mid(0), F - 135); for (let f = 0; f < 60 && r.p.y < F - 5; f++) r.frame({ right: true }); assert.equal(r.p.y, F, 'he ran over it'); assert.ok(r.p.x < mid(2) - 60); }
});
test('in a hole he is held by its sides, never set down elsewhere: every way he moves near a rim, he goes no further in a step than he can', () => {
  for (const set of ['normal', 'easy'] as const) { const { r } = on(['pop', 'ppp'], set);
    for (let off = -70; off <= 70; off += 10) for (const dir of [1, -1]) for (const k of [5, 9, 13]) {
      r.stand(mid(1) + off, F); wait(r, 6); let was = { x: r.p.x, y: r.p.y };
      for (let i = 0; i < 40; i++) { r.frame({ press: i === 0 || i === k, jump: true, right: dir > 0 && i > 2, left: dir < 0 && i > 2 }); assert.ok(Math.abs(r.p.x - was.x) < 24 && Math.abs(r.p.y - was.y) < 40, `${set} ${off} ${dir} ${k}, step ${i}: from ${was.x}, ${was.y} to ${r.p.x}, ${r.p.y}`); was = { x: r.p.x, y: r.p.y }; }
    } }
});
test('the toy: its petals lie on stone, never over a hole he came by; a ceiling that cannot be is refused in words', () => {
  assert.equal(petalAt(['Fpp', 'ppF'], 0), W.x + 2 * CEIL.w + 90);
  assert.equal(petalAt(['Fpp', 'ppF'], 1), W.x + CEIL.w + 50);
  assert.equal(petalAt(['pFp', 'Fpp'], 1), W.x + 90, 'this side of the hole in the middle');
  const floors = [{ x0: 0, x1: 2000, y: 1000 }], row: CeilingRow = { x: 500, y: 865, stones: 'Fpp' }, bad = (q: Partial<CeilingRow>, f = floors) => { const r = { ...row, ...q }; return ceilingFaults(r, f, [r]).join('; '); };
  assert.equal(bad({}), '');
  assert.equal(bad({ y: 790 }), '');
  assert.match(bad({ stones: 'Fxp' }), /one letter each/);
  for (const [two, n] of [['FFp', 1], ['pFo', 2], ['oFp', 1]] as const) assert.match(bad({ stones: two }), new RegExp(`stones ${n} and ${n + 1} both open: a plain one between them`));
  assert.equal(bad({ stones: 'FpF' }), '');
  assert.match(bad({ y: 900 }), /his head is at the stone before he hops/);
  assert.match(bad({ y: 830 }), /neither in his reach nor out of it/);
  assert.match(bad({ x: 1800 }), /nothing under stone 2/);
  assert.match(bad({}, [...floors, { x0: 600, x1: 700, y: 870 }]), /another floor lies in it/);
  assert.throws(() => { const L = ceilingLayout(); L.beats[0].ceilings![1].stones = 'FF?'; layDirect(threadFixtureLevel(CEILING_TOY), L, 'normal'); }, /one letter each/);
});
