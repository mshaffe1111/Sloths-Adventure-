/**
 * THE BOTS ON THE MOON STEPS AND IN THE ROOMS (ENG-W5H; tools/inspect/firsttimer.ts MOON_SKILL; toys 5-55 to 5-59): every bot (the first-timer
 * kid and adult, the child, middle and expert tiers), both settings, seed 1: the shrine, no rescue, no life lost. (The bar runs seeds
 * 1-12: tools/engine/w5htoybar.ts.) PLANTED: MOON_SKILL.walk off, bots fall on the wave: RED.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { MOON_TOY, moonToyLayout, WALKON_TOY, walkOnToyLayout, WAVE_TOY, waveToyLayout } from './direct/moonHarness.ts';
import { CROWD_TOY, crowdToyLayout, ROOMS_TOY, roomsToyLayout, stairwell } from './direct/roomsHarness.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { MOON_SKILL } = await import('../../tools/inspect/firsttimer.ts');
const TOYS: Array<[string, (s: Setting) => DirectLayout]> = [[MOON_TOY, moonToyLayout], [WAVE_TOY, waveToyLayout], [WALKON_TOY, walkOnToyLayout], [ROOMS_TOY, (s) => roomsToyLayout(s)], [CROWD_TOY, crowdToyLayout]];

function onToy<X>(id: string, layout: (s: Setting) => DirectLayout, fn: () => X): X {
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: layout('normal'), easy: layout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(id), fn);
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}

for (const [id, layout] of TOYS) test(`${id}: every bot, both settings, seed 1: home, no life lost, no rescue`, (t) => {
  onToy(id, layout, () => {
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) {
      setDifficulty(s);
      const r = castRun(bot, s, id, 1);
      t.diagnostic(`${bot} ${s}: ${r.end} in ${r.time.toFixed(1)} s, lives ${r.lives}, rescues ${r.rescues}`);
      assert.ok(r.pass && r.end === 'shrine' && r.rescues === 0 && r.lives === 0, `${bot} ${s}: ${r.end}, lives ${r.lives}, rescues ${r.rescues}`);
    }
  });
});

test('PLANTED: MOON_SKILL.walk off, the bots fall on the wave: RED', () => {
  MOON_SKILL.walk = false;
  try {
    onToy(WAVE_TOY, waveToyLayout, () => {
      let lost = 0;
      for (const bot of ['kid', 'child', 'middle']) { setDifficulty('normal'); const r = castRun(bot, 'normal', WAVE_TOY, 1); lost += r.lives + r.rescues; }
      assert.ok(lost > 0, 'planted: lives or rescues');
    });
  } finally { MOON_SKILL.walk = true; }
});

/** 5-9's two moonflower rooms (DIRECT-59's drawing, 12-22): a step 6 px short of the ledge it leads to, and bark to rest on between two timed steps */
const viewRooms = (_s: Setting): DirectLayout => {
  const F = 1000, moss = (x0: number, x1: number, y: number) => ({ x0, x1, y, style: 'moss_stone' as const });
  const room = (id: string, x: number, y: number, two: boolean) => ({
    name: id, x0: x, x1: x + 440, floors: [moss(x, x + 102, y), { ...moss(x + 196, x + 284, y - 95), thin: 24 }, moss(x + 368, x + 440, y - 190)],
    moons: two
      ? [{ x: x + 76, floor: y, pool: { x0: x + 90, x1: x + 200 }, steps: [{ x: x + 148, y: y - 45, w: 76, only: 'light' as const }] }, { x: x + 428, floor: y - 190, phase: 0.5, pool: { x0: x + 280, x1: x + 440 }, steps: [{ x: x + 325, y: y - 143, w: 74, only: 'light' as const }] }]
      : [{ x: x + 76, floor: y, pool: { x0: x + 90, x1: x + 440 }, steps: [{ x: x + 148, y: y - 45, w: 76, only: 'light' as const }, { x: x + 325, y: y - 143, w: 74, only: 'shade' as const }] }],
    rooms: [{ id, x0: x, x1: x + 440, top: y - 300, bottom: y + 60, door: { x: x + 30, floor: y }, out: { x: x + 400, floor: y - 190 } }],
  });
  return {
    width: 2400, height: 1400, spawn: { x: 160, floor: F }, exit: { x: 2200, floor: F - 380 },
    beats: [{ name: 'foot', x0: 0, x1: 700, floors: [moss(0, 700, F)], flags: [{ x: 500, floor: F }] }, room('one', 700, F, false), room('two', 1140, F - 190, true), { name: 'top', x0: 1580, x1: 2400, floors: [moss(1580, 2400, F - 380)], flags: [{ x: 1780, floor: F - 380 }] }],
  };
};
test("5-9's two moonflower rooms: every bot, both settings, seeds 1 and 2: home, no rescue, no life; PLANTED, the wall skill off, one leans on the ledge's side for good", (t) => {
  onToy(ROOMS_TOY, viewRooms, () => {
    const all = (seeds: number[]) => {
      const bad: string[] = [];
      for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of seeds) {
        setDifficulty(s);
        const r = castRun(bot, s, ROOMS_TOY, seed);
        if (!(r.pass && r.rescues === 0 && r.lives === 0)) bad.push(`${bot} ${s} ${seed}: ${r.end}, rescues ${r.rescues}, lives ${r.lives}`);
      }
      return bad;
    };
    assert.deepEqual(all([1, 2]), []);
    MOON_SKILL.wall = false;
    try {
      const red = all([1]);
      t.diagnostic(`planted: ${red.length} of 9: ${red.join(' | ')}`);
      assert.ok(red.length > 0);
    } finally { MOON_SKILL.wall = true; }
  });
});

test("a room up and back left, one right to left with its way out by the top: every bot, both settings, seeds 1 and 2: home through every room, no rescue", (t) => {
  onToy(ROOMS_TOY, stairwell, () => {
    const bad: string[] = [];
    for (const bot of Object.keys(CAST_BOTS)) for (const s of Object.keys(CAST_BOTS[bot]) as Setting[]) for (const seed of [1, 2]) {
      setDifficulty(s);
      const r = castRun(bot, s, ROOMS_TOY, seed);
      t.diagnostic(`${bot} ${s} ${seed}: ${r.end} ${r.time.toFixed(1)} s, rescues ${r.rescues}, lives ${r.lives}`);
      if (!(r.pass && r.rescues === 0 && r.lives === 0)) bad.push(`${bot} ${s} ${seed}: ${r.end}, rescues ${r.rescues}, lives ${r.lives}: ${JSON.stringify(r.stuck?.slice(0, 2))}`);
    }
    assert.deepEqual(bad, []);
    MOON_SKILL.steps = false;
    try {
      let red = 0;
      for (const bot of ['kid', 'adult']) { setDifficulty('normal'); red += castRun(bot, 'normal', ROOMS_TOY, 1).rescues; }
      assert.ok(red > 0, 'PLANTED: MOON_SKILL.steps off, the kid and the adult stand under the tall jump until rescued');
    } finally { MOON_SKILL.steps = true; }
  });
});
