import './headlessDom.ts'; // (first: without a page the level list hands out stages nobody plays)
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Collectible, Platform } from './types.ts';
import { badPickups, fixPickups, reachable } from './flowerReach.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { buildProtoStage } from './protoStage.ts';
import { skillHeldAt } from './skills.ts';
import { validateAsJudged } from './levelCheck.ts';
import { MOSS_PICK, mossPath, mossY } from './mossSlide.ts';
import { MOSS_ROW, mossToyRun } from './direct/mossHarness.ts';

const plat = (id: number, x: number, y: number, width: number, height = 26): Platform => ({ id, x, y, width, height, type: 'solid' });
const flower = (id: number, x: number, y: number): Collectible => ({ id, type: 'flower', x, y, collected: false, bobPhase: 0 });

test('a flower tucked under a low branch moves up onto the branch', () => {
  const ground = plat(1, 0, 580, 2000, 90);
  const branch = plat(2, 600, 512, 120, 28);
  const items = [flower(1, 650, 548)];
  const w = { platforms: [ground, branch], vines: [] };
  assert.equal(badPickups(w, items).length, 1);
  assert.equal(fixPickups(w, items), 1);
  assert.equal(items[0].y, 512 - 34);
  assert.ok(items[0].x >= 616 && items[0].x <= 704);
  assert.equal(badPickups(w, items).length, 0);
});

test('a flower under a branch over the water, with nothing to land on, is out of reach', () => {
  const left = plat(1, 0, 580, 500, 90);
  const right = plat(2, 1500, 580, 500, 90);
  const branch = plat(3, 700, 420, 400);
  const w = { platforms: [left, right, branch], vines: [], waterY: 730 };
  // well under the branch and below the banks: he could only get it by falling in
  assert.equal(reachable(w, 900, 650), false);
  // on the branch, and beside the bank on a jump's arc: fine
  assert.equal(reachable(w, 900, 420 - 34), true);
  assert.equal(reachable(w, 600, 520), true);
});

test('a jump arc over a gap and a let-go arc off a swing count as reachable', () => {
  const w = { platforms: [plat(1, 0, 580, 500, 90), plat(2, 800, 580, 500, 90)], vines: [], waterY: 730 };
  assert.equal(reachable(w, 650, 470), true);
  const vine = { id: 1, x: 760, topY: 200, bottomY: 610, swaySpeed: 0, swayPhase: 0, vineType: 'swing_liana' as const };
  const swing = { platforms: [plat(1, 0, 580, 500, 90), plat(2, 1100, 580, 500, 90)], vines: [vine], waterY: 730 };
  assert.equal(reachable(swing, 1060, 420), true);
});

test('a petal over a moss run he comes onto is his; one out of his reach above it is not; with a route, only a run the route leads onto', () => {
  // (4-95's run, mossHarness.ts: from the top floor's end at (400, 500) down to the rest pool's level moss at y 860 (x 1600-2000) and on to
  //  its lip at x 2850; the landing floor far past it. Nothing to stand on within a jump of the rest pool but the moss itself)
  const run = mossToyRun();
  const top = plat(1, 0, MOSS_ROW.top, MOSS_ROW.start, 90);
  const land = plat(2, MOSS_ROW.land0.normal, MOSS_ROW.land, 1300, 90);
  const w = { platforms: [top, land], vines: [], moss: [run] };
  const x = (MOSS_ROW.rest0 + MOSS_ROW.rest1) / 2, sy = MOSS_ROW.restY;
  // (on the slide, a petal 40 px over the moss: he slides through it)
  assert.equal(reachable(w, x, sy - 40), true, 'a petal on the run counts');
  assert.equal(reachable({ ...w, moss: undefined }, x, sy - 40), false, 'without the moss nothing reaches it (the case: no stand-in floor near)');
  assert.deepEqual(badPickups(w, [flower(1, x, sy - 40)]), []);
  // (and down the first slope, the moss's own height there)
  const m = mossPath(run), sx = 900, ssy = mossY(m, sx);
  assert.equal(reachable(w, sx, ssy - 60), true);
  // (300 px over the rest pool: a jump off the moss rises about 108; out of reach, as the level check says)
  assert.equal(reachable(w, x, sy - 300), false, 'a petal far over the run does not count');
  assert.equal(reachable(w, x, sy - MOSS_PICK.over - 2), false);
  assert.equal(reachable(w, x, sy + 40), false, 'under the moss is not his');
  // (with the route given: the run counts when a floor on the route leads onto it, the top floor's end; not when none does)
  assert.equal(reachable({ ...w, onRoute: new Set([1]) }, x, sy - 40), true);
  assert.equal(reachable({ ...w, onRoute: new Set([2]) }, x, sy - 40), false, 'a run no floor on the route leads onto does not count');
});

test('every flower, fruit and leaf in every stage is somewhere he can get it', () => {
  const levels = generateAllLevels();
  const bad: string[] = [];
  for (const l of levels) {
    for (const v of [1, 2]) {
      setLayoutVariant(v);
      const st = generateStage(l);
      // (the stage's moss runs too: a petal over a run he slides is his, as the level check counts it)
      const w = { platforms: st.platforms, vines: st.vines, ropes: st.ropes, waterY: st.waterY, glide: skillHeldAt('glide', (l.worldIndex - 1) * 10 + l.miniIndex), moss: st.moss };
      for (const c of badPickups(w, st.collectibles)) bad.push(`${l.id}/${v} ${c.type} (${Math.round(c.x)}, ${Math.round(c.y)})`);
      if (v === 1) {
        // (as the game judges it: 1-1 on its flown arcs, levelCheck.ts validateAsJudged; changed, INT-1-1)
        const errs = validateAsJudged(st).errors.filter((e) => /out of reach|inside platform|overlap/.test(e));
        if (errs.length) bad.push(`${l.id}: ${errs[0]}`);
      }
    }
  }
  setLayoutVariant(null);
  // (1-9 since 11-14: the old hand-built 1-6's proto plan went, R-165.238, and the hand-built 1-7 with BUILD-17)
  for (const [id, plan] of [['1-9', '1-9'], ['1-1', '1-1']] as const) {
    for (const seed of [1, 2, 7]) {
      const st = buildProtoStage(levels.find((l) => l.id === id)!, seed, plan);
      for (const c of badPickups({ platforms: st.platforms, vines: st.vines, waterY: st.waterY }, st.collectibles)) bad.push(`${plan}/${seed} ${c.type} (${Math.round(c.x)}, ${Math.round(c.y)})`);
    }
  }
  assert.deepEqual(bad.slice(0, 12), []);
});
