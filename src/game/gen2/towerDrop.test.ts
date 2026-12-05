/**
 * A SECTION'S DROP COLUMN IS KEPT CLEAR (ENG-31FIX 12-05; tower.ts dropColumns, added to towerCatches' keepOut; ENG-THORN's find 12-04,
 * 'the tower's own catches close a signature brick's way down').
 * Going down, a recorded gap between two of the stage's pieces at different heights is a DROP: the way on leaves the upper piece at its
 * lip and he comes down on the piece under the gap's far side, in view. The lay's own wood under his step off that lip takes the drop:
 * he lands on the lay's run in place of the landing, and where that run is closed there is no way down (the list's finish probe:
 * 'no way to the exit'). Two fixtures, each the REAL input of towerCatches on a raw 3-1 roll:
 *   seed 225 Easy    the curtain-drop brick's shelf x 691-900 at y 6852, its drop at its left end (the seam x 680-691, 282 px down to
 *                    x 373-680 at y 7134). The lay hung a bough x 588-691 at y 6851 against the lip (rule 4's bough at the shelf's own
 *                    height, trimmed to the open span) and ran it on to the left wall; the shelf's run reaches the right wall: the storey
 *                    closed wall to wall, 'the lowest the floor at y 6852'.
 *   seed 12 Normal   the puff-shelves brick's shelf x 785-1003 at y 4158, its drop at its left end (the seam x 772-785, 236 px down to
 *                    x 508-772 at y 4394). The lay's bough x 590-770 at y 4164, 6 px under the lip and 15 px off it (across no part of
 *                    the seam), ran on to the left wall: he steps off the lip onto it, 'the lowest the floor at y 4164'.
 * RED before the rule, both fixtures (tests 'no wood of the lay' and 'his step off the lip').
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { TOWER, towerCatches, type Catch } from './tower.ts';

interface Fix { platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>; levels: number[]; sealed: number[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> }
const read = (file: string): Fix => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const lay = (d: Fix, setting: 'normal' | 'easy'): Catch[] => {
  const lv = new Map(d.platforms.map((p, k) => [p.id, d.levels[k]]));
  const sealed = new Set(d.sealed);
  return towerCatches('down', d.platforms, d.vines, d.floorY, d.width, d.gaps, (p) => lv.get(p.id) ?? 0, (p) => sealed.has(p.id), d.keepOut, d.turns, setting);
};
/** his step off a lip: a body's 24 px past it (tower.ts LIP), and half his body (BODY_W 44) either side of that line */
const STEP = 24, HALF = 22;
/** every DROP of a fixture, found here by its shape (never by the engine's own reader): a recorded gap, the piece it leaves (its top at
 *  the gap's height, its end at the gap), and the piece under the gap's far side, more than a step lower and in view (TOWER.see) */
function drops(d: Fix) {
  const out: Array<{ g: Fix['gaps'][number]; dir: 1 | -1; lip: number; up: Platform; low: Platform }> = [];
  const wood = d.platforms.filter((p) => p.type === 'solid' && p.pit !== 'hurt');
  for (const g of d.gaps) for (const dir of [1, -1] as const) {
    const lip = dir > 0 ? g.x0 : g.x1, far = dir > 0 ? g.x1 : g.x0;
    const up = wood.find((p) => Math.abs(p.y - g.y) <= 2 && Math.abs((dir > 0 ? p.x + p.width : p.x) - lip) <= 2);
    const low = up && wood.find((p) => p !== up && p.y > g.y + 8 && p.y - g.y <= TOWER.see && Math.abs((dir > 0 ? p.x : p.x + p.width) - far) <= 2);
    if (up && low) out.push({ g, dir, lip, up, low });
  }
  return out;
}
/** the lay's wood under his step off a drop's lip, from the lip's level down to the landing */
const taken = (cs: readonly Catch[], q: ReturnType<typeof drops>[number]) => {
  const [a, b] = q.dir > 0 ? [q.lip, q.lip + STEP + HALF] : [q.lip - STEP - HALF, q.lip];
  return cs.filter((c) => c.y >= q.g.y - 8 && c.y < q.low.y && c.x < b && c.x + c.w > a);
};

const CASES = [
  { name: 'seed 225 Easy, the curtain-drop', fix: read('./towerDrop.fixture.json'), setting: 'easy' as const, drop: { x0: 680, x1: 691, y: 6852 }, down: 282 },
  { name: 'seed 12 Normal, the puff-shelves', fix: read('./towerDrop.seed12.fixture.json'), setting: 'normal' as const, drop: { x0: 772, x1: 785, y: 4158 }, down: 236 },
];

for (const { name, fix, setting, drop, down } of CASES) {
  const mine = () => drops(fix).find((q) => q.g.x0 === drop.x0 && q.g.x1 === drop.x1 && q.g.y === drop.y)!;

  test(`the fixture holds the shape (${name}): the brick's shelf, its drop at its left end, the landing ${down} px under it, in view`, () => {
    assert.ok(mine(), 'the drop is a recorded gap between two pieces');
    assert.equal(mine().dir, -1, 'he leaves the shelf by its left end');
    assert.equal(mine().up.x, drop.x1);
    assert.equal(mine().low.y - mine().up.y, down);
    assert.ok(drops(fix).length >= 10, `the tower holds its drops (${drops(fix).length})`);
  });

  test(`no wood of the lay lies in ANY drop's column, under his step off its lip from the lip's level down to the landing (${name})`, () => {
    const cs = lay(fix, setting);
    const bad = drops(fix).flatMap((q) => taken(cs, q).map((c) => `the drop x ${q.g.x0}-${q.g.x1} @${q.g.y} (off #${q.up.id}, ${q.low.y - q.g.y} px down to #${q.low.id}): the catch x ${c.x}-${c.x + c.w} @${c.y}`));
    console.log(`DROP counts (${name}): ${cs.length} catches laid, ${drops(fix).length} drops in view, ${bad.length} with the lay's wood in its column`);
    assert.deepEqual(bad, []);
  });

  test(`his step off the brick's lip lands on the brick's own landing (${name})`, () => {
    const cs = lay(fix, setting);
    const q = mine();
    const wood = [...fix.platforms.filter((p) => p.type === 'solid'), ...cs.map((c) => ({ x: c.x, y: c.y, width: c.w }) as Platform)];
    // (a body's 24 px past the lip, the first wood under him is the landing's top: nothing of the lay takes the drop)
    const f = q.lip + q.dir * STEP;
    const under = wood.filter((p) => p.y > q.g.y + 2 && p.x <= f && p.x + p.width >= f).sort((a, b) => a.y - b.y)[0];
    assert.ok(under && under.y === q.low.y, `his step off at x ${f} lands at y ${under?.y} (the landing is at y ${q.low.y})`);
    // (and nothing level with the lip carries the shelf on past it)
    const on = cs.filter((c) => Math.abs(c.y - q.g.y) <= 2 && (q.dir > 0 ? Math.abs(c.x - q.lip) <= 2 : Math.abs(c.x + c.w - q.lip) <= 2));
    assert.deepEqual(on, [], 'wood level with the lip, joined to it');
  });
}

test('PLANTED: the same landing pushed past the view (100 px lower: 382 px under the lip) is no drop any more: the end is owed a catch like any other, and the lay puts one under his step', () => {
  const { fix, drop } = CASES[0];
  const d: Fix = JSON.parse(JSON.stringify(fix));
  const low = d.platforms.find((p) => p.x + p.width === drop.x0 && p.y === drop.y + 282)!;
  low.y += 100;
  assert.ok(low.y - drop.y > TOWER.see);
  let cs: Catch[] = [];
  try { cs = lay(d, 'easy'); } catch (e) { assert.fail(`the lay refuses the planted tower: ${String((e as Error).message).slice(0, 160)}`); }
  const f = drop.x1 - STEP;
  const under = cs.filter((c) => c.y >= drop.y - 2 && c.y - drop.y <= TOWER.see && c.x <= f && c.x + c.w >= f);
  assert.ok(under.length >= 1, `no catch under his step off at x ${f} within the view: the fall is ${low.y - drop.y} px, blind`);
});
