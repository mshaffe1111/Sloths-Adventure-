/**
 * THE LEVEL CHECK ON SOLDIERS' LINES (ENG-44A, the lead's ruling 12-15; levelCheck.ts lineLinks): the reachability check flies the lines
 * over the white (each line a node: a jump from a ledge, Down onto a ledge, a hop off either end in the calm and with a gust's push, a
 * swing caught off a line and let go onto one), so a level of lines is checked as any other:
 *   - every 4-4 toy row (4-70 .. 4-74) passes validateStage on both settings (RED on the base: no line joined two ledges there);
 *   - take a line out of the way and the exit is out of reach; take the broken line's gust away and the far side is out of reach.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect } from './direct/lay.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BROKEN_TOY, brokenToyLayout, LINES_ROW, LINES_TOY, linesToyLayout } from './direct/linesHarness.ts';
import { TOYS_44 } from '../../tools/inspect/toys44.ts';

type Setting = 'normal' | 'easy';

for (const s of ['normal', 'easy'] as Setting[]) {
  test(`${s}: every 4-4 toy row passes the level check`, () => {
    setDifficulty(s);
    try {
      for (const [id, lay] of TOYS_44) assert.deepEqual(validateStage(layDirect(threadFixtureLevel(id), lay(s), s)).errors, [], id);
    } finally {
      setDifficulty('normal');
    }
  });

  test(`${s}: a line taken out of the way, or the broken line's gust, leaves the far side out of reach`, () => {
    setDifficulty(s);
    try {
      const st = layDirect(threadFixtureLevel(LINES_TOY), linesToyLayout(s), s);
      const noB = { ...st, ropes: st.ropes!.filter((r) => r.x0 !== LINES_ROW.b.x0) };
      assert.ok(validateStage(noB).errors.length > 0, 'without line B the exit is out of reach');
      const br = layDirect(threadFixtureLevel(BROKEN_TOY), brokenToyLayout(s), s);
      const calm = { ...br, zones: (br.zones ?? []).filter((z) => z.kind !== 'wind') };
      assert.ok(validateStage(calm).errors.length > 0, 'without the gust the broken line leads nowhere');
    } finally {
      setDifficulty('normal');
    }
  });
}
