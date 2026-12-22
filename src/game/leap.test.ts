/**
 * THE FULL LEAP under the bots (ENG-W5H 12-22; tools/inspect/firsttimer.ts LEAP_SKILL, tools/inspect/leap.ts, route.ts `leaps`; toys: direct/leapHarness.ts):
 *   - every shape 5-5 and 5-9 use, every bot, both settings: over it, no rescue; PLANTED, the skill off: rescued
 *   - the tracer takes it only where nothing easier leads on, never without being asked, and never past what was flown
 *   - ON for no shipped stage: the bots' runs there are as they were
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LEAPS, leapToy } from './direct/leapHarness.ts';
import { MOON_TOY } from './direct/moonHarness.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { LEAP_SKILL, FirstTimerRun } = await import('../../tools/inspect/firsttimer.ts');
const { findRoute } = await import('../../tools/inspect/route.ts');
const { leapable, leapReach } = await import('../../tools/inspect/leap.ts');
const SHIPPED = Object.keys(DIRECT_LEVELS);
function on<X>(L: DirectLayout, fn: () => X): X {
  DIRECT_LEVELS[MOON_TOY] = { id: MOON_TOY, layouts: [{ normal: L, easy: L }] };
  try { return withFixtureConfig(threadFixtureLevel(MOON_TOY), fn); } finally { delete DIRECT_LEVELS[MOON_TOY]; setDifficulty('normal'); }
}

for (const [name, shape] of Object.entries(LEAPS)) test(`${name} (${shape.gap} across, ${shape.up} up): every bot, both settings, seeds 1 and 2: over it, no rescue; PLANTED, the skill off, rescued`, (t) => {
  on(leapToy(shape), () => {
    const bad = (seeds: number[], bots = Object.keys(CAST_BOTS)) => bots.flatMap((bot) => (Object.keys(CAST_BOTS[bot]) as Setting[]).flatMap((s) => seeds.flatMap((seed) => {
      setDifficulty(s);
      const r = castRun(bot, s, MOON_TOY, seed);
      return r.end === 'shrine' && !r.rescues ? [] : [`${bot} ${s} ${seed}: ${r.end}, rescues ${r.rescues}`];
    })));
    assert.deepEqual(bad([1, 2]), []);
    if (shape.up !== 125) return;
    LEAP_SKILL.on = false;
    try { const red = bad([1], ['kid', 'adult']); t.diagnostic(`planted: ${red.join(' | ')}`); assert.ok(red.length > 0); } finally { LEAP_SKILL.on = true; }
  });
});

test('the tracer: the leap from the lip, only when asked for, and not where stairs lead round it; the reach is what was flown', () => {
  const shape = LEAPS["5-9's leap, learned"];
  const leapOf = (L: DirectLayout, leaps: boolean) => on(L, () => { const r = findRoute(new RealPlay(MOON_TOY, 1).stage as never, [], leaps ? { leaps: true } : {}); return { traced: r.traced, over: r.segs.filter((q) => q.kind === 'glide' && Math.abs(q.x1 - q.x0) > 300 && q.x1 >= L.beats[1].x1 - 1).map((q) => Math.round(q.x0)) }; });
  assert.deepEqual(leapOf(leapToy(shape), true).over, [900 + shape.ledge]);
  assert.deepEqual(leapOf(leapToy(shape), false).over, [], 'not asked for: as it was');
  // (stairs up out of the hollow at its far side: the way goes by them)
  const L = leapToy(shape), b = L.beats[1], far = b.x1;
  b.floors = [...b.floors!.slice(0, -1), { ...b.floors!.at(-1)!, x1: far - 170 }, ...[0, 1].map((i) => ({ x0: far - 170 + i * 85, x1: far - 85 + i * 85, y: 1615 - 90 - i * 90, style: 'moss_stone' as const }))];
  assert.deepEqual(leapOf(L, true).over, []);
  assert.ok(leapable(274, 125) && leapable(330, 60) && leapable(640, -146));
  assert.ok(!leapable(700, -146) && !leapable(400, 125) && !leapable(200, 200) && leapReach(-300) === 0);
});

test('ON for no shipped stage: not one hand-laid World 5 level is in this registry, and a run on a shipped one lists no leaps', () => {
  const leapsOn = (id: string) => { setDifficulty('normal'); return (new FirstTimerRun(id, 1, CAST_BOTS.adult.normal!, { cap: 1, dotSetting: true }) as unknown as { leapsHere(): boolean }).leapsHere(); };
  for (const id of SHIPPED.filter((q) => Number(q.split('-')[0]) < LEAP_SKILL.from)) assert.equal(leapsOn(id), false, id);
  assert.equal(leapsOn('5-6'), Boolean(DIRECT_LEVELS['5-6']), 'a generated World 5 stage: off');
});
