/**
 * THE SIDE FALL'S SPRAY under a moss lip (ENG-47A piece 5: 4-2's spray lift reused as it is, w4.updrafts / Beat.sprays), on its toy row
 * (direct/mossSprayHarness.ts, 4-42) in the REAL engine, both settings:
 *   - thrown off the lip with Jump pressed and held, the leaf opens, the spray lifts him and he comes down on the high ledge (higher than
 *     the lip: the leaf alone only falls);
 *   - the same with the spray taken away (planted): he comes down in the basin, never on the ledge;
 *   - the level check reaches the ledge only by the spray; the real-engine search finds no place that strands him (the basin's way out
 *     is the spray too).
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
import { RealReach } from './realReach.ts';
import { MOSS_SPRAY_ROW as T, MOSS_SPRAY_TOY, mossSprayToyLayout } from './direct/mossSprayHarness.ts';

type Setting = 'normal' | 'easy';
const noSpray = (s: Setting): DirectLayout => { const L = mossSprayToyLayout(s); L.beats[2].sprays = []; return L; };

function off(s: Setting, L: (s: Setting) => DirectLayout): { x: number; y: number; top: number } {
  setDifficulty(s);
  DIRECT_LEVELS[MOSS_SPRAY_TOY] = { id: MOSS_SPRAY_TOY, layouts: [{ normal: L('normal'), easy: L('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(MOSS_SPRAY_TOY), () => {
      const r = new RealPlay(MOSS_SPRAY_TOY, 1);
      const e = r.e as unknown as { mossRide: unknown };
      r.useRealInput();
      r.stand(T.start - 60, T.top);
      let on = false, pressed = false, top = Infinity;
      for (let i = 0; i < 30 * 12; i++) {
        const p = r.p;
        const pad: Parameters<RealPlay['frame']>[0] = on ? {} : { right: true };
        if (on && p.x >= T.lip.x - 4) { pad.jump = true; if (!pressed) { pad.press = true; pressed = true; } }
        r.frame(pad);
        on ||= !!e.mossRide;
        if (pressed) top = Math.min(top, p.y);
        if (pressed && p.grounded && !e.mossRide) return { x: p.x, y: p.y, top };
      }
      return { x: r.p.x, y: r.p.y, top };
    });
  } finally {
    setDifficulty('normal');
  }
}

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: off the lip on the leaf, the spray lifts him onto the high ledge; with no spray (planted) he comes down in the basin`, () => {
    const up = off(s, mossSprayToyLayout);
    assert.ok(Math.abs(up.y - T.high) < 2 && up.x >= T.high0, `with the spray he came down at (${up.x.toFixed(0)}, ${up.y.toFixed(0)})`);
    assert.ok(up.top < T.lip.y - 100, `the spray lifted him only to ${up.top.toFixed(0)} (the lip is at ${T.lip.y})`);
    const down = off(s, noSpray);
    assert.ok(down.y > T.high + 200, `with no spray he came down at (${down.x.toFixed(0)}, ${down.y.toFixed(0)})`);
  });

  test(`${s}: the level check reaches the ledge by the spray only; the real-engine search strands him nowhere`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[MOSS_SPRAY_TOY] = { id: MOSS_SPRAY_TOY, layouts: [{ normal: mossSprayToyLayout('normal'), easy: mossSprayToyLayout('easy') }] };
    try {
      const st = layDirect(threadFixtureLevel(MOSS_SPRAY_TOY), mossSprayToyLayout(s), s);
      assert.deepEqual(validateStage(st).errors, []);
      assert.ok(validateStage({ ...st, updrafts: [] }).errors.some((e) => /exit platform .* not reachable/.test(e)));
      const r = withFixtureConfig(threadFixtureLevel(MOSS_SPRAY_TOY), () => new RealReach(MOSS_SPRAY_TOY, 1).search());
      assert.ok(r.exitReached, JSON.stringify(r.notes));
      assert.deepEqual(r.traps.map((a) => a.key), []);
    } finally {
      setDifficulty('normal');
    }
  });
}
