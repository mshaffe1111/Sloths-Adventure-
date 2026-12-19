/**
 * A PATIENCE SPOT'S MOMENT (the lead 12-15, for 4-3's molting line after bud r7b): as a spot finishes (a frond unrolled, a bud open at
 * the top of its ride, the mist down) the engine records the moment `patience:<id>:done`, with the level's own id for the spot
 * (lay.ts PatienceRow.id, carried on PatienceSpot.id), once. A level lays a Dot line on it with wayside.ts dotOn, which reads the
 * engine's moments (wayside.ts dueLine, `at: 'on'`).
 * On the shade toy (direct/shadeHarness.ts, 4-31: bud B, then frond A), in the REAL engine, both settings: no moment before a spot
 * finishes; B's as its pad lands him at the top, A's as its bridge unrolls; each once, and never for a spot that has not finished.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SHADE_ROW as T, SHADE_TOY, shadeToyLayout } from './direct/shadeHarness.ts';

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: in the real engine, a patience spot that finishes records its moment, patience:<id>:done, once (B's as its pad lands him, A's as it unrolls)`, (t) => {
    setDifficulty(s);
    DIRECT_LEVELS[SHADE_TOY] = { id: SHADE_TOY, layouts: [{ normal: shadeToyLayout('normal'), easy: shadeToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(SHADE_TOY), () => {
        const r = new RealPlay(SHADE_TOY, 1);
        const moments = () => ((r.e as unknown as { moments: string[] }).moments ?? []).filter((m) => m.startsWith('patience:'));
        const walkTo = (x: number) => {
          for (let i = 0; i < 30 * 20 && Math.abs(r.p.x - x) > 12; i++) r.frame(r.p.x < x ? { right: true } : { left: true });
          for (let i = 0; i < 12; i++) r.frame({});
        };
        assert.deepEqual(moments(), [], 'none at the start');
        walkTo((T.pad0 + T.pad1) / 2);
        // (B: open, its pad still lifting: not finished yet, no moment; at its top, it is)
        let seenBeforeTop = false;
        for (let k = 0; k < 30 * 12 && !r.e.w4!.spotFull(0); k++) {
          r.frame({});
          if (r.e.w4!.spot(0).level >= 1 && !r.e.w4!.spotFull(0) && moments().length) seenBeforeTop = true;
        }
        assert.ok(r.e.w4!.spotFull(0), 'B finished');
        assert.equal(seenBeforeTop, false, "no moment while B's pad was still lifting him");
        assert.deepEqual(moments(), ['patience:B:done'], "B's moment as its pad landed him at the top");
        walkTo(T.shelf1 - 30);
        walkTo(T.edge - T.stand / 2);
        for (let k = 0; k < 30 * 12 && !r.e.w4!.spotFull(1); k++) r.frame({});
        assert.ok(r.e.w4!.spotFull(1), 'A finished');
        // (and B, left empty, settles back to its floor: no longer full, but its moment is not taken back, nor given twice when it is)
        for (let k = 0; k < 30 * 10 && r.e.w4!.spot(0).lift > 0; k++) r.frame({});
        t.diagnostic(`${s}: moments ${JSON.stringify(moments())}`);
        assert.deepEqual(moments(), ['patience:B:done', 'patience:A:done'], "A's as its bridge unrolled; each once");
      });
    } finally {
      delete DIRECT_LEVELS[SHADE_TOY];
    }
  });
}
