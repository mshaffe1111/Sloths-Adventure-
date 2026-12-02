// ENG-LINE31-l (R-165.670 part 2, the lead's ruling 12-02: (b) the RULE, (a) the first remedy). 3-1 seed 1 Normal on the kit lane: the
// lay's own catch 91 (606-709 @2544) ran storey 60 (709-931 @2544) on to the left; its end's fall line (582) missed bank 17 (359-581
// @2668) by 1 px and landed in the bed 581-677 @2832: 'the hurt floor ... lies under the descent at x 582 off y 2544: coming down costs a
// heart' (verdicts.ts mustTakeVerdicts). That wood is above the lips (outside the bed's column), so part 1's keep-out never saw it.
//   RULE: no catch end's fall line lands in a hurt bed, nor within half his body width (BED_MARGIN) of its edge on the bank beside it.
//   REMEDY: a laid end that breaks it is slid or trimmed so its fall line lands on the NEAR bank (the edge nearer the line first), the
//   margin clear; if no end can, the roll is refused BY NAME (TowerRefusal), never a silent drop.
//   npx tsx --test src/game/gen2/towerBedEnds.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import type { Platform } from '../types.ts';
import { BED_MARGIN, bedEndMisses, mendBedEnds, TowerRefusal, type Catch } from './tower.ts';

const br = (id: number, x0: number, x1: number, y: number, pit?: 'hurt'): Platform => ({ id, x: x0, y, width: x1 - x0, height: 24, type: 'solid', style: 'branch', ...(pit ? { pit } : {}) }) as Platform;
// (seed 1's hollow as built: storey 60, banks 17 and 18, the bed between them; the gap over the bed at the banks' height)
const P = [br(60, 709, 931, 2544), br(17, 359, 581, 2668), br(18, 677, 881, 2668), br(20, 581, 677, 2832, 'hurt')];
const G = [{ x0: 581, x1: 677, y: 2668 }];
const W = 1280;

test('RED: a catch end whose fall line is 1 px past the bank, in the bed, is named', () => {
  const cs: Catch[] = [{ x: 606, y: 2544, w: 103, level: 0 }];
  const m = bedEndMisses(P, cs, G, W);
  assert.equal(m.length, 1, `misses: ${JSON.stringify(m)}`);
  assert.match(m[0].line, /fall line at x 582 off y 2544 lands in the hurt bed at x 581\.\.677/);
});

test('RED: a fall line on the bank but inside the margin (half his body) is named too', () => {
  const cs: Catch[] = [{ x: 600, y: 2544, w: 109, level: 0 }]; // fall line 576: on bank 17, 5 px from its edge
  assert.equal(bedEndMisses(P, cs, G, W).length, 1);
});

test('GREEN: the mend slides the end so its fall line lands on the near bank, the margin clear; nothing else moves', () => {
  const cs: Catch[] = [{ x: 606, y: 2544, w: 103, level: 0 }, { x: 100, y: 2400, w: 120, level: 0 }];
  const out = mendBedEnds(P, cs, G, W, []);
  assert.deepEqual(bedEndMisses(P, out, G, W), []);
  const c = out[0];
  assert.equal(c.x + c.w, 709, 'the end joined to storey 60 stays');
  assert.ok(c.x - 24 <= 581 - BED_MARGIN, `fall line ${c.x - 24} is not ${BED_MARGIN} px onto bank 17 (edge 581)`);
  assert.ok(c.x - 24 > 581 - BED_MARGIN - 3, `slid further than needed: ${c.x}`);
  assert.deepEqual(out[1], cs[1], 'a catch clear of every bed moved');
});

test('GREEN: a lay with no end in a bed is returned as it is (the same objects)', () => {
  const cs: Catch[] = [{ x: 560, y: 2544, w: 149, level: 0 }]; // fall line 536: 45 px onto bank 17
  assert.deepEqual(bedEndMisses(P, cs, G, W), []);
  assert.equal(mendBedEnds(P, cs, G, W, [])[0], cs[0]);
});

test('REFUSED BY NAME: where no slide or trim can land the fall line on a bank, the roll is refused, never dropped silently', () => {
  const cs: Catch[] = [{ x: 606, y: 2544, w: 103, level: 0 }];
  // (a wheel's box over bank 17 bars the slide; trimming back leaves storey 60's own end over the bed's far margin)
  const keep = [{ x0: 500, x1: 605, y0: 2500, y1: 2600 }];
  assert.throws(() => mendBedEnds(P, cs, G, W, keep), (e: unknown) => e instanceof TowerRefusal && /catch end over a hurt bed: .*fall line at x 582/.test(String(e)));
});
