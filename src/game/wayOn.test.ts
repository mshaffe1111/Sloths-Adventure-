/**
 * IN A ROOM THE WAY ON IS THE ROOM'S OWN DOOR OUT (ENG-BOTS2, 12-22; found by DIRECT-59). The bots' skills at World 5's rude and dare
 * pieces took the way on as towards the shrine. In a room that turns back left, a table's cloth lay "behind" him: every bot stopped at it for good.
 * A toy in the real engine: the room is crossed right to left, under its table; then up, and back over it to the shrine.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { withFixtureConfig } from './realPlay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import type { DirectLayout, Floor } from './direct/lay.ts';
import { wayOn } from '../../tools/inspect/wayOn.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const ID = '5-97', Y = 1300;
const moss = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' }), t = (x0: number, x1: number, y: number): Floor => ({ ...moss(x0, x1, y), thin: 24 });
const layout = (): DirectLayout => ({
  width: 2500, height: 1600, spawn: { x: 1500, floor: Y }, exit: { x: 2250, floor: Y - 425 },
  beats: [
    { name: 'the steps back up', x0: 0, x1: 700, floors: [moss(0, 700, Y), t(400, 600, Y - 85), t(150, 340, Y - 170), t(400, 600, Y - 255), t(150, 340, Y - 340)] },
    { name: 'the room, right to left', x0: 700, x1: 1140, floors: [moss(700, 1140, Y), { ...t(830, 1010, Y - 385), thin: 300 }], cloths: [{ x0: 800, x1: 1040, floor: Y, id: 'low', low: true }],
      rooms: [{ id: 'back', x0: 700, x1: 1140, top: Y - 400, bottom: Y + 40, door: { x: 1100, floor: Y }, out: { x: 740, floor: Y } }] },
    { name: 'the start', x0: 1140, x1: 1900, floors: [moss(1140, 1900, Y)], flags: [{ x: 1600, floor: Y }] },
    { name: 'home, over it all', x0: 400, x1: 2500, floors: [t(400, 2500, Y - 425)] },
  ],
});

test('the way on: the room\'s door out while he is in it, the shrine everywhere else', () => {
  const sim = (x: number, at: number) => ({ p: { x, y: Y }, stage: { exitTotemX: 2250 }, e: { w5: { rooms: { at, row: { rooms: [{ door: { x: 1100 }, out: { x: 740 } }] } } } } });
  assert.equal(wayOn(sim(739, 0)), -1, 'past the door out, still in the room: on, never back in');
  assert.deepEqual([wayOn(sim(1000, 0)), wayOn(sim(1000, -1)), wayOn(sim(2400, -1)), wayOn({ p: { x: 5, y: 0 }, stage: { exitTotemX: 50 }, e: {} })], [-1, 1, -1, 1]);
});

test('a room crossed right to left, under a table: every bot, both settings, gets through it to the shrine', () => {
  const bad: string[] = [];
  for (const s of ['normal', 'easy'] as const) {
    DIRECT_LEVELS[ID] = { id: ID, layouts: [{ normal: layout(), easy: layout() }] };
    setDifficulty(s);
    try {
      withFixtureConfig(threadFixtureLevel(ID), () => {
        for (const bot of Object.keys(CAST_BOTS)) if (CAST_BOTS[bot][s]) for (const seed of [1, 2]) {
          const r = castRun(bot, s, ID, seed);
          if (r.end !== 'shrine' || r.rescues) bad.push(`${bot} ${s} ${seed}: ${r.end}, rescued ${r.rescues} (${(r.rescueXs ?? []).join(' ')}) ${r.stuck.map((q) => q.what).join('; ')}`);
        }
      });
    } finally { delete DIRECT_LEVELS[ID]; setDifficulty('normal'); }
  }
  assert.deepEqual(bad, []);
});
