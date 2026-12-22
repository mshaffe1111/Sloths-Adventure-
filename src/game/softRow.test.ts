/**
 * THE BOTS ON SOFT GROUND (ENG-W5A; tools/inspect/firsttimer.ts SOFT_SKILL; the soft toy direct/softHarness.ts, 5-81): every bot (the
 * first-timer kid and adult, the child, middle and expert tiers), both settings, walks over the soft bed and the soft bed at the gap
 * without stopping on either, and reaches the shrine unrescued, never sat. The level check passes the toy.
 * Planted: SOFT_SKILL.keepMoving off, the child stops on soft and sits again and again until it is rescued: RED. With it off, the wiggle
 * frees every sit in a few slides; SOFT_SKILL.wiggle off too, he is held until the seat gives up (SOFT.giveUp) on Normal: RED. On Easy no
 * bot is ever held longer than SOFT.easyUp (2 s), skills or none.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, type RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { SOFT } from './w5Kit.ts';
import { SOFT_TOY, softToyLayout } from './direct/softHarness.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { SOFT_SKILL, firstTimer } = await import('../../tools/inspect/firsttimer.ts');

function onToy<X>(fn: () => X): X {
  DIRECT_LEVELS[SOFT_TOY] = { id: SOFT_TOY, layouts: [{ normal: softToyLayout('normal'), easy: softToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SOFT_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[SOFT_TOY];
    setDifficulty('normal');
  }
}

/** one bot's run with the seat watched: how many times it sat, and its longest hold (s, sinking in and held; not the pop) */
function watched(bot: string, s: 'normal' | 'easy', seed = 1) {
  setDifficulty(s);
  let sits = 0, now = 0, most = 0, was = false;
  firstTimer(SOFT_TOY, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
    const w5 = (sim.e as unknown as { w5: { held: boolean; softNow: { phase: string } } | null }).w5;
    const h = !!w5?.held && w5.softNow.phase !== 'pop';
    if (h && !was) sits++;
    now = h ? now + 1 / 30 : 0;
    most = Math.max(most, now);
    was = h;
  } });
  const r = castRun(bot, s, SOFT_TOY, seed);
  return { r, sits, most };
}

test('the level check passes the soft toy, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(SOFT_TOY), softToyLayout(s), s));
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: over both soft beds without stopping, never sat, on to the shrine unrescued`, (t) => {
      onToy(() => {
        const { r, sits, most } = watched(bot, s);
        t.diagnostic(`${bot} ${s}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, sits ${sits}, longest hold ${most.toFixed(2)} s`);
        assert.equal(r.end, 'shrine');
        assert.ok(r.pass && r.rescues === 0, `rescues ${r.rescues}`);
        assert.equal(sits, 0, 'never stopped on soft');
      });
    });
  }
}

test('planted: SOFT_SKILL.keepMoving off, the child sits on soft and is rescued (RED); the wiggle frees every sit within a few slides', () => {
  onToy(() => {
    SOFT_SKILL.keepMoving = false;
    try {
      const { r, sits, most } = watched('child', 'normal');
      assert.ok(sits > 0, 'it sat');
      assert.ok(!(r.pass && r.rescues === 0), `without the skill the child is not clean (rescues ${r.rescues})`);
      assert.ok(most < SOFT.sink + 1.5, `the wiggle freed every sit (longest ${most.toFixed(2)} s)`);
    } finally {
      SOFT_SKILL.keepMoving = true;
    }
  });
});

test('planted: SOFT_SKILL.wiggle off too, a sat bot is held until the seat gives up on Normal (RED), and on Easy never past 2 s', () => {
  onToy(() => {
    SOFT_SKILL.keepMoving = false;
    SOFT_SKILL.wiggle = false;
    try {
      const n = watched('middle', 'normal');
      assert.ok(n.sits > 0 && n.most >= SOFT.giveUp - 0.1, `held ${n.most.toFixed(2)} s with no wiggle`);
      const e = watched('middle', 'easy');
      assert.ok(e.sits > 0 && e.most <= SOFT.easyUp + 0.05, `Easy: held ${e.most.toFixed(2)} s`);
    } finally {
      SOFT_SKILL.keepMoving = true;
      SOFT_SKILL.wiggle = true;
    }
  });
});
