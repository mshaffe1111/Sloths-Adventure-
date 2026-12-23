/**
 * THE BOTS ON THE FEAST'S TOYS (ENG-W5D; direct/feastHarness.ts, 5-65 to 5-69): every bot (the first-timer kid and adult, the child,
 * middle and expert tiers), both settings, seed 1, reaches the shrine with no life, no heart and no rescue. LET IT BREAK is crossed by
 * tools/inspect/firsttimer.ts DROP_SKILL; every other piece needs no skill. (The bar runs seeds 1-12: tools/engine/w5dtoybar.ts.)
 * Planted: DROP_SKILL.letBreak off, on the toy with the pair: a bot is stopped at the cliff, or needs a rescue: RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FEAST_TOY, FEAST_TOYS, RUN_TOY } from './direct/feastHarness.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { DROP_SKILL } = await import('../../tools/inspect/firsttimer.ts');

function onToy<X>(id: string, fn: () => X): X {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: FEAST_TOYS[id]('normal'), easy: FEAST_TOYS[id]('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), fn);
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
const clean = (r: { pass: boolean; end: string; lives: number; hits: number; rescues: number }) => r.pass && r.end === 'shrine' && r.lives === 0 && r.hits === 0 && r.rescues === 0;

for (const id of Object.keys(FEAST_TOYS).filter((k) => k !== RUN_TOY)) test(`${id}: every bot, both settings, clean to the shrine`, (t) => {
  onToy(id, () => {
    let runs = 0;
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
      setDifficulty(s);
      const r = castRun(bot, s, id, 1);
      assert.ok(clean(r), `${bot} ${s}: ${r.end}, lives ${r.lives}, hits ${r.hits}, rescues ${r.rescues}`);
      runs++;
    }
    t.diagnostic(`COUNTS ${id}: runs ${runs} clean ${runs}`);
  });
});

// (over a real drop a fall costs a life on Normal, as the lead asks of it: HARDER, 12-22. Never a rescue, never stuck; and Easy costs nothing)
test(`${RUN_TOY}: every bot gets over the cookie run and home, both settings, no rescue; Easy clean`, (t) => {
  onToy(RUN_TOY, () => {
    let runs = 0, lost = 0;
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
      setDifficulty(s);
      const r = castRun(bot, s, RUN_TOY, 1);
      assert.ok(r.pass && r.end === 'shrine' && r.rescues === 0 && r.hits === 0 && (s === 'normal' || r.lives === 0), `${bot} ${s}: ${r.end}, lives ${r.lives}, hits ${r.hits}, rescues ${r.rescues}`);
      runs++;
      lost += r.lives;
    }
    t.diagnostic(`COUNTS ${RUN_TOY}: runs ${runs} home ${runs}, lives lost on Normal ${lost}`);
  });
});

test('planted: DROP_SKILL off, the bots do not get over the cake cliff cleanly: RED', (t) => {
  onToy(FEAST_TOY, () => {
    DROP_SKILL.letBreak = false;
    try {
      const out = (['kid', 'child', 'expert'] as const).map((bot) => { setDifficulty('normal'); const r = castRun(bot, 'normal', FEAST_TOY, 1); return `${bot} ${clean(r) ? 'clean' : `${r.end}, rescues ${r.rescues}, ${r.time.toFixed(0)} s`}`; });
      t.diagnostic(`planted: ${out.join('; ')}`);
      assert.ok(out.some((o) => !o.endsWith('clean')), out.join('; '));
    } finally {
      DROP_SKILL.letBreak = true;
    }
  });
});
