/**
 * WHERE THE WAY ON NEEDS A HOP (hopAhead.ts; the lead, 12-31: the first thing a new child is told is true where it stands). The engine is the judge: thumb to the right and no hop, does he stop or fall there?
 *   npx tsx --test src/game/hopAhead.test.ts
 */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setDifficulty } from './difficulty.ts';
import { loadSeedList, provenSeeds } from './gen2/seedList.ts';
import { HOP, hopAhead, type HopFloor } from './hopAhead.ts';
import { pickLesson, type LessonId, type LessonScene } from './lessons.ts';
import { RealPlay } from './realPlay.ts';
import { COACH, coachSpot } from './touchCoach.ts';

const floor = (x: number, width: number, y = 500, height = 200, type = 'solid'): HopFloor => ({ x, y, width, height, type }), from = (F: HopFloor[], x = 100, y = 500, far = 1000) => hopAhead(F, undefined, x, y, far);
test('a step he cannot walk up, and a gap with a far side; not the room between two low rocks with the ground under it, nor a low rise, a step down, or an edge with nothing beyond', () => {
  const ground = floor(0, 3000);
  assert.equal(from([ground]), undefined); assert.equal(from([ground, floor(500, 200, 440, 60)]), 500, 'a rock before him'); assert.equal(from([ground, floor(500, 200, 480, 220)]), undefined, 'a rise he walks up');
  assert.equal(from([floor(0, 600), floor(760, 900)]), 600, 'a gap'); assert.equal(from([floor(0, 600), floor(608, 900)]), undefined, 'a slit'); assert.equal(from([floor(0, 600), floor(600, 900, 580)]), undefined, 'a step down');
  assert.equal(from([floor(0, 600)]), undefined, 'an edge with nothing beyond: a trunk down, or the end'); assert.equal(from([ground, floor(500, 200, 200, 500)]), undefined, 'a wall no hop gets him up');
  // (from up on one low rock, the next one 300 px on, the ground runs through: he steps down, and is stopped by the next. If that one is thin, as 3-10's, by nothing)
  const thin = (x: number) => floor(x, 40, 466, 24); assert.equal(from([ground, thin(100), thin(440), thin(780)], 120, 466), undefined); assert.equal(from([ground, floor(60, 100, 440, 60), floor(500, 100, 440, 60)], 100, 440), 500);
  assert.equal(from([ground, floor(400, 70, 470, 30, 'bouncy'), floor(700, 200, 440, 60)]), undefined, 'a springy cap throws him on: that is its own lesson');
  assert.equal(hopAhead([floor(0, 600), floor(700, 900)], undefined, 640, 420, 500), undefined, 'he is in the air: it is asked of who stands'); assert.equal(hopAhead([floor(400, 600), floor(0, 250)], undefined, 700, 500, 600, -1), 400, 'and to the left');
});
test('water in the dip is no floor to walk down on', () => {
  const F = [floor(0, 600), floor(600, 200, 600), floor(800, 900)]; assert.equal(hopAhead(F, undefined, 100, 500, 1000), 800, 'dry: he walks down, and stands at the far side'); assert.equal(hopAhead(F, [{ x0: 600, x1: 800, surfaceY: 540 }], 100, 500, 1000), 600);
});
await loadSeedList('1-1'); const ALL = provenSeeds('1-1').length, on = (set: 'normal' | 'easy', f: () => void) => { setDifficulty(set); try { f(); } finally { setDifficulty('normal'); } };
const begins = (v: number) => { const sim = new RealPlay('1-1', v); for (let i = 0; i < 5; i++) sim.frame({}); return sim; }, floorsOf = (sim: RealPlay) => (sim.e as unknown as { platforms: HopFloor[] }).platforms;
test("the engine says the same, on 1-1's floors: 96 of 100 places at the least, both settings", () => {
  for (const set of ['normal', 'easy'] as const) on(set, () => { let n = 0, same = 0; const cried: string[] = []; for (const v of [1, 2, 3, 5, 8, 52, 116]) { let sim = begins(v); const P = floorsOf(sim).filter((p) => !p.broken && p.type === 'solid'); for (const f of P) for (let x = f.x + 24; x < f.x + f.width - 20; x += 230) { if (P.some((q) => q !== f && q.x < x + 20 && q.x + q.width > x - 20 && q.y < f.y - 2 && q.y + (q.height ?? 0) > f.y - 80)) continue;
    const said = hopAhead(floorsOf(sim), (sim.stage as unknown as { rivers?: [] }).rivers, x, f.y, 340); sim.stand(x, f.y); let far = x, stops = 0, real = false, low = f.y; for (let i = 0; i < 90 && far < x + 360; i++) { sim.frame({ right: true }); if (sim.died || sim.p.y > low + HOP.down + 5) { real = true; break; } if (sim.p.grounded) low = sim.p.y; if (Math.abs(sim.p.x - far) < 0.4) { if (++stops > 8) { real = true; break; } } else stops = 0; far = Math.max(far, sim.p.x); } if (sim.died) sim = begins(v);
    if ((real && far >= x + 255) || (said !== undefined && said > x + 275)) continue; n++; if (real === (said !== undefined)) same++; else if (!real) cried.push(`${v}: ${Math.round(x)}`); } }
    assert.ok(n > 400 && same / n >= 0.96, `${set}: ${same} of ${n}`); assert.ok(cried.length <= n * 0.012, `${set}, asked for where he walks on: ${cried.join(' | ')}`); });
});
test("1-1's COACH, the first words a new child hears of it: where he says \"jump\" the way on needs it, there or at most a few steps on, on its layouts, both settings; and it never costs her anything to stand there (5 and 6 of 161 were untrue)", () => {
  for (const set of ['normal', 'easy'] as const) on(set, () => { const bad: string[] = []; for (let v = 1; v <= ALL; v++) { if (v % 5 && ![52, 64, 110, 116, 118, 154].includes(v)) continue; const sim = begins(v), hp = sim.p.hp, spot = coachSpot(floorsOf(sim) as Parameters<typeof coachSpot>[0], (sim.stage as unknown as { rivers?: [] }).rivers, sim.p.x, sim.p.y); assert.ok(spot !== null, `${v}: no place`); sim.safe = false; sim.p.invincibleTimer = 0; let far = 0; for (let i = 0; i < 30 * 8; i++) { sim.frame({ right: true }); far = Math.max(far, sim.p.x); } if (sim.died || sim.p.hp < hp) bad.push(`${v}: hurt`); if (far > spot! + COACH.soon || far < spot! - 40) bad.push(`${v}: he says ${Math.round(spot!)}, she walks to ${Math.round(far)}`); } assert.deepEqual(bad, [], set); });
});
test("and the lesson for who comes without the coach is chosen by the same rule: never between 3-10's thin caps, always before a gap", () => {
  const none = new Set<LessonId>(), scene = (platforms: LessonScene['platforms'], py = 500): LessonScene => ({ px: 400, py, view: { x0: 0, x1: 1100, y0: 0, y1: 700 }, enemies: [], collectibles: [], vines: [], platforms, checkpoints: [], rivers: [] });
  assert.equal(pickLesson(scene([floor(0, 1800), ...[106, 451, 781].map((x) => floor(x, 38, 466, 24))]), none), null); assert.equal(pickLesson(scene([floor(0, 600), floor(740, 900)]), none), 'gap');
});
