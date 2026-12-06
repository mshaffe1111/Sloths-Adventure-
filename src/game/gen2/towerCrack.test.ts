/**
 * A CRACK HE WALKS ACROSS IS NO JUMP TO WOOD THAT PASSES OVER IT (ENG-31FIX 12-05; tower.ts overGap).
 * The head-room rule (tower.ts cramped, `under`: no catch closer than his body under a tall piece's underside) took away the pockets the
 * lay used to answer some ends with, and on 3-1's list entry 3 on Easy nothing was left: the catch x 772-952 at y 8110 ends 311 px over
 * the bank x 656-980 at y 8421 (the view is 300), its fall line x 976 falls 17 px short of the bank x 993-1194 60 px under it, and
 * rule 4c's 40 px run-on onto that bank was refused as "over a jump": the 13 px seam x 980-993 at y 8170 between the two banks, a
 * section's step (he walks off the upper bank and drops), recorded as a gap. A seam no wider than SLOT.walk (21 px) is no jump, and wood
 * above its lip joins neither side: the step under it is walked off as laid.
 * The fixture is the REAL input of towerCatches on that roll (dumped from the pipeline, eeab43867 + the head-room rule).
 * RED before the rule: 'tower: unmendable miss: a blind drop off the piece at x 772-952, y 8110: 311 px'.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../headlessDom.ts';
import type { Platform, Vine } from '../types.ts';
import { TOWER, towerCatches, type Catch } from './tower.ts';

interface Fix { platforms: Platform[]; vines: Vine[]; floorY: number; width: number; gaps: Array<{ x0: number; x1: number; y: number }>; levels: number[]; sealed: number[]; keepOut: Array<{ x0: number; x1: number; y0: number; y1: number }>; turns: Array<{ id: number; from: number; to: number }> }
const FIX: Fix = JSON.parse(readFileSync(new URL('./towerCrack.fixture.json', import.meta.url), 'utf8'));
const lay = (d: Fix): Catch[] => {
  const lv = new Map(d.platforms.map((p, k) => [p.id, d.levels[k]]));
  const sealed = new Set(d.sealed);
  return towerCatches('down', d.platforms, d.vines, d.floorY, d.width, d.gaps, (p) => lv.get(p.id) ?? 0, (p) => sealed.has(p.id), d.keepOut, d.turns, 'easy');
};
/** the seam: the two banks' ends, the upper bank's top its lip */
const SEAM = { x0: 980, x1: 993, y: 8170 };
const UPPER = () => FIX.platforms.find((p) => p.x === SEAM.x1 && p.y === SEAM.y)!;

test('the fixture holds the shape: a 13 px seam between two tall banks, the upper one 60 px under where the catch is owed', () => {
  assert.ok(FIX.gaps.some((g) => g.x0 === SEAM.x0 && g.x1 === SEAM.x1 && g.y === SEAM.y), 'the seam is a recorded gap');
  assert.ok(SEAM.x1 - SEAM.x0 <= 21, 'narrower than a crack he walks across (tower.ts SLOT.walk)');
  assert.ok(UPPER() && UPPER().height > 24, 'the upper bank is a tall piece');
  assert.ok(FIX.platforms.some((p) => p.x + p.width === SEAM.x0 && p.y > SEAM.y + TOWER.see - 60 && p.height > 24), 'the lower bank ends at the seam, a storey down');
});

test("the roll is laid, not refused: the catch over the seam runs on at its own height until its fall line drops onto the upper bank in view", () => {
  let cs: Catch[] = [];
  assert.doesNotThrow(() => { cs = lay(FIX); }, 'the lay refuses the roll');
  const up = UPPER();
  // (the catch that passes over the seam: above the upper bank's top, its right end past the seam's near side and short of the bank)
  const over = cs.filter((c) => c.y < up.y - 8 && up.y - c.y <= 100 && c.x < SEAM.x0 && c.x + c.w > SEAM.x0 + 2);
  assert.equal(over.length, 1, `one catch passes over the seam: ${JSON.stringify(cs.filter((c) => Math.abs(c.y - up.y) <= 100))}`);
  const end = over[0].x + over[0].w;
  assert.ok(end <= up.x, `it does not lie over the bank it lands him on (its end x ${end}, the bank from x ${up.x})`);
  // (his step off its end, a body's 24 px past it, drops onto the bank's top, 16 px in from its end at the least: landings.ts LAND_IN)
  assert.ok(end + 24 >= up.x + 16 && end + 24 <= up.x + up.width - 16, `its fall line x ${end + 24} lands on the bank x ${up.x}-${up.x + up.width}`);
  assert.ok(up.y - over[0].y <= TOWER.see, 'in view');
  // (and the seam itself is never bridged: no catch level with the upper bank's top lies across it)
  assert.deepEqual(cs.filter((c) => Math.abs(c.y - up.y) <= 8 && c.x < SEAM.x1 - 2 && c.x + c.w > SEAM.x0 + 2), [], 'wood level with the lip closes the seam');
});

test('the head-room rule holds on the roll: no catch closer than his body under a tall piece\'s underside', () => {
  const cs = lay(FIX);
  const tall = FIX.platforms.filter((p) => p.type === 'solid' && p.height > 24);
  const bad = cs.flatMap((c) => tall.filter((p) => p.x < c.x + c.w && p.x + p.width > c.x && c.y > p.y + 1 && c.y - (p.y + p.height) < 48 + 12).map((p) => `catch x ${c.x}-${c.x + c.w} y ${c.y} under piece #${p.id} (underside y ${p.y + p.height})`));
  assert.deepEqual(bad, []);
  console.log(`CRACK counts: ${cs.length} catches laid, ${tall.length} tall pieces, 0 catches under a tall piece's underside`);
});

test('PLANTED: the same seam 30 px wide is a jump (wider than a crack he walks across): no catch is run on over it', () => {
  const d: Fix = JSON.parse(JSON.stringify(FIX));
  const low = d.platforms.find((p) => p.x + p.width === SEAM.x0 && p.y > SEAM.y)!;
  low.width -= 17;
  d.gaps = d.gaps.map((g) => (g.x0 === SEAM.x0 && g.x1 === SEAM.x1 && g.y === SEAM.y ? { ...g, x0: g.x0 - 17 } : g));
  let cs: Catch[] = [];
  try { cs = lay(d); } catch { /* (refused by name is allowed: the rule only must not lay wood over a jump) */ }
  const up = d.platforms.find((p) => p.x === SEAM.x1 && p.y === SEAM.y)!;
  assert.deepEqual(cs.filter((c) => Math.abs(c.y - up.y) <= 100 && c.y < up.y - 8 && c.x < SEAM.x1 - 2 && c.x + c.w > SEAM.x0 - 17 + 2), [], 'wood over a 30 px gap, a jump its storey was laid with');
});
