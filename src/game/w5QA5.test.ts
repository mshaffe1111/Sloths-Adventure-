/**
 * World 5's fixes from QA's sideways gate (v198, 2026-10-26: "the Jen bot", 918 x 370 sideways, one thumb), items 2 to 9. Item 1, the
 * lips Pokey could not get up onto, is w5Lips.test.ts; what was asked of the cocoons and the old spiders went with them, 12-23.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RealPlay } from './realPlay.ts';
import { G } from './protoStage.ts';
import { midSceneAfter } from './midScene.ts';
import { GOAL_MIN_OPACITY } from '../components/hud/seeThrough.ts';
import { stompTest } from './fight.ts';
import type { Enemy } from './types.ts';

// ───────────────────────────── 3. spiders ─────────────────────────────

test('a spider is stomped only where its row says so: on its thread it cannot be, on the ground (`stompable`) a clean stomp beats it', () => {
  const sp = { type: 'spider', x: 1000, y: G - 12, width: 34, height: 22, hitW: 60 } as Enemy;
  assert.equal(stompTest({ x: 1000, y: G - 4, vy: 300 }, G - 20, sp), null, 'a spider elsewhere');
  assert.deepEqual(stompTest({ x: 1000, y: G - 4, vy: 300 }, G - 20, { ...sp, stompable: true }), { kind: 'stomp', damage: 1 });
});

// ───────────────────────────── 5. the pouch scene ─────────────────────────────

test('the pouch\'s picture sequence follows 5-5 as every world\'s halfway scene follows its fifth stage (it went out of the level with the old 5-5: the lead, 12-22); World 4\'s comes after 4-D', () => {
  const o = { dotStageId: '4-D', newStages: true };
  for (const w of [1, 2, 3, 5, 6, 7, 8, 9, 10]) assert.equal(midSceneAfter({ id: `${w}-5`, worldIndex: w, miniIndex: 5 }, o), true, `world ${w}`);
  assert.equal(midSceneAfter({ id: '4-5', worldIndex: 4, miniIndex: 5 }, o), false);
  assert.equal(midSceneAfter({ id: '4-D', worldIndex: 4, miniIndex: 11 }, o), true);
  assert.equal(midSceneAfter({ id: '4-5', worldIndex: 4, miniIndex: 5 }, { ...o, newStages: false }), true);
  // (the app asks this, and nothing else, before the halfway scene)
  const app = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("midSceneAfter(lvl, { dotStageId: DOT_STAGE_ID, newStages: newStagesOn() })"));
  assert.equal((app.match(/setScreen\('world_mid'\)/g) ?? []).length, 1);
});

// ───────────────────────────── 6. the silk's words ─────────────────────────────

test('the shiny line that lets go (5-4\'s) is taught in its own words as he comes up to it, and never as a vine to swing on', () => {
  const sim = new RealPlay('5-4', 1);
  const first = sim.vines.filter((v) => v.silk).sort((a, b) => a.x - b.x)[0];
  assert.ok(first, '5-4 hangs silk lines');
  const floor = sim.platforms.filter((q) => q.type === 'solid' && !q.broken && q.x <= first.x - 60 && q.x + q.width > first.x - 60 && q.y > first.bottomY).sort((a, b) => a.y - b.y)[0];
  assert.ok(floor, 'and ground to come up to it on');
  const lessons: string[] = [];
  sim.e.callbacks.onLesson = (id: string) => lessons.push(id);
  delete sim.e.lessonTick;
  sim.stand(Math.max(floor.x + 30, first.x - 300), floor.y);
  for (let i = 0; i < 30 * 6; i++) sim.frame({ right: i < 20 && sim.p.x < first.x - 40 });
  assert.ok(sim.said.some((s) => s.text === 'Shiny ones let go! Green ones hold.'), sim.said.map((s) => s.text).join(' | '));
  assert.ok(!lessons.includes('swing'), lessons.join(','));
});

// ───────────────────────────── 8. the goal counter ─────────────────────────────

test('the new HUD\'s goal counter never fades past reading (over a log it stays at least 60% there)', () => {
  const css = fs.readFileSync(new URL('../components/hud/hud.css', import.meta.url), 'utf8');
  const m = /\.vh-goal\.vh-see:not\(\.hidden\)\s*\{\s*opacity:\s*([\d.]+)\s*!important/.exec(css);
  assert.ok(m, 'the counter has its own floor');
  assert.equal(Number(m![1]), GOAL_MIN_OPACITY);
  assert.ok(GOAL_MIN_OPACITY >= 0.6);
});
