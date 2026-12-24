/**
 * The paint gate knows a tower's own painter (tools/engine/sideWall.ts drawnIn, waysArt.ts towerPaints; ENG-W6A). Here and not beside the gate's own test: CI runs this folder.
 *   npx tsx --test src/game/towerWallGate.test.ts
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import type { Platform } from './types.ts';

// (every sheet "arrives" at once, as paintcheck.ts sets it)
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null;
  onerror: null | (() => void) = null;
  width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(_u: string) { this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};

test("a tower's own painter draws its thin walls: 7-8 GREEN, every one of them RED without the tower, and one that stands beside it RED with it", async () => {
  const { generateAllLevels } = await import('./worldsData.ts'), { generateStage } = await import('./stageGenerator.ts');
  const { stagePaintInput } = await import('../../tools/engine/paintStage.ts'), { drawnIn, sideWalls } = await import('../../tools/engine/sideWall.ts'), { TOWER_SEES } = await import('./waysArt.ts');
  const c = generateAllLevels().find((l) => l.id === '7-8')!, st = generateStage({ ...c, unlocked: true }, 'normal'), inp = stagePaintInput(st, c)!, r = st.ways![0];
  assert.deepEqual(sideWalls(st.platforms, inp.f, drawnIn(st.ways)), []);
  assert.ok(new Set(sideWalls(st.platforms, inp.f, drawnIn([])).map((w) => w.id)).size >= 5, 'nobody else draws them');
  // (a wall that reaches out of its sight, and one that stands in it but is a piece's own, `art: 'kit'`: the tower leaves both alone)
  const wall = (x: number, more: Partial<Platform> = {}): Platform => ({ id: 987654, x, y: r.top + 400, width: 30, height: 300, type: 'solid', style: 'moss_stone', ...more } as Platform);
  assert.ok(sideWalls([...st.platforms, wall(r.x1 + TOWER_SEES - 10)], inp.f, drawnIn(st.ways)).some((w) => w.id === 987654), 'beside the tower');
  assert.equal(drawnIn(st.ways)(wall(r.x0 + 40, { art: 'kit' }), st.platforms), false, "a piece's own wall is not the tower's");
  assert.equal(drawnIn(st.ways)(wall(r.x0 + 40), st.platforms), true);
});
