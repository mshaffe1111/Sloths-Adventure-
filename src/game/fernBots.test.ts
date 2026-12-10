/**
 * THE FERN SKILL (ENG-36F; tools/inspect/firsttimer.ts FERN_SKILL, plainBots.ts's careful player): on the fern toy (direct/fernHarness.ts,
 * 3-88), whose way on is behind a fern door, the bots find the path fern by its glint, search it and go through its door, both settings:
 * the first-timer kid (the least skilled tier) and the middle tier (castRun), and the careful player (plainPlay, never-stuck guard).
 * With the skill planted off, the kid is stranded at the door (RED). The whole set of tiers and seeds: tools/inspect/fernBots.ts.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FERNS, FERN_TOY, fernToyLayout } from './direct/fernHarness.ts';

const { castRun } = await import('../../tools/inspect/castBots.ts');
const { plainPlay } = await import('../../tools/inspect/plainBots.ts');
const { FERN_SKILL } = await import('../../tools/inspect/firsttimer.ts');

function onToy<T>(fn: () => T): T {
  DIRECT_LEVELS[FERN_TOY] = { id: FERN_TOY, layouts: [{ normal: fernToyLayout('normal'), easy: fernToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(FERN_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[FERN_TOY];
  }
}

test('the bots find the path fern by its glint, search it and go through its door: kid and middle, both settings', () => {
  onToy(() => {
    for (const bot of ['kid', 'middle']) for (const s of ['normal', 'easy'] as const) {
      const r = castRun(bot, s, FERN_TOY, 1);
      assert.equal(r.end, 'shrine', `${bot} ${s}: at the shrine (${r.end}, stuck ${JSON.stringify(r.stuck)})`);
      assert.ok(r.pass && r.rescues === 0, `${bot} ${s}: passed with no rescue`);
      assert.ok((r.goal?.got ?? 0) >= 1, `${bot} ${s}: the door fern's thing found`);
    }
  });
});

test('the careful player searches the glinting fern and walks through its door, never stuck, both settings', () => {
  onToy(() => {
    for (const s of ['normal', 'easy'] as const) {
      const r = plainPlay('ferns', FERN_TOY, 'careful', s, 1);
      assert.equal(r.end, 'exit', `careful ${s}: at the door (${r.end} at x ${r.x}; ${r.log.slice(-2).join(' / ')})`);
      assert.deepEqual(r.still, [], `careful ${s}: never stuck`);
    }
  });
});

test('planted: the fern skill off, the kid is held at the shut fern door', () => {
  onToy(() => {
    FERN_SKILL.search = false;
    try {
      const r = castRun('kid', 'normal', FERN_TOY, 1);
      assert.ok(!r.pass, 'without the skill he does not pass');
      assert.ok(r.stuck.some((q) => q.x < FERNS.hollowA.x0) || r.rescues > 0, `held at the door (stuck ${JSON.stringify(r.stuck.slice(0, 2))}, rescues ${r.rescues})`);
    } finally {
      FERN_SKILL.search = true;
    }
  });
});
