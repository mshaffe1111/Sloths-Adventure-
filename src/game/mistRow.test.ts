/**
 * A MIST BAND FROM A DIRECT LEVEL (ENG-43A-mistrow; DIRECT-43's kit gap, the lead 12-15 3:34 PM: lay.ts PatienceRow had no area or view,
 * so a direct level's mist drew a puff over each hidden ledge, which gives the way away). A mist row's `area` and `view` (patience.ts
 * PatienceSpot's own fields) are laid:
 *   - the builder's check takes a band only on a mist spot, top over bottom, inside the world, its stretch whole, every hidden ledge in it;
 *   - laid, the spot carries its band and its view: W4Play reads the mist as ONE bank over the ledges (mistAt), and draws no puff over a
 *     ledge in front of him (drawFront); the 4-32 toy (the bots' row) lays its mist so.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { W4Play } from './w4Play.ts';
import { STILL_ROW as T, STILL_TOY, stillToyLayout } from './direct/stillHarness.ts';
import type { PatienceSpot } from './patience.ts';

type Laid = { platforms: never[]; vines: never[]; proto: { w4: { patience: PatienceSpot[] } } };
const lay = (L = stillToyLayout('normal')) => layDirect(threadFixtureLevel(STILL_TOY), L, 'normal') as unknown as Laid;
const mistRow = (L: ReturnType<typeof stillToyLayout>) => L.beats.flatMap((b) => b.patience ?? []).find((r) => r.kind === 'mist')!;

test("the builder's check: a band only on a mist spot, top over bottom, in the world, its stretch whole, every hidden ledge in it", () => {
  assert.doesNotThrow(() => lay());
  const bad = (f: (L: ReturnType<typeof stillToyLayout>) => void, re: RegExp) => { const L = stillToyLayout('normal'); f(L); assert.throws(() => lay(L), re); };
  bad((L) => { L.beats[0].patience![0].area = { top: 100, bottom: 400 }; }, /only a mist spot has a band/);
  bad((L) => { mistRow(L).area = { top: 700, bottom: 600 }; }, /top 700 is not over its bottom 600/);
  bad((L) => { mistRow(L).area = { top: -50, bottom: 700 }; }, /not inside the world/);
  bad((L) => { mistRow(L).area = { top: 500, bottom: 800, x0: 3040 }; }, /needs both ends/);
  bad((L) => { mistRow(L).area = { top: 500, bottom: 800, x0: 3100, x1: 3540 }; }, /does not cover the hidden ledge 3060/);
  bad((L) => { mistRow(L).area = { top: 680, bottom: 800 }; }, /does not cover the hidden ledge/);
  bad((L) => { mistRow(L).view = { x: 9000, y: 600 }; }, /its view 9000,600 is not inside the world/);
});

test('laid, the mist spot carries its band and view: ONE bank over the ledges, no puff over each (the 4-32 toy)', () => {
  const st = lay();
  const spot = st.proto.w4.patience.find((q) => q.kind === 'mist')!;
  assert.deepEqual([spot.area, spot.view], [{ top: T.high - T.band.over, bottom: T.high + T.band.under, x0: T.end + T.band.in, x1: T.far - T.band.in }, { x: (T.end + T.far) / 2, y: T.high }], 'its band and view, as its row says');
  const w = new W4Play(st.proto.w4 as never, st.platforms, st.vines);
  // (the band is thick over the hidden ledges, and thins out past its stretch)
  const mid = (T.hid[0] + T.hid[1] + T.hidW) / 2;
  assert.equal(w.mistAt(T.high, mid), 1, 'thick over the ledges');
  assert.ok(w.mistAt(T.high, T.end + T.band.in - 300) === 0, 'none well before the gap');
  // (and nothing is drawn in front of him over a ledge: the band is one bank behind him, drawBack)
  let calls = 0;
  const ctx = new Proxy({} as Record<string, unknown>, { get: () => () => { calls++; }, set: () => true }) as unknown as CanvasRenderingContext2D;
  w.drawFront(ctx, st.platforms, 1);
  assert.equal(calls, 0, 'no puff over a ledge in front of him');
});
