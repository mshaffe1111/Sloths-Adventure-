/**
 * The time model on a level made of rooms (5-9; the lead, 12-22: teach the model rooms, no exception for the level by name). It read 68 to 70 s by the px
 * walked, where every bot takes 120 and more.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import { MODEL_FAST, MODEL_TYPICAL, modelStage, playedRoute, TIME } from './stageTime.ts';
import { castRun } from '../../tools/inspect/castBots.ts';
import type { W5Extras } from './w5Kit.ts';

const roomsOf = (st: ReturnType<typeof generateStage>) => (st as unknown as { proto?: { w5?: W5Extras } }).proto?.w5?.rooms?.rooms.length ?? 0;
const LEVELS = generateAllLevels().filter((l) => !l.secret);
const built = LEVELS.map((l) => ({ id: l.id, st: generateStage({ ...l, unlocked: true }, 'normal') }));
const roomed = built.filter((q) => roomsOf(q.st) > 0);

test('a level of rooms is timed by its route\'s steps and its rooms, and never longer than a grown-up\'s or an expert\'s real play of it', () => {
  assert.ok(roomed.length > 0, 'a level made of rooms is in the game');
  for (const { id, st } of roomed) {
    const typical = modelStage(st, MODEL_TYPICAL).total, fast = modelStage(st, MODEL_FAST).total;
    assert.ok(Math.abs(typical - playedRoute(st)!.seconds - roomsOf(st) * TIME.roomSec) < 1e-6, `${id}: ${typical}`);
    for (const [bot, t] of [['adult', typical], ['expert', fast]] as const) {
      const r = castRun(bot, 'normal', id, 1) as unknown as { end: string; time: number };
      assert.equal(r.end, 'shrine');
      assert.ok(t <= r.time, `${id}: the model says ${t.toFixed(1)} s, the ${bot} took ${r.time}`);
    }
  }
});

test('the rooms\' time is read off the rooms: one room fewer is one room\'s time less', () => {
  for (const { id, st } of roomed) {
    const less = structuredClone({ ...st, config: st.config }) as typeof st;
    (less as unknown as { proto: { w5: { rooms: { rooms: unknown[] } } } }).proto.w5.rooms.rooms.pop();
    assert.ok(Math.abs(modelStage(st).total - modelStage(less).total - TIME.roomSec) < 1e-6, id);
  }
});
