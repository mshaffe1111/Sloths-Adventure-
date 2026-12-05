/**
 * A SECTION'S DROP KEEPS ITS LIP (ENG-31FIX 12-05; tower.ts dropLip, read by fair, rule 1 and rule 4d; ENG-THORN's find 12-04, 'the
 * tower's own catches close a signature brick's way down').
 * Going down, a recorded gap is where a section's way on leaves a piece: he walks off the lip and drops onto the piece under it. The
 * lay's own wood across that gap, level with the lip, carries the ledge on over the landing; and where the rest of the storey is closed
 * too, there is no way down at all. The fixture is the REAL input of towerCatches on 3-1's raw seed 225 on Easy (b86556088): the
 * curtain-drop brick's shelf x 691-900 at y 6852, its drop at its left end (the seam x 680-691, 282 px down to x 373-680 at y 7134). The
 * lay hung a bough x 588-691 at y 6851 against that end (rule 4's bough at the shelf's own height, trimmed to the open span), ran it on
 * to the left wall (x 59-588, 0-59), and with the shelf's run reaching the right wall the storey was closed wall to wall: the list's
 * finish probe refused the seed, 'no way to the exit (easy): 107 pieces reached, the lowest the floor at y 6852'.
 * RED before the rule (test 2: 'x 588-691 @6851'; test 3: the storey's run 0-1280).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { towerCatches, type Catch } from './tower.ts';

interface Fix { platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>; levels: number[]; sealed: number[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> }
const FIX: Fix = JSON.parse(readFileSync(new URL('./towerDrop.fixture.json', import.meta.url), 'utf8'));
const lay = (d: Fix): Catch[] => {
  const lv = new Map(d.platforms.map((p, k) => [p.id, d.levels[k]]));
  const sealed = new Set(d.sealed);
  return towerCatches('down', d.platforms, d.vines, d.floorY, d.width, d.gaps, (p) => lv.get(p.id) ?? 0, (p) => sealed.has(p.id), d.keepOut, d.turns, 'easy');
};
/** his body (tower.ts BODY_H): wood under a lip by less than this is a step he walks down, not a drop */
const BODY_H = 48;
/** every DROP of the fixture: a recorded gap with the piece it leaves (its end at the gap, its top the gap's height) and the piece under
 *  it on the gap's other side, more than a step lower */
function drops(d: Fix) {
  const out: Array<{ g: Fix['gaps'][number]; up: Platform; low: Platform }> = [];
  for (const g of d.gaps) {
    const up = d.platforms.find((p) => Math.abs(p.y - g.y) <= 2 && (Math.abs(p.x + p.width - g.x0) <= 2 || Math.abs(p.x - g.x1) <= 2));
    if (!up) continue;
    const far = Math.abs(up.x - g.x1) <= 2 ? g.x0 : g.x1;
    const low = d.platforms.find((p) => p !== up && p.y > g.y + 8 && (Math.abs(p.x + p.width - far) <= 2 || Math.abs(p.x - far) <= 2));
    if (low) out.push({ g, up, low });
  }
  return out;
}
/** the lay's wood across a gap, level with its lip or under it by less than his body */
const across = (cs: readonly Catch[], g: { x0: number; x1: number; y: number }) => cs.filter((c) => c.y >= g.y - 8 && c.y < g.y + BODY_H && c.x < g.x1 - 2 && c.x + c.w > g.x0 + 2);
/** the brick's own drop: off the shelf x 691-900 at y 6852, down to x 373-680 at y 7134 */
const DROP = { x0: 680, x1: 691, y: 6852 };

test('the fixture holds the shape: the brick\'s shelf, its drop at its left end, the landing 282 px under it', () => {
  const mine = drops(FIX).find((q) => q.g.x0 === DROP.x0 && q.g.x1 === DROP.x1 && q.g.y === DROP.y);
  assert.ok(mine, 'the drop is a recorded gap between two pieces');
  assert.equal(mine!.up.x, DROP.x1);
  assert.equal(mine!.low.y - mine!.up.y, 282);
  assert.ok(drops(FIX).length >= 10, `the tower holds its drops (${drops(FIX).length})`);
});

test('no wood of the lay lies across ANY section drop level with its lip, or under it by less than his body', () => {
  const cs = lay(FIX);
  const bad = drops(FIX).flatMap(({ g, up, low }) => across(cs, g).map((c) => `the drop x ${g.x0}-${g.x1} @${g.y} (off #${up.id}, ${low.y - g.y} px down to #${low.id}): the catch x ${c.x}-${c.x + c.w} @${c.y}`));
  console.log(`DROP counts: ${cs.length} catches laid, ${drops(FIX).length} drops, ${bad.length} with the lay's wood across its lip`);
  assert.deepEqual(bad, []);
});

test('the storey he comes to is not closed: the run of level wood that holds the shelf ends at the shelf\'s own end, and his step off it lands on the brick\'s landing', () => {
  const cs = lay(FIX);
  const wood = [...FIX.platforms.filter((p) => p.type === 'solid'), ...cs.map((c) => ({ x: c.x, y: c.y, width: c.w }) as Platform)];
  let lo = DROP.x1, hi = DROP.x1 + 1;
  for (let grew = true; grew; ) {
    grew = false;
    for (const p of wood) if (Math.abs(p.y - DROP.y) <= 2 && p.x <= hi + 2 && p.x + p.width >= lo - 2 && (p.x < lo || p.x + p.width > hi)) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x + p.width); grew = true; }
  }
  assert.equal(lo, DROP.x1, `the run's left end is the shelf's own (the run is x ${lo}-${hi})`);
  // (a body's 24 px past the lip, the first wood under him is the landing's top: nothing of the lay takes the drop)
  const f = DROP.x1 - 24;
  const under = wood.filter((p) => p.y > DROP.y + 2 && p.x <= f && p.x + p.width >= f).sort((a, b) => a.y - b.y)[0];
  assert.ok(under && under.y === 7134, `his step off at x ${f} lands at y ${under?.y} (the landing is at y 7134)`);
});
