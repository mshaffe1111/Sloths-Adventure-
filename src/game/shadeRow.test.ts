/**
 * THE SHADE and NO SOFT LOCK (ENG-43A P3, P4; patience.ts shades, w4Play.ts, puzzleCheck.ts patienceLocks; the shade toy
 * direct/shadeHarness.ts, 4-31):
 *   - growing a spot shades the spots it names: a shaded spot does not fill; what one has done stays done (B first, then A);
 *   - in the REAL engine, both settings: B then A, he rides the bud up to the petals and then crosses the bridge; A first, the bud stays
 *     shut under the frond, and the low road still takes him to the shrine;
 *   - the level check: the toy has no soft lock; with its low road gone (the shrine up on the shelf) growing A first strands him: RED;
 *     the search on its own: a bud that lifts its pad away from the only stone on the way, with no way on from its top: RED.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { SHADE_ROW as T, SHADE_TOY, shadeToyLayout } from './direct/shadeHarness.ts';
import { PATIENCE, inShade, newPatience, stepPatience, type PatienceSpot } from './patience.ts';
import { patienceLocks, type RoomGraph } from './puzzleCheck.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform } from './types.ts';

const lay = (L: DirectLayout, s: 'normal' | 'easy' = 'normal') => layDirect(threadFixtureLevel(SHADE_TOY), L, s);

test('a spot in the shade of a grown one does not fill; one already done stays done', () => {
  const A: PatienceSpot = { kind: 'frond', x0: 0, x1: 100, y: 500, fill: 1, platformId: 1, shades: [1] };
  const B: PatienceSpot = { kind: 'bud', x0: 200, x1: 300, y: 500, fill: 1, rise: 0, platformId: 2 };
  const grownA = { ...newPatience(), level: 1, done: true };
  assert.equal(inShade([A, B], [grownA, newPatience()], 1), true);
  assert.equal(inShade([A, B], [{ ...grownA, level: 0.9, done: false }, newPatience()], 1), false, 'a frond half grown shades nothing yet');
  let st = newPatience();
  for (let i = 0; i < 90; i++) st = stepPatience(B, st, true, true, 1 / 30, true);
  assert.equal(st.level, 0, 'a shaded bud filled');
  const open = { ...newPatience(), level: 1, done: true };
  assert.deepEqual(stepPatience(B, open, true, true, 1 / 30, true), open, 'shade undid a bud already open');
  assert.ok(PATIENCE.settle > 0);
});

test('the level check: the shade toy has no soft lock (the low road is always there), both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(lay(shadeToyLayout(s), s));
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

test('the level check: a soft lock planted is RED (A first shades B, and B was the only way to the shrine)', (t) => {
  // (the shrine moved up onto a long high shelf, the low road beyond the gap gone: only the bud reaches it, and the frond shades it)
  const L = shadeToyLayout('normal');
  L.beats[0].floors![1] = { x0: T.pad1, x1: T.width, y: T.high, style: 'branch', thin: 24 };
  L.beats[2].floors = [{ x0: T.edge + T.gap, x1: T.edge + T.gap + 300, y: T.low, style: 'moss_stone' }];
  L.beats[2].flags = [];
  L.exit = { x: T.exit, floor: T.high };
  const v = validateStage(lay(L));
  t.diagnostic(v.errors.join(' | '));
  assert.ok(!v.ok && v.errors.some((e) => /soft lock: growing spot 1 \(frond at x 1180\.\.1300\) leaves him unable/.test(e)), `not red: ${v.errors.join('; ')}`);
});

test('the soft-lock search on its own: a bud whose pad, lifted, leaves the stone the way across needed is RED; one with a way on from its top is not', () => {
  // (a graph by hand: the start floor S, the bud's pad P, the far floor F. At rest the pad is a stone between S and F; at its top only
  //  what `topTo` says leads on)
  const stage = (topTo: string[]) => {
    const S = { id: 1, x: 0, y: 900, width: 400, height: 400, type: 'solid' } as Platform;
    const P = { id: 2, x: 500, y: 900, width: 100, height: 24, type: 'solid', art: 'bud' } as Platform;
    const F = { id: 3, x: 700, y: 900, width: 400, height: 400, type: 'solid' } as Platform;
    const spot: PatienceSpot = { kind: 'bud', x0: 500, x1: 600, y: 900, fill: 2, rise: 240, platformId: 2 };
    const st = { platforms: [S, P, F], spawnX: 100, spawnY: 900, exitTotemX: 1000, exitTotemY: 900, proto: { w4: { patience: [spot] } } } as unknown as GeneratedStage;
    const graphFor = (plats: Platform[]): RoomGraph => {
      const key = (p: Platform) => `p${p.id}@${p.y}`;
      const adj = new Map<string, Set<string>>();
      const pad = plats.find((p) => p.id === 2)!;
      const link = (a: string, b: string) => (adj.get(a) ?? adj.set(a, new Set()).get(a)!).add(b);
      if (pad.y === 900) { link('p1@900', 'p2@900'); link('p2@900', 'p3@900'); link('p2@900', 'p1@900'); link('p3@900', 'p2@900'); }
      else for (const k of topTo) link(`p2@${pad.y}`, k);
      return { plats, adj, key };
    };
    return patienceLocks(st, graphFor);
  };
  const red = stage([]);
  assert.ok(red.some((e) => /soft lock: growing spot 0 \(bud at x 500\.\.600\) leaves him unable/.test(e)), `not red: ${red.join('; ')}`);
  assert.deepEqual(stage(['p3@900']), [], 'a way on from its top is no soft lock');
});

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine, B then A: the petals, then the bridge; A first: the bud stays shut, and the low road still goes on`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[SHADE_TOY] = { id: SHADE_TOY, layouts: [{ normal: shadeToyLayout('normal'), easy: shadeToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(SHADE_TOY), () => {
        const walkTo = (r: RealPlay, x: number) => {
          for (let i = 0; i < 30 * 20 && Math.abs(r.p.x - x) > 12; i++) r.frame(r.p.x < x ? { right: true } : { left: true });
          for (let i = 0; i < 12; i++) r.frame({});
        };
        const waitFull = (r: RealPlay, i: number, secs: number) => {
          for (let k = 0; k < 30 * secs && !r.e.w4!.spotFull(i); k++) r.frame({});
        };
        // B then A
        const r = new RealPlay(SHADE_TOY, 1);
        walkTo(r, (T.pad0 + T.pad1) / 2);
        waitFull(r, 0, 12);
        assert.ok(r.e.w4!.spotFull(0) && Math.abs(r.p.y - T.high) < 2, `the bud lifted him to the shelf (${r.p.y})`);
        walkTo(r, T.shelf1 - 30);
        const petals = r.collectibles.filter((c) => c.type === 'flower');
        assert.ok(petals.length === T.petals && petals.every((c) => c.collected), 'the petals on the shelf');
        walkTo(r, T.edge - T.stand / 2);
        waitFull(r, 1, 12);
        assert.ok(r.e.w4!.spotFull(1), 'the frond unrolled');
        // (the bud he left is in the frond's shade now: its bloom stays open, its empty pad settled back to its floor, the lead 12-15)
        for (let k = 0; k < 30 * 10 && r.e.w4!.spot(0).lift > 0; k++) r.frame({});
        assert.ok(r.e.w4!.shaded(0) && r.e.w4!.spot(0).level === 1 && r.e.w4!.spot(0).lift === 0, 'the bud is in its shade now: open, its pad on its floor');
        walkTo(r, T.exit);
        assert.ok((r.e as unknown as { exitTotemReached: boolean }).exitTotemReached, 'over the bridge to the shrine');
        // A first
        const q = new RealPlay(SHADE_TOY, 1);
        walkTo(q, T.edge - T.stand / 2);
        waitFull(q, 1, 12);
        walkTo(q, (T.pad0 + T.pad1) / 2);
        for (let k = 0; k < 30 * 8; k++) q.frame({});
        t.diagnostic(`${s}: A first: the bud's level after 8 s on it in the shade: ${q.e.w4!.spot(0).level}`);
        assert.equal(q.e.w4!.spot(0).level, 0, 'a shaded bud opened');
        walkTo(q, T.exit);
        assert.ok((q.e as unknown as { exitTotemReached: boolean }).exitTotemReached, 'the low road still goes on');
      });
    } finally {
      delete DIRECT_LEVELS[SHADE_TOY];
      setDifficulty('normal');
    }
  });
}
