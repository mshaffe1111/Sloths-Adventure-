/**
 * Rule 4d (tower.ts toWall, R-165.668) is EASY's run-on (the lead's ruling, 12-03, ENG-EASY31-d). It was laid by towerCatches, which took
 * no setting, so Normal's own lay ran it too and moved Normal rolls on the World 3 kit (ENG-EASY31-c's probe: 3-1 Normal 1's lay ran it
 * twice). towerCatches now takes the setting the lay is for (pipeline.ts passes the budget's), and toWall lays only on Easy.
 * The fixture is the REAL input of towerCatches in a Normal build on the kit (origin/t-kit-w3a 708789804 + e00d65c23, 3-1 Normal 15, a
 * call the budget says is Normal's and whose lay returns clean), dumped by a probe (scratch, never pushed). The run-on is found by its
 * SHAPE, never by an x, a y or a roll number (D151): a catch level with an end of wood, from that end into the wall, longer than rule
 * 1's reach (TOWER.wall + 40) and no longer than a catch (TOWER.catchW), which is what only rule 4d lays.
 * Mirrored, it is the same tower on the other side.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { openEnds, TOWER, towerCatches, type Catch } from './tower.ts';

interface Fix { platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>; levels: number[]; sealed: number[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> }
const FIX: Fix = JSON.parse(readFileSync(new URL('./towerWallNormal.fixture.json', import.meta.url), 'utf8'));
const mirror = (d: Fix): Fix => ({
  ...d,
  platforms: d.platforms.map((p) => ({ ...p, x: d.width - p.x - p.width })),
  vines: d.vines.map((v) => ({ ...v, x: d.width - v.x })),
  gaps: d.gaps.map((g) => ({ ...g, x0: d.width - g.x1, x1: d.width - g.x0 })),
  keepOut: d.keepOut.map((k) => ({ ...k, x0: d.width - k.x1, x1: d.width - k.x0 })),
});
const lay = (d: Fix, setting: 'normal' | 'easy'): Catch[] => {
  const lv = new Map(d.platforms.map((p, k) => [p.id, d.levels[k]]));
  const sealed = new Set(d.sealed);
  return towerCatches('down', d.platforms, d.vines, d.floorY, d.width, d.gaps, (p) => lv.get(p.id) ?? 0, (p) => sealed.has(p.id), d.keepOut, d.turns, setting);
};
/** every run-on of rule 4d's shape: a catch from the wall to an end of other wood (a piece or another catch) at its own height, no longer
 *  than a catch, where that end's fall line lies PAST rule 1's reach (rule 1 runs on an end whose fall line is within TOWER.wall + 40 of
 *  the side, tower.ts; a run-on of 112-131 px is rule 1's when the end's fall line is within it) */
const wallRunOns = (d: Fix, cs: readonly Catch[]): Catch[] => cs.filter((c) => {
  const left = c.x <= 0, right = c.x + c.w >= d.width;
  if (left === right || c.into?.length) return false;
  const len = left ? c.x + c.w : d.width - c.x;
  if (len > TOWER.catchW) return false;
  const inner = left ? c.x + c.w : c.x;
  const wood: Platform[] = [...d.platforms, ...cs.filter((o) => o !== c).map((o, k) => ({ id: -1 - k, x: o.x, y: o.y, width: o.w, height: 24, type: 'solid' }) as Platform)];
  return wood.some((w) => {
    if (w.y !== c.y || Math.abs((left ? w.x : w.x + w.width) - inner) > 2) return false;
    // (that end's fall line, read alone: past rule 1's reach)
    const end = openEnds([w], d.floorY, TOWER.see, d.width).find((o) => (left ? o.x < w.x : o.x > w.x + w.width));
    return !!end && (left ? end.x >= TOWER.wall + 40 : end.x <= d.width - TOWER.wall - 40);
  });
});

for (const [name, d] of [['left', FIX], ['right (mirrored)', mirror(FIX)]] as const) {
  test(`going down, Normal's lay never runs an end on into the ${name} wall by rule 4d; Easy's lay of the same tower still does (R-165.668, the lead 12-03)`, () => {
    let normal: Catch[] = [], easy: Catch[] = [];
    assert.doesNotThrow(() => { normal = lay(d, 'normal'); }, 'Normal lays this tower clean');
    assert.doesNotThrow(() => { easy = lay(d, 'easy'); }, 'Easy lays this tower clean');
    const onE = wallRunOns(d, easy);
    // (the shape is there: Easy's lay runs an end on into the wall, past rule 1's reach)
    assert.ok(onE.length >= 1, `Easy runs an end on into the ${name} wall by rule 4d: ${JSON.stringify(onE)}`);
    // (and Normal's lay of the SAME input lays none: Normal's lay is the one it was before rule 4d)
    const onN = wallRunOns(d, normal);
    assert.deepEqual(onN.map((c) => `${c.x}+${c.w}@${c.y}`), [], `Normal laid rule 4d's run-on: ${JSON.stringify(onN)}`);
  });
}

test('a lay that names no setting is Normal\'s: rule 4d never lays (only the pipeline\'s Easy lay asks for it)', () => {
  const lv = new Map(FIX.platforms.map((p, k) => [p.id, FIX.levels[k]]));
  const sealed = new Set(FIX.sealed);
  const cs = towerCatches('down', FIX.platforms, FIX.vines, FIX.floorY, FIX.width, FIX.gaps, (p) => lv.get(p.id) ?? 0, (p) => sealed.has(p.id), FIX.keepOut, FIX.turns);
  assert.deepEqual(wallRunOns(FIX, cs).map((c) => `${c.x}+${c.w}@${c.y}`), []);
});
