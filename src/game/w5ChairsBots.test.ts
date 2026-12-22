/**
 * THE BOTS AND THE POLITE CHAIRS (ENG-W5C; tools/inspect/firsttimer.ts CHAIR_SKILL; toys 5-60 to 5-64): the level check passes every toy;
 * on 5-64 every bot, both settings, gets up by the chair's back (on Normal there is no other way), unrescued; on 5-61 every bot takes the
 * stump's petal by looking at the chair. Planted: `ladder` off, nobody gets up on Normal unrescued; `look` off, the stump keeps its petal.
 * (Every toy, every bot, seeds 1 to 12: tools/engine/w5ctoybar.ts.)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layDirect, type DirectLayout, type Setting } from './direct/lay.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { onChairToy, w5Of } from './direct/chairsToy.ts';
import * as H from './direct/chairsHarness.ts';
import type { RealPlay } from './realPlay.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { CHAIR_SKILL, firstTimer } = await import('../../tools/inspect/firsttimer.ts');
const LAY: Record<string, (s: Setting) => DirectLayout> = { [H.CHAIR_TOY]: H.chairToyLayout, [H.CHAIRS_TOY]: H.chairsToyLayout, [H.DINING_TOY]: H.diningToyLayout, [H.CUSHION_TOY]: H.cushionToyLayout, [H.LADDER_TOY]: (s) => H.ladderToyLayout(s) };

test('the level check passes the five toys, both settings', () => {
  for (const id of Object.keys(LAY)) for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(id), LAY[id](s), s));
    assert.ok(v.ok, `${id} ${s}: ${v.errors.join('; ')}`);
  }
});

const run = (id: string, bot: string, s: Setting, seed: number, onFrame?: (sim: RealPlay) => void) => onChairToy(id, LAY[id], s, () => {
  if (onFrame) firstTimer(id, seed, CAST_BOTS[bot][s]!, { cap: 300, dotSetting: true, onFrame });
  return castRun(bot, s, id, seed);
});
for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
  test(`${bot} ${s}: brings the chair and goes up by its back; takes the stump's petal by looking`, () => {
    let onBack = false, petal = false;
    const r = run(H.LADDER_TOY, bot, s, 1, (sim) => { onBack ||= w5Of(sim).chairs.view[0].st.onBack > 0; });
    assert.ok(r.pass && r.rescues === 0, `5-64: ${r.end}, rescues ${r.rescues}`);
    assert.ok(onBack, 'by its wooden back');
    const q = run(H.CHAIRS_TOY, bot, s, 1, (sim) => { petal ||= w5Of(sim).stumpView.spotFull(0); });
    assert.ok(q.pass && q.rescues === 0, `5-61: ${q.end}, rescues ${q.rescues}`);
    assert.ok(petal, 'the petal');
  });
}

test('planted: the ladder skill off, no bot gets up on Normal by itself (RED)', () => {
  CHAIR_SKILL.ladder = false;
  try {
    const r = run(H.LADDER_TOY, 'adult', 'normal', 1);
    assert.ok(!r.pass || r.rescues > 0, `${r.end}, rescues ${r.rescues}`);
  } finally {
    CHAIR_SKILL.ladder = true;
  }
});
test('planted: the look skill off, the stump keeps its petal while the bot stands with his back turned (RED)', () => {
  CHAIR_SKILL.look = false;
  try {
    let petal = false;
    const r = run(H.CHAIRS_TOY, 'adult', 'normal', 1, (sim) => { petal ||= w5Of(sim).stumpView.spotFull(0); });
    assert.ok(!petal || r.rescues > 0, `petal ${petal}, rescues ${r.rescues}`);
  } finally {
    CHAIR_SKILL.look = true;
  }
});
