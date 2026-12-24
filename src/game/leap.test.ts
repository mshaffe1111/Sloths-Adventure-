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
const { carriedOver, leapable, leapReach, tallBetween } = await import('../../tools/inspect/leap.ts');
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

test('no leap where something that comes and goes carries him over (a leaf web, moon steps, a line, a rail trolley, any World 5 piece), nor through a bank (ENG-W5JOIN, 12-22)', () => {
  const a = { x: 1000, y: 900 }, b = { x: 1500, y: 900 }, pads = [1100, 1250, 1400].map((x) => ({ x, y: 890, w: 90 }));
  const over = (w5: object) => carriedOver({ proto: { w5 } }, a, b) && carriedOver({ proto: { w5 } }, b, a);
  assert.ok(over({ web: { groups: [{ pads }] } }), 'a leaf group lip to lip');
  assert.ok(over({ moons: [{ steps: pads }] }), 'moon steps lip to lip');
  assert.ok(over({ web: { groups: [{ pads: pads.slice(0, 1) }, { pads: pads.slice(1) }] } }), 'two groups, one after the other');
  assert.ok(carriedOver({ proto: { w5: { web: { groups: [{ pads: pads.slice(0, 1), to: { by: 'liana', x: 1300 } }] } } } }, a, b), 'a group that ends at a line in the gap');
  assert.ok(carriedOver({ proto: { w5: { web: { groups: [{ pads: pads.slice(2), from: { by: 'liana', x: 1200 } }] } } } }, a, b), 'a group that starts from one');
  assert.ok(over({ web: { silk: [{ x: 1250 }] } }), 'a silk line');
  assert.ok(!over({ moons: [{ steps: [{ x: 700, y: 990, w: 90 }, { x: 900, y: 930, w: 90 }] }] }), "a set that only leads up to the near lip (5-9's last room): the leap stays");
  assert.ok(!over({}) && !carriedOver({}, a, b));
  // (the whole kind: whatever else World 5 lays in the gap has the way, a kind this test makes up too; not what he only looks at, nor a piece far off)
  assert.ok(over({ trolleys: [{ x0: 1040, x1: 1460, y: 900, rail: { x0: 1100, x1: 1400 } }] }), "a trolley on its rail (5-52's: he backed into it for his run-up, for good)");
  assert.ok(over({ rude: { cloths: [], tugs: [{ kind: 'drawer', x: 1200, y: 900 }] } }) && over({ blooms: [{ x: 1250, y: 1100 }] }) && over({ made_up: { rows: [{ at: { x: 1250 } }] } }), 'a drawer, a bloom, a kind to come');
  assert.ok(!over({ beds: [{ x: 1250, y: 900 }], rooms: { rooms: [{ x0: 900, x1: 1600 }] } }), 'a bed and a room carry nobody');
  assert.ok(!over({ trolleys: [{ x0: 2000, x1: 2400, y: 900 }] }) && !over({ blooms: [{ x: 1250, y: 2400 }] }), 'further along, or a storey down');
  const ground = (x: number, x1: number, y: number) => ({ x, y, width: x1 - x, height: 400 });
  assert.ok(carriedOver({ platforms: [ground(400, 1440, 933)] }, a, b) && !carriedOver({ platforms: [ground(400, 1250, 933)] }, a, b) && !carriedOver({ platforms: [ground(400, 1440, 975)] }, a, b), "off a low table's top, the ground under it going on to the real gap, 60 px (5-97's); not where 250 px stay open, nor a step down in the hollow");
  assert.ok(carriedOver({ updrafts: [{ x0: 1100, x1: 1300, top: 700, bottom: 1200 }] }, a, b), 'steam');
  const basket = { x: 1190, y: 880, width: 120, height: 26 };
  assert.ok(carriedOver({ platforms: [basket] }, a, b) && !carriedOver({ platforms: [{ ...basket, y: 1115 }] }, a, b) && !carriedOver({ platforms: [{ ...basket, broken: true }] }, a, b), 'a basket at his height, not a step down in the hollow under the leap');
  // (5-73's: from a step at the foot of a bank, the bank itself between him and the next low ground)
  const bank = { x: 1000, y: 820, width: 500, height: 600 };
  assert.ok(tallBetween([bank], a, { x: 1500, y: 1070 }) && !tallBetween([{ ...bank, y: 1000 }], a, b) && !tallBetween([{ ...bank, x: 1500 }], a, b));
});

test('ON for no shipped stage: not one hand-laid World 5 level is in this registry, and a run on a shipped one lists no leaps', () => {
  const leapsOn = (id: string) => { setDifficulty('normal'); return (new FirstTimerRun(id, 1, CAST_BOTS.adult.normal!, { cap: 1, dotSetting: true }) as unknown as { leapsHere(): boolean }).leapsHere(); };
  for (const id of SHIPPED.filter((q) => Number(q.split('-')[0]) < LEAP_SKILL.from)) assert.equal(leapsOn(id), false, id);
  assert.equal(leapsOn('5-6'), Boolean(DIRECT_LEVELS['5-6']), 'a generated World 5 stage: off');
});

test('a leap he meant and never made is forgotten at the next lip (DIRECT-55, 5-5\'s last dare: the bough broke first, and at the next lip he steered for the old far side): it costs no bot a fall', () => {
  const shape = LEAPS["5-5's first"], lip = 900 + shape.ledge;
  /** his falls at the gap (World 5's price, a set-back to the lip, is kept apart from his lives); `old`: with a leap meant and never made still in his head */
  const falls = (bot: string, s: Setting, seed: number, old: boolean): number => {
    let planted = false;
    setDifficulty(s);
    const r = new FirstTimerRun(MOON_TOY, seed, CAST_BOTS[bot][s]!, { cap: 120, dotSetting: true, onFrame: (sim) => {
      // (on his way to the lip, before he means this one: the old one's lip 450 px back, its far side out where the bough was, over the gap)
      if (planted || !old || sim.p.x < lip - 340 || !sim.p.grounded) return;
      planted = true;
      assert.equal(own.leap, null, 'he means no leap yet');
      own.leap = { q: { x0: lip - 450, y0: 1400, x1: lip + 150, y1: 1400 }, dir: 1, at: -1, second: 0, two: false, back: false, since: 0 };
    } });
    const own = r as unknown as { leap: unknown }, end = r.play();
    assert.equal(planted, old);
    assert.deepEqual([end.end, end.rescues], ['shrine', 0], `${bot} ${s} ${seed}`);
    return r.softFalls.length + end.harms.filter((h) => h.kind === 'life').length;
  };
  on(leapToy(shape), () => {
    // (a bot fumbles this leap now and then by himself: the same run without the old leap is the measure)
    const worse = Object.keys(CAST_BOTS).flatMap((bot) => (Object.keys(CAST_BOTS[bot]) as Setting[]).flatMap((s) => [1, 2].flatMap((seed) => {
      const was = falls(bot, s, seed, false), now = falls(bot, s, seed, true);
      return now > was ? [`${bot} ${s} ${seed}: fell ${now}, ${was} without it`] : [];
    })));
    assert.deepEqual(worse, []);
  });
});
