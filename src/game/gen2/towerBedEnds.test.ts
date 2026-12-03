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

// ENG-LINE31-n (R-165.670 part 2, the lead's remedy ORDER, 12-02: "SLIDE first (carry the end on to the bank he is walking toward); TRIM
// only when the trimmed end's own run-off is still caught (checked by the same guarantee before it is accepted); else refuse by name. A
// remedy may never trade one fault for another."). On the kit lane's 3-1 listed seeds the nearer-bank remedy TRIMMED as often as it slid,
// and a trimmed end's RUNNING walk-off flew past the near bank: 7 builds on 6 listed seeds refused (ENG-LINE31-l). The toy: a storey end
// (catch 702-917 @2541) whose fall line (678) lands in a bed (620-684 @2832) 29 px from the bank BEHIND him (684, the trim) and 81 px from
// the bank he walks toward (620, the slide). Trimmed to 731, his step lands on the near bank but his RUN off 731 flies past the bed's far
// lip and the bank under it, 319 px down to the floor: a blind running walk-off (the down tower's guarantee, downInvariant, names it).
import { downInvariant } from './tower.ts';
const T = [br(61, 917, 1100, 2541), br(17, 300, 620, 2668), br(18, 684, 720, 2668), br(20, 620, 684, 2832, 'hurt'), br(99, 0, 1100, 2860)];
const TG = [{ x0: 620, x1: 684, y: 2668 }];
const TW = 1100;
const mirror = (ps: Platform[]): Platform[] => ps.map((p) => ({ ...p, x: TW - p.x - p.width }));
const TM = mirror(T), TGM = TG.map((g) => ({ x0: TW - g.x1, x1: TW - g.x0, y: g.y }));
const keptBy = (ps: Platform[]) => (lay: readonly Catch[]) => downInvariant([...ps, ...lay.map((c, k) => br(-1 - k, c.x, c.x + c.w, c.y))], [], [], 3200, TW)[0]?.line;
const storeyEnd: Catch[] = [{ x: 702, y: 2541, w: 215, level: 0 }];

test('THE TOY: as laid the end is over the bed and the guarantee holds; TRIMMED to the bank behind him, the guarantee names a blind running walk-off', () => {
  assert.equal(bedEndMisses(T, storeyEnd, TG, TW).length, 1);
  assert.equal(keptBy(T)(storeyEnd), undefined);
  const trimmed: Catch[] = [{ x: 731, y: 2541, w: 186, level: 0 }];
  assert.deepEqual(bedEndMisses(T, trimmed, TG, TW), []);
  assert.match(String(keptBy(T)(trimmed)), /a blind running walk-off off the piece at x 731-917, y 2541/);
});

test('GREEN (the ORDER): a LEFT end slides onto the bank he walks toward (the left), though the bank behind him is nearer; the guarantee holds', () => {
  const out = mendBedEnds(T, storeyEnd, TG, TW, [], keptBy(T));
  const c = out[0];
  assert.equal(c.x + c.w, 917, 'the far end stays');
  assert.ok(c.x < 702, `trimmed back to ${c.x}, not slid on`);
  assert.ok(c.x - 24 <= 620 - BED_MARGIN && c.x - 24 > 620 - BED_MARGIN - 3, `fall line ${c.x - 24} not just ${BED_MARGIN} px onto the left bank`);
  assert.deepEqual(bedEndMisses(T, out, TG, TW), []);
  assert.equal(keptBy(T)(out), undefined);
});

test('GREEN (the ORDER, mirrored): a RIGHT end slides onto the right bank, though the bank behind him is nearer', () => {
  const cs: Catch[] = [{ x: TW - 917, y: 2541, w: 215, level: 0 }];
  assert.equal(bedEndMisses(TM, cs, TGM, TW).length, 1);
  const c = mendBedEnds(TM, cs, TGM, TW, [], keptBy(TM))[0];
  assert.equal(c.x, TW - 917, 'the far end stays');
  assert.ok(c.x + c.w > TW - 702, `trimmed back to ${c.x + c.w}, not slid on`);
  assert.equal(keptBy(TM)([c]), undefined);
});

test('REFUSED BY NAME (no trade): the slide barred, a trim whose run-off the guarantee names is never taken', () => {
  const keep = [{ x0: 560, x1: 700, y0: 2500, y1: 2600 }]; // (a wheel's box over the slide's reach)
  assert.throws(() => mendBedEnds(T, storeyEnd, TG, TW, keep, keptBy(T)),
    (e: unknown) => e instanceof TowerRefusal && /catch end over a hurt bed: .*fall line at x 678.*blind running walk-off off the piece at x 731-917/.test(String(e)));
});

test('GREEN: the slide barred, the TRIM is taken when its run-off is still caught (the guarantee holds on the trial lay)', () => {
  const caught = [...T, br(98, 540, 610, 2760)]; // (a shelf under the trimmed end's run)
  const keep = [{ x0: 560, x1: 700, y0: 2500, y1: 2600 }];
  assert.equal(keptBy(caught)(storeyEnd), undefined);
  const c = mendBedEnds(caught, storeyEnd, TG, TW, keep, keptBy(caught))[0];
  assert.equal(c.x, 731);
  assert.equal(keptBy(caught)([c]), undefined);
});

// ENG-HEAD31-a (R-165.677): HEAD ROOM. On the kit lane's 3-1 list (t-kit-w3a a7ebe1e76) 9 of 200 listed rolls laid wood across wood with
// less than his body between them, and every one was this mend's SLIDE (traced: reference/qa-reports/ENG-HEAD31-a/trace-mends-base.txt):
// seed 4 Normal's catch 717-897 @2407 slid left 128 px to 589 under a section's branch 597-682 @2390, 17 px over it. A remedy is a remedy
// only if he can still stand where it lays wood: a slide or trim that lays wood across wood (more than HEAD_ACROSS px of it) with less than
// HEAD between them is never taken, either flow; the next remedy is tried, else the roll is refused by name. The bar is w3.test.ts
// headRoomHits' (across > 30 px, 1 < over < 84), checked here on the mend's own output by shape (no stage's x positions).
import { HEAD_ACROSS, headRoomClashes } from './tower.ts';
const lowOver = (ps: readonly Platform[], lay: readonly Catch[]) => {
  const built = [...ps, ...lay.map((c, k) => br(-1 - k, c.x, c.x + c.w, c.y))];
  const out: string[] = [];
  for (const a of built) for (const b of built) {
    const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), over = a.y - b.y;
    if (across > HEAD_ACROSS && over > 1 && over < 84) out.push(`x ${a.x}-${a.x + a.width} @${a.y} lies ${over} px under x ${b.x}-${b.x + b.width} @${b.y}`);
  }
  return out;
};
// (a wide hollow, as seed 4 Normal's: the catch's left end 166 px in from the bed's left edge, so its slide runs 189 px on toward the left bank;
//  a branch over the slide's reach, 17 px over the catch, clear of the catch as laid and of both fall lines, as seed 4's section branch lay)
const H = [br(30, 760, 1000, 2544), br(31, 300, 500, 2668), br(32, 700, 900, 2668), br(33, 500, 700, 2832, 'hurt')];
const HG = [{ x0: 500, x1: 700, y: 2668 }];
const wide: Catch[] = [{ x: 690, y: 2544, w: 70, level: 0 }];

test('PLANTED (head room): the slide that would lay the catch 17 px under a branch is never taken; the roll is refused by name', () => {
  const low = br(16, 520, 600, 2527);
  // (as laid, the catch is clear of the branch, and its end is over the bed: the clash would be the mend's own)
  assert.deepEqual(lowOver([...H, low], wide), []);
  assert.equal(bedEndMisses([...H, low], wide, HG, W).length, 1);
  for (const flow of ['down', 'up'] as const) {
    // (the up flow mends with no guarantee to pass (R-165.673): the head-room bar is the mend's own, so it holds for both flows.
    //  PLANTED RED on c8a6ee28d: slid to 501-760 @2544, 80 px of it 17 px under the branch)
    let out: Catch[] | undefined, err: unknown;
    try { out = flow === 'down' ? mendBedEnds([...H, low], wide, HG, W, [], () => undefined) : mendBedEnds([...H, low], wide, HG, W, []); } catch (e) { err = e; }
    if (out) assert.deepEqual(lowOver([...H, low], out), [], `${flow}: the mend laid wood under wood with less than his body over it: ${JSON.stringify(out)}`);
    assert.ok(err instanceof TowerRefusal, `${flow}: the trim leaves the catch under MEND.trim, so no remedy keeps his head room: refused by name, got ${String(err)}`);
    assert.match(String(err), /the slide to x \d+-760 lies 17 px from the wood at x 520-600 @2527/);
  }
});

test('GREEN (head room): with his body of room over the slide, the same slide is taken and the bank is reached; wood UNDER it the same', () => {
  for (const by of [-84, 84]) {
    const room = br(16, 520, 600, 2544 + by);
    const out = mendBedEnds([...H, room], wide, HG, W, []);
    assert.deepEqual(bedEndMisses([...H, room], out, HG, W), []);
    assert.ok(out[0].x < 520 && out[0].x + out[0].w === 760, `slid on past the wood, the far end kept (${by}): ${JSON.stringify(out[0])}`);
    assert.deepEqual(lowOver([...H, room], out), []);
  }
  // (wood 17 px UNDER the slide's reach refuses it the same way: he could not stand on that wood under the slid catch)
  assert.throws(() => mendBedEnds([...H, br(16, 520, 600, 2561)], wide, HG, W, []), (e: unknown) => e instanceof TowerRefusal && /lies 17 px from the wood at x 520-600 @2561/.test(String(e)));
});

test('headRoomClashes: counts wood over AND under, by the bar (across > 30, 1 < dy < his body); a cap on its own shelf and crumbling wood are not', () => {
  const self = br(1, 100, 300, 1000);
  assert.equal(headRoomClashes([self, br(2, 250, 400, 917)], self).length, 1, 'over 83 px, 50 px across');
  assert.equal(headRoomClashes([self, br(2, 250, 400, 1083)], self).length, 1, 'under 83 px');
  assert.equal(headRoomClashes([self, br(2, 250, 400, 916)], self).length, 0, 'his body (84) clears');
  assert.equal(headRoomClashes([self, br(2, 270, 400, 950)], self).length, 0, '30 px across is not a roof');
  assert.equal(headRoomClashes([self, br(2, 250, 400, 1001)], self).length, 0, 'within 1 px: the same height (a seam), not a roof');
  assert.equal(headRoomClashes([self, { ...br(2, 150, 220, 970), type: 'bouncy' } as Platform], self).length, 0, 'a cap on its own shelf');
  assert.equal(headRoomClashes([self, { ...br(2, 150, 260, 970), type: 'fragile' } as Platform], self).length, 0, 'crumbling wood');
});
